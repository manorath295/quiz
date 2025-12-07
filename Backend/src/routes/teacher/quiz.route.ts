import { Router } from "express";
import { requireAuth } from "@/middleware/auth.middleware.js";
import { requireRole } from "@/middleware/role.middleware.js";
import * as quizController from "@/controllers/teacher/quiz.controller.js";

const router = Router();

// POST /api/teacher/quizzes  (create quiz)
router.post(
  "/quizzes",
  requireAuth,
  requireRole("teacher"),
  quizController.createQuiz
);

// GET /api/teacher/quizzes  (list teacher's quizzes)
router.get(
  "/quizzes",
  requireAuth,
  requireRole("teacher"),
  quizController.getMyQuizzes
);

// GET /api/teacher/quizzes/:quizId  (quiz detail + questions)
router.get(
  "/quizzes/:quizId",
  requireAuth,
  requireRole("teacher"),
  quizController.getQuizById
);

// POST /api/teacher/quizzes/:quizId/questions  (add question + options)
router.post(
  "/quizzes/:quizId/questions",
  requireAuth,
  requireRole("teacher"),
  quizController.addQuestionWithOptions
);

export default router;
