import { createContext, useContext, useEffect, useState } from "react";
import { getAccessToken, getRole, setAuth, clearAuth } from "@/lib/authStorage";
import { api } from "@/lib/apiClient";

type Role = "teacher" | "student";

interface User {
  id: string;
  role: Role;
  email?: string;
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string, role: Role) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // try to fetch user on mount if token exists
  useEffect(() => {
    const token = getAccessToken();
    const role = getRole();
    if (!token || !role) {
      setIsLoading(false);
      return;
    }

    api
      .get("/auth/me")
      .then((res) => {
        setUser({ id: res.data.id, role: res.data.role });
      })
      .catch(() => {
        clearAuth();
        setUser(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  async function login(email: string, password: string, role: Role) {
    const res = await api.post("/auth/login", { email, password });
    const { accessToken, user } = res.data;
    setAuth(accessToken, user.role);
    setUser({ id: user.id, role: user.role, email: user.email });
  }

  function logout() {
    clearAuth();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
