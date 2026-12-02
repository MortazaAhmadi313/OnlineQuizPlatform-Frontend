import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Medal,
  RefreshCw,
  Trophy,
  Users,
} from 'lucide-react'

import { getLeaderboards } from '../../services/leaderboardService'
import { getQuizzes } from '../../services/quizService'
import { useAuth } from '../../contexts/AuthContext'
import { useLanguage } from '../../contexts/LanguageContext'

const PAGE_SIZE = 15

const rankStyles = {
  1: {
    icon: Trophy,
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
  },
  2: {
    icon: Medal,
    color: 'text-slate-500',
    bg: 'bg-slate-100',
    border: 'border-slate-200',
  },
  3: {
    icon: Award,
    color: 'text-orange-700',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
  },
}

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

const formatScore = (score) => {
  const value = Number(score)

  if (!Number.isFinite(value)) return '0'

  return Number.isInteger(value) ? value.toString() : value.toFixed(2)
}

function Avatar({ user, size = 'md', fallback = 'Student' }) {
  const dimensions =
    size === 'lg' ? 'h-14 w-14 text-lg' : 'h-10 w-10 text-sm'

  return (
    <div
      className={`${dimensions} flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-50 font-semibold text-indigo-600`}
    >
      {user?.avatar_url ? (
        <img
          src={user.avatar_url}
          alt={user.name || fallback}
          className="h-full w-full object-cover"
        />
      ) : (
        getInitials(user?.name || fallback)
      )}
    </div>
  )
}

