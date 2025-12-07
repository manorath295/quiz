// src/services/teacher/session.service.ts
import prisma from "@/config/prisma.js";

function generateSessionCode(length = 6): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < length; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function startSession(quizId: string, teacherId: string) {
  // Ensure quiz belongs to this teacher
  const quiz = await prisma.quiz.findFirst({
    where: {
      id: quizId,
      teacherId,
    },
  });

  if (!quiz) {
    const err = new Error("Quiz not found or not owned by teacher");
    // @ts-ignore
    err.status = 404;
    throw err;
  }

  const code = generateSessionCode();

  const session = await prisma.quizSession.create({
    data: {
      quizId: quiz.id,
      code,
      status: "live",
      startedAt: new Date(),
    },
  });

  return session;
}

export async function endSession(sessionId: string, teacherId: string) {
  const session = await prisma.quizSession.findFirst({
    where: {
      id: sessionId,
      quiz: {
        teacherId,
      },
    },
  });

  if (!session) {
    const err = new Error("Session not found or not owned by teacher");
    // @ts-ignore
    err.status = 404;
    throw err;
  }

  if (session.status === "ended") {
    return session;
  }

  const updated = await prisma.quizSession.update({
    where: { id: sessionId },
    data: {
      status: "ended",
      endedAt: new Date(),
    },
  });

  return updated;
}

export async function getSessionAnalytics(sessionId: string, teacherId: string) {
  const session = await prisma.quizSession.findFirst({
    where: {
      id: sessionId,
      quiz: {
        teacherId,
      },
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
      answers: {
        include: {
          option: true,
          question: true,
        },
      },
    },
  });

  if (!session) {
    const err = new Error("Session not found or not owned by teacher");
    // @ts-ignore
    err.status = 404;
    throw err;
  }

  // Simple analytics: per-question counts + correct counts
  const questionStats = session.quiz.questions.map((q) => {
    const answersForQuestion = session.answers.filter(
      (a) => a.questionId === q.id
    );

    const totalAnswers = answersForQuestion.length;
    const correctAnswers = answersForQuestion.filter(
      (a) => a.option && a.option.isCorrect
    ).length;

    return {
      questionId: q.id,
      text: q.text,
      totalAnswers,
      correctAnswers,
      options: q.options.map((opt) => {
        const count = answersForQuestion.filter(
          (a) => a.optionId === opt.id
        ).length;
        return {
          optionId: opt.id,
          text: opt.text,
          isCorrect: opt.isCorrect,
          count,
        };
      }),
    };
  });

  return {
    session: {
      id: session.id,
      code: session.code,
      status: session.status,
      startedAt: session.startedAt,
      endedAt: session.endedAt,
    },
    quiz: {
      id: session.quiz.id,
      title: session.quiz.title,
    },
    questionStats,
  };
}

export async function getSessionLeaderboard(sessionId: string) {
  const answers = await prisma.answer.findMany({
    where: { sessionId },
    include: {
      option: true,
    },
  });

  const map: Record<
    string,
    {
      studentId: string;
      total: number;
      correct: number;
    }
  > = {};

  for (const ans of answers) {
    const studentId = ans.studentId;
    if (!map[studentId]) {
      map[studentId] = { studentId, total: 0, correct: 0 };
    }
    map[studentId].total += 1;
    if (ans.option?.isCorrect) {
      map[studentId].correct += 1;
    }
  }

  return Object.values(map).sort(
    (a, b) => b.correct - a.correct || b.total - a.total
  );
}
