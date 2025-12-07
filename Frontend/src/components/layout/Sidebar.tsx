import { NavLink } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export default function Sidebar() {
  const { user } = useAuth();

  if (!user) {
    // No sidebar for anonymous users
    return null;
  }

  const links =
    user.role === "teacher"
      ? [
          { to: "/teacher", label: "Dashboard" },
          // later: { to: "/teacher/sessions", label: "Sessions" },
        ]
      : [
          { to: "/student", label: "Join Session" },
          // later: { to: "/student/history", label: "History" },
        ];

  return (
    <aside className="hidden md:block w-56 border-r bg-slate-50/60">
      <div className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">
        {user.role === "teacher" ? "Teacher Panel" : "Student Panel"}
      </div>
      <nav className="px-2 space-y-1">
        {links.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end
            className={({ isActive }) =>
              `block px-3 py-2 rounded-md text-sm ${
                isActive
                  ? "bg-blue-50 text-blue-700 font-medium"
                  : "text-slate-600 hover:bg-slate-100"
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
