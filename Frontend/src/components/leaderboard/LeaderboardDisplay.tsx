import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface LeaderboardEntry {
    userId: string;
    name: string;
    score: number;
    correctAnswers: number;
    totalAnswers: number;
}

interface LeaderboardDisplayProps {
    sessionId: string;
    currentUserId?: string;
    maxEntries?: number;
}

export function LeaderboardDisplay({
    sessionId,
    currentUserId,
    maxEntries = 10,
}: LeaderboardDisplayProps) {
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const response = await fetch(
                    `http://localhost:3000/api/leaderboard/${sessionId}`
                );
                const data = await response.json();
                setLeaderboard(data.leaderboard || []);
            } catch (error) {
                console.error("Failed to fetch leaderboard:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchLeaderboard();
        const interval = setInterval(fetchLeaderboard, 5000); // Refresh every 5 seconds

        return () => clearInterval(interval);
    }, [sessionId]);

    if (loading) {
        return (
            <div className="bg-white border rounded-lg p-4">
                <div className="text-sm text-gray-500">Loading leaderboard...</div>
            </div>
        );
    }

    if (leaderboard.length === 0) {
        return (
            <div className="bg-white border rounded-lg p-4">
                <div className="text-sm text-gray-500">No scores yet</div>
            </div>
        );
    }

    const displayEntries = leaderboard.slice(0, maxEntries);
    const currentUserRank = leaderboard.findIndex(
        (entry) => entry.userId === currentUserId
    );

    return (
        <div className="bg-white border rounded-lg p-4">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                🏆 Leaderboard
            </h3>

            <div className="space-y-2">
                {displayEntries.map((entry, index) => {
                    const isCurrentUser = entry.userId === currentUserId;
                    const rank = index + 1;
                    const medal = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : "";

                    return (
                        <motion.div
                            key={entry.userId}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className={`flex items-center justify-between p-2 rounded ${isCurrentUser
                                    ? "bg-blue-50 border border-blue-300"
                                    : "bg-gray-50"
                                }`}
                        >
                            <div className="flex items-center gap-3 flex-1">
                                <span className="font-bold text-gray-700 w-8">
                                    {medal || `#${rank}`}
                                </span>
                                <div className="flex-1">
                                    <div className="font-medium text-sm">
                                        {entry.name.split("@")[0]}
                                        {isCurrentUser && (
                                            <span className="ml-2 text-xs text-blue-600">(You)</span>
                                        )}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        {entry.correctAnswers}/{entry.totalAnswers} correct
                                    </div>
                                </div>
                            </div>
                            <div className="font-bold text-lg text-gray-900">
                                {entry.score}
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {currentUserId && currentUserRank >= maxEntries && (
                <div className="mt-3 pt-3 border-t">
                    <div className="text-sm text-gray-600">
                        Your rank: <span className="font-bold">#{currentUserRank + 1}</span>
                    </div>
                </div>
            )}
        </div>
    );
}
