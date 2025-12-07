import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

interface LeaderboardEntry {
    userId: string;
    name: string;
    score: number;
    correctAnswers: number;
    totalAnswers: number;
}

interface LeaderboardModalProps {
    sessionId: string;
    isOpen: boolean;
    onClose: () => void;
    autoCloseSeconds?: number;
}

export function LeaderboardModal({
    sessionId,
    isOpen,
    onClose,
    autoCloseSeconds = 5,
}: LeaderboardModalProps) {
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [countdown, setCountdown] = useState(autoCloseSeconds);

    useEffect(() => {
        if (!isOpen) return;

        // Fetch leaderboard
        const fetchLeaderboard = async () => {
            try {
                const response = await fetch(
                    `http://localhost:3000/api/leaderboard/${sessionId}`
                );
                const data = await response.json();
                setLeaderboard(data.leaderboard || []);
            } catch (error) {
                console.error("Failed to fetch leaderboard:", error);
            }
        };

        fetchLeaderboard();
        setCountdown(autoCloseSeconds);

        // Auto-close countdown
        const interval = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    onClose();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [isOpen, sessionId, autoCloseSeconds, onClose]);

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-white rounded-lg shadow-2xl max-w-md w-full p-6"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                            🏆 Leaderboard
                        </h2>
                        <div className="flex items-center gap-3">
                            <span className="text-sm text-gray-500">
                                Closing in {countdown}s
                            </span>
                            <button
                                onClick={onClose}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Leaderboard */}
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                        {leaderboard.length === 0 ? (
                            <div className="text-center text-gray-500 py-8">
                                No scores yet
                            </div>
                        ) : (
                            leaderboard.map((entry, index) => {
                                const rank = index + 1;
                                const medal =
                                    rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : "";

                                return (
                                    <motion.div
                                        key={entry.userId}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                        className={`flex items-center justify-between p-3 rounded-lg ${rank <= 3
                                                ? "bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200"
                                                : "bg-gray-50"
                                            }`}
                                    >
                                        <div className="flex items-center gap-3 flex-1">
                                            <span className="font-bold text-xl w-10">
                                                {medal || `#${rank}`}
                                            </span>
                                            <div className="flex-1">
                                                <div className="font-semibold">
                                                    {entry.name.split("@")[0]}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {entry.correctAnswers}/{entry.totalAnswers} correct
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-bold text-2xl text-gray-900">
                                                {entry.score}
                                            </div>
                                            <div className="text-xs text-gray-500">points</div>
                                        </div>
                                    </motion.div>
                                );
                            })
                        )}
                    </div>

                    {/* Footer */}
                    <div className="mt-4 pt-4 border-t text-center">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                        >
                            Continue
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
