const TOKEN_KEY = "quiz_access_token";
const ROLE_KEY = "quiz_role";

export function setAuth(token: string, role: "teacher" | "student") {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(ROLE_KEY, role);
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ROLE_KEY);
}

export function getAccessToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getRole(): "teacher" | "student" | null {
  const r = localStorage.getItem(ROLE_KEY);
  if (r === "teacher" || r === "student") return r;
  return null;
}
