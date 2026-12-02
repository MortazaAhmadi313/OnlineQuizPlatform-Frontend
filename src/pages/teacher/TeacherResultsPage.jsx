import { useEffect, useMemo, useState } from "react";
import {
  ClipboardList,
  Users,
  Award,
  Search,
  Eye,
  RefreshCw,
  X,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  FileText,
  Filter,
} from "lucide-react";

import { useLanguage } from "../../contexts/LanguageContext";
import { getAttempts, getAttempt } from "../../services/attemptService";
import { getAnswers } from "../../services/answerService";
import { getQuizzes } from "../../services/quizService";

const PAGE_SIZE = 10;

const getText = (isDari) => ({
  studentResults: isDari ? "نتایج شاگردان" : "Student Results",
  resultsDescription: isDari
    ? "تلاش‌های امتحانی را بررسی کرده و عملکرد شاگردان خود را پیگیری کنید."
    : "Review attempts and track your students' performance.",
  refresh: isDari ? "تازه‌سازی" : "Refresh",
  totalAttempts: isDari ? "مجموع تلاش‌ها" : "Total Attempts",
  completedAttempts: isDari ? "تلاش‌های تکمیل‌شده" : "Completed Attempts",
  averageScore: isDari ? "اوسط نمرات" : "Average Score",
  pendingEssays: isDari ? "مقاله‌های بررسی‌نشده" : "Pending Essays",
  quizAttempts: isDari ? "تلاش‌های امتحان" : "Quiz Attempts",
  results: isDari ? "نتیجه" : "results",
  searchPlaceholder: isDari
    ? "جستجوی شاگرد یا امتحان..."
    : "Search student or quiz...",
  allQuizzes: isDari ? "تمام امتحان‌ها" : "All Quizzes",
  allStatuses: isDari ? "تمام وضعیت‌ها" : "All Statuses",
  completed: isDari ? "تکمیل‌شده" : "Completed",
  inProgress: isDari ? "در حال اجرا" : "In Progress",
  expired: isDari ? "منقضی‌شده" : "Expired",
  loadingResults: isDari ? "در حال بارگذاری نتایج..." : "Loading results...",
  noResults: isDari ? "نتیجه‌ای پیدا نشد" : "No results found",
  changeFilters: isDari
    ? "جستجو یا فلترهای خود را تغییر دهید."
    : "Try changing your search or filters.",
  student: isDari ? "شاگرد" : "Student",
  quiz: isDari ? "امتحان" : "Quiz",
  score: isDari ? "نمره" : "Score",
  status: isDari ? "وضعیت" : "Status",
  date: isDari ? "تاریخ" : "Date",
  action: isDari ? "عملیات" : "Action",
  unknown: isDari ? "نامشخص" : "Unknown",
  unknownQuiz: isDari ? "امتحان نامشخص" : "Unknown Quiz",
  pending: isDari ? "در انتظار" : "Pending",
  essaysPending: isDari ? "مقاله در انتظار بررسی" : "essays pending",
  details: isDari ? "جزئیات" : "Details",
  showing: isDari ? "نمایش" : "Showing",
  of: isDari ? "از" : "of",
  page: isDari ? "صفحه" : "Page",
  attemptDetails: isDari ? "جزئیات تلاش" : "Attempt Details",
  close: isDari ? "بستن" : "Close",
  studentAnswers: isDari ? "پاسخ‌های شاگرد" : "Student Answers",
  loadingAnswers: isDari ? "در حال بارگذاری پاسخ‌ها..." : "Loading answers...",
  noAnswers: isDari ? "هیچ پاسخی پیدا نشد." : "No answers found.",
  failedAnswers: isDari
    ? "بارگذاری پاسخ‌ها ناموفق بود."
    : "Failed to load answers.",
  failedResults: isDari
    ? "بارگذاری نتایج ناموفق بود."
    : "Failed to load results.",
  question: isDari ? "سوال" : "Question",
  studentAnswer: isDari ? "پاسخ شاگرد" : "Student Answer",
  noAnswer: isDari ? "بدون پاسخ" : "No answer",
  correctAnswer: isDari ? "پاسخ درست" : "Correct answer",
  incorrectAnswer: isDari ? "پاسخ نادرست" : "Incorrect answer",
  awaitingGrading: isDari
    ? "در انتظار نمره‌دهی"
    : "Awaiting grading",
  pts: isDari ? "نمره" : "pts",
  pendingStatus: isDari ? "در انتظار" : "Pending",
});

