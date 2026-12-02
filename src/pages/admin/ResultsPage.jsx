import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  Eye,
  X,
  ClipboardList,
  CheckCircle2,
  Clock,
  Users,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  FileQuestion,
  Award,
} from 'lucide-react'

import { getAttempts, getAttempt } from '../../services/attemptService'
import { getAnswers } from '../../services/answerService'
import { getQuizzes } from '../../services/quizService'
import { useLanguage } from '../../contexts/LanguageContext'

const ITEMS_PER_PAGE = 10

const getResponseData = (response) => {
  if (Array.isArray(response)) return response
  if (Array.isArray(response?.data)) return response.data
  if (Array.isArray(response?.data?.data)) return response.data.data
  return []
}

const getSingleResponseData = (response) => {
  return response?.data?.data ?? response?.data ?? response
}

const formatScore = (score, isDari = false) => {
  if (score === null || score === undefined) {
    return isDari ? 'نمره‌دهی نشده' : 'Not graded'
  }

  return `${Number(score).toFixed(1)}`
}

const formatDate = (date, isDari = false) => {
  if (!date) return '—'

  return new Date(date).toLocaleString(isDari ? 'fa-AF' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const getStatusStyle = (status) => {
  switch (status) {
    case 'completed':
      return 'border-emerald-100 bg-emerald-50 text-emerald-700'
    case 'in_progress':
      return 'border-amber-100 bg-amber-50 text-amber-700'
    default:
      return 'border-gray-200 bg-gray-50 text-gray-600'
  }
}

const getStatusLabel = (status, isDari = false) => {
  const labels = {
    completed: isDari ? 'تکمیل‌شده' : 'Completed',
    in_progress: isDari ? 'در حال انجام' : 'In Progress',
    unknown: isDari ? 'نامشخص' : 'Unknown',
  }

  return labels[status] || status?.replaceAll('_', ' ') || labels.unknown
}

export default function ResultsPage() {
  const { isDari } = useLanguage()

  const text = {
    title: isDari ? 'مدیریت نتایج' : 'Results Management',
    description: isDari
      ? 'تلاش‌های امتحانی شاگردان و عملکرد آزمون‌ها را بررسی کنید.'
      : 'Monitor student attempts and quiz performance.',
    refresh: isDari ? 'تازه‌سازی' : 'Refresh',
    totalAttempts: isDari ? 'مجموع تلاش‌ها' : 'Total Attempts',
    completedAttempts: isDari ? 'تلاش‌های تکمیل‌شده' : 'Completed Attempts',
    inProgress: isDari ? 'در حال انجام' : 'In Progress',
    searchPlaceholder: isDari
      ? 'جستجو بر اساس شاگرد یا آزمون...'
      : 'Search student or quiz...',
    allQuizzes: isDari ? 'تمام آزمون‌ها' : 'All Quizzes',
    allStatuses: isDari ? 'تمام وضعیت‌ها' : 'All Statuses',
    completed: isDari ? 'تکمیل‌شده' : 'Completed',
    studentAttempts: isDari ? 'تلاش‌های شاگردان' : 'Student Attempts',
    resultsFound: isDari ? 'نتیجه پیدا شد' : 'results found',
    noResults: isDari ? 'نتیجه‌ای پیدا نشد' : 'No results found',
    noMatchingAttempts: isDari
      ? 'هیچ تلاشی مطابق فیلترهای انتخاب‌شده وجود ندارد.'
      : 'There are no attempts matching your filters.',
    student: isDari ? 'شاگرد' : 'Student',
    quiz: isDari ? 'آزمون' : 'Quiz',
    score: isDari ? 'نمره' : 'Score',
    status: isDari ? 'وضعیت' : 'Status',
    date: isDari ? 'تاریخ' : 'Date',
    action: isDari ? 'عملیات' : 'Action',
    unknownStudent: isDari ? 'شاگرد نامشخص' : 'Unknown Student',
    unknownQuiz: isDari ? 'آزمون نامشخص' : 'Unknown Quiz',
    details: isDari ? 'جزئیات' : 'Details',
    viewDetails: isDari ? 'مشاهده جزئیات' : 'View Details',
    showing: isDari ? 'نمایش' : 'Showing',
    of: isDari ? 'از' : 'of',
    attemptDetails: isDari ? 'جزئیات تلاش' : 'Attempt Details',
    modalDescription: isDari
      ? 'ارسال پاسخ‌ها و بررسی جواب‌های شاگرد'
      : 'Student submission and answer review',
    questions: isDari ? 'سوالات' : 'Questions',
    attemptInformation: isDari ? 'اطلاعات تلاش' : 'Attempt Information',
    startedAt: isDari ? 'زمان شروع' : 'Started At',
    completedAt: isDari ? 'زمان تکمیل' : 'Completed At',
    studentAnswers: isDari ? 'پاسخ‌های شاگرد' : 'Student Answers',
    answers: isDari ? 'پاسخ' : 'answers',
    noAnswers: isDari ? 'پاسخی موجود نیست' : 'No answers available',
    noAnswerRecords: isDari
      ? 'هیچ پاسخی برای این تلاش ثبت نشده است.'
      : 'No answer records were found for this attempt.',
    close: isDari ? 'بستن' : 'Close',
    correct: isDari ? 'درست' : 'Correct',
    incorrect: isDari ? 'نادرست' : 'Incorrect',
    question: isDari ? 'سوال' : 'Question',
    questionUnavailable: isDari
      ? 'متن سوال موجود نیست'
      : 'Question text unavailable',
    studentAnswer: isDari ? 'پاسخ شاگرد' : 'Student Answer',
    noAnswerProvided: isDari
      ? 'پاسخی ارائه نشده است'
      : 'No answer provided',
    points: isDari ? 'امتیاز' : 'Points',
    failedToLoad: isDari
      ? 'بارگذاری نتایج ناموفق بود. لطفاً دوباره تلاش کنید.'
      : 'Failed to load results. Please try again.',
    failedToLoadDetails: isDari
      ? 'بارگذاری جزئیات تلاش ناموفق بود.'
      : 'Failed to load attempt details.',
  }

  const [attempts, setAttempts] = useState([])
  const [quizzes, setQuizzes] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [quizFilter, setQuizFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const [currentPage, setCurrentPage] = useState(1)

  const [showDetails, setShowDetails] = useState(false)
  const [selectedAttempt, setSelectedAttempt] = useState(null)
  const [selectedAnswers, setSelectedAnswers] = useState([])
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState('')

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')

      const [attemptsResponse, quizzesResponse] = await Promise.all([
        getAttempts({ per_page: 100 }),
        getQuizzes({ per_page: 100 }),
      ])

      setAttempts(getResponseData(attemptsResponse))
      setQuizzes(getResponseData(quizzesResponse))
    } catch (err) {
      setError(
        err.response?.data?.message || text.failedToLoad,
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const filteredAttempts = useMemo(() => {
    return attempts.filter((attempt) => {
      const studentName = attempt.user?.name || ''
      const studentEmail = attempt.user?.email || ''
      const quizTitle = attempt.quiz?.title || ''

      const searchValue = search.toLowerCase()

      const matchesSearch =
        studentName.toLowerCase().includes(searchValue) ||
        studentEmail.toLowerCase().includes(searchValue) ||
        quizTitle.toLowerCase().includes(searchValue)

      const matchesQuiz =
        quizFilter === 'all' ||
        String(attempt.quiz_id || attempt.quiz?.id) === quizFilter

      const matchesStatus =
        statusFilter === 'all' || attempt.status === statusFilter

      return matchesSearch && matchesQuiz && matchesStatus
    })
  }, [attempts, search, quizFilter, statusFilter])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAttempts.length / ITEMS_PER_PAGE),
  )

  const paginatedAttempts = filteredAttempts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [search, quizFilter, statusFilter])

  const stats = useMemo(() => {
    return {
      total: attempts.length,
      completed: attempts.filter(
        (attempt) => attempt.status === 'completed',
      ).length,
      inProgress: attempts.filter(
        (attempt) => attempt.status === 'in_progress',
      ).length,
    }
  }, [attempts])

  const openDetails = async (attempt) => {
    try {
      setShowDetails(true)
      setDetailsLoading(true)
      setDetailsError('')
      setSelectedAttempt(attempt)
      setSelectedAnswers([])

      const [attemptResponse, answersResponse] = await Promise.all([
        getAttempt(attempt.id),
        getAnswers({ attempt_id: attempt.id }),
      ])

      const detailedAttempt = getSingleResponseData(attemptResponse)
      const answers = getResponseData(answersResponse)

      setSelectedAttempt({
        ...attempt,
        ...detailedAttempt,
        quiz: {
          ...attempt.quiz,
          ...detailedAttempt?.quiz,
        },
      })

      setSelectedAnswers(answers)
    } catch (err) {
      setDetailsError(
        err.response?.data?.message || text.failedToLoadDetails,
      )
    } finally {
      setDetailsLoading(false)
    }
  }

  const closeDetails = () => {
    setShowDetails(false)
    setSelectedAttempt(null)
    setSelectedAnswers([])
    setDetailsError('')
  }

  const questionCount =
    selectedAttempt?.quiz?.questions_count ??
    selectedAttempt?.questions_count ??
    selectedAttempt?.quiz?.questions?.length ??
    0

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {text.title}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {text.description}
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          {text.refresh}
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title={text.totalAttempts}
          value={stats.total}
          icon={ClipboardList}
          iconStyle="bg-indigo-50 text-indigo-600"
        />

        <StatCard
          title={text.completedAttempts}
          value={stats.completed}
          icon={CheckCircle2}
          iconStyle="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          title={text.inProgress}
          value={stats.inProgress}
          icon={Clock}
          iconStyle="bg-amber-50 text-amber-600"
        />
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={text.searchPlaceholder}
              className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <select
            value={quizFilter}
            onChange={(e) => setQuizFilter(e.target.value)}
            className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          >
            <option value="all">{text.allQuizzes}</option>

            {quizzes.map((quiz) => (
              <option key={quiz.id} value={String(quiz.id)}>
                {quiz.title}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          >
            <option value="all">{text.allStatuses}</option>
            <option value="completed">{text.completed}</option>
            <option value="in_progress">{text.inProgress}</option>
          </select>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Results Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h2 className="font-semibold text-gray-900">
              {text.studentAttempts}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {filteredAttempts.length} {text.resultsFound}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <RefreshCw
              size={24}
              className="animate-spin text-indigo-600"
            />
          </div>
        ) : filteredAttempts.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <div className="mb-3 rounded-full bg-gray-100 p-4">
              <ClipboardList size={25} className="text-gray-400" />
            </div>

            <h3 className="font-semibold text-gray-800">
              {text.noResults}
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {text.noMatchingAttempts}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="bg-gray-50">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    <th className="px-5 py-3">{text.student}</th>
                    <th className="px-5 py-3">{text.quiz}</th>
                    <th className="px-5 py-3">{text.score}</th>
                    <th className="px-5 py-3">{text.status}</th>
                    <th className="px-5 py-3">{text.date}</th>
                    <th className="px-5 py-3 text-right">{text.action}</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {paginatedAttempts.map((attempt) => (
                    <tr
                      key={attempt.id}
                      className="transition hover:bg-gray-50/70"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-gray-800">
                          {attempt.user?.name || text.unknownStudent}
                        </p>
                        <p className="mt-0.5 text-xs text-gray-500">
                          {attempt.user?.email || '—'}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-sm font-medium text-gray-700">
                          {attempt.quiz?.title || text.unknownQuiz}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-sm font-semibold text-gray-800">
                          {formatScore(attempt.score, isDari)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge
                          status={attempt.status}
                          isDari={isDari}
                        />
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-500">
                        {formatDate(
                          attempt.completed_at || attempt.created_at,
                          isDari,
                        )}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => openDetails(attempt)}
                          className="inline-flex h-9 items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-3.5 text-xs font-semibold text-indigo-700 transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-100 hover:text-indigo-800 active:scale-[0.98]"
                        >
                          <Eye size={15} />
                          {text.details}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 p-4 md:hidden">
              {paginatedAttempts.map((attempt) => (
                <div
                  key={attempt.id}
                  className="rounded-xl border border-gray-200 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-900">
                        {attempt.user?.name || text.unknownStudent}
                      </p>

                      <p className="mt-1 truncate text-xs text-gray-500">
                        {attempt.user?.email || '—'}
                      </p>
                    </div>

                    <StatusBadge
                      status={attempt.status}
                      isDari={isDari}
                    />
                  </div>

                  <div className="mt-4 space-y-2 border-t border-gray-100 pt-3">
                    <div className="flex justify-between gap-3 text-sm">
                      <span className="text-gray-500">{text.quiz}</span>
                      <span className="text-right font-medium text-gray-800">
                        {attempt.quiz?.title || text.unknownQuiz}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">{text.score}</span>
                      <span className="font-semibold text-gray-800">
                        {formatScore(attempt.score, isDari)}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">{text.date}</span>
                      <span className="text-right text-gray-600">
                        {formatDate(
                          attempt.completed_at || attempt.created_at,
                          isDari,
                        )}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => openDetails(attempt)}
                    className="mt-4 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-3.5 text-xs font-semibold text-indigo-700 transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-100 hover:text-indigo-800 active:scale-[0.98]"
                  >
                    <Eye size={15} />
                    {text.viewDetails}
                  </button>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row">
              <p className="text-xs text-gray-500">
                {text.showing}{' '}
                {filteredAttempts.length === 0
                  ? 0
                  : (currentPage - 1) * ITEMS_PER_PAGE + 1}
                {' - '}
                {Math.min(
                  currentPage * ITEMS_PER_PAGE,
                  filteredAttempts.length,
                )}{' '}
                {text.of} {filteredAttempts.length}
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  disabled={currentPage === 1}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={17} />
                </button>

                <span className="px-2 text-sm font-medium text-gray-700">
                  {currentPage} / {totalPages}
                </span>

                <button
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.min(totalPages, page + 1),
                    )
                  }
                  disabled={currentPage === totalPages}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Details Modal */}
      {showDetails && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 p-3 sm:p-5"
          onClick={closeDetails}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {text.attemptDetails}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  {text.modalDescription}
                </p>
              </div>

              <button
                onClick={closeDetails}
                aria-label={text.close}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
              >
                <X size={19} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto p-5 sm:p-6">
              {detailsLoading ? (
                <div className="flex items-center justify-center py-16">
                  <RefreshCw
                    size={25}
                    className="animate-spin text-indigo-600"
                  />
                </div>
              ) : detailsError ? (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {detailsError}
                </div>
              ) : selectedAttempt ? (
                <div className="space-y-6">
                  {/* Student and Quiz Information */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <InfoCard
                      label={text.student}
                      value={
                        selectedAttempt.user?.name || text.unknownStudent
                      }
                      icon={Users}
                    />

                    <InfoCard
                      label={text.quiz}
                      value={
                        selectedAttempt.quiz?.title || text.unknownQuiz
                      }
                      icon={ClipboardList}
                    />
                  </div>

                  {/* Summary Cards */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
                      <p className="text-xs font-medium text-indigo-600">
                        {text.score}
                      </p>
                      <p className="mt-2 text-xl font-bold text-gray-900">
                        {formatScore(selectedAttempt.score, isDari)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
                      <p className="text-xs font-medium text-emerald-600">
                        {text.status}
                      </p>
                      <p className="mt-2 text-sm font-semibold capitalize text-gray-900">
                        {getStatusLabel(selectedAttempt.status, isDari)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                      <p className="text-xs font-medium text-blue-600">
                        {text.questions}
                      </p>
                      <p className="mt-2 text-xl font-bold text-gray-900">
                        {questionCount}
                      </p>
                    </div>
                  </div>

                  {/* Attempt Information */}
                  <div className="rounded-xl border border-gray-200 p-4">
                    <h3 className="mb-3 text-sm font-semibold text-gray-900">
                      {text.attemptInformation}
                    </h3>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-gray-500">
                          {text.startedAt}
                        </p>
                        <p className="mt-1 text-sm font-medium text-gray-800">
                          {formatDate(selectedAttempt.started_at, isDari)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">
                          {text.completedAt}
                        </p>
                        <p className="mt-1 text-sm font-medium text-gray-800">
                          {formatDate(selectedAttempt.completed_at, isDari)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Answers */}
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-gray-900">
                        {text.studentAnswers}
                      </h3>

                      <span className="text-xs text-gray-500">
                        {selectedAnswers.length} {text.answers}
                      </span>
                    </div>

                    {selectedAnswers.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-gray-300 px-4 py-10 text-center">
                        <FileQuestion
                          size={25}
                          className="mx-auto text-gray-400"
                        />
                        <p className="mt-2 text-sm font-medium text-gray-700">
                          {text.noAnswers}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {text.noAnswerRecords}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {selectedAnswers.map((answer, index) => (
                          <AnswerCard
                            key={answer.id || index}
                            answer={answer}
                            index={index}
                            isDari={isDari}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end border-t border-gray-100 px-5 py-4 sm:px-6">
              <button
                onClick={closeDetails}
                className="h-9 rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              >
                {text.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* Statistics Card */
function StatCard({ title, value, icon: Icon, iconStyle }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconStyle}`}
        >
          <Icon size={21} />
        </div>
      </div>
    </div>
  )
}

/* Status Badge */
function StatusBadge({ status, isDari }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${getStatusStyle(
        status,
      )}`}
    >
      {getStatusLabel(status, isDari)}
    </span>
  )
}

/* Information Card */
function InfoCard({ label, value, icon: Icon }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
        <Icon size={19} />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className="mt-1 truncate text-sm font-semibold text-gray-900">
          {value}
        </p>
      </div>
    </div>
  )
}

/* Answer Card */
function AnswerCard({ answer, index, isDari }) {
  const text = {
    correct: isDari ? 'درست' : 'Correct',
    incorrect: isDari ? 'نادرست' : 'Incorrect',
    question: isDari ? 'سوال' : 'Question',
    questionUnavailable: isDari
      ? 'متن سوال موجود نیست'
      : 'Question text unavailable',
    studentAnswer: isDari ? 'پاسخ شاگرد' : 'Student Answer',
    noAnswerProvided: isDari
      ? 'پاسخی ارائه نشده است'
      : 'No answer provided',
    points: isDari ? 'امتیاز' : 'Points',
  }

  const isCorrect = answer.is_correct === true

  const questionText =
    answer.question_text ||
    answer.question?.question_text ||
    answer.question?.text ||
    text.questionUnavailable

  const answerText =
    answer.answer_text ||
    answer.selected_option?.text ||
    answer.selected_option?.option_text ||
    answer.text_answer ||
    text.noAnswerProvided

  return (
    <div className="rounded-xl border border-gray-200 p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xs font-bold text-gray-600">
            {index + 1}
          </span>

          <span className="text-xs font-semibold text-gray-500">
            {text.question} {index + 1}
          </span>
        </div>

        {answer.is_correct !== undefined && (
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              isCorrect
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-red-50 text-red-700'
            }`}
          >
            {isCorrect ? text.correct : text.incorrect}
          </span>
        )}
      </div>

      <p className="text-sm font-medium leading-6 text-gray-900">
        {questionText}
      </p>

      <div className="mt-3 rounded-lg bg-gray-50 p-3">
        <p className="text-xs font-medium text-gray-500">
          {text.studentAnswer}
        </p>

        <p className="mt-1 text-sm text-gray-800">
          {answerText}
        </p>
      </div>

      {(answer.awarded_points !== undefined ||
        answer.max_points !== undefined) && (
        <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
          <Award size={14} />
          <span>
            {text.points}: {answer.awarded_points ?? 0} /{' '}
            {answer.max_points ?? 0}
          </span>
        </div>
      )}
    </div>
  )
}