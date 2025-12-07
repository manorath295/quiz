// src/index.ts
import express from "express";
import cors from "cors";

import { ENV } from "@/config/env.js";
// import healthRouter from "@/routes/health.route.js";
import authRouter from "@/routes/auth.route.js";
import teacherQuizRouter from "@/routes/teacher/quiz.route.js";
import teacherSessionRouter from "@/routes/teacher/session.route.js";
import studentSessionRouter from "@/routes/student/session.route.js";
import { errorHandler } from "./middleware/errotHandler.js";


const app = express();

app.use(cors());
app.use(express.json());

// Public
// app.use("/api", healthRouter);
app.use("/api/auth", authRouter);

// Teacher routes
app.use("/api/teacher", teacherQuizRouter);
app.use("/api/teacher", teacherSessionRouter);

// Student routes
app.use("/api/student", studentSessionRouter);

app.get("/", (req, res) => {
  res.json({ message: "Quiz Backend API 🚀" });
});

// Global error handler (last)
app.use(errorHandler);

app.listen(ENV.PORT, () => {
  console.log(`Server running on http://localhost:${ENV.PORT}`);
});
