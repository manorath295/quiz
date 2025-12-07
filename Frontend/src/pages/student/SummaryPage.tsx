import { useParams } from "react-router-dom";
import { useGetStudentSummaryQuery } from "@/features/api/quizApi";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function SummaryPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { data, isLoading, isError } = useGetStudentSummaryQuery(
    sessionId!,
    { skip: !sessionId }
  );

  if (!sessionId) {
    return <div className="p-6 text-red-600">Invalid session ID.</div>;
  }

  if (isLoading) {
    return <div className="p-6">Loading summary...</div>;
  }

  if (isError || !data) {
    return (
      <div className="p-6 text-red-600">
        Failed to load summary for this session.
      </div>
    );
  }

  const { quiz, session, stats, answers } = data;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Quiz Summary</h1>
        <p className="text-sm text-slate-500">
          Quiz: <span className="font-medium">{quiz.title}</span>
        </p>
        <p className="text-sm text-slate-500">
          Code:{" "}
          <span className="font-mono font-semibold">{session.code}</span>
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Score</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-lg font-semibold">
            {stats.correct}/{stats.totalAnswered} correct
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your Answers</CardTitle>
        </CardHeader>
        <CardContent>
          {answers.length === 0 && (
            <p className="text-sm text-slate-500">
              You did not answer any questions.
            </p>
          )}
          <ul className="space-y-3">
            {answers.map((a, idx) => (
              <li key={a.id} className="border rounded-lg p-3 space-y-1">
                <p className="text-sm font-medium">
                  Q{idx + 1}. {a.questionText}
                </p>
                <p className="text-sm">
                  Your answer:{" "}
                  <span className="font-medium">
                    {a.optionText ?? "No answer"}
                  </span>
                </p>
                <p className="text-xs">
                  {a.isCorrect ? (
                    <span className="text-green-600">Correct</span>
                  ) : (
                    <span className="text-red-600">Incorrect</span>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
