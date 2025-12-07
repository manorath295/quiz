import { redis } from "@/config/redis.js";
import type { Server, Socket } from "socket.io";


export function registerStudentEvents(io: Server, socket: Socket) {
  // Student joins a session (socket room)
  socket.on("join_session", async ({ sessionId, userId }) => {
    socket.join(sessionId);

    // Send confirmation
    socket.emit("session_event", {
      type: "joined",
      data: { sessionId, userId },
    });
  });

  // Student requests latest answer counts manually (optional)
  socket.on("request_answer_counts", async ({ sessionId, questionId }) => {
    const redisKey = `session:${sessionId}:question:${questionId}:counts`;

    const counts = await redis.hgetall(redisKey);

    socket.emit("session_event", {
      type: "answer_counts",
      data: { questionId, counts },
    });
  });

  // Student wants leaderboard refresh
  socket.on("request_leaderboard", async ({ sessionId }) => {
    // (You would fetch from DB)
    // For now, we just broadcast placeholder
    io.to(sessionId).emit("session_event", {
      type: "leaderboard_updated",
      data: { leaderboard: [] },
    });
  });
}
