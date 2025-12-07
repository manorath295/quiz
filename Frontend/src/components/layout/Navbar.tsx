import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const roleBadge =
    user?.role === "teacher"
      ? { label: "Teacher", className: "bg-blue-50 text-blue-700 border-blue-100" }
      : user?.role === "student"
      ? { label: "Student", className: "bg-emerald-50 text-emerald-700 border-emerald-100" }
      : null;

  return (
    <header className="h-14 border-b bg-white flex items-center justify-between px-4 md:px-8">
      <div className="flex items-center gap-2">
        <Link to="/" className="text-lg font-semibold">
          QuizLive
        </Link>
        {roleBadge && (
          <span
            className={`text-xs px-2 py-0.5 rounded-full border ${roleBadge.className}`}
          >
            {roleBadge.label}
          </span>
        )}
      </div>

      <nav className="flex items-center gap-3 text-sm">
        {!user && (
          <>
            <Link
              to="/login"
              className="text-slate-600 hover:text-blue-600 transition-colors"
            >
              Login
            </Link>
            <Button size="sm" asChild>
              <Link to="/register">Register</Link>
            </Button>
          </>
        )}

        {user && (
          <>
            <span className="hidden sm:inline text-xs text-slate-500">
              {user.email ?? "Logged in"} • {user.role}
            </span>
            <Button size="sm" variant="outline" onClick={handleLogout}>
              Logout
            </Button>
          </>
        )}
      </nav>
    </header>
  );
}
