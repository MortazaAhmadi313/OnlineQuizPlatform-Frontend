import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Clock3,
  Eye,
  FileText,
  Loader2,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

import { useLanguage } from "../../contexts/LanguageContext";
import { getAttempts, getAttempt } from "../../services/attemptService";
import { getAnswers } from "../../services/answerService";

const formatDate = (date, isDari) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString(
    isDari ? "fa-AF" : "en-US",
  );
};

const formatDuration = (startedAt, completedAt, isDari) => {
  if (!startedAt || !completedAt) return "—";

  const seconds = Math.max(
    0,
    Math.floor((new Date(completedAt) - new Date(startedAt)) / 1000),
  );

  const minutes = Math.floor(seconds / 60);

  if (minutes < 1) {
    return isDari ? "کمتر از ۱ دقیقه" : "Less than 1 min";
  }

  return isDari ? `${minutes} دقیقه` : `${minutes} min`;
};

const MyQuizResultsPage = () => {
  const { isDari } = useLanguage();

  const text = {
    detailsTitle: isDari ? "جزئیات نتیجه آزمون" : "Quiz Result Details",
    quiz: isDari ? "آزمون" : "Quiz",
    back: isDari ? "برگشت" : "Back",
    score: isDari ? "نمره" : "Score",
    pending: isDari ? "در انتظار" : "Pending",
    questions: isDari ? "سوالات" : "Questions",
    duration: isDari ? "مدت زمان" : "Duration",
    status: isDari ? "وضعیت" : "Status",
    graded: isDari ? "نمره‌دهی‌شده" : "Graded",
    inProgress: isDari ? "در حال انجام" : "In Progress",
    pendingGrading: isDari ? "در انتظار نمره‌دهی" : "Pending Grading",
    essayNotice: isDari
      ? "پاسخ‌های تشریحی شما در انتظار نمره‌دهی استاد است. نتیجه نهایی پس از نمره‌دهی تمام سوالات تشریحی در دسترس خواهد بود."
      : "Your essay answers are waiting for teacher grading. Final results will be available after all essay questions have been graded.",
    questionReview: isDari ? "بررسی سوالات" : "Question Review",
    noAnswers: isDari ? "هیچ پاسخی یافت نشد." : "No answers found.",
    correct: isDari ? "درست" : "Correct",
    incorrect: isDari ? "نادرست" : "Incorrect",
    yourAnswer: isDari ? "پاسخ شما" : "Your Answer",
    selectedOption: isDari ? "گزینه انتخاب‌شده" : "Selected option",
    notAnswered: isDari ? "پاسخ داده نشده" : "Not answered",
    waitingGrading: isDari
      ? "در انتظار نمره‌دهی استاد"
      : "Waiting for teacher grading",
    points: isDari ? "امتیاز" : "Points",
    pageTitle: isDari ? "نتایج آزمون‌های من" : "My Quiz Results",
    pageDescription: isDari
      ? "تلاش‌ها و نتایج آزمون‌های خود را مشاهده کنید."
      : "View your quiz attempts and results.",
    refresh: isDari ? "تازه‌سازی" : "Refresh",
    totalAttempts: isDari ? "مجموع تلاش‌ها" : "Total Attempts",
    completed: isDari ? "تکمیل‌شده" : "Completed",
    averageScore: isDari ? "اوسط نمرات" : "Average Score",
    failedLoad: isDari
      ? "بارگذاری نتایج آزمون‌ها ناموفق بود."
      : "Unable to load quiz results.",
    failedDetails: isDari
      ? "بارگذاری جزئیات تلاش ناموفق بود."
      : "Unable to load attempt details.",
    searchPlaceholder: isDari ? "جستجوی آزمون‌ها..." : "Search quizzes...",
    allResults: isDari ? "تمام نتایج" : "All Results",
    searchResults: isDari ? "نتایج نمره‌دهی‌شده" : "Graded",
    noAttempts: isDari
      ? "هیچ تلاشی برای آزمون یافت نشد."
      : "No quiz attempts found.",
    quizColumn: isDari ? "آزمون" : "Quiz",
    date: isDari ? "تاریخ" : "Date",
    action: isDari ? "عملیات" : "Action",
    view: isDari ? "مشاهده" : "View",
    viewDetails: isDari ? "مشاهده جزئیات" : "View Details",
    untitledQuiz: isDari ? "آزمون بدون عنوان" : "Untitled Quiz",
    expired: isDari ? "منقضی‌شده" : "Expired",
    close: isDari ? "بستن" : "Close",
  };

  const statusConfig = {
    completed: {
      label: text.completed,
      className: "bg-emerald-50 text-emerald-700",
    },
    expired: {
      label: text.expired,
      className: "bg-amber-50 text-amber-700",
    },
    in_progress: {
      label: text.inProgress,
      className: "bg-blue-50 text-blue-700",
    },
  };

  const [attempts, setAttempts] = useState([]);
  const [selectedAttempt, setSelectedAttempt] = useState(null);
  const [answers, setAnswers] = useState([]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchAttempts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAttempts({
        per_page: 100,
        sort: "created_at",
        direction: "desc",
      });

      setAttempts(response.data ?? []);
    } catch (err) {
      setError(err.response?.data?.message || text.failedLoad);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttempts();
  }, []);

  const summary = useMemo(() => {
    const completed = attempts.filter(
      (attempt) => attempt.status !== "in_progress",
    );

    const pending = completed.filter((attempt) => !attempt.final_score_ready);

    const graded = completed.filter((attempt) => attempt.final_score_ready);

    const average = graded.length
      ? graded.reduce(
          (total, attempt) => total + Number(attempt.score || 0),
          0,
        ) / graded.length
      : 0;

    return {
      total: attempts.length,
      completed: completed.length,
      pending: pending.length,
      average: average.toFixed(1),
    };
  }, [attempts]);

  const filteredAttempts = useMemo(() => {
    return attempts.filter((attempt) => {
      const title = attempt.quiz?.title?.toLowerCase() || "";

      const matchesSearch = title.includes(search.toLowerCase());

      let matchesFilter = true;

      if (filter === "graded") {
        matchesFilter =
          attempt.status !== "in_progress" && attempt.final_score_ready;
      } else if (filter === "pending") {
        matchesFilter =
          attempt.status !== "in_progress" && !attempt.final_score_ready;
      } else if (filter === "in_progress") {
        matchesFilter = attempt.status === "in_progress";
      }

      return matchesSearch && matchesFilter;
    });
  }, [attempts, search, filter]);

  const openDetails = async (attempt) => {
    try {
      setDetailsLoading(true);
      setError("");

      const [attemptResponse, answersResponse] = await Promise.all([
        getAttempt(attempt.id),
        getAnswers({
          attempt_id: attempt.id,
          per_page: 100,
        }),
      ]);

      setSelectedAttempt(attemptResponse.data ?? attemptResponse);
      setAnswers(answersResponse.data ?? []);
    } catch (err) {
      setError(
        err.response?.data?.message || text.failedDetails,
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetails = () => {
    setSelectedAttempt(null);
    setAnswers([]);
  };

  const renderSummaryCard = (title, value, Icon, iconClass) => (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500">{title}</p>

          <h3 className="mt-2 text-xl font-semibold text-gray-800">{value}</h3>
        </div>

        <div className={`rounded-lg p-2 ${iconClass}`}>
          <Icon size={19} />
        </div>
      </div>
    </div>
  );

  if (detailsLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={28} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {selectedAttempt ? (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-semibold text-gray-800">
                {text.detailsTitle}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {selectedAttempt.quiz?.title || text.quiz}
              </p>
            </div>

            <button
              onClick={closeDetails}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 text-sm font-medium text-gray-700 transition-all duration-200 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 active:scale-[0.98] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-400"
            >
              <ArrowLeft size={16} strokeWidth={2} />
              <span>{text.back}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {renderSummaryCard(
              text.score,
              selectedAttempt.final_score_ready
                ? selectedAttempt.score
                : text.pending,
              Award,
              "bg-indigo-50 text-indigo-600",
            )}

            {renderSummaryCard(
              text.questions,
              selectedAttempt.quiz?.questions_count ?? answers.length,
              FileText,
              "bg-blue-50 text-blue-600",
            )}

            {renderSummaryCard(
              text.duration,
              formatDuration(
                selectedAttempt.started_at,
                selectedAttempt.completed_at,
                isDari,
              ),
              Clock3,
              "bg-amber-50 text-amber-600",
            )}

            {renderSummaryCard(
              text.status,
              selectedAttempt.final_score_ready
                ? text.graded
                : selectedAttempt.status === "in_progress"
                  ? text.inProgress
                  : text.pending,
              CheckCircle2,
              "bg-emerald-50 text-emerald-600",
            )}
          </div>

          {!selectedAttempt.final_score_ready &&
            selectedAttempt.status !== "in_progress" && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                {text.essayNotice}
              </div>
            )}

          <div className="rounded-lg border border-gray-200 bg-white">
            <div className="border-b border-gray-100 px-4 py-3">
              <h2 className="text-sm font-semibold text-gray-800">
                {text.questionReview}
              </h2>
            </div>

            <div className="divide-y divide-gray-100">
              {answers.length === 0 ? (
                <p className="p-5 text-center text-sm text-gray-500">
                  {text.noAnswers}
                </p>
              ) : (
                answers.map((answer, index) => {
                  const isEssay = answer.question_type === "essay";

                  const isGraded =
                    answer.awarded_points !== null &&
                    answer.awarded_points !== undefined;

                  const isCorrect =
                    isGraded && Number(answer.awarded_points) > 0;

                  return (
                    <div key={answer.id} className="p-4">
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <h3 className="text-sm font-medium text-gray-800">
                          {index + 1}. {answer.question_text}
                        </h3>

                        {selectedAttempt.final_score_ready && (
                          <span
                            className={`shrink-0 rounded-md px-2 py-1 text-xs font-medium ${
                              isCorrect
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-rose-50 text-rose-700"
                            }`}
                          >
                            {isCorrect ? text.correct : text.incorrect}
                          </span>
                        )}
                      </div>

                      <div className="rounded-md bg-gray-50 p-3">
                        <p className="mb-1 text-xs text-gray-500">
                          {text.yourAnswer}
                        </p>

                        <p className="whitespace-pre-wrap text-sm text-gray-700">
                          {answer.answer_text ||
                            (answer.option_id
                              ? `${text.selectedOption} #${answer.option_id}`
                              : text.notAnswered)}
                        </p>
                      </div>

                      {isEssay && !isGraded && (
                        <p className="mt-2 text-xs text-amber-600">
                          {text.waitingGrading}
                        </p>
                      )}

                      {selectedAttempt.final_score_ready && (
                        <div className="mt-2 text-xs text-gray-500">
                          {text.points}: {answer.awarded_points ?? 0}
                          {answer.max_points != null &&
                            ` / ${answer.max_points}`}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-semibold text-gray-800">
                {text.pageTitle}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {text.pageDescription}
              </p>
            </div>

            <button
              onClick={fetchAttempts}
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
            >
              <RefreshCw size={15} />
              {text.refresh}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {renderSummaryCard(
              text.totalAttempts,
              summary.total,
              BookOpen,
              "bg-indigo-50 text-indigo-600",
            )}

            {renderSummaryCard(
              text.completed,
              summary.completed,
              CheckCircle2,
              "bg-emerald-50 text-emerald-600",
            )}

            {renderSummaryCard(
              text.pendingGrading,
              summary.pending,
              Clock3,
              "bg-amber-50 text-amber-600",
            )}

            {renderSummaryCard(
              text.averageScore,
              summary.average,
              Award,
              "bg-blue-50 text-blue-600",
            )}
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="rounded-lg border border-gray-200 bg-white">
            <div className="flex flex-col gap-3 border-b border-gray-100 p-4 md:flex-row md:items-center md:justify-between">
              <div className="relative w-full md:max-w-xs">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={text.searchPlaceholder}
                  className="h-9 w-full rounded-lg border border-gray-200 pl-9 pr-3 text-sm outline-none focus:border-indigo-400"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="h-9 rounded-lg border border-gray-200 px-3 text-sm text-gray-600 outline-none focus:border-indigo-400"
              >
                <option value="all">{text.allResults}</option>
                <option value="graded">{text.searchResults}</option>
                <option value="pending">{text.pendingGrading}</option>
                <option value="in_progress">{text.inProgress}</option>
              </select>
            </div>

            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 size={25} className="animate-spin text-indigo-600" />
              </div>
            ) : filteredAttempts.length === 0 ? (
              <div className="py-12 text-center">
                <BookOpen size={30} className="mx-auto text-gray-300" />

                <p className="mt-3 text-sm text-gray-500">
                  {text.noAttempts}
                </p>
              </div>
            ) : (
              <>
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-xs text-gray-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">
                          {text.quizColumn}
                        </th>
                        <th className="px-4 py-3 font-medium">
                          {text.date}
                        </th>
                        <th className="px-4 py-3 font-medium">
                          {text.duration}
                        </th>
                        <th className="px-4 py-3 font-medium">
                          {text.score}
                        </th>
                        <th className="px-4 py-3 font-medium">
                          {text.status}
                        </th>
                        <th className="px-4 py-3 text-right font-medium">
                          {text.action}
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {filteredAttempts.map((attempt) => {
                        const status =
                          statusConfig[attempt.status] ||
                          statusConfig.completed;

                        return (
                          <tr key={attempt.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 font-medium text-gray-800">
                              {attempt.quiz?.title || text.untitledQuiz}
                            </td>

                            <td className="px-4 py-3 text-gray-500">
                              {formatDate(
                                attempt.completed_at || attempt.created_at,
                                isDari,
                              )}
                            </td>

                            <td className="px-4 py-3 text-gray-500">
                              {formatDuration(
                                attempt.started_at,
                                attempt.completed_at,
                                isDari,
                              )}
                            </td>

                            <td className="px-4 py-3 font-medium text-gray-700">
                              {attempt.final_score_ready
                                ? attempt.score
                                : text.pending}
                            </td>

                            <td className="px-4 py-3">
                              <span
                                className={`rounded-md px-2 py-1 text-xs font-medium ${
                                  attempt.status === "in_progress"
                                    ? status.className
                                    : attempt.final_score_ready
                                      ? "bg-emerald-50 text-emerald-700"
                                      : "bg-amber-50 text-amber-700"
                                }`}
                              >
                                {attempt.status === "in_progress"
                                  ? text.inProgress
                                  : attempt.final_score_ready
                                    ? text.graded
                                    : text.pendingGrading}
                              </span>
                            </td>

                            <td className="px-4 py-3 text-right">
                              <button
                                onClick={() => openDetails(attempt)}
                                className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
                              >
                                <Eye size={14} />
                                {text.view}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-3 p-3 md:hidden">
                  {filteredAttempts.map((attempt) => (
                    <div
                      key={attempt.id}
                      className="rounded-lg border border-gray-100 p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-medium text-gray-800">
                          {attempt.quiz?.title || text.untitledQuiz}
                        </h3>

                        <span className="text-xs font-medium text-gray-600">
                          {attempt.final_score_ready
                            ? attempt.score
                            : text.pending}
                        </span>
                      </div>

                      <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                        <span>
                          {formatDate(
                            attempt.completed_at || attempt.created_at,
                            isDari,
                          )}
                        </span>

                        <span>
                          {attempt.status === "in_progress"
                            ? text.inProgress
                            : attempt.final_score_ready
                              ? text.graded
                              : text.pendingGrading}
                        </span>
                      </div>

                      <button
                        onClick={() => openDetails(attempt)}
                        className="mt-3 flex h-8 w-full items-center justify-center gap-2 rounded-md bg-indigo-50 text-xs font-medium text-indigo-600"
                      >
                        <Eye size={14} />
                        {text.viewDetails}
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default MyQuizResultsPage;