const formatDate = (date, isDari) => {
  if (!date) return "—";

  return new Date(date).toLocaleString(isDari ? "fa-AF" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatus = (status, isDari) => {
  const styles = {
    completed: "bg-emerald-50 text-emerald-700",
    in_progress: "bg-amber-50 text-amber-700",
    expired: "bg-rose-50 text-rose-700",
  };

  const labels = {
    completed: isDari ? "تکمیل‌شده" : "Completed",
    in_progress: isDari ? "در حال اجرا" : "In Progress",
    expired: isDari ? "منقضی‌شده" : "Expired",
  };

  return (
    <span
      className={`inline-flex rounded-md px-2.5 py-1 text-xs font-medium ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {labels[status] || status}
    </span>
  );
};

const extractCollection = (response) => {
  if (Array.isArray(response?.data?.data)) {
    return response.data.data;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  if (Array.isArray(response)) {
    return response;
  }

  return [];
};

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h3 className="mt-2 text-2xl font-semibold text-slate-800">
            {value}
          </h3>
        </div>

        <div className={`rounded-lg p-3 ${color}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function AnswerDetails({ answer, isDari, text }) {
  const isCorrect =
    answer.correct_option_id &&
    Number(answer.option_id) === Number(answer.correct_option_id);

  const isEssay = answer.question_type === "essay";

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex-1">
          <p className="text-xs font-medium text-slate-400">
            {answer.question_type
              ?.replaceAll("_", " ")
              .replace(/^./, (char) => char.toUpperCase())}
          </p>

          <h4 className="mt-1 text-sm font-semibold text-slate-800">
            {answer.question_text || text.question}
          </h4>
        </div>

        <span className="whitespace-nowrap rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
          {answer.awarded_points ?? text.pendingStatus} /{" "}
          {answer.max_points ?? 0} {text.pts}
        </span>
      </div>

      <div className="mt-4 space-y-2 text-sm">
        <div className="rounded-md bg-slate-50 p-3">
          <p className="mb-1 text-xs text-slate-500">
            {text.studentAnswer}
          </p>
          <p className="text-slate-700">
            {answer.answer_text ||
              (answer.option_id
                ? `${isDari ? "گزینه" : "Option"} #${answer.option_id}`
                : text.noAnswer)}
          </p>
        </div>

        {!isEssay && answer.correct_option_id && (
          <div className="flex items-center gap-2 text-xs">
            {isCorrect ? (
              <CheckCircle2 size={15} className="text-emerald-600" />
            ) : (
              <XCircle size={15} className="text-rose-600" />
            )}

            <span
              className={
                isCorrect ? "text-emerald-700" : "text-rose-700"
              }
            >
              {isCorrect ? text.correctAnswer : text.incorrectAnswer}
            </span>
          </div>
        )}

        {isEssay && answer.awarded_points === null && (
          <p className="flex items-center gap-2 text-xs text-amber-700">
            <AlertCircle size={14} />
            {text.awaitingGrading}
          </p>
        )}
      </div>
    </div>
  );
}

function AttemptDetailsModal({ attempt, onClose, isDari, text }) {
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getAnswers({
          attempt_id: attempt.id,
          per_page: 100,
        });

        if (active) {
          setAnswers(extractCollection(response));
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || text.failedAnswers
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDetails();

    return () => {
      active = false;
    };
  }, [attempt.id, text.failedAnswers]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-slate-50 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
          <div>
            <h2 className="font-semibold text-slate-800">
              {text.attemptDetails}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {attempt.quiz?.title || text.quiz} ·{" "}
              {attempt.user?.name || text.student}
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label={text.close}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        </div>

        <div className="overflow-y-auto p-5">
          <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-xs text-slate-500">{text.score}</p>
              <p className="mt-1 text-lg font-semibold text-slate-800">
                {attempt.final_score_ready
                  ? attempt.score ?? 0
                  : text.pending}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-xs text-slate-500">{text.status}</p>
              <div className="mt-2">
                {getStatus(attempt.status, isDari)}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-xs text-slate-500">
                {text.pendingEssays}
              </p>
              <p className="mt-1 text-lg font-semibold text-amber-600">
                {attempt.pending_essay_count ?? 0}
              </p>
            </div>
          </div>

          <h3 className="mb-3 flex items-center gap-2 font-semibold text-slate-800">
            <FileText size={17} />
            {text.studentAnswers}
          </h3>

          {loading ? (
            <div className="py-10 text-center text-sm text-slate-500">
              {text.loadingAnswers}
            </div>
          ) : error ? (
            <div className="rounded-lg bg-rose-50 p-4 text-sm text-rose-700">
              {error}
            </div>
          ) : answers.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
              {text.noAnswers}
            </div>
          ) : (
            <div className="space-y-3">
              {answers.map((answer) => (
                <AnswerDetails
                  key={answer.id}
                  answer={answer}
                  isDari={isDari}
                  text={text}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-slate-200 bg-white px-5 py-3">
          <button
            onClick={onClose}
            className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200"
          >
            {text.close}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TeacherResultsPage() {
  const { isDari } = useLanguage();
  const text = getText(isDari);

  const [attempts, setAttempts] = useState([]);
  const [quizzes, setQuizzes] = useState([]);

  const [search, setSearch] = useState("");
  const [quizFilter, setQuizFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedAttempt, setSelectedAttempt] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [attemptResponse, quizResponse] = await Promise.all([
        getAttempts({ per_page: 100 }),
        getQuizzes({ per_page: 100 }),
      ]);

      setAttempts(extractCollection(attemptResponse));
      setQuizzes(extractCollection(quizResponse));
    } catch (err) {
      setError(
        err.response?.data?.message || text.failedResults
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [isDari]);

  const filteredAttempts = useMemo(() => {
    return attempts.filter((attempt) => {
      const studentName = attempt.user?.name || "";
      const quizTitle = attempt.quiz?.title || "";

      const matchesSearch =
        studentName.toLowerCase().includes(search.toLowerCase()) ||
        quizTitle.toLowerCase().includes(search.toLowerCase());

      const matchesQuiz =
        !quizFilter || String(attempt.quiz_id) === quizFilter;

      const matchesStatus =
        !statusFilter || attempt.status === statusFilter;

      return matchesSearch && matchesQuiz && matchesStatus;
    });
  }, [attempts, search, quizFilter, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAttempts.length / PAGE_SIZE)
  );

  const paginatedAttempts = filteredAttempts.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const completedCount = attempts.filter(
    (item) => item.status === "completed"
  ).length;

  const pendingCount = attempts.filter(
    (item) => (item.pending_essay_count || 0) > 0
  ).length;

  const averageScore = (() => {
    const graded = attempts.filter(
      (item) => item.final_score_ready && item.score !== null
    );

    if (!graded.length) return "—";

    return (
      graded.reduce((sum, item) => sum + Number(item.score), 0) /
      graded.length
    ).toFixed(1);
  })();

  useEffect(() => {
    setPage(1);
  }, [search, quizFilter, statusFilter]);

  return (
    <div className="space-y-6 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">
            {text.studentResults}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {text.resultsDescription}
          </p>
        </div>

        <button
          onClick={fetchData}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          {text.refresh}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={text.totalAttempts}
          value={attempts.length}
          icon={ClipboardList}
          color="bg-blue-50 text-blue-600"
        />

        <StatCard
          title={text.completedAttempts}
          value={completedCount}
          icon={CheckCircle2}
          color="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          title={text.averageScore}
          value={averageScore}
          icon={Award}
          color="bg-violet-50 text-violet-600"
        />

        <StatCard
          title={text.pendingEssays}
          value={pendingCount}
          icon={FileText}
          color="bg-amber-50 text-amber-600"
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
          <h2 className="font-semibold text-slate-800">
            {text.quizAttempts}
          </h2>

          <span className="text-xs text-slate-500">
            {filteredAttempts.length} {text.results}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 border-b border-slate-100 p-4 md:grid-cols-3">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={text.searchPlaceholder}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none transition focus:border-indigo-400 focus:bg-white"
            />
          </div>

          <div className="relative">
            <Filter
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <select
              value={quizFilter}
              onChange={(e) => setQuizFilter(e.target.value)}
              className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-600 outline-none focus:border-indigo-400"
            >
              <option value="">{text.allQuizzes}</option>

              {quizzes.map((quiz) => (
                <option key={quiz.id} value={quiz.id}>
                  {quiz.title}
                </option>
              ))}
            </select>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-600 outline-none focus:border-indigo-400"
          >
            <option value="">{text.allStatuses}</option>
            <option value="completed">{text.completed}</option>
            <option value="in_progress">{text.inProgress}</option>
            <option value="expired">{text.expired}</option>
          </select>
        </div>

        {error && (
          <div className="m-4 flex items-center gap-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center text-sm text-slate-500">
            {text.loadingResults}
          </div>
        ) : paginatedAttempts.length === 0 ? (
          <div className="py-16 text-center">
            <ClipboardList
              size={32}
              className="mx-auto text-slate-300"
            />
            <p className="mt-3 text-sm font-medium text-slate-600">
              {text.noResults}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {text.changeFilters}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-slate-50 text-xs font-medium uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">{text.student}</th>
                    <th className="px-5 py-3">{text.quiz}</th>
                    <th className="px-5 py-3">{text.score}</th>
                    <th className="px-5 py-3">{text.status}</th>
                    <th className="px-5 py-3">{text.date}</th>
                    <th className="px-5 py-3 text-right">{text.action}</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {paginatedAttempts.map((attempt) => (
                    <tr
                      key={attempt.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                            <Users size={15} />
                          </div>

                          <span className="text-sm font-medium text-slate-700">
                            {attempt.user?.name || text.unknown}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {attempt.quiz?.title || text.unknownQuiz}
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                        {attempt.final_score_ready
                          ? attempt.score ?? 0
                          : (
                              <span className="text-amber-600">
                                {text.pending}
                              </span>
                            )}
                      </td>

                      <td className="px-5 py-4">
                        {getStatus(attempt.status, isDari)}

                        {attempt.pending_essay_count > 0 && (
                          <p className="mt-1 text-[11px] text-amber-600">
                            {attempt.pending_essay_count} {text.essaysPending}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4 text-xs text-slate-500">
                        {formatDate(
                          attempt.completed_at || attempt.started_at,
                          isDari
                        )}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={async () => {
                            try {
                              const response = await getAttempt(attempt.id);
                              const details =
                                response?.data?.data ||
                                response?.data?.attempt ||
                                response?.data ||
                                response;

                              setSelectedAttempt(details);
                            } catch {
                              setSelectedAttempt(attempt);
                            }
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-600 transition hover:bg-indigo-100"
                        >
                          <Eye size={14} />
                          {text.details}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3">
              <p className="text-xs text-slate-500">
                {text.showing} {(page - 1) * PAGE_SIZE + 1}–
                {Math.min(page * PAGE_SIZE, filteredAttempts.length)} {text.of}{" "}
                {filteredAttempts.length}
              </p>

              <div className="flex items-center gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setPage((current) => current - 1)}
                  aria-label={isDari ? "صفحه قبلی" : "Previous page"}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                </button>

                <span className="text-xs text-slate-600">
                  {text.page} {page} {text.of} {totalPages}
                </span>

                <button
                  disabled={page === totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  aria-label={isDari ? "صفحه بعدی" : "Next page"}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {selectedAttempt && (
        <AttemptDetailsModal
          attempt={selectedAttempt}
          onClose={() => setSelectedAttempt(null)}
          isDari={isDari}
          text={text}
        />
      )}
    </div>
  );
}