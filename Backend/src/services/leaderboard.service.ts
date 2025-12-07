import { redis } from "../config/redis";

interface LeaderboardEntry {
    userId: string;
    name: string;
    score: number;
    correctAnswers: number;
    totalAnswers: number;
}

export class LeaderboardService {
    /**
     * Update student score in leaderboard
     */
    static async updateScore(
        sessionId: string,
        userId: string,
        userName: string,
        pointsEarned: number,
        isCorrect: boolean
    ): Promise<void> {
        const key = `leaderboard:${sessionId}`;

        // Get current data
        const currentData = await redis.hget(key, userId);
        let entry: LeaderboardEntry;

        if (currentData) {
            entry = JSON.parse(currentData);
            entry.score += pointsEarned;
            entry.totalAnswers += 1;
            if (isCorrect) entry.correctAnswers += 1;
        } else {
            entry = {
                userId,
                name: userName,
                score: pointsEarned,
                correctAnswers: isCorrect ? 1 : 0,
                totalAnswers: 1,
            };
        }

        // Save updated entry
        await redis.hset(key, userId, JSON.stringify(entry));

        // Set expiry (24 hours)
        await redis.expire(key, 86400);
    }

    /**
     * Get leaderboard for a session
     */
    static async getLeaderboard(sessionId: string): Promise<LeaderboardEntry[]> {
        const key = `leaderboard:${sessionId}`;
        const data = await redis.hgetall(key);

        if (!data) return [];

        const entries: LeaderboardEntry[] = Object.values(data).map((json) =>
            JSON.parse(json as string)
        );

        // Sort by score descending
        return entries.sort((a, b) => b.score - a.score);
    }

    /**
     * Clear leaderboard for a session
     */
    static async clearLeaderboard(sessionId: string): Promise<void> {
        const key = `leaderboard:${sessionId}`;
        await redis.del(key);
    }

    /**
     * Get student rank in leaderboard
     */
    static async getStudentRank(
        sessionId: string,
        userId: string
    ): Promise<number | null> {
        const leaderboard = await this.getLeaderboard(sessionId);
        const index = leaderboard.findIndex((entry) => entry.userId === userId);
        return index === -1 ? null : index + 1;
    }
}
