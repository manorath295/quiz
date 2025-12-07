// src/hooks/useQuizSocket.ts
import { useEffect } from "react";
import { socket } from "@/lib/socket";

export type SessionEvent = {
  type: string;
  data?: any;
};

export function useQuizSocket(
  sessionId: string | null,
  onEvent?: (event: SessionEvent) => void
) {
  useEffect(() => {
    if (!sessionId) return;

    if (!socket.connected) {
      socket.connect();
    }

    // Join the specific session room
    socket.emit("join_session", sessionId);

    const handler = (event: SessionEvent) => {
      // console.log("🔔 session_event", event);
      onEvent?.(event);
    };

    socket.on("session_event", handler);

    return () => {
      socket.off("session_event", handler);
      socket.emit("leave_session", sessionId);
    };
  }, [sessionId, onEvent]);

  function sendTeacherEvent(type: string, data?: any) {
    if (!sessionId) return;
    socket.emit("teacher_broadcast", { sessionId, type, data });
  }

  function setCurrentQuestion(questionId: string) {
    if (!sessionId) return;
    socket.emit("set_current_question", { sessionId, questionId });
  }

  return { sendTeacherEvent, setCurrentQuestion };
}
