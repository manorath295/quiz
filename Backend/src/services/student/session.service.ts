// src/services/student/session.service.ts
import prisma from "@/config/prisma.js";
import { redis } from "@/config/redis.js";
import { LeaderboardService } from "../leaderboard.service.js";
export async function joinByCode(studentId: string, code: string) {
  const session = await prisma.quizSession.findFirst({
    where: {
      code,
      status: "live",
    },
    include: {
      quiz: {
        include: {
          questions: {
            include: {
              options: true,
            },
          },
        },
      },
    },
  });

  if (!session) {
    const err = new Error("No active session found for this code");
    // @ts-ignore
    err.status = 404;
    throw err;
  }

  return {
    session: {
      id: session.id,
      code: session.code,
      status: session.status,
    },
    quiz: {
      id: session.quiz.id,
      title: session.quiz.title,
      questions: session.quiz.questions,
    },
  };
}

export async function getCurrentQuestion(sessionId: string) {
  // For now: return full quiz with questions.
  // Later you can add Redis or field for current question.
  const session = await prisma.quizSession.findUnique({
    where: { id: sessionId },
    include: {
      quiz: {
        include: {
          questions: {
            include: {
              options: true,
            },
          },
        },
      },
    },
  });

  if (!session) {
    const err = new Error("Session not found");
    // @ts-ignore
    err.status = 404;
    throw err;
  }

  return {
    session: {
      id: session.id,
      status: session.status,
      code: session.code,
      currentQuestionId: session.currentQuestionId,
      currentQuestionStartTime: session.currentQuestionStartTime,
    },
    quiz: {
      id: session.quiz.id,
      title: session.quiz.title,
      questions: session.quiz.questions,
    },
  };
}

export async function submitAnswer(
  sessionId: string,
  studentId: string,
  questionId: string,
  optionId: string | null,
  timeSpent?: number
) {
  const session = await prisma.quizSession.findUnique({
    where: { id: sessionId },
    include: {
      quiz: {
        include: {
          questions: {
            include: { options: true },
          },
        },
      },
    },
  });

  if (!session) {
    const err = new Error("Session not found");
    (err as any).status = 404;
    throw err;
  }

  if (session.status !== "live") {
    const err = new Error("Session is not accepting answers");
    (err as any).status = 400;
    throw err;
  }

  const question = session.quiz.questions.find((q) => q.id === questionId);
  if (!question) {
    const err = new Error("Question not part of this quiz");
    (err as any).status = 400;
    throw err;
  }

  let chosenOption = null;
  let isCorrect = false;
  if (optionId) {
    chosenOption = question.options.find((o) => o.id === optionId);
    if (!chosenOption) {
      const err = new Error("Option not part of this question");
      (err as any).status = 400;
      throw err;
    }
    isCorrect = chosenOption.isCorrect;
  }

  // Calculate points based on time spent
  let pointsEarned = 0;
  if (isCorrect && timeSpent !== undefined) {
    const timeLimit = (question as any).timeLimit || 30;
    const basePoints = (question as any).points || 100;

    // Simple formula: full points if answered quickly, reduced for slower answers
    if (timeSpent <= timeLimit) {
      const ratio = timeSpent / timeLimit;
      pointsEarned = Math.round(basePoints * (1 - ratio * 0.5)); // 50-100% of points
    } else {
      pointsEarned = Math.round(basePoints * 0.5); // 50% for late answers
    }
  }

  const countsKey = `session:${sessionId}:question:${questionId}:counts`;

  // 🔁 Check if this student already answered this question
  const existing = await prisma.answer.findFirst({
    where: {
      sessionId,
      studentId,
      questionId,
    },
  });

  if (existing) {
    // Decrement old count in Redis
    const oldField = existing.optionId ?? "no_answer";
    await redis.hincrby(countsKey, oldField, -1);

    // Update answer
    const updated = await prisma.answer.update({
      where: { id: existing.id },
      data: {
        optionId: chosenOption ? chosenOption.id : null,
        timeSpent,
        pointsEarned,
        isCorrect,
      },
      include: {
        option: true,
        question: true,
      },
    });

    // Increment new count
    const newField = chosenOption ? chosenOption.id : "no_answer";
    await redis.hincrby(countsKey, newField, 1);

    // Update leaderboard
    const user = await prisma.user.findUnique({ where: { id: studentId } });
    if (user) {
      await LeaderboardService.updateScore(
        sessionId,
        studentId,
        user.email,
        pointsEarned,
        isCorrect
      );
    }

    return updated;
  }

  // First time answer
  const answer = await prisma.answer.create({
    data: {
      sessionId,
      studentId,
      questionId,
      optionId: chosenOption ? chosenOption.id : null,
      timeSpent,
      pointsEarned,
      isCorrect,
    },
    include: {
      option: true,
      question: true,
    },
  });

  const field = chosenOption ? chosenOption.id : "no_answer";
  await redis.hincrby(countsKey, field, 1);

  // Update leaderboard
  const user = await prisma.user.findUnique({ where: { id: studentId } });
  if (user) {
    await LeaderboardService.updateScore(
      sessionId,
      studentId,
      user.email, // or user.name if you have it
      pointsEarned,
      isCorrect
    );
  }

  return answer;
}

export async function getSummary(sessionId: string, studentId: string) {
  const session = await prisma.quizSession.findUnique({
    where: { id: sessionId },
    include: {
      quiz: true,
      answers: {
        where: { studentId },
        include: {
          option: true,
          question: true,
        },
      },
    },
  });

  if (!session) {
    const err = new Error("Session not found");
    // @ts-ignore
    err.status = 404;
    throw err;
  }

  const totalAnswered = session.answers.length;
  const correct = session.answers.filter(
    // @type-ignore 
    (a) => a.option && a.option.isCorrect
  ).length;

  return {
    session: {
      id: session.id,
      code: session.code,
      status: session.status,
    },
    quiz: {
      id: session.quiz.id,
      title: session.quiz.title,
    },
    answers: session.answers.map((a) => ({
      id: a.id,
      questionId: a.questionId,
      questionText: a.question?.text,
      optionId: a.optionId,
      optionText: a.option?.text,
      isCorrect: a.option?.isCorrect ?? false,
      createdAt: a.createdAt,
    })),
    stats: {
      totalAnswered,
      correct,
    },
  };
}
