import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  useGetQuizByIdQuery,
  useAddQuestionMutation,
  useStartSessionMutation,
  type QuizDetail,
  useEndSessionMutation,
} from "@/features/api/quizApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useQuizSocket, type SessionEvent } from "@/hooks/useQuizSocket";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function QuizDetailPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const [endSession, { isLoading: isEnding }] = useEndSessionMutation();
  const { data, isLoading, isError } = useGetQuizByIdQuery(quizId!, {
    skip: !quizId,
  });

  const [addQuestion, { isLoading: isAdding }] = useAddQuestionMutation();
  const [startSession, { isLoading: isStarting }] = useStartSessionMutation();

  const [questionText, setQuestionText] = useState("");
  const [questionType, setQuestionType] = useState("multiple_choice");
  const [timeLimit, setTimeLimit] = useState(30);
  const [points, setPoints] = useState(100);
  const [options, setOptions] = useState<string[]>(["", "", "", ""]);
  const [correctIndex, setCorrectIndex] = useState<number>(0);
  const [formError, setFormError] = useState<string | null>(null);

  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [wsEvent, setWsEvent] = useState<SessionEvent | null>(null);

  // WebSocket hook for teacher (if session active)
  const { sendTeacherEvent, setCurrentQuestion } = useQuizSocket(
    activeSessionId,
    (event) => setWsEvent(event)
  );

  useEffect(() => {
    if (data?.activeSession) {
      setActiveSessionId(data.activeSession.id);
    }
  }, [data]);

  if (!quizId) {
    return <div className="p-6 text-red-600">Invalid quiz ID.</div>;
  }

  // From here down, TS knows this is a string
  const safeQuizId: string = quizId;

  if (isLoading) {
    return <div className="p-6">Loading quiz...</div>;
  }

  if (isError || !data) {
    return <div className="p-6 text-red-600">Failed to load quiz.</div>;
  }

  const quiz = data as QuizDetail;

  function handleOptionChange(index: number, value: string) {
    setOptions((prev) => {
      const copy = [...prev];
      copy[index] = value;
      return copy;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!questionText.trim()) {
      setFormError("Question text is required");
      toast.error("Question text is required");
      return;
    }

    // Validate based on question type
    if (questionType === "multiple_choice" || questionType === "multi_select") {
      const trimmedOptions = options.map((o) => o.trim());
      if (trimmedOptions.some((o) => !o)) {
        setFormError("All options are required");
        toast.error("All options are required");
        return;
      }
    }

    try {
      const questionData: any = {
        quizId: safeQuizId,
        text: questionText.trim(),
        type: questionType,
        timeLimit,
        points,
      };

      // Add options for multiple choice and multi-select
      if (questionType === "multiple_choice" || questionType === "multi_select") {
        const trimmedOptions = options.map((o) => o.trim());
        questionData.options = trimmedOptions.map((text, idx) => ({
          text,
          isCorrect: idx === correctIndex,
        }));
      } else if (questionType === "true_false") {
        // For true/false, create two options
        questionData.options = [
          { text: "True", isCorrect: correctIndex === 0 },
          { text: "False", isCorrect: correctIndex === 1 },
        ];
      }

      const createdQuestion = await addQuestion(questionData).unwrap();

      // broadcast to students if session active
      if (activeSessionId) {
        sendTeacherEvent("question_added", { question: createdQuestion });
      }

      toast.success("Question added successfully!");
      setQuestionText("");
      setQuestionType("multiple_choice");
      setTimeLimit(30);
      setPoints(100);
      setOptions(["", "", "", ""]);
      setCorrectIndex(0);
    } catch (err: any) {
      const errorMsg = err?.data?.message ?? "Failed to add question";
      setFormError(errorMsg);
      toast.error(errorMsg);
    }
  }
  async function handleEndSession() {
    if (!activeSessionId) return;
    try {
      await endSession({ sessionId: activeSessionId }).unwrap();
      alert("Session ended. Students can no longer join.");
    } catch (err: unknown) {
      const msg =
        (err as any)?.data?.message ??
        (err instanceof Error ? err.message : "Failed to end session");
      alert(msg);
    }
  }
  async function handleStartSession() {
    try {
      const res = await startSession({ quizId: safeQuizId }).unwrap();
      setActiveSessionId(res.id);
      alert(`Session started! Code: ${res.code}`);
    } catch (err: any) {
      alert(err?.data?.message ?? "Failed to start session");
    }
  }

  function handleBroadcastDemo() {
    if (!activeSessionId) {
      alert("Start a session first.");
      return;
    }
    sendTeacherEvent("demo_message", { text: "Hello students 👋" });
  }

  function handleSetCurrentQuestion(questionId: string) {
    if (!activeSessionId) {
      alert("Start a session first.");
      return;
    }
    setCurrentQuestion(questionId);
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{quiz.title}</h1>
          <p className="text-sm text-slate-500">
            Quiz ID: <span className="font-mono">{quiz.id}</span>
          </p>
        </div>

        <div className="space-x-2">
          <Button onClick={handleStartSession} disabled={isStarting}>
            {isStarting ? "Starting session..." : "Start Live Session"}
          </Button>
        </div>
      </div>

      {activeSessionId && (
        <Card>
          <CardHeader>
            <CardTitle>Live Session Controls</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm">
              Active session ID:{" "}
              <span className="font-mono">{activeSessionId}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={handleBroadcastDemo}>
                Send Demo Broadcast
              </Button>
              <Button size="sm"
                variant="destructive"
                onClick={handleEndSession}
                disabled={isEnding}
              >
                {isEnding ? "Ending..." : "End Session"}
              </Button>
            </div>
            {wsEvent && (
              <div className="text-xs bg-amber-50 border border-amber-200 rounded p-2 mt-2">
                <div className="font-semibold">Last WS event (loopback):</div>
                <div>type: {wsEvent.type}</div>
                <div className="break-all text-[11px]">
                  data: {JSON.stringify(wsEvent.data)}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Existing questions */}
      <Card>
        <CardHeader>
          <CardTitle>Questions</CardTitle>
        </CardHeader>
        <CardContent>
          {quiz.questions.length === 0 && (
            <p className="text-sm text-slate-500">
              No questions yet. Add one below.
            </p>
          )}
          <ol className="space-y-4 list-decimal list-inside">
            {quiz.questions.map((q, qi) => (
              <li key={q.id} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium">
                    Q{qi + 1}. {q.text}
                  </p>
                  {activeSessionId && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleSetCurrentQuestion(q.id)}
                    >
                      Set as current
                    </Button>
                  )}
                </div>
                <ul className="ml-5 space-y-1">
                  {q.options.map((opt) => (
                    <li
                      key={opt.id}
                      className="flex items-center gap-2 text-sm"
                    >
                      <span className="font-mono">-</span>
                      <span>{opt.text}</span>
                      {opt.isCorrect && (
                        <span className="text-xs text-green-600 border border-green-300 rounded px-1">
                          correct
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      {/* Add Question */}
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Add Question</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Question Text</Label>
              <Textarea
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Enter the question..."
              />
            </div>

            {/* Question Type Selector */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Question Type</Label>
                <Select value={questionType} onValueChange={setQuestionType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                    <SelectItem value="true_false">True/False</SelectItem>
                    <SelectItem value="multi_select">Multi-Select</SelectItem>
                    <SelectItem value="short_answer">Short Answer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Time Limit (seconds)</Label>
                <Input
                  type="number"
                  min="5"
                  max="300"
                  value={timeLimit}
                  onChange={(e) => setTimeLimit(parseInt(e.target.value) || 30)}
                />
              </div>

              <div className="space-y-2">
                <Label>Points</Label>
                <Input
                  type="number"
                  min="10"
                  max="1000"
                  value={points}
                  onChange={(e) => setPoints(parseInt(e.target.value) || 100)}
                />
              </div>
            </div>

            {/* Options for Multiple Choice and Multi-Select */}
            {(questionType === "multiple_choice" || questionType === "multi_select") && (
              <div className="space-y-2">
                <Label>Options</Label>
                <div className="space-y-2">
                  {options.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input
                        placeholder={`Option ${idx + 1}`}
                        value={opt}
                        onChange={(e) => handleOptionChange(idx, e.target.value)}
                      />
                      <label className="flex items-center gap-1 text-xs">
                        <input
                          type="radio"
                          name="correctOption"
                          checked={correctIndex === idx}
                          onChange={() => setCorrectIndex(idx)}
                        />
                        Correct
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* True/False Selector */}
            {questionType === "true_false" && (
              <div className="space-y-2">
                <Label>Correct Answer</Label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="trueFalse"
                      checked={correctIndex === 0}
                      onChange={() => setCorrectIndex(0)}
                    />
                    <span className="text-sm font-medium">True</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="trueFalse"
                      checked={correctIndex === 1}
                      onChange={() => setCorrectIndex(1)}
                    />
                    <span className="text-sm font-medium">False</span>
                  </label>
                </div>
              </div>
            )}

            {/* Short Answer Info */}
            {questionType === "short_answer" && (
              <div className="bg-blue-50 border border-blue-200 rounded p-3">
                <p className="text-sm text-blue-800">
                  📝 Students will type their answer. You'll need to grade manually.
                </p>
              </div>
            )}

            {formError && (
              <p className="text-sm text-red-600">{formError}</p>
            )}

            <Button type="submit" disabled={isAdding}>
              {isAdding ? "Adding..." : "Add Question"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
