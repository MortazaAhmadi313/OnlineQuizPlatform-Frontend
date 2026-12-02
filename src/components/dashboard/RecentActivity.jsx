import { useEffect, useState } from 'react'

import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  ClipboardList,
  Hourglass,
  Trophy,
  UserRound,
  XCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

import { useLanguage } from '../../contexts/LanguageContext'

function getStatusConfig(status, t) {
  const configs = {
    completed: {
      label: t('completed'),
      icon: CheckCircle2,
      style: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
      dot: 'bg-emerald-500',
    },
    in_progress: {
      label: t('inProgress'),
      icon: Clock3,
      style: 'bg-blue-50 text-blue-700 ring-blue-100',
      dot: 'bg-blue-500',
    },
    expired: {
      label: t('expired'),
      icon: XCircle,
      style: 'bg-rose-50 text-rose-700 ring-rose-100',
      dot: 'bg-rose-500',
    },
  }

  return (
    configs[status] || {
      label: status
        ? status.replaceAll('_', ' ')
        : t('unknown'),
      icon: Clock3,
      style: 'bg-slate-50 text-slate-600 ring-slate-200',
      dot: 'bg-slate-400',
    }
  )
}

function formatDate(date, isDari) {
  if (!date) return '—'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return '—'
  }

  return parsedDate.toLocaleDateString(
    isDari ? 'fa-AF' : 'en-US',
    {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }
  )
}

function formatScore(activity, t) {
  if (activity.score !== null && activity.score !== undefined) {
    const score = Number(activity.score)

    return Number.isFinite(score)
      ? score.toFixed(2)
      : activity.score
  }

  if (activity.status === 'in_progress') {
    return t('notSubmitted')
  }

  if (activity.final_score_ready === false) {
    return t('pending')
  }

  return '—'
}

function StatusBadge({ status, t }) {
  const config = getStatusConfig(status, t)
  const Icon = config.icon

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${config.style}`}
    >
      <Icon size={12} />
      {config.label}
    </span>
  )
}

function ActivityDate({ activity, isDari }) {
  const date = activity.completed_at || activity.started_at

  return (
    <div className="flex items-center gap-2 text-xs text-slate-500">
      <CalendarDays
        size={14}
        className="shrink-0 text-slate-400"
      />

      <span>{formatDate(date, isDari)}</span>
    </div>
  )
}

function ScoreDisplay({ activity, t }) {
  const score = formatScore(activity, t)

  const isPending = score === t('pending')
  const isNotSubmitted = score === t('notSubmitted')

  if (isPending || isNotSubmitted || score === '—') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${
          isPending
            ? 'bg-amber-50 text-amber-700'
            : 'bg-slate-50 text-slate-500'
        }`}
      >
        {isPending && <Hourglass size={12} />}
        {score}
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
      <Trophy size={12} />
      {score}
    </span>
  )
}

