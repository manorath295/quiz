
// src/index.ts
import express from "express";
import cors from "cors";
import http from "http";
import { Server as SocketIOServer } from "socket.io";

import { ENV } from "@/config/env.js";
// import healthRouter from "@/routes/health.route.js";
import authRouter from "@/routes/auth.route.js";
import teacherQuizRouter from "@/routes/teacher/quiz.route.js";
import teacherSessionRouter from "@/routes/teacher/session.route.js";
import studentSessionRouter from "@/routes/student/session.route.js";
import leaderboardRouter from "@/routes/leaderboard.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { setupSocketServer } from "./realtime/sockerServer.js";


const app = express();

// HTTP middleware
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());

// Routes

app.use("/api/auth", authRouter);
app.use("/api/teacher", teacherQuizRouter);
app.use("/api/teacher", teacherSessionRouter);
app.use("/api/student", studentSessionRouter);
app.use("/api/leaderboard", leaderboardRouter);

app.get("/", (req, res) => {
  res.json({ message: "Quiz Backend API 🚀" });
});

// Error handler
app.use(errorHandler);

// Create HTTP server + WebSocket server
const server = http.createServer(app);

const io = new SocketIOServer(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PATCH"],
    credentials: true,
  },
});

setupSocketServer(io);

// Start server
server.listen(ENV.PORT, () => {
  console.log(`Server running on http://localhost:${ENV.PORT}`);
});
