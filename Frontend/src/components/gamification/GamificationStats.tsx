import { Trophy, Flame, Star } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface GamificationStatsProps {
    totalPoints: number;
    streak: number;
    level: number;
    badges: string[];
    className?: string;
}

export function GamificationStats({
    totalPoints,
    streak,
    level,
    badges,
    className,
}: GamificationStatsProps) {
    return (
        <div className={cn("grid grid-cols-2 sm:grid-cols-4 gap-4", className)}>
            {/* Total Points */}
            <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-gradient-to-br from-yellow-50 to-yellow-100 border border-yellow-300 rounded-lg p-4 text-center"
            >
                <Trophy className="w-6 h-6 mx-auto mb-2 text-yellow-600" />
                <p className="text-2xl font-bold text-yellow-900">{totalPoints}</p>
                <p className="text-xs text-yellow-700">Total Points</p>
            </motion.div>

            {/* Streak */}
            <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-300 rounded-lg p-4 text-center"
            >
                <Flame className="w-6 h-6 mx-auto mb-2 text-orange-600" />
                <p className="text-2xl font-bold text-orange-900">{streak}</p>
                <p className="text-xs text-orange-700">Day Streak</p>
            </motion.div>

            {/* Level */}
            <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-300 rounded-lg p-4 text-center"
            >
                <Star className="w-6 h-6 mx-auto mb-2 text-purple-600" />
                <p className="text-2xl font-bold text-purple-900">{level}</p>
                <p className="text-xs text-purple-700">Level</p>
            </motion.div>

            {/* Badges */}
            <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-300 rounded-lg p-4 text-center"
            >
                <div className="text-2xl mb-2">🏅</div>
                <p className="text-2xl font-bold text-blue-900">{badges.length}</p>
                <p className="text-xs text-blue-700">Badges</p>
            </motion.div>
        </div>
    );
}
