import { Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import DashboardLayout from "./DashboardLayout";

function StudentLayout() {
  const { user, logout } = useAuth();

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <Outlet />
    </DashboardLayout>
  );
}

export default StudentLayout;