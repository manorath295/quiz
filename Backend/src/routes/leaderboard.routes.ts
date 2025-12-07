import { Router } from "express";
import { LeaderboardService } from "../services/leaderboard.service.js";

const router = Router();

/**
 * GET /api/leaderboard/:sessionId
 * Get leaderboard for a session
 */
router.get("/:sessionId", async (req, res, next) => {
    try {
        const { sessionId } = req.params;
        const leaderboard = await LeaderboardService.getLeaderboard(sessionId);
        res.json({ leaderboard });
    } catch (err) {
        next(err);
    }
});

/**
 * GET /api/leaderboard/:sessionId/rank/:userId
 * Get student's rank in leaderboard
 */
router.get("/:sessionId/rank/:userId", async (req, res, next) => {
    try {
        const { sessionId, userId } = req.params;
        const rank = await LeaderboardService.getStudentRank(sessionId, userId);
        res.json({ rank });
    } catch (err) {
        next(err);
    }
});

export default router;
