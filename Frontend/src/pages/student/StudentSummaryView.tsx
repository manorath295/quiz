
import { useGetStudentSummaryQuery } from "@/features/api/quizApi";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";


interface StudentSummaryViewProps {
    sessionId: string;
}

export function StudentSummaryView({ sessionId }: StudentSummaryViewProps) {
    const { data, isLoading, isError } = useGetStudentSummaryQuery(sessionId);

    if (isLoading) return <div className="p-6">Loading summary...</div>;
    if (isError || !data) return <div className="p-6 text-red-600">Failed to load summary.</div>;

    const { quiz, stats } = data;
    const scorePercentage = Math.round((stats.correct / (stats.totalAnswered || 1)) * 100);

    return (
        <div className="p-6 max-w-2xl mx-auto space-y-6">
            <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold">{quiz.title}</h1>
                <p className="text-slate-500">Quiz Completed!</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <Card>
                    <CardContent className="pt-6 text-center">
                        <div className="text-4xl font-bold text-green-600">{stats.correct}</div>
                        <p className="text-sm text-slate-500">Correct Answers</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6 text-center">
                        <div className="text-4xl font-bold text-blue-600">{stats.totalAnswered}</div>
                        <p className="text-sm text-slate-500">Total Answered</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Your Performance</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-center p-6">
                        <div className="relative w-32 h-32 flex items-center justify-center rounded-full border-4 border-slate-100">
                            <span className="text-2xl font-bold">{scorePercentage}%</span>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <div className="flex justify-center">
                <Link to="/student">
                    <Button variant="outline">Back to Home</Button>
                </Link>
            </div>
        </div>
    );
}
