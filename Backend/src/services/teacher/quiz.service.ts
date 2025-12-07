import prisma from "@/config/prisma.js";

export async function createQuiz(teacherId: string, title: string) {
  return prisma.quiz.create({
    data: {
      title,
      teacherId,
    },
  });
}

export async function getQuizzesByTeacher(teacherId: string) {
  return prisma.quiz.findMany({
    where: { teacherId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getQuizWithQuestions(quizId: string) {
  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    include: {
      questions: {
        include: {
          options: true,
        },
      },
    },
  });

  if (!quiz) return null;

  const activeSession = await prisma.quizSession.findFirst({
    where: {
      quizId,
      status: { in: ["waiting", "live"] },
    },
  });

  return { ...quiz, activeSession };
}

export async function addQuestion(
  quizId: string,
  text: string,
  options: { text: string; isCorrect: boolean }[]
) {
  return prisma.question.create({
    data: {
      text,
      quizId,
      options: {
        create: options,
      },
    },
    include: {
      options: true,
    },
  });
}
