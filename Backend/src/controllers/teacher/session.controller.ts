// src/controllers/teacher/session.controller.ts
import type { Response, NextFunction } from "express";
import type { AuthRequest } from "@/middleware/auth.middleware.js";
import * as sessionService from "@/services/teacher/session.service.js";

export async function startSession(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { quizId } = req.params;

    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const session = await sessionService.startSession(quizId, req.user.id);
    res.status(201).json(session);
  } catch (err) {
    next(err);
  }
}

export async function endSession(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { sessionId } = req.params;

    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const session = await sessionService.endSession(sessionId, req.user.id);
    res.json(session);
  } catch (err) {
    next(err);
  }
}

export async function getAnalytics(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { sessionId } = req.params;

    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const data = await sessionService.getSessionAnalytics(
      sessionId,
      req.user.id
    );
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getLeaderboard(
  req:AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { sessionId } = req.params;
    const data = await sessionService.getSessionLeaderboard(sessionId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}