function PodiumCard({ entry, position, text }) {
  const style = rankStyles[position]
  const Icon = style.icon
  const isFirst = position === 1

  return (
    <div
      className={`flex flex-col items-center rounded-xl border ${style.border} bg-white ${
        isFirst ? 'px-5 py-7 shadow-sm' : 'px-4 py-5 shadow-sm'
      }`}
    >
      <div
        className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${style.bg}`}
      >
        <Icon size={20} strokeWidth={2} className={style.color} />
      </div>

      <Avatar
        user={entry.user}
        size={isFirst ? 'lg' : 'md'}
        fallback={text.student}
      />

      <h3 className="mt-3 max-w-full truncate text-sm font-semibold text-gray-800">
        {entry.user?.name || text.unknownStudent}
      </h3>

      <span className={`mt-1 text-xs font-medium ${style.color}`}>
        {text.rank} #{position}
      </span>

      <div className="mt-3 text-center">
        <p className="text-2xl font-bold text-gray-900">
          {formatScore(entry.score)}
        </p>

        <p className="mt-0.5 text-xs text-gray-500">
          {text.bestScore}
        </p>
      </div>
    </div>
  )
}

export default function LeaderboardPage() {
  const { user } = useAuth()
  const { isDari } = useLanguage()

  const text = {
    title: isDari ? 'جدول برترین‌ها' : 'Leaderboard',
    description: isDari
      ? 'شاگردان برتر را ببینید و رتبه‌بندی‌ها را دنبال کنید.'
      : 'Discover the top-performing students and track rankings.',
    refresh: isDari ? 'تازه‌سازی' : 'Refresh',
    filterByQuiz: isDari ? 'فیلتر بر اساس آزمون' : 'Filter by Quiz',
    allQuizzes: isDari ? 'تمام آزمون‌ها' : 'All Quizzes',
    totalParticipants: isDari ? 'مجموع اشتراک‌کنندگان' : 'Total Participants',
    retry: isDari ? 'تلاش دوباره' : 'Retry',
    topPerformers: isDari ? 'شاگردان برتر' : 'Top Performers',
    rank: isDari ? 'رتبه' : 'Rank',
    bestScore: isDari ? 'بهترین نمره' : 'Best Score',
    rankings: isDari ? 'رتبه‌بندی' : 'Rankings',
    rankedByBestScore: isDari
      ? 'رتبه‌بندی شاگردان بر اساس بهترین نمره'
      : 'Students ranked by their best score',
    participants: isDari ? 'اشتراک‌کننده' : 'participants',
    noRankings: isDari ? 'هنوز رتبه‌بندی موجود نیست' : 'No rankings available',
    noRankingsDescription: isDari
      ? 'پس از تکمیل آزمون‌ها توسط شاگردان، رتبه‌بندی نمایش داده می‌شود.'
      : 'Rankings will appear when students complete quizzes.',
    student: isDari ? 'شاگرد' : 'Student',
    unknownStudent: isDari ? 'شاگرد ناشناس' : 'Unknown Student',
    you: isDari ? 'شما' : 'You',
    page: isDari ? 'صفحه' : 'Page',
    of: isDari ? 'از' : 'of',
    previousPage: isDari ? 'صفحه قبلی' : 'Previous page',
    nextPage: isDari ? 'صفحه بعدی' : 'Next page',
    quiz: isDari ? 'آزمون' : 'Quiz',
    unableToLoad: isDari
      ? 'بارگذاری جدول برترین‌ها انجام نشد. لطفاً دوباره تلاش کنید.'
      : 'Unable to load leaderboard. Please try again.',
  }

  const [leaderboards, setLeaderboards] = useState([])
  const [quizzes, setQuizzes] = useState([])
  const [selectedQuiz, setSelectedQuiz] = useState('')

  const [page, setPage] = useState(1)

  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const params = {
        page,
        per_page: PAGE_SIZE,
        sort: 'rank',
        direction: 'asc',
      }

      if (selectedQuiz) {
        params.quiz_id = selectedQuiz
      }

      const [leaderboardResponse, quizResponse] = await Promise.all([
        getLeaderboards(params),
        getQuizzes({ per_page: 100 }),
      ])

      setLeaderboards(leaderboardResponse.data || [])

      setPagination({
        current_page: leaderboardResponse.meta?.current_page || 1,
        last_page: leaderboardResponse.meta?.last_page || 1,
        total: leaderboardResponse.meta?.total || 0,
      })

      setQuizzes(quizResponse.data || [])
    } catch (err) {
      setError(
        err.response?.data?.message || text.unableToLoad
      )
    } finally {
      setLoading(false)
    }
  }, [page, selectedQuiz, text.unableToLoad])

  useEffect(() => {
    loadData()
  }, [loadData])

  const topThree = useMemo(() => {
    if (page !== 1) return []

    return [...leaderboards]
      .sort((a, b) => Number(a.rank) - Number(b.rank))
      .filter((entry) => Number(entry.rank) <= 3)
  }, [leaderboards, page])

  const getQuizTitle = (quizId) => {
    const quiz = quizzes.find(
      (item) => Number(item.id) === Number(quizId)
    )

    return quiz?.title || `${text.quiz} #${quizId}`
  }

  const isCurrentUser = (entry) =>
    Number(entry.user_id) === Number(user?.id)

  const handleQuizChange = (event) => {
    setSelectedQuiz(event.target.value)
    setPage(1)
  }

  return (
    <div className="space-y-6" dir={isDari ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50">
              <Trophy size={21} className="text-indigo-600" />
            </div>

            <h1 className="text-xl font-bold text-gray-900">
              {text.title}
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            {text.description}
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="inline-flex h-9 items-center justify-center gap-2 self-start rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw
            size={15}
            className={loading ? 'animate-spin' : ''}
          />
          {text.refresh}
        </button>
      </div>

      {/* Filter and Participants */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <label
            htmlFor="leaderboard-quiz"
            className="mb-2 block text-xs font-medium text-gray-500"
          >
            {text.filterByQuiz}
          </label>

          <select
            id="leaderboard-quiz"
            value={selectedQuiz}
            onChange={handleQuizChange}
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          >
            <option value="">{text.allQuizzes}</option>

            {quizzes.map((quiz) => (
              <option key={quiz.id} value={quiz.id}>
                {quiz.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
            <Users size={20} className="text-blue-600" />
          </div>

          <div>
            <p className="text-xs text-gray-500">
              {text.totalParticipants}
            </p>

            <p className="mt-0.5 text-xl font-bold text-gray-900">
              {pagination.total}
            </p>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>

          <button
            onClick={loadData}
            className="shrink-0 font-medium underline"
          >
            {text.retry}
          </button>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <Loader2
            size={28}
            className="animate-spin text-indigo-600"
          />
        </div>
      ) : (
        <>
          {/* Top Three */}
          {topThree.length > 0 && (
            <section>
              <div className="mb-4 flex items-center gap-2">
                <Trophy size={18} className="text-indigo-600" />

                <h2 className="text-base font-semibold text-gray-900">
                  {text.topPerformers}
                </h2>
              </div>

              <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-3">
                {[2, 1, 3].map((position) => {
                  const entry = topThree.find(
                    (item) => Number(item.rank) === position
                  )

                  return entry ? (
                    <PodiumCard
                      key={entry.id}
                      entry={entry}
                      position={position}
                      text={text}
                    />
                  ) : (
                    <div key={position} />
                  )
                })}
              </div>
            </section>
          )}

          {/* Rankings */}
          <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-4">
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  {text.rankings}
                </h2>

                <p className="mt-0.5 text-xs text-gray-500">
                  {text.rankedByBestScore}
                </p>
              </div>

              <span className="text-xs text-gray-500">
                {pagination.total} {text.participants}
              </span>
            </div>

            {leaderboards.length === 0 ? (
              <div className="flex min-h-52 flex-col items-center justify-center px-4 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50">
                  <Trophy size={25} className="text-indigo-500" />
                </div>

                <h3 className="mt-3 text-sm font-semibold text-gray-700">
                  {text.noRankings}
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  {text.noRankingsDescription}
                </p>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-gray-50 text-xs font-semibold text-gray-500">
                        <th className="px-5 py-3">{text.rank}</th>
                        <th className="px-5 py-3">{text.student}</th>
                        <th className="px-5 py-3">{text.quiz}</th>
                        <th
                          className={`px-5 py-3 ${
                            isDari ? 'text-left' : 'text-right'
                          }`}
                        >
                          {text.bestScore}
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {leaderboards.map((entry) => {
                        const own = isCurrentUser(entry)
                        const rank = Number(entry.rank)
                        const style = rankStyles[rank]
                        const RankIcon = style?.icon

                        return (
                          <tr
                            key={entry.id}
                            className={`transition-colors ${
                              own
                                ? 'bg-indigo-50/70'
                                : 'hover:bg-gray-50'
                            }`}
                          >
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-2">
                                {RankIcon ? (
                                  <div
                                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${style.bg}`}
                                  >
                                    <RankIcon
                                      size={17}
                                      className={style.color}
                                    />
                                  </div>
                                ) : (
                                  <span className="w-8 text-center text-sm font-semibold text-gray-500">
                                    {rank}
                                  </span>
                                )}

                                {own && (
                                  <span className="text-xs font-medium text-indigo-600">
                                    {text.you}
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-3">
                                <Avatar
                                  user={entry.user}
                                  fallback={text.student}
                                />

                                <span className="text-sm font-medium text-gray-800">
                                  {entry.user?.name || text.unknownStudent}
                                </span>
                              </div>
                            </td>

                            <td className="px-5 py-3.5 text-sm text-gray-600">
                              {getQuizTitle(entry.quiz_id)}
                            </td>

                            <td
                              className={`px-5 py-3.5 ${
                                isDari ? 'text-left' : 'text-right'
                              }`}
                            >
                              <span className="text-sm font-bold text-gray-900">
                                {formatScore(entry.score)}
                              </span>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="divide-y divide-gray-100 md:hidden">
                  {leaderboards.map((entry) => {
                    const own = isCurrentUser(entry)
                    const rank = Number(entry.rank)
                    const style = rankStyles[rank]
                    const RankIcon = style?.icon

                    return (
                      <div
                        key={entry.id}
                        className={`flex items-center gap-3 px-4 py-3 ${
                          own ? 'bg-indigo-50/70' : ''
                        }`}
                      >
                        <div className="flex w-8 shrink-0 justify-center">
                          {RankIcon ? (
                            <div
                              className={`flex h-8 w-8 items-center justify-center rounded-lg ${style.bg}`}
                            >
                              <RankIcon
                                size={17}
                                className={style.color}
                              />
                            </div>
                          ) : (
                            <span className="text-sm font-semibold text-gray-500">
                              {rank}
                            </span>
                          )}
                        </div>

                        <Avatar
                          user={entry.user}
                          fallback={text.student}
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-semibold text-gray-800">
                              {entry.user?.name || text.unknownStudent}
                            </p>

                            {own && (
                              <span className="shrink-0 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-700">
                                {text.you}
                              </span>
                            )}
                          </div>

                          <p className="mt-1 truncate text-xs text-gray-500">
                            {getQuizTitle(entry.quiz_id)}
                          </p>
                        </div>

                        <div
                          className={`shrink-0 ${
                            isDari ? 'text-left' : 'text-right'
                          }`}
                        >
                          <p className="text-sm font-bold text-gray-900">
                            {formatScore(entry.score)}
                          </p>

                          <p className="text-[10px] text-gray-500">
                            {text.bestScore}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </>
            )}

            {/* Pagination */}
            {pagination.last_page > 1 && (
              <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3">
                <p className="text-xs text-gray-500">
                  {text.page} {pagination.current_page} {text.of}{' '}
                  {pagination.last_page}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((current) => current - 1)}
                    disabled={page <= 1}
                    aria-label={text.previousPage}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {isDari ? (
                      <ChevronRight size={17} />
                    ) : (
                      <ChevronLeft size={17} />
                    )}
                  </button>

                  <button
                    onClick={() => setPage((current) => current + 1)}
                    disabled={page >= pagination.last_page}
                    aria-label={text.nextPage}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {isDari ? (
                      <ChevronLeft size={17} />
                    ) : (
                      <ChevronRight size={17} />
                    )}
                  </button>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}