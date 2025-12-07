// src/realtime/socketServer.ts
import type { Server } from "socket.io";
import { redis } from "@/config/redis.js";

type SessionEvent = {
  type: string;
  data?: any;
};

export function setupSocketServer(io: Server) {
  io.on("connection", (socket) => {
    console.log("🔌 Client connected:", socket.id);

    // Student / teacher joins a session room
    socket.on("join_session", (sessionId: string) => {
      if (!sessionId) return;
      console.log(`Socket ${socket.id} joined session ${sessionId}`);
      socket.join(`session:${sessionId}`);
    }); 

    // Optional: leave room
    socket.on("leave_session", (sessionId: string) => {
      if (!sessionId) return;
      console.log(`Socket ${socket.id} left session ${sessionId}`);
      socket.leave(`session:${sessionId}`);
    });

    // Teacher sets current question (by questionId)
    socket.on(
      "set_current_question",
      async (payload: { sessionId: string; questionId: string }) => {
        const { sessionId, questionId } = payload;
        if (!sessionId || !questionId) return;

        const room = `session:${sessionId}`;
        const key = `session:${sessionId}:current_question`;

        // Store in Redis
        await redis.set(key, questionId);

        // Broadcast event to room
        const event: SessionEvent = {
          type: "current_question_changed",
          data: { questionId },
        };
        io.to(room).emit("session_event", event);
      }
    );
    socket.on("end_session", async (data) => {
      const { sessionId } = data;
  
      // remove active question
      await redis.del(`session:${sessionId}:current_question`);
  
      io.to(sessionId).emit("session_event", {
        type: "session_ended",
        data: { sessionId },
      });
    });
    // Generic teacher broadcast (demo)
    socket.on(
      "teacher_broadcast",
      (payload: { sessionId: string; type: string; data?: any }) => {
        const { sessionId, type, data } = payload;
        if (!sessionId || !type) return;

        const room = `session:${sessionId}`;
        const event: SessionEvent = { type, data };
        io.to(room).emit("session_event", event);
      }
    );

    socket.on("disconnect", () => {
      console.log("🔌 Client disconnected:", socket.id);
    });
  });
}
