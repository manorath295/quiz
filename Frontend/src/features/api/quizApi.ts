import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// Token helper (same as backend auth)
const TOKEN_KEY = "quiz_access_token";
const getToken = () => {
  if (typeof localStorage === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
};

// ===== Types =====

export interface Quiz {
  id: string;
  title: string;
  createdAt: string;
}
export interface LeaderboardEntry {
  studentId: string;
  total: number;
  correct: number;
}
export interface Option {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface Question {
  id: string;
  text: string;
  options: Option[];
}

export interface QuizDetail {
  id: string;
  title: string;
  questions: Question[];
  activeSession?: {
    id: string;
    code: string;
    status: string;
  } | null;
}

// Teacher session analytics types
export interface SessionAnalyticsOptionStat {
  optionId: string;
  text: string;
  isCorrect: boolean;
  count: number;
}

export interface SessionAnalyticsQuestionStat {
  questionId: string;
  text: string;
  totalAnswers: number;
  correctAnswers: number;
  options: SessionAnalyticsOptionStat[];
}

export interface SessionAnalyticsResponse {
  session: {
    id: string;
    code: string;
    status: string;
    startedAt: string | null;
    endedAt: string | null;
  };
  quiz: {
    id: string;
    title: string;
  };
  questionStats: SessionAnalyticsQuestionStat[];
}

// Student types
export interface JoinResponse {
  session: {
    id: string;
    code: string;
    status: string;
  };
  quiz: {
    id: string;
    title: string;
  };
}

export interface StudentSessionResponse {
  session: {
    id: string;
    status: string;
    code: string;
    currentQuestionId?: string | null;
    currentQuestionStartTime?: string | null;
  };
  quiz: {
    id: string;
    title: string;
    questions: Question[];
  };
}

export interface StudentSummaryAnswer {
  id: string;
  questionId: string;
  questionText?: string;
  optionId: string | null;
  optionText?: string;
  isCorrect: boolean;
  createdAt: string;
}

export interface StudentSummaryResponse {
  session: {
    id: string;
    code: string;
    status: string;
  };
  quiz: {
    id: string;
    title: string;
  };
  answers: StudentSummaryAnswer[];
  stats: {
    totalAnswered: number;
    correct: number;
  };
}

// ===== API =====

export const quizApi = createApi({
  reducerPath: "quizApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "http://localhost:3000/api",
    prepareHeaders: (headers) => {
      const token = getToken();
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      headers.set("Content-Type", "application/json");
      return headers;
    },
  }),
  tagTypes: ["Quiz", "QuizDetail", "Session", "StudentSession", "StudentSummary"],
  endpoints: (builder) => ({
    // ---------- TEACHER: Quizzes ----------
    getTeacherQuizzes: builder.query<Quiz[], void>({
      query: () => "/teacher/quizzes",
      providesTags: (result) =>
        result
          ? [
            ...result.map((q) => ({ type: "Quiz" as const, id: q.id })),
            { type: "Quiz" as const, id: "LIST" },
          ]
          : [{ type: "Quiz", id: "LIST" }],
    }),
    getSessionLeaderboard: builder.query<LeaderboardEntry[], string>({
      query: (sessionId) => `/teacher/sessions/${sessionId}/leaderboard`,
    }),

    getQuizById: builder.query<QuizDetail, string>({
      query: (quizId) => `/teacher/quizzes/${quizId}`,
      providesTags: (_result, _error, quizId) => [
        { type: "QuizDetail", id: quizId },
      ],
    }),

    createQuiz: builder.mutation<Quiz, { title: string }>({
      query: ({ title }) => ({
        url: "/teacher/quizzes",
        method: "POST",
        body: { title },
      }),
      invalidatesTags: [{ type: "Quiz", id: "LIST" }],
    }),

    addQuestion: builder.mutation<
      Question,
      { quizId: string; text: string; options: { text: string; isCorrect: boolean }[] }
    >({
      query: ({ quizId, ...body }) => ({
        url: `/teacher/quizzes/${quizId}/questions`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { quizId }) => [
        { type: "QuizDetail", id: quizId },
      ],
    }),

    // ---------- TEACHER: Sessions ----------
    startSession: builder.mutation<
      { id: string; code: string; status: string; quizId: string },
      { quizId: string }
    >({
      query: ({ quizId }) => ({
        url: `/teacher/quizzes/${quizId}/sessions`,
        method: "POST",
      }),
      invalidatesTags: [{ type: "Session", id: "LIST" }],
    }),

    endSession: builder.mutation<
      { id: string; status: string; endedAt: string | null },
      { sessionId: string }
    >({
      query: ({ sessionId }) => ({
        url: `/teacher/sessions/${sessionId}/end`,
        method: "PATCH",
      }),
      invalidatesTags: (_result, _error, { sessionId }) => [
        { type: "Session", id: sessionId },
      ],
    }),

    getSessionAnalytics: builder.query<SessionAnalyticsResponse, string>({
      query: (sessionId) => `/teacher/sessions/${sessionId}/analytics`,
      providesTags: (_result, _error, sessionId) => [
        { type: "Session", id: sessionId },
      ],
    }),

    // ---------- STUDENT: Join + Session + Summary ----------
    joinSession: builder.mutation<JoinResponse, { code: string }>({
      query: ({ code }) => ({
        url: "/student/join",
        method: "POST",
        body: { code },
      }),
      invalidatesTags: [{ type: "StudentSession", id: "LIST" }],
    }),

    getStudentSession: builder.query<StudentSessionResponse, string>({
      query: (sessionId) => `/student/sessions/${sessionId}/current-question`,
      providesTags: (_result, _error, sessionId) => [
        { type: "StudentSession", id: sessionId },
      ],
    }),

    submitAnswer: builder.mutation<
      any,
      { sessionId: string; questionId: string; optionId: string | null; timeSpent: number }
    >({
      query: ({ sessionId, ...body }) => ({
        url: `/student/sessions/${sessionId}/answer`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { sessionId }) => [
        { type: "StudentSession", id: sessionId },
        { type: "StudentSummary", id: sessionId },
      ],
    }),

    getStudentSummary: builder.query<StudentSummaryResponse, string>({
      query: (sessionId) => `/student/sessions/${sessionId}/summary`,
      providesTags: (_result, _error, sessionId) => [
        { type: "StudentSummary", id: sessionId },
      ],
    }),
  }),
});

export const {
  // teacher
  useGetTeacherQuizzesQuery,
  useGetQuizByIdQuery,
  useCreateQuizMutation,
  useAddQuestionMutation,
  useStartSessionMutation,
  useEndSessionMutation,
  useGetSessionAnalyticsQuery,
  // student
  useJoinSessionMutation,
  useGetStudentSessionQuery,
  useSubmitAnswerMutation,
  useGetStudentSummaryQuery,
  useGetSessionLeaderboardQuery,
} = quizApi;
