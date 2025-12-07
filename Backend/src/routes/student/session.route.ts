import { Router } from "express";
import { requireAuth } from "@/middleware/auth.middleware.js";
import { requireRole } from "@/middleware/role.middleware.js";
import * as studentSessionController from "@/controllers/student/session.controller.js";

const router = Router();

// POST /api/student/join
router.post(
  "/join",
  requireAuth,
  requireRole("student"),
  studentSessionController.joinByCode
);

// GET /api/student/sessions/:sessionId/current-question
router.get(
  "/sessions/:sessionId/current-question",
  requireAuth,
  requireRole("student"),
  studentSessionController.getCurrentQuestion
);

// POST /api/student/sessions/:sessionId/answer
router.post(
  "/sessions/:sessionId/answer",
  requireAuth,
  requireRole("student"),
  studentSessionController.submitAnswer
);

// GET /api/student/sessions/:sessionId/summary
router.get(
  "/sessions/:sessionId/summary",
  requireAuth,
  requireRole("student"),
  studentSessionController.getSummary
);

export default router;