function RecentActivity({ activities = [], role }) {
  const { t, isDari } = useLanguage()

  const safeActivities = Array.isArray(activities)
    ? activities
    : []

  const isStudent = role === 'student'

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(
    window.matchMedia('(min-width: 768px)').matches ? 10 : 5
  )

  // Responsive page size
  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 768px)')

    const handleResize = (event) => {
      setPageSize(event.matches ? 10 : 5)
      setPage(1)
    }

    mediaQuery.addEventListener('change', handleResize)

    return () => {
      mediaQuery.removeEventListener('change', handleResize)
    }
  }, [])

  const totalPages = Math.ceil(
    safeActivities.length / pageSize
  )

  const startIndex = (page - 1) * pageSize

  const paginatedActivities = safeActivities.slice(
    startIndex,
    startIndex + pageSize
  )

  const handlePageChange = (newPage) => {
    setPage(Math.max(1, Math.min(newPage, totalPages)))
  }

  // Reset page when activity data changes
  useEffect(() => {
    setPage(1)
  }, [activities])

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <ClipboardList size={20} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              {t('recentActivity')}
            </h3>

            <p className="mt-0.5 text-xs text-slate-500">
              {isStudent
                ? t('latestQuizActivities')
                : t('latestQuizAttempts')}
            </p>
          </div>
        </div>

        {safeActivities.length > 0 && (
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
            {safeActivities.length} {t('records')}
          </span>
        )}
      </div>

      {/* Empty State */}
      {safeActivities.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <ClipboardList size={26} />
          </div>

          <h4 className="mt-4 text-sm font-semibold text-slate-700">
            {t('noRecentActivity')}
          </h4>

          <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
            {t('noActivitiesToDisplay')}
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-3 p-3 md:hidden">
            {paginatedActivities.map((activity) => (
              <div
                key={activity.id}
                className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 transition hover:border-indigo-100 hover:bg-indigo-50/30"
              >
                {/* Quiz Title & Status */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      <ClipboardList size={17} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                        {t('quiz')}
                      </p>

                      <h4 className="mt-0.5 break-words text-sm font-semibold text-slate-800">
                        {activity.quiz || '—'}
                      </h4>
                    </div>
                  </div>

                  <StatusBadge
                    status={activity.status}
                    t={t}
                  />
                </div>

                {/* Student */}
                {!isStudent && (
                  <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
                    <UserRound
                      size={14}
                      className="text-slate-400"
                    />

                    <span className="text-xs text-slate-500">
                      {t('student')}:
                    </span>

                    <span className="text-xs font-medium text-slate-700">
                      {activity.student || '—'}
                    </span>
                  </div>
                )}

                {/* Score & Date */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <div>
                    <p className="mb-1 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                      {t('score')}
                    </p>

                    <ScoreDisplay
                      activity={activity}
                      t={t}
                    />
                  </div>

                  <div>
                    <p className="mb-1 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                      {t('date')}
                    </p>

                    <ActivityDate
                      activity={activity}
                      isDari={isDari}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop & Tablet Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">

              {/* Table Header */}
              <thead className="bg-slate-50/80">
                <tr>
                  {!isStudent && (
                    <th className="whitespace-nowrap px-5 py-3.5 text-xs font-semibold text-slate-500">
                      <div className="flex items-center gap-2">
                        <UserRound
                          size={14}
                          className="text-indigo-500"
                        />
                        {t('student')}
                      </div>
                    </th>
                  )}

                  <th className="whitespace-nowrap px-5 py-3.5 text-xs font-semibold text-slate-500">
                    <div className="flex items-center gap-2">
                      <ClipboardList
                        size={14}
                        className="text-indigo-500"
                      />
                      {t('quiz')}
                    </div>
                  </th>

                  <th className="whitespace-nowrap px-5 py-3.5 text-xs font-semibold text-slate-500">
                    <div className="flex items-center gap-2">
                      <Trophy
                        size={14}
                        className="text-amber-500"
                      />
                      {t('score')}
                    </div>
                  </th>

                  <th className="whitespace-nowrap px-5 py-3.5 text-xs font-semibold text-slate-500">
                    <div className="flex items-center gap-2">
                      <Clock3
                        size={14}
                        className="text-blue-500"
                      />
                      {t('status')}
                    </div>
                  </th>

                  <th className="whitespace-nowrap px-5 py-3.5 text-xs font-semibold text-slate-500">
                    <div className="flex items-center gap-2">
                      <CalendarDays
                        size={14}
                        className="text-emerald-500"
                      />
                      {t('date')}
                    </div>
                  </th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-slate-100">
                {paginatedActivities.map((activity) => (
                  <tr
                    key={activity.id}
                    className="transition-colors hover:bg-indigo-50/30"
                  >
                    {!isStudent && (
                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                            <UserRound size={15} />
                          </div>

                          <span className="font-medium text-slate-700">
                            {activity.student || '—'}
                          </span>
                        </div>
                      </td>
                    )}

                    <td className="min-w-48 px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                          <ClipboardList size={15} />
                        </div>

                        <span className="font-medium text-slate-700">
                          {activity.quiz || '—'}
                        </span>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <ScoreDisplay
                        activity={activity}
                        t={t}
                      />
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <StatusBadge
                        status={activity.status}
                        t={t}
                      />
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <ActivityDate
                        activity={activity}
                        isDari={isDari}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3.5 sm:px-5">
              <p className="text-xs text-slate-500">
                {t('showing')}{' '}
                <span className="font-semibold text-slate-700">
                  {startIndex + 1}
                </span>
                {' '}{t('to')}{' '}
                <span className="font-semibold text-slate-700">
                  {Math.min(startIndex + pageSize, safeActivities.length)}
                </span>
                {' '}{t('of')}{' '}
                <span className="font-semibold text-slate-700">
                  {safeActivities.length}
                </span>
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 1}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600"
                  aria-label={t('previousPage')}
                >
                  <ChevronLeft size={16} />
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map((pageNumber) => (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => handlePageChange(pageNumber)}
                    aria-label={`${t('page')} ${pageNumber}`}
                    className={`h-8 min-w-8 rounded-lg px-2 text-xs font-semibold transition ${
                      page === pageNumber
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'border border-slate-200 text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600'
                    }`}
                  >
                    {pageNumber}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === totalPages}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600"
                  aria-label={t('nextPage')}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default RecentActivity