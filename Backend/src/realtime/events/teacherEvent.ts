import prisma from "@/config/prisma.js";
import { redis } from "@/config/redis.js";
import type { Server, Socket } from "socket.io";


export function registerTeacherEvents(io: Server, socket: Socket) {
  // Teacher broadcasts a message to all students in the session
  socket.on("teacher_broadcast", (data) => {
    const { sessionId, message } = data;
    io.to(sessionId).emit("session_event", {
      type: "broadcast",
      data: { message },
    });
  });

  // Teacher sets current question
  socket.on("set_current_question", async (data) => {
    const { sessionId, questionId } = data;

    // Update DB
    await prisma.quizSession.update({
      where: { id: sessionId },
      data: {
        currentQuestionId: questionId,
        currentQuestionStartTime: new Date(),
      },
    });

    // store in Redis
    await redis.set(
      `session:${sessionId}:current_question`,
      questionId
    );

    // notify all students
    io.to(sessionId).emit("session_event", {
      type: "current_question_changed",
      data: { questionId },
    });
  });

  // Teacher ends the quiz
  socket.on("end_session", async (data) => {
    const { sessionId } = data;

    // remove active question
    await redis.del(`session:${sessionId}:current_question`);

    io.to(sessionId).emit("session_event", {
      type: "session_ended",
      data: { sessionId },
    });
  });
}
