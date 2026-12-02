import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ClipboardCheck,
  Search,
  RefreshCw,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  FileText,
  AlertCircle,
  ArrowLeft,
  BookOpen,
} from "lucide-react";

import { useLanguage } from "../../contexts/LanguageContext";
import PageHeader from "../../components/common/PageHeader";
import { getAnswers, gradeAnswer } from "../../services/answerService";

const getText = (isDari) => ({
  title: isDari ? "نمره‌دهی مقاله‌ها" : "Essay Grading",
  description: isDari
    ? "پاسخ‌های مقاله‌ای شاگردان را مدیریت و نمره‌دهی کنید."
    : "Manage and grade students' essay answers.",
  failedLoad: isDari
    ? "بارگذاری پاسخ‌های مقاله‌ای ناموفق بود."
    : "Failed to load essay answers.",
  failedGrade: isDari
    ? "نمره‌دهی پاسخ ناموفق بود."
    : "Failed to grade answer.",
  gradeSuccess: isDari
    ? "پاسخ با موفقیت نمره‌دهی شد."
    : "Answer graded successfully.",
  enterScore: isDari
    ? "لطفاً نمره را وارد کنید."
    : "Please enter a score.",
  scoreRange: isDari
    ? "نمره باید بین ۰ و"
    : "Score must be between 0 and",
  totalQuizzes: isDari ? "مجموع امتحان‌ها" : "Total Quizzes",
  pendingAnswers: isDari ? "پاسخ‌های بررسی‌نشده" : "Pending Answers",
  gradedAnswers: isDari ? "پاسخ‌های نمره‌دهی‌شده" : "Graded Answers",
  searchQuizzes: isDari ? "جستجوی امتحان‌ها..." : "Search quizzes...",
  refresh: isDari ? "تازه‌سازی" : "Refresh",
  noQuizzes: isDari ? "امتحانی پیدا نشد" : "No quizzes found",
  noQuizzesDescription: isDari
    ? "پاسخ‌های مقاله‌ای پس از ارسال امتحان توسط شاگردان در اینجا نمایش داده می‌شوند."
    : "Essay answers will appear here after students submit their quizzes.",
  quiz: isDari ? "امتحان" : "Quiz",
  essayAnswers: isDari ? "پاسخ‌های مقاله‌ای" : "Essay Answers",
  pending: isDari ? "در انتظار بررسی" : "Pending",
  graded: isDari ? "نمره‌دهی‌شده" : "Graded",
  action: isDari ? "عملیات" : "Action",
  viewAnswers: isDari ? "مشاهده پاسخ‌ها" : "View Answers",
  backToQuizzes: isDari ? "بازگشت به امتحان‌ها" : "Back to Quizzes",
  reviewAnswers: isDari
    ? "پاسخ‌های مقاله‌ای این امتحان را بررسی و نمره‌دهی کنید."
    : "Review and grade essay answers for this quiz.",
  unknownStudent: isDari ? "شاگرد نامشخص" : "Unknown Student",
  essayQuestion: isDari ? "سوال مقاله‌ای" : "Essay Question",
  question: isDari ? "سوال" : "Question",
  questionUnavailable: isDari
    ? "متن سوال موجود نیست."
    : "Question text unavailable",
  studentAnswer: isDari ? "پاسخ شاگرد" : "Student Answer",
  noAnswer: isDari ? "پاسخی ارائه نشده است." : "No answer provided.",
  awardedPoints: isDari ? "نمره اختصاص‌یافته" : "Awarded Points",
  enterScorePlaceholder: isDari ? "نمره را وارد کنید" : "Enter score",
  points: isDari ? "نمره" : "points",
  submitGrade: isDari ? "ثبت نمره" : "Submit Grade",
  quizNotFound: isDari ? "امتحان پیدا نشد" : "Quiz not found",
  refreshTryAgain: isDari
    ? "صفحه را تازه‌سازی کرده و دوباره تلاش کنید."
    : "Refresh the page and try again.",
  loading: isDari ? "در حال بارگذاری..." : "Loading...",
});

