import { useParams } from "react-router-dom";
import {
  useGetStudentSessionQuery,
  useSubmitAnswerMutation,
  type Question,
} from "@/features/api/quizApi";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useEffect, useRef, useState } from "react";
import { useQuizSocket, type SessionEvent } from "@/hooks/useQuizSocket";
import { useMemo } from "react";
import { QuestionTimer } from "@/components/quiz/QuestionTimer";
import { LeaderboardModal } from "@/components/leaderboard/LeaderboardModal";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { StudentSummaryView } from "./StudentSummaryView";

type LeaderboardEntry = {
  userId: string;
  name?: string;
  score: number;
};

type AnswerCounts = Record<string, number>;
type QuestionCounts = Record<string, AnswerCounts>;

function getErrorMessage(err: unknown): string {
  if (
    typeof err === "object" &&
    err !== null &&
    "data" in err &&
    (err as { data?: { message?: string } }).data?.message
  ) {
    return (err as { data: { message: string } }).data.message;
  }
  if (err instanceof Error) return err.message;
  return "Failed to submit answer";
}

export default function SessionPage() {
  const { sessionId } = useParams<{ sessionId: string }>();

  const { data, isLoading, isError } = useGetStudentSessionQuery(sessionId!, {
    skip: !sessionId,
  });

  const [submitAnswer, { isLoading: isSubmitting }] =
    useSubmitAnswerMutation();

  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string | null>
  >({});
  const [timeSpent, setTimeSpent] = useState<Record<string, number>>({});
  const [timeUp, setTimeUp] = useState<Record<string, boolean>>({});
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [lastEvent, setLastEvent] = useState<SessionEvent | null>(null);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [newQuestionIds, setNewQuestionIds] = useState<Set<string>>(
    () => new Set()
  );

  const [answerCounts, setAnswerCounts] = useState<QuestionCounts>({});
  const [currentQuestionId, setCurrentQuestionId] = useState<string | null>(
    null
  );
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  const questionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const incomingQuestions = useMemo(
    () => data?.quiz?.questions ?? [],
    [data?.quiz?.questions]
  );


  // 2️⃣ sync questions only when changed
  // 2️⃣ sync questions only when changed
  useEffect(() => {
    if (incomingQuestions.length === 0) return;

    setQuestions((prev) => {
      // If we have more local questions (from sockets), don't overwrite with fewer from cache
      if (prev.length > incomingQuestions.length) return prev;

      const prevIds = prev.map((q) => q.id).join(",");
      const newIds = incomingQuestions.map((q) => q.id).join(",");

      if (prevIds === newIds) return prev; // no change
      return incomingQuestions;
    });

    // 3️⃣ set default active question only once
    if (!currentQuestionId && incomingQuestions.length > 0) {
      if (data?.session?.currentQuestionId) {
        setCurrentQuestionId(data.session.currentQuestionId);
      } else {
        setCurrentQuestionId(incomingQuestions[0].id);
      }
    }
  }, [incomingQuestions, currentQuestionId, data?.session?.currentQuestionId]);

  useEffect(() => {
    if (!currentQuestionId) return;
    const el = questionRefs.current[currentQuestionId];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [currentQuestionId]);

  useQuizSocket(sessionId ?? null, (event) => {
    setLastEvent(event);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const payload = event.data as any;

    if (event.type === "question_added" && payload?.question) {
      const q: Question = payload.question;
      setQuestions((prev) => {
        if (prev.some((pq) => pq.id === q.id)) return prev;
        return [...prev, q];
      });
      setNewQuestionIds((prev) => {
        const copy = new Set(prev);
        copy.add(q.id);
        return copy;
      });
      // Immediately switch to the new question
      setCurrentQuestionId(q.id);
    }

    if (event.type === "current_question_changed") {
      const qId = payload?.questionId as string | undefined;
      if (qId) setCurrentQuestionId(qId);
    }

    if (event.type === "answer_counts") {
      const qId = payload?.questionId as string | undefined;
      const counts = payload?.counts as AnswerCounts | undefined;
      if (qId && counts) {
        setAnswerCounts((prev) => ({
          ...prev,
          [qId]: counts,
        }));
      }
    }

    if (event.type === "leaderboard_updated" && payload?.leaderboard) {
      setLeaderboard(payload.leaderboard as LeaderboardEntry[]);
    }
  });

  if (!sessionId) {
    return <div className="p-6 text-red-600">Invalid session ID.</div>;
  }

  if (isLoading) {
    return <div className="p-6">Loading session...</div>;
  }

  if (isError || !data) {
    return (
      <div className="p-6 text-red-600">
        Failed to load session or session is not live.
      </div>
    );
  }

  const { quiz, session } = data;

  if (session.status === "ended") {
    return <StudentSummaryView sessionId={sessionId!} />;
  }

  async function handleSubmit(questionId: string) {
    if (!sessionId) return;

    const optionId = selectedOptions[questionId] ?? null;
    const questionTimeSpent = timeSpent[questionId] || 0;

    try {
      await submitAnswer({
        sessionId: sessionId!,
        questionId,
        optionId,
        timeSpent: questionTimeSpent,
      }).unwrap();
      toast.success("Answer submitted!");
      // Show leaderboard modal after submission
      setShowLeaderboard(true);
    } catch (err: unknown) {
      const msg = getErrorMessage(err);
      toast.error(msg);
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{quiz.title}</h1>
          <p className="text-sm text-slate-500">
            Code:{" "}
            <span className="font-mono font-semibold">{session.code}</span>
          </p>
        </div>

        {/* View Leaderboard Button */}
        <Button
          onClick={() => setShowLeaderboard(true)}
          variant="outline"
          size="sm"
        >
          🏆 View Leaderboard
        </Button>
      </div>

      {
        leaderboard.length > 0 && (
          <div className="border rounded-lg px-3 py-2 text-xs bg-slate-50 min-w-[220px]">
            <div className="font-semibold mb-1">Leaderboard</div>
            <ol className="space-y-0.5">
              {leaderboard.map((entry, idx) => (
                <li
                  key={entry.userId}
                  className="flex items-center justify-between"
                >
                  <span>
                    {idx + 1}. {entry.name ?? entry.userId.slice(0, 6)}
                  </span>
                  <span className="font-mono">{entry.score}</span>
                </li>
              ))}
            </ol>
          </div>
        )
      }


      {
        lastEvent && (
          <div className="text-xs bg-blue-50 border border-blue-200 rounded p-2">
            <div className="font-semibold">Live event:</div>
            <div>type: {lastEvent?.type}</div>
            <div className="break-all text-[11px]">
              data: {JSON.stringify(lastEvent?.data)}
            </div>
          </div>
        )
      }

      {
        questions.length === 0 && (
          <p className="text-sm text-slate-500">
            No questions available in this quiz.
          </p>
        )
      }

      <div className="space-y-4">
        {(() => {
          const activeQuestionIndex = questions.findIndex(
            (q) => q.id === currentQuestionId
          );
          const activeQuestion = questions[activeQuestionIndex];

          if (!activeQuestion) {
            return (
              <div className="text-center p-8 bg-slate-50 rounded-lg border border-dashed border-slate-300">
                <p className="text-slate-500">Waiting for the next question...</p>
              </div>
            );
          }

          const q = activeQuestion;
          const idx = activeQuestionIndex;
          const isNew = newQuestionIds.has(q.id);
          const isActive = true; // It's always active if it's the current question
          const countsForQuestion = answerCounts[q.id];
          const isTimeUp = timeUp[q.id] || false;

          return (
            <div
              key={q.id}
              ref={(el) => {
                questionRefs.current[q.id] = el;
              }}
            >
              <Card
                className={
                  isNew
                    ? "border-red-300 bg-red-50/60 transition-colors"
                    : ""
                }
              >
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <CardTitle>
                    Q{idx + 1}. {q.text}
                  </CardTitle>
                  <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                    Active
                  </span>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* Timer Display */}
                  {isActive && (q as any).timeLimit && !isTimeUp && (
                    <QuestionTimer
                      timeLimit={(q as any).timeLimit}
                      initialTimeRemaining={(() => {
                        if (session.currentQuestionId === q.id && session.currentQuestionStartTime) {
                          const startTime = new Date(session.currentQuestionStartTime).getTime();
                          const now = Date.now();
                          const elapsed = Math.floor((now - startTime) / 1000);
                          return Math.max(0, (q as any).timeLimit - elapsed);
                        }
                        return undefined;
                      })()}
                      onTimeUp={() => {
                        setTimeUp((prev) => ({ ...prev, [q.id]: true }));
                        handleSubmit(q.id);
                      }}
                      onTick={(elapsed) => {
                        setTimeSpent((prev) => ({ ...prev, [q.id]: elapsed }));
                      }}
                    />
                  )}

                  {isTimeUp && (
                    <div className="p-2 bg-red-50 text-red-600 text-sm font-semibold rounded border border-red-200">
                      ⏰ Time's Up! Answer submitted.
                    </div>
                  )}

                  <div className="space-y-2">
                    {q.options.map((opt) => {
                      const count = countsForQuestion?.[opt.id] ?? 0;
                      const showCounts = countsForQuestion !== undefined;

                      return (
                        <label
                          key={opt.id}
                          className={cn(
                            "flex items-center gap-2 text-sm cursor-pointer p-2 rounded hover:bg-slate-50",
                            isTimeUp && "opacity-50 cursor-not-allowed"
                          )}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            disabled={!isActive || isSubmitting || isTimeUp}
                            checked={selectedOptions[q.id] === opt.id}
                            onChange={() =>
                              setSelectedOptions((prev) => ({
                                ...prev,
                                [q.id]: opt.id,
                              }))
                            }
                          />
                          <span>{opt.text}</span>
                          {showCounts && (
                            <span className="text-[11px] text-slate-500 ml-1">
                              ({count} answers)
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleSubmit(q.id)}
                    disabled={isSubmitting || !isActive || isTimeUp}
                  >
                    {isSubmitting ? "Submitting..." : "Submit Answer"}
                  </Button>
                </CardContent>
              </Card>
            </div>
          );
        })()}
      </div>

      {/* Leaderboard Modal */}
      <LeaderboardModal
        sessionId={sessionId!}
        isOpen={showLeaderboard}
        onClose={() => setShowLeaderboard(false)}
        autoCloseSeconds={5}
      />
    </div >
  );
}
