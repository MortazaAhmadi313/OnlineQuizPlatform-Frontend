import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Users,
  BookOpen,
  ClipboardList,
  GraduationCap,
  CheckCircle,
  Trophy,
  FolderOpen,
} from "lucide-react";

import { useAuth } from "../contexts/AuthContext";
import { getDashboard } from "../services/dashboardService";

import DashboardLayout from "../layouts/DashboardLayout";
import StatCard from "../components/dashboard/StatCard";
import RecentActivity from "../components/dashboard/RecentActivity";

// Role-based statistics configuration
const statConfig = {
  admin: [
    {
      key: "total_users",
      title: "Total Users",
      icon: Users,
      iconColor: "bg-blue-50 text-blue-600",
    },
    {
      key: "total_quizzes",
      title: "Total Quizzes",
      icon: ClipboardList,
      iconColor: "bg-violet-50 text-violet-600",
    },
    {
      key: "published_quizzes",
      title: "Published Quizzes",
      icon: BookOpen,
      iconColor: "bg-emerald-50 text-emerald-600",
    },
    {
      key: "total_attempts",
      title: "Total Attempts",
      icon: CheckCircle,
      iconColor: "bg-amber-50 text-amber-600",
    },
  ],

  teacher: [
    {
      key: "total_quizzes",
      title: "My Quizzes",
      icon: ClipboardList,
      iconColor: "bg-violet-50 text-violet-600",
    },
    {
      key: "published_quizzes",
      title: "Published Quizzes",
      icon: BookOpen,
      iconColor: "bg-emerald-50 text-emerald-600",
    },
    {
      key: "total_attempts",
      title: "Total Attempts",
      icon: CheckCircle,
      iconColor: "bg-amber-50 text-amber-600",
    },
    {
      key: "total_students",
      title: "My Students",
      icon: GraduationCap,
      iconColor: "bg-blue-50 text-blue-600",
    },
  ],

  student: [
    {
      key: "available_quizzes",
      title: "Available Quizzes",
      icon: BookOpen,
      iconColor: "bg-blue-50 text-blue-600",
    },
    {
      key: "total_attempts",
      title: "Total Attempts",
      icon: ClipboardList,
      iconColor: "bg-violet-50 text-violet-600",
    },
    {
      key: "completed_attempts",
      title: "Completed Quizzes",
      icon: CheckCircle,
      iconColor: "bg-emerald-50 text-emerald-600",
    },
    {
      key: "best_score",
      title: "Best Score",
      icon: Trophy,
      iconColor: "bg-amber-50 text-amber-600",
    },
  ],
};

function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getDashboard();
        setDashboard(data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load dashboard data. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  // Logout handler
  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const role = user?.role;
  const stats = dashboard?.stats || {};
  const cards = statConfig[role] || [];

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <div className="mx-auto max-w-7xl space-y-6">
        <section>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">
            Welcome back, {user?.name || "User"}!
          </h1>

          <p className="mt-1 text-xs text-slate-500">
            Here is an overview of your quiz platform.
          </p>
        </section>

        {/* Loading State */}
        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />

            <p className="mt-3 text-sm text-slate-500">Loading dashboard...</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Dashboard Content */}
        {!loading && !error && dashboard && (
          <>
            {/* Main Statistics */}
            <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
              {cards.map((card) => (
                <StatCard
                  key={card.key}
                  title={card.title}
                  value={stats[card.key] ?? 0}
                  icon={card.icon}
                  iconColor={card.iconColor}
                />
              ))}
            </section>

            {/* Admin Additional Statistics */}
            {role === "admin" && (
              <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
                <StatCard
                  title="Total Students"
                  value={stats.total_students}
                  icon={GraduationCap}
                  iconColor="bg-blue-50 text-blue-600"
                />

                <StatCard
                  title="Total Teachers"
                  value={stats.total_teachers}
                  icon={Users}
                  iconColor="bg-orange-50 text-orange-600"
                />

                <StatCard
                  title="Total Categories"
                  value={stats.total_categories}
                  icon={FolderOpen}
                  iconColor="bg-teal-50 text-teal-600"
                />
              </section>
            )}

            {/* Recent Activity */}
            <section>
              <RecentActivity
                activities={dashboard.recent_activity || []}
                role={role}
              />
            </section>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

export default DashboardPage;
