import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

interface Props {
  allowedRole: "teacher" | "student";
  children: React.ReactNode;
}

export default function ProtectedRoute({ allowedRole, children }: Props) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  console.log(user.role,"Dekh le bhai")
  console.log(allowedRole)
  if (user.role !== allowedRole) {
    return <div className="p-4 text-center">You are not allowed to view this page.</div>;
  }

  return <>{children}</>;
}
