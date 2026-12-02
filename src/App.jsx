import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { useAuth } from "./contexts/AuthContext";
import { useLanguage } from "./contexts/LanguageContext";

import ProtectedRoute from "./routes/ProtectedRoute";
import GuestRoute from "./routes/GuestRoute";

import PlaceholderPage from "./pages/PlaceholderPage";
import DashboardPage from "./pages/DashboardPage";
import AuthPage from "./pages/auth/AuthPage";

import AdminLayout from "./layouts/AdminLayout";
import TeacherLayout from "./layouts/TeacherLayout";
import StudentLayout from "./layouts/StudentLayout";

import CategoriesPage from "./pages/admin/CategoriesPage";
import UsersPage from "./pages/admin/UsersPage";
import QuizzesPage from "./pages/admin/QuizzesPage";

import QuestionManagementPage from "./components/questions/QuestionManagementPage";

import AvailableQuizzesPage from "./pages/student/AvailableQuizzesPage";
import QuizTakingPage from "./pages/student/QuizTakingPage";
import MyQuizResultsPage from "./pages/student/MyQuizResultsPage";

import EssayGradingPage from "./pages/teacher/EssayGradingPage";

import LeaderboardPage from "./pages/shared/LeaderboardPage";

import ResultsPage from "./pages/admin/ResultsPage";
import ProfilePage from "./pages/shared/ProfilePage";
import TeacherResultsPage from "./pages/teacher/TeacherResultsPage";

function HomeRedirect() {
  const { user, isLoading } = useAuth();
  const { isDari } = useLanguage();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-slate-600">
          {isDari ? "در حال بارگذاری..." : "Loading..."}
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={`/${user.role}/dashboard`} replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Home */}
        <Route path="/" element={<HomeRedirect />} />

        {/* Guest Routes */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
        </Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route
            path="/admin"
            element={<Navigate to="/admin/dashboard" replace />}
          />

          <Route element={<AdminLayout />}>
            <Route
              path="/admin/dashboard"
              element={
                <DashboardPage
                  title="Admin Dashboard"
                  description="Manage users, quizzes, categories and platform activities."
                />
              }
            />

            <Route path="/admin/categories" element={<CategoriesPage />} />

            <Route path="/admin/users" element={<UsersPage />} />

            <Route path="/admin/quizzes" element={<QuizzesPage />} />

            <Route path="/admin/leaderboard" element={<LeaderboardPage />} />

            <Route path="/admin/results" element={<ResultsPage />} />
            <Route path="/admin/profile" element={<ProfilePage />} />
          </Route>

          <Route
            path="/admin/quizzes/:quizId/questions"
            element={<QuestionManagementPage />}
          />
        </Route>

        {/* Teacher Routes */}
        <Route element={<ProtectedRoute allowedRoles={["teacher"]} />}>
          <Route
            path="/teacher"
            element={<Navigate to="/teacher/dashboard" replace />}
          />

          <Route element={<TeacherLayout />}>
            <Route
              path="/teacher/dashboard"
              element={
                <DashboardPage
                  title="Teacher Dashboard"
                  description="Manage your quizzes, questions and student results."
                />
              }
            />

            <Route path="/teacher/quizzes" element={<QuizzesPage />} />

            <Route
              path="/teacher/essay-grading"
              element={<EssayGradingPage />}
            />
            <Route path="/teacher/results" element={<TeacherResultsPage />} />

            <Route
              path="/teacher/quizzes/:quizId/questions"
              element={<QuestionManagementPage />}
            />

            <Route path="/teacher/leaderboard" element={<LeaderboardPage />} />
            <Route path="/teacher/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        {/* Student Routes */}
        <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
          <Route
            path="/student"
            element={<Navigate to="/student/dashboard" replace />}
          />

          <Route element={<StudentLayout />}>
            <Route
              path="/student/dashboard"
              element={
                <DashboardPage
                  title="Student Dashboard"
                  description="Explore quizzes, take exams and track your progress."
                />
              }
            />

            <Route path="/student/quizzes" element={<AvailableQuizzesPage />} />

            <Route path="/student/results" element={<MyQuizResultsPage />} />

            <Route path="/student/leaderboard" element={<LeaderboardPage />} />
            <Route path="/student/profile" element={<ProfilePage />} />
          </Route>

          {/* Quiz Taking - Full Screen */}
          <Route
            path="/student/attempts/:attemptId"
            element={<QuizTakingPage />}
          />
        </Route>

        {/* 404 */}
        <Route
          path="*"
          element={
            <PlaceholderPage
              title="404 - Page Not Found"
              description="Sorry, the page you are looking for does not exist."
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;