import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'

const LanguageContext = createContext(null)

const translations = {
  en: {
    greeting: {
      morning: 'Good morning',
      afternoon: 'Good afternoon',
      evening: 'Good evening',
      night: 'Good night',
    },

    user: 'User',
    profile: 'Profile',
    logout: 'Logout',
    mainMenu: 'Main Menu',
    learningAssessment: 'Learning & Assessment',
    onlineQuizPlatform: 'Online Quiz Platform',

    dashboard: 'Dashboard',
    users: 'Users',
    categories: 'Categories',
    quizzes: 'Quizzes',
    results: 'Results',
    leaderboard: 'Leaderboard',
    myQuizzes: 'My Quizzes',
    essayGrading: 'Essay Grading',
    availableQuizzes: 'Available Quizzes',
    myResults: 'My Results',

    language: 'Language',
    english: 'English',
    dari: 'Dari',

    welcomeBack: 'Welcome back',
    dashboardOverview: 'Here is an overview of your quiz platform.',
    loadingDashboard: 'Loading dashboard...',
    loadingData: 'Loading data...',
    dashboardError: 'Unable to load dashboard data. Please try again.',

    totalUsers: 'Total Users',
    totalQuizzes: 'Total Quizzes',
    publishedQuizzes: 'Published Quizzes',
    totalAttempts: 'Total Attempts',
    myStudents: 'My Students',
    availableQuizzesStat: 'Available Quizzes',
    completedQuizzes: 'Completed Quizzes',
    bestScore: 'Best Score',
    totalStudents: 'Total Students',
    totalTeachers: 'Total Teachers',
    totalCategories: 'Total Categories',

    userDistribution: 'User Distribution',
    platformUsersByRole: 'Platform users by role',
    quizAttemptActivity: 'Quiz & Attempt Activity',
    monthlyPlatformActivity: 'Monthly platform activity',
    quizPerformance: 'Quiz Performance',
    averageScoresAcrossQuizzes: 'Average scores across quizzes',
    studentPerformance: 'Student Performance',
    averageStudentPerformance: 'Average performance of your students',
    myPerformance: 'My Performance',
    recentQuizScoreHistory: 'Your recent quiz score history',
    noChartData: 'No chart data available',

    usersLabel: 'Users',
    quizzesLabel: 'Quizzes',
    attemptsLabel: 'Attempts',
    score: 'Score',
    averageScore: 'Average Score',
    totalScoreAttempts: 'Average Score ({count} attempts)',

    recentActivity: 'Recent Activity',
    latestQuizActivities: 'Your latest quiz activities',
    latestQuizAttempts: 'Latest quiz attempts',
    records: 'Records',
    noRecentActivity: 'No Recent Activity',
    noActivitiesToDisplay: 'There are no quiz activities to display at the moment. Activities will appear here when available.',

    completed: 'Completed',
    inProgress: 'In Progress',
    expired: 'Expired',
    unknown: 'Unknown',
    pending: 'Pending',
    notSubmitted: 'Not submitted',

    quiz: 'Quiz',
    student: 'Student',
    date: 'Date',
    status: 'Status',
    showing: 'Showing',
    of: 'of',
    previousPage: 'Previous page',
    nextPage: 'Next page',
    page: 'Page',
  },

  fa: {
    greeting: {
      morning: 'صبح بخیر',
      afternoon: 'بعد از ظهر بخیر',
      evening: 'عصر بخیر',
      night: 'شب بخیر',
    },

    user: 'کاربر',
    profile: 'پروفایل',
    logout: 'خروج',
    mainMenu: 'منوی اصلی',
    learningAssessment: 'آموزش و ارزیابی',
    onlineQuizPlatform: 'پلتفرم آزمون آنلاین',

    dashboard: 'داشبورد',
    users: 'کاربران',
    categories: 'دسته‌بندی‌ها',
    quizzes: 'آزمون‌ها',
    results: 'نتایج',
    leaderboard: 'جدول برترین‌ها',
    myQuizzes: 'آزمون‌های من',
    essayGrading: 'نمره‌دهی تشریحی',
    availableQuizzes: 'آزمون‌های موجود',
    myResults: 'نتایج من',

    language: 'زبان',
    english: 'انگلیسی',
    dari: 'دری',

    welcomeBack: 'خوش آمدید',
    dashboardOverview: 'در این‌جا خلاصه‌ای از وضعیت پلتفرم آزمون آنلاین شما نمایش داده می‌شود.',
    loadingDashboard: 'داشبورد در حال بارگذاری است...',
    loadingData: 'اطلاعات در حال بارگذاری است...',
    dashboardError: 'بارگذاری اطلاعات داشبورد موفق نشد. لطفاً دوباره تلاش کنید.',

    totalUsers: 'مجموع کاربران',
    totalQuizzes: 'مجموع آزمون‌ها',
    publishedQuizzes: 'آزمون‌های منتشرشده',
    totalAttempts: 'مجموع تلاش‌ها',
    myStudents: 'شاگردان من',
    availableQuizzesStat: 'آزمون‌های موجود',
    completedQuizzes: 'آزمون‌های تکمیل‌شده',
    bestScore: 'بهترین نمره',
    totalStudents: 'مجموع شاگردان',
    totalTeachers: 'مجموع استادان',
    totalCategories: 'مجموع دسته‌بندی‌ها',

    userDistribution: 'توزیع کاربران',
    platformUsersByRole: 'کاربران پلتفرم بر اساس نقش',
    quizAttemptActivity: 'فعالیت آزمون‌ها و تلاش‌ها',
    monthlyPlatformActivity: 'فعالیت ماهانه پلتفرم',
    quizPerformance: 'عملکرد آزمون‌ها',
    averageScoresAcrossQuizzes: 'اوسط نمرات آزمون‌ها',
    studentPerformance: 'عملکرد شاگردان',
    averageStudentPerformance: 'اوسط عملکرد شاگردان شما',
    myPerformance: 'عملکرد من',
    recentQuizScoreHistory: 'تاریخچه نمرات اخیر آزمون‌های شما',
    noChartData: 'اطلاعاتی برای نمایش نمودار موجود نیست',

    usersLabel: 'کاربران',
    quizzesLabel: 'آزمون‌ها',
    attemptsLabel: 'تلاش‌ها',
    score: 'نمره',
    averageScore: 'اوسط نمره',
    totalScoreAttempts: 'اوسط نمره ({count} تلاش)',

    recentActivity: 'فعالیت‌های اخیر',
    latestQuizActivities: 'آخرین فعالیت‌های آزمون شما',
    latestQuizAttempts: 'آخرین تلاش‌ها در آزمون‌ها',
    records: 'مورد',
    noRecentActivity: 'فعالیت اخیری وجود ندارد',
    noActivitiesToDisplay: 'در حال حاضر فعالیتی برای نمایش وجود ندارد. فعالیت‌های جدید پس از ثبت در این‌جا نمایش داده می‌شوند.',

    completed: 'تکمیل‌شده',
    inProgress: 'در حال اجرا',
    expired: 'پایان‌یافته',
    unknown: 'نامشخص',
    pending: 'در انتظار',
    notSubmitted: 'ارسال‌نشده',

    quiz: 'آزمون',
    student: 'شاگرد',
    date: 'تاریخ',
    status: 'وضعیت',
    showing: 'نمایش',
    of: 'از',
    previousPage: 'صفحه قبلی',
    nextPage: 'صفحه بعدی',
    page: 'صفحه',
  },
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('app_language') || 'en'
  })

  const isDari = language === 'fa'

  useEffect(() => {
    document.documentElement.lang = isDari ? 'fa-AF' : 'en'
    document.documentElement.dir = isDari ? 'rtl' : 'ltr'

    document.documentElement.setAttribute(
      'data-language',
      language,
    )

    localStorage.setItem('app_language', language)
  }, [language, isDari])

  const changeLanguage = (newLanguage) => {
    if (newLanguage === 'en' || newLanguage === 'fa') {
      setLanguage(newLanguage)
    }
  }

  const t = (key, replacements = {}) => {
    const keys = key.split('.')

    let value = keys.reduce(
      (result, currentKey) => result?.[currentKey],
      translations[language],
    )

    if (typeof value !== 'string') {
      value = key
    }

    Object.entries(replacements).forEach(([placeholder, replacement]) => {
      value = value.replaceAll(`{${placeholder}}`, String(replacement))
    })

    return value
  }

  return (
    <LanguageContext.Provider
      value={{
        language,
        isDari,
        changeLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)

  if (!context) {
    throw new Error(
      'useLanguage must be used inside LanguageProvider',
    )
  }

  return context
}