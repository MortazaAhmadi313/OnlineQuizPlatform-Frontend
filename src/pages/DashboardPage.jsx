import { useEffect, useState } from "react";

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
import { useLanguage } from "../contexts/LanguageContext";
import { getDashboard } from "../services/dashboardService";

import StatCard from "../components/dashboard/StatCard";
import RecentActivity from "../components/dashboard/RecentActivity";
import DashboardCharts from "../components/dashboard/DashboardCharts";

const statConfig = {
  admin: [
    {
      key: "total_users",
      title: "totalUsers",
      icon: Users,
      iconColor: "bg-blue-50 text-blue-600",
    },
    {
      key: "total_quizzes",
      title: "totalQuizzes",
      icon: ClipboardList,
      iconColor: "bg-violet-50 text-violet-600",
    },
    {
      key: "published_quizzes",
      title: "publishedQuizzes",
      icon: BookOpen,
      iconColor: "bg-emerald-50 text-emerald-600",
    },
    {
      key: "total_attempts",
      title: "totalAttempts",
      icon: CheckCircle,
      iconColor: "bg-amber-50 text-amber-600",
    },
  ],

  teacher: [
    {
      key: "total_quizzes",
      title: "myQuizzes",
      icon: ClipboardList,
      iconColor: "bg-violet-50 text-violet-600",
    },
    {
      key: "published_quizzes",
      title: "publishedQuizzes",
      icon: BookOpen,
      iconColor: "bg-emerald-50 text-emerald-600",
    },
    {
      key: "total_attempts",
      title: "totalAttempts",
      icon: CheckCircle,
      iconColor: "bg-amber-50 text-amber-600",
    },
    {
      key: "total_students",
      title: "myStudents",
      icon: GraduationCap,
      iconColor: "bg-blue-50 text-blue-600",
    },
  ],

  student: [
    {
      key: "available_quizzes",
      title: "availableQuizzesStat",
      icon: BookOpen,
      iconColor: "bg-blue-50 text-blue-600",
    },
    {
      key: "total_attempts",
      title: "totalAttempts",
      icon: ClipboardList,
      iconColor: "bg-violet-50 text-violet-600",
    },
    {
      key: "completed_attempts",
      title: "completedQuizzes",
      icon: CheckCircle,
      iconColor: "bg-emerald-50 text-emerald-600",
    },
    {
      key: "best_score",
      title: "bestScore",
      icon: Trophy,
      iconColor: "bg-amber-50 text-amber-600",
    },
  ],
};

function DashboardPage() {
  const { user } = useAuth();
  const { t, isDari } = useLanguage();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
            t("dashboardError"),
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [t]);

  const role = user?.role;
  const stats = dashboard?.stats || {};
  const cards = statConfig[role] || [];

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* Welcome Section */}
      <section>
        <h1 className="text-xl font-bold tracking-tight text-slate-800">
          {t("welcomeBack")}، {user?.name || t("user")}!
        </h1>

        <p className="mt-1 text-xs text-slate-500">
          {t("dashboardOverview")}
        </p>
      </section>

      {/* Loading State */}
      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />

          <p className="mt-3 text-sm text-slate-500">
            {t("loadingDashboard")}
          </p>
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
                title={t(card.title)}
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
                title={t("totalStudents")}
                value={stats.total_students}
                icon={GraduationCap}
                iconColor="bg-blue-50 text-blue-600"
              />

              <StatCard
                title={t("totalTeachers")}
                value={stats.total_teachers}
                icon={Users}
                iconColor="bg-orange-50 text-orange-600"
              />

              <StatCard
                title={t("totalCategories")}
                value={stats.total_categories}
                icon={FolderOpen}
                iconColor="bg-teal-50 text-teal-600"
              />
            </section>
          )}

          {/* Dashboard Charts */}
          <section>
            <DashboardCharts
              role={role}
              charts={dashboard.charts || {}}
            />
          </section>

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
  );
}

export default DashboardPage;