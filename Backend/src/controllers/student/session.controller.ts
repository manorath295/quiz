// src/controllers/student/session.controller.ts
import type { Response, NextFunction } from "express";
import type { AuthRequest } from "@/middleware/auth.middleware.js";
import * as sessionService from "@/services/student/session.service.js";

export async function joinByCode(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { code } = req.body as { code?: string };

    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    if (!code) {
      return res.status(400).json({ message: "Code is required" });
    }

    const data = await sessionService.joinByCode(req.user.id, code.trim());
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getCurrentQuestion(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { sessionId } = req.params;

    const data = await sessionService.getCurrentQuestion(sessionId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function submitAnswer(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { sessionId } = req.params;
    const { questionId, optionId, timeSpent } = req.body as {
      questionId?: string;
      optionId?: string | null;
      timeSpent?: number;
    };

    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    if (!questionId) {
      return res.status(400).json({ message: "questionId is required" });
    }

    const answer = await sessionService.submitAnswer(
      sessionId,
      req.user.id,
      questionId,
      optionId ?? null,
      timeSpent
    );

    res.status(201).json(answer);
  } catch (err) {
    next(err);
  }
}

export async function getSummary(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { sessionId } = req.params;

    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const summary = await sessionService.getSummary(sessionId, req.user.id);
    res.json(summary);
  } catch (err) {
    next(err);
  }
}