function EssayGradingPage() {
  const { isDari } = useLanguage();
  const text = getText(isDari);

  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [gradingId, setGradingId] = useState(null);

  const [search, setSearch] = useState("");
  const [selectedQuizId, setSelectedQuizId] = useState(null);
  const [grades, setGrades] = useState({});
  const [message, setMessage] = useState(null);

  const showMessage = useCallback((messageText, type = "success") => {
    setMessage({ text: messageText, type });

    window.setTimeout(() => {
      setMessage(null);
    }, 3500);
  }, []);

  const fetchAnswers = useCallback(async () => {
    setLoading(true);

    try {
      const response = await getAnswers({
        per_page: 100,
        sort: "created_at",
        direction: "desc",
      });

      const essayAnswers = (response.data || []).filter(
        (answer) =>
          answer.question_type === "essay" &&
          ["completed", "expired"].includes(answer.attempt_status)
      );

      setAnswers(essayAnswers);
    } catch (error) {
      showMessage(
        error.response?.data?.message || text.failedLoad,
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [showMessage, text.failedLoad]);

  useEffect(() => {
    fetchAnswers();
  }, [fetchAnswers]);

  // Group essay answers by quiz.
  const quizzes = useMemo(() => {
    const groups = new Map();

    answers.forEach((answer) => {
      const quizId = answer.quiz_id ?? answer.question?.quiz_id;

      if (!quizId) return;

      if (!groups.has(quizId)) {
        groups.set(quizId, {
          id: quizId,
          title: answer.quiz_title || (isDari ? "امتحان بدون نام" : "Untitled Quiz"),
          answers: [],
        });
      }

      groups.get(quizId).answers.push(answer);
    });

    return Array.from(groups.values()).map((quiz) => {
      const pending = quiz.answers.filter(
        (answer) => answer.awarded_points === null
      ).length;

      return {
        ...quiz,
        total: quiz.answers.length,
        pending,
        graded: quiz.answers.length - pending,
      };
    });
  }, [answers, isDari]);

  const filteredQuizzes = quizzes.filter((quiz) =>
    quiz.title.toLowerCase().includes(search.toLowerCase())
  );

  const selectedQuiz = quizzes.find(
    (quiz) => String(quiz.id) === String(selectedQuizId)
  );

  const handleGrade = async (answer) => {
    const value = grades[answer.id];

    if (value === undefined || value === "") {
      showMessage(text.enterScore, "error");
      return;
    }

    const points = Number(value);
    const maxPoints = Number(answer.max_points);

    if (
      !Number.isInteger(points) ||
      points < 0 ||
      points > maxPoints
    ) {
      showMessage(
        `${text.scoreRange} 0 ${isDari ? "تا" : "and"} ${maxPoints}.`,
        "error"
      );
      return;
    }

    setGradingId(answer.id);

    try {
      const result = await gradeAnswer(answer.id, points);

      setAnswers((previous) =>
        previous.map((item) =>
          item.id === answer.id
            ? { ...item, awarded_points: points }
            : item
        )
      );

      showMessage(result.message || text.gradeSuccess);
    } catch (error) {
      showMessage(
        error.response?.data?.message || text.failedGrade,
        "error"
      );
    } finally {
      setGradingId(null);
    }
  };

  const selectedAnswers = selectedQuiz?.answers || [];

  return (
    <div className="space-y-5">
      <PageHeader
        title={text.title}
        description={text.description}
      />

      {message && (
        <div
          role="alert"
          className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-xs font-medium ${
            message.type === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {message.type === "error" ? (
            <AlertCircle size={16} />
          ) : (
            <CheckCircle2 size={16} />
          )}
          {message.text}
        </div>
      )}

      {/* Quiz List */}
      {!selectedQuizId && (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <StatCard
              title={text.totalQuizzes}
              value={quizzes.length}
              icon={BookOpen}
              color="indigo"
            />

            <StatCard
              title={text.pendingAnswers}
              value={answers.filter(
                (answer) => answer.awarded_points === null
              ).length}
              icon={Clock3}
              color="amber"
            />

            <StatCard
              title={text.gradedAnswers}
              value={answers.filter(
                (answer) => answer.awarded_points !== null
              ).length}
              icon={ClipboardCheck}
              color="emerald"
            />
          </div>

          <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={text.searchQuizzes}
                className="h-9 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-xs outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <button
              type="button"
              onClick={fetchAnswers}
              disabled={loading}
              className="flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={loading ? "animate-spin" : ""}
              />
              {text.refresh}
            </button>
          </div>

          {loading ? (
            <LoadingState />
          ) : filteredQuizzes.length === 0 ? (
            <EmptyState
              title={text.noQuizzes}
              description={text.noQuizzesDescription}
            />
          ) : (
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead className="bg-slate-50">
                    <tr className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      <th className="px-4 py-3">{text.quiz}</th>
                      <th className="px-4 py-3 text-center">{text.essayAnswers}</th>
                      <th className="px-4 py-3 text-center">{text.pending}</th>
                      <th className="px-4 py-3 text-center">{text.graded}</th>
                      <th className="px-4 py-3 text-right">{text.action}</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredQuizzes.map((quiz) => (
                      <tr
                        key={quiz.id}
                        className="transition hover:bg-slate-50/70"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                              <FileText size={17} />
                            </div>

                            <span className="text-xs font-semibold text-slate-800">
                              {quiz.title}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-3 text-center text-xs font-medium text-slate-600">
                          {quiz.total}
                        </td>

                        <td className="px-4 py-3 text-center">
                          <span className="inline-flex rounded-md bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                            {quiz.pending}
                          </span>
                        </td>

                        <td className="px-4 py-3 text-center">
                          <span className="inline-flex rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                            {quiz.graded}
                          </span>
                        </td>

                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedQuizId(quiz.id)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-[11px] font-semibold text-white transition hover:bg-indigo-700"
                          >
                            {text.viewAnswers}
                            <ArrowLeft size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Selected Quiz Answers */}
      {selectedQuizId && (
        <>
          <button
            type="button"
            onClick={() => setSelectedQuizId(null)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 transition hover:text-indigo-600"
          >
            <ArrowLeft size={15} />
            {text.backToQuizzes}
          </button>

          {selectedQuiz ? (
            <>
              <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-800">
                      {selectedQuiz.title}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      {text.reviewAnswers}
                    </p>
                  </div>

                  <div className="flex gap-2 text-[11px] font-semibold">
                    <span className="rounded-md bg-amber-50 px-2.5 py-1 text-amber-700">
                      {selectedQuiz.pending} {text.pending}
                    </span>
                    <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-emerald-700">
                      {selectedQuiz.graded} {text.graded}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {selectedAnswers.map((answer) => {
                  const isGraded = answer.awarded_points !== null;

                  return (
                    <div
                      key={answer.id}
                      className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-3">
                        <div>
                          <p className="text-xs font-semibold text-slate-800">
                            {answer.student_name || text.unknownStudent}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-500">
                            {text.essayQuestion}
                          </p>
                        </div>

                        <span
                          className={`rounded-md px-2.5 py-1 text-[10px] font-semibold ${
                            isGraded
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {isGraded ? text.graded : text.pending}
                        </span>
                      </div>

                      <div className="space-y-4 p-4">
                        <div>
                          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                            {text.question}
                          </p>
                          <p className="text-sm font-medium leading-6 text-slate-800">
                            {answer.question_text || text.questionUnavailable}
                          </p>
                        </div>

                        <div>
                          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                            {text.studentAnswer}
                          </p>
                          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                            <p className="whitespace-pre-wrap text-xs leading-6 text-slate-700">
                              {answer.answer_text || text.noAnswer}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-end sm:justify-between">
                          <div className="w-full sm:max-w-48">
                            <label
                              htmlFor={`grade-${answer.id}`}
                              className="mb-1.5 block text-xs font-semibold text-slate-600"
                            >
                              {text.awardedPoints}
                            </label>

                            <div className="relative">
                              <input
                                id={`grade-${answer.id}`}
                                type="number"
                                min="0"
                                max={answer.max_points}
                                step="1"
                                disabled={isGraded || gradingId === answer.id}
                                value={
                                  grades[answer.id] ??
                                  answer.awarded_points ??
                                  ""
                                }
                                onChange={(event) =>
                                  setGrades((previous) => ({
                                    ...previous,
                                    [answer.id]: event.target.value,
                                  }))
                                }
                                placeholder={text.enterScorePlaceholder}
                                className="h-9 w-full rounded-lg border border-slate-200 px-3 pr-16 text-xs outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
                              />

                              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">
                                / {answer.max_points}
                              </span>
                            </div>
                          </div>

                          {isGraded ? (
                            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 size={17} />
                              {answer.awarded_points} / {answer.max_points} {text.points}
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleGrade(answer)}
                              disabled={gradingId === answer.id}
                              className="flex h-9 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {gradingId === answer.id ? (
                                <LoaderCircle size={15} className="animate-spin" />
                              ) : (
                                <ClipboardCheck size={15} />
                              )}
                              {text.submitGrade}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <EmptyState
              title={text.quizNotFound}
              description={text.refreshTryAgain}
            />
          )}
        </>
      )}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }) {
  const styles = {
    indigo: "bg-indigo-50 text-indigo-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-slate-500">{title}</p>
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${styles[color]}`}>
          <Icon size={17} />
        </div>
      </div>
      <p className="mt-2 text-2xl font-bold text-slate-800">{value}</p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex min-h-48 items-center justify-center rounded-lg border border-slate-200 bg-white">
      <LoaderCircle size={25} className="animate-spin text-indigo-600" />
    </div>
  );
}

function EmptyState({ title, description }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-4 py-12 text-center">
      <ClipboardCheck size={30} className="mx-auto text-slate-300" />
      <p className="mt-3 text-sm font-semibold text-slate-700">{title}</p>
      <p className="mt-1 text-xs text-slate-400">{description}</p>
    </div>
  );
}

export default EssayGradingPage;