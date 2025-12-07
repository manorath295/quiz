import { Outlet } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";

export default function StudentLayout() {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}
