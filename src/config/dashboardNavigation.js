import {
  LayoutDashboard,
  Users,
  FolderOpen,
  ClipboardList,
  Trophy,
  BookOpen,
  UserRound,
  Settings,
  ClipboardCheck,
} from 'lucide-react'

export const dashboardNavigation = {
  admin: [
    {
      title: 'Dashboard',
      translationKey: 'dashboard',
      path: '/admin/dashboard',
      icon: LayoutDashboard,
    },
    {
      title: 'Users',
      translationKey: 'users',
      path: '/admin/users',
      icon: Users,
    },
    {
      title: 'Categories',
      translationKey: 'categories',
      path: '/admin/categories',
      icon: FolderOpen,
    },
    {
      title: 'Quizzes',
      translationKey: 'quizzes',
      path: '/admin/quizzes',
      icon: ClipboardList,
    },
    {
      title: 'Results',
      translationKey: 'results',
      path: '/admin/results',
      icon: BookOpen,
    },
    {
      title: 'Leaderboard',
      translationKey: 'leaderboard',
      path: '/admin/leaderboard',
      icon: Trophy,
    },
  ],

  teacher: [
    {
      title: 'Dashboard',
      translationKey: 'dashboard',
      path: '/teacher/dashboard',
      icon: LayoutDashboard,
    },
    {
      title: 'My Quizzes',
      translationKey: 'myQuizzes',
      path: '/teacher/quizzes',
      icon: ClipboardList,
    },
    {
      title: 'Essay Grading',
      translationKey: 'essayGrading',
      path: '/teacher/essay-grading',
      icon: ClipboardCheck,
    },
    {
      title: 'Results',
      translationKey: 'results',
      path: '/teacher/results',
      icon: BookOpen,
    },
    {
      title: 'Leaderboard',
      translationKey: 'leaderboard',
      path: '/teacher/leaderboard',
      icon: Trophy,
    },
  ],

  student: [
    {
      title: 'Dashboard',
      translationKey: 'dashboard',
      path: '/student/dashboard',
      icon: LayoutDashboard,
    },
    {
      title: 'Available Quizzes',
      translationKey: 'availableQuizzes',
      path: '/student/quizzes',
      icon: ClipboardList,
    },
    {
      title: 'My Results',
      translationKey: 'myResults',
      path: '/student/results',
      icon: BookOpen,
    },
    {
      title: 'Leaderboard',
      translationKey: 'leaderboard',
      path: '/student/leaderboard',
      icon: Trophy,
    },
  ],
}