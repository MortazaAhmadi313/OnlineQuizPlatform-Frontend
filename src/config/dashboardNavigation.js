import {
  LayoutDashboard,
  Users,
  FolderOpen,
  ClipboardList,
  Trophy,
  BookOpen,
  UserRound,
  Settings,
} from 'lucide-react'

export const dashboardNavigation = {
  admin: [
    {
      title: 'Dashboard',
      path: '/admin/dashboard',
      icon: LayoutDashboard,
    },
    {
      title: 'Users',
      path: '/admin/users',
      icon: Users,
    },
    {
      title: 'Categories',
      path: '/admin/categories',
      icon: FolderOpen,
    },
    {
      title: 'Quizzes',
      path: '/admin/quizzes',
      icon: ClipboardList,
    },
    {
      title: 'Results',
      path: '/admin/results',
      icon: BookOpen,
    },
    {
      title: 'Leaderboard',
      path: '/admin/leaderboard',
      icon: Trophy,
    },
    {
      title: 'Settings',
      path: '/admin/settings',
      icon: Settings,
    },
  ],

  teacher: [
    {
      title: 'Dashboard',
      path: '/teacher/dashboard',
      icon: LayoutDashboard,
    },
    {
      title: 'My Quizzes',
      path: '/teacher/quizzes',
      icon: ClipboardList,
    },
    {
      title: 'Results',
      path: '/teacher/results',
      icon: BookOpen,
    },
    {
      title: 'Leaderboard',
      path: '/teacher/leaderboard',
      icon: Trophy,
    },
    {
      title: 'Settings',
      path: '/teacher/settings',
      icon: Settings,
    },
  ],

  student: [
    {
      title: 'Dashboard',
      path: '/student/dashboard',
      icon: LayoutDashboard,
    },
    {
      title: 'Available Quizzes',
      path: '/student/quizzes',
      icon: ClipboardList,
    },
    {
      title: 'My Results',
      path: '/student/results',
      icon: BookOpen,
    },
    {
      title: 'Leaderboard',
      path: '/student/leaderboard',
      icon: Trophy,
    },
    {
      title: 'Profile',
      path: '/student/profile',
      icon: UserRound,
    },
  ],
}