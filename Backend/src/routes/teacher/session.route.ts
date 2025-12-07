import { Router } from "express";
import { requireAuth } from "@/middleware/auth.middleware.js";
import { requireRole } from "@/middleware/role.middleware.js";
import * as sessionController from "@/controllers/teacher/session.controller.js";

const router = Router();

// POST /api/teacher/quizzes/:quizId/sessions  (start new session)
router.post(
  "/quizzes/:quizId/sessions",
  requireAuth,
  requireRole("teacher"),
  sessionController.startSession
);

// PATCH /api/teacher/sessions/:sessionId/end  (end session)
router.patch(
  "/sessions/:sessionId/end",
  requireAuth,
  requireRole("teacher"),
  sessionController.endSession
);

// GET /api/teacher/sessions/:sessionId/analytics
router.get(
  "/sessions/:sessionId/analytics",
  requireAuth,
  requireRole("teacher"),
  sessionController.getAnalytics
);
router.get(
  "/sessions/:sessionId/leaderboard",
  requireAuth,
  requireRole("teacher"),
  sessionController.getLeaderboard
);
export default router;
