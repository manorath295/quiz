import type { Response, NextFunction } from "express";
import type { AuthRequest } from "@/middleware/auth.middleware.js";
import * as quizService from "@/services/teacher/quiz.service.js";

export async function createQuiz(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { title } = req.body as { title?: string };

    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    const quiz = await quizService.createQuiz(req.user.id, title);

    res.status(201).json(quiz);
  } catch (err) {
    next(err);
  }
}

export async function getMyQuizzes(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const quizzes = await quizService.getQuizzesByTeacher(req.user.id);
    res.json(quizzes);
  } catch (err) {
    next(err);
  }
}

export async function getQuizById(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { quizId } = req.params;
    const quiz = await quizService.getQuizWithQuestions(quizId);
    res.json(quiz);
  } catch (err) {
    next(err);
  }
}

export async function addQuestionWithOptions(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { quizId } = req.params;
    const { text, options } = req.body as {
      text?: string;
      options?: { text: string; isCorrect: boolean }[];
    };

    if (!text || !options || options.length === 0) {
      return res.status(400).json({ message: "Question text and options required" });
    }

    const question = await quizService.addQuestion(quizId, text, options);
    res.status(201).json(question);
  } catch (err) {
    next(err);
  }
}
