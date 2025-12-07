import { createBrowserRouter } from "react-router-dom";
import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";
import TeacherLayout from "@/pages/teacher/TeacherLayout";
import DashboardPage from "@/pages/teacher/DashboardPage";
import QuizDetailPage from "@/pages/teacher/QuizDetailPage";
import SessionAnalyticsPage from "@/pages/teacher/SessionAnalyticsPage";
import StudentLayout from "@/pages/student/StudentLayout";
import JoinPage from "@/pages/student/JoinPage";
import SessionPage from "@/pages/student/SessionPage";
import SummaryPage from "@/pages/student/SummaryPage";
import ProtectedRoute from "@/components/common/ProtectedRoute";
import LandingPage from "@/pages/LandingPages";


// ... other imports

export const router = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
  {
    path: "/teacher",
    element: (
      <ProtectedRoute allowedRole="teacher">
        <TeacherLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "quizzes/:quizId", element: <QuizDetailPage /> },
      { path: "sessions/:sessionId/analytics", element: <SessionAnalyticsPage /> },
    ],
  },
  {
    path: "/student",
    element: (
      <ProtectedRoute allowedRole="student">
        <StudentLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <JoinPage /> },
      { path: "sessions/:sessionId", element: <SessionPage /> },
      { path: "sessions/:sessionId/summary", element: <SummaryPage /> },
    ],
  },
]);
