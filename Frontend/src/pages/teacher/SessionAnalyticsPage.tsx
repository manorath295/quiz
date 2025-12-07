import { useParams } from "react-router-dom";
import { useGetSessionAnalyticsQuery ,useGetSessionLeaderboardQuery,} from "@/features/api/quizApi";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function SessionAnalyticsPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const lbQuery = useGetSessionLeaderboardQuery(sessionId!, {
    skip: !sessionId,
  });
  console.log("ok",lbQuery)
  const { data, isLoading, isError } = useGetSessionAnalyticsQuery(
    sessionId!,
    { skip: !sessionId }
  );

  if (!sessionId) {
    return <div className="p-6 text-red-600">Invalid session ID.</div>;
  }

  if (isLoading) {
    return <div className="p-6">Loading analytics...</div>;
  }

  if (isError || !data) {
    return (
      <div className="p-6 text-red-600">
        Failed to load analytics for this session.
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Session Analytics</h1>
        <p className="text-sm text-slate-500">
          Quiz: <span className="font-medium">{data.quiz.title}</span>
        </p>
        <p className="text-sm text-slate-500">
          Code:{" "}
          <span className="font-mono font-semibold">{data.session.code}</span>
        </p>
        <p className="text-xs text-slate-400">
          Status: {data.session.status}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Question Stats</CardTitle>
        </CardHeader>
        <CardContent>
          {data.questionStats.length === 0 && (
            <p className="text-sm text-slate-500">
              No answers submitted yet.
            </p>
          )}
          <div className="space-y-4">
            {data.questionStats.map((q, idx) => (
              <div key={q.questionId} className="border rounded-lg p-4 space-y-2">
                <div className="flex justify-between items-center">
                  <p className="font-medium">
                    Q{idx + 1}. {q.text}
                  </p>
                  <p className="text-xs text-slate-500">
                    Correct: {q.correctAnswers}/{q.totalAnswers}
                  </p>
                </div>
                <div className="space-y-1">
                  {q.options.map((opt) => (
                    <div
                      key={opt.optionId}
                      className="flex justify-between text-sm"
                    >
                      <span>
                        {opt.text}{" "}
                        {opt.isCorrect && (
                          <span className="text-xs text-green-600 border border-green-300 rounded px-1 ml-1">
                            correct
                          </span>
                        )}
                      </span>
                      <span className="text-xs text-slate-600">
                        {opt.count} answers
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      {!lbQuery.isLoading && lbQuery.data && lbQuery.data.length > 0 && (
  <Card>
    <CardHeader>
      <CardTitle>Leaderboard</CardTitle>
    </CardHeader>
    <CardContent>
      <table className="w-full text-sm">
        <thead className="border-b text-left text-xs text-slate-500">
          <tr>
            <th className="py-1">Rank</th>
            <th className="py-1">Student ID</th>
            <th className="py-1">Correct</th>
            <th className="py-1">Total Answered</th>
          </tr>
        </thead>
        <tbody>
          {lbQuery.data.map((row, idx) => (
            <tr key={row.studentId} className="border-b last:border-0">
              <td className="py-1">{idx + 1}</td>
              <td className="py-1 font-mono text-xs">{row.studentId}</td>
              
              <td className="py-1">{row.correct}</td>
              <td className="py-1">{row.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </CardContent>
  </Card>
)}

    </div>
  );
}
