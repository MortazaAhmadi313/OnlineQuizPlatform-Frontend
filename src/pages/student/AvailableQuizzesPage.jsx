import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  X,
  Clock,
  FileQuestion,
  Play,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  ClipboardList,
  AlertCircle,
  Eye,
  RotateCw,
  Hourglass,
} from "lucide-react";

import PageHeader from "../../components/common/PageHeader";
import { useLanguage } from "../../contexts/LanguageContext";

import { getQuizzes } from "../../services/quizService";
import { getCategories } from "../../services/categoryService";
import {
  createAttempt,
  getAttempts,
} from "../../services/attemptService";

function AvailableQuizzesPage() {
  const navigate = useNavigate();
  const { isDari } = useLanguage();

  const text = {
    title: isDari ? "آزمون‌های موجود" : "Available Quizzes",
    description: isDari
      ? "آزمون‌های موجود را بررسی کنید و دانش خود را بسنجید."
      : "Explore available quizzes and test your knowledge.",
    failedLoadCategories: isDari
      ? "بارگذاری کتگوری‌ها ناموفق بود."
      : "Failed to load categories.",
    failedLoad: isDari
      ? "بارگذاری آزمون‌ها و معلومات تلاش‌ها ناموفق بود."
      : "Failed to load quizzes and attempt information.",
    attemptIdMissing: isDari
      ? "آزمون آغاز شد، اما شناسه تلاش دریافت نشد."
      : "Attempt was created, but its ID was not returned.",
    unableStart: isDari
      ? "آغاز این آزمون ممکن نشد. لطفاً دوباره تلاش کنید."
      : "Unable to start this quiz. Please try again.",
    general: isDari ? "عمومی" : "General",
    available: isDari ? "موجود" : "Available",
    inProgress: isDari ? "در حال انجام" : "In Progress",
    pendingGrading: isDari ? "در انتظار نمره‌دهی" : "Pending Grading",
    expired: isDari ? "منقضی‌شده" : "Expired",
    completed: isDari ? "تکمیل‌شده" : "Completed",
    loading: isDari ? "در حال بارگذاری..." : "Loading...",
    continueQuiz: isDari ? "ادامه آزمون" : "Continue Quiz",
    viewResult: isDari ? "مشاهده نتیجه" : "View Result",
    startQuiz: isDari ? "شروع آزمون" : "Start Quiz",
    findQuiz: isDari ? "جستجوی آزمون" : "Find a Quiz",
    filterDescription: isDari
      ? "آزمون‌ها را جستجو کنید یا بر اساس کتگوری فیلتر نمایید."
      : "Search quizzes or filter them by category.",
    searchPlaceholder: isDari ? "جستجوی آزمون‌ها..." : "Search quizzes...",
    clearSearch: isDari ? "پاک کردن جستجو" : "Clear search",
    allCategories: isDari ? "تمام کتگوری‌ها" : "All Categories",
    exploreQuizzes: isDari ? "بررسی آزمون‌ها" : "Explore Quizzes",
    exploreDescription: isDari
      ? "یک آزمون انتخاب کنید و دانش خود را به چالش بکشید."
      : "Choose a quiz and challenge yourself.",
    quizzes: isDari ? "آزمون" : "Quizzes",
    loadingQuizzes: isDari ? "در حال بارگذاری آزمون‌ها..." : "Loading quizzes...",
    unableLoadQuizzes: isDari
      ? "بارگذاری آزمون‌ها ممکن نشد"
      : "Unable to load quizzes",
    tryAgain: isDari ? "تلاش دوباره" : "Try Again",
    noQuizzes: isDari ? "آزمونی یافت نشد" : "No Quizzes Found",
    noQuizzesDescription: isDari
      ? "هیچ آزمون موجودی با جستجو یا کتگوری انتخاب‌شده مطابقت ندارد."
      : "There are no available quizzes matching your search or category.",
    clearFilters: isDari ? "پاک کردن فیلترها" : "Clear Filters",
    noDescription: isDari ? "توضیحاتی موجود نیست." : "No description available.",
    duration: isDari ? "مدت زمان" : "Duration",
    minutes: isDari ? "دقیقه" : "min",
    questions: isDari ? "سوالات" : "Questions",
    showing: isDari ? "نمایش" : "Showing",
    of: isDari ? "از" : "of",
    previousPage: isDari ? "صفحه قبلی" : "Previous page",
    nextPage: isDari ? "صفحه بعدی" : "Next page",
  };

  const [quizzes, setQuizzes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [attempts, setAttempts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [perPage, setPerPage] = useState(() => {
    if (typeof window === "undefined") return 9;

    if (window.innerWidth < 640) return 4;
    if (window.innerWidth < 1024) return 6;

    return 9;
  });

  const [pagination, setPagination] = useState({
    currentPage: 1,
    lastPage: 1,
    total: 0,
  });

  const [startingQuizId, setStartingQuizId] = useState(null);
  const [message, setMessage] = useState(null);

  // Responsive page size
  useEffect(() => {
    const updatePerPage = () => {
      let newPerPage = 9;

      if (window.innerWidth < 640) {
        newPerPage = 4;
      } else if (window.innerWidth < 1024) {
        newPerPage = 6;
      }

      setPerPage((previous) => {
        if (previous !== newPerPage) {
          setCurrentPage(1);
        }

        return newPerPage;
      });
    };

    updatePerPage();

    window.addEventListener("resize", updatePerPage);

    return () => {
      window.removeEventListener("resize", updatePerPage);
    };
  }, []);

  // Notification
  const showMessage = (messageText, type = "error") => {
    setMessage({ text: messageText, type });

    window.setTimeout(() => {
      setMessage(null);
    }, 3500);
  };

  // Fetch quizzes and student attempts
  const fetchQuizzes = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = {
        search: search.trim() || undefined,
        category_id: categoryFilter || undefined,
        status: "published",
        page: currentPage,
        per_page: perPage,
        sort: "created_at",
        direction: "desc",
      };

      const [quizResponse, attemptResponse] = await Promise.all([
        getQuizzes(params),
        getAttempts(),
      ]);

      setQuizzes(quizResponse.data || []);
      setAttempts(attemptResponse.data || []);

      setPagination({
        currentPage: quizResponse.meta?.current_page || currentPage,
        lastPage: quizResponse.meta?.last_page || 1,
        total: quizResponse.meta?.total || 0,
      });
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || text.failedLoad;

      setError(errorMessage);
      setQuizzes([]);
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, currentPage, perPage, isDari]);

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const response = await getCategories({ per_page: 100 });

      setCategories(response.data || []);
    } catch {
      showMessage(text.failedLoadCategories);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [isDari]);

  useEffect(() => {
    fetchQuizzes();
  }, [fetchQuizzes]);

  // Search
  const handleSearch = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  // Category filter
  const handleCategoryChange = (value) => {
    setCategoryFilter(value);
    setCurrentPage(1);
  };

  // Category name
  const getCategoryName = (categoryId) => {
    return (
      categories.find(
        (category) => Number(category.id) === Number(categoryId),
      )?.name || text.general
    );
  };

  // Find student's attempt for a quiz
  const getQuizAttempt = (quizId) => {
    return attempts.find(
      (attempt) => Number(attempt.quiz_id) === Number(quizId),
    );
  };

  // Navigate to an existing attempt
  const openAttempt = (attempt) => {
    navigate(`/student/attempts/${attempt.id}`);
  };

  // Start or continue quiz
  const handleQuizAction = async (quiz) => {
    if (startingQuizId !== null) return;

    const existingAttempt = getQuizAttempt(quiz.id);

    if (existingAttempt?.status === "in_progress") {
      openAttempt(existingAttempt);
      return;
    }

    if (
      existingAttempt &&
      ["completed", "expired"].includes(existingAttempt.status)
    ) {
      openAttempt(existingAttempt);
      return;
    }

    setStartingQuizId(quiz.id);
    setMessage(null);

    try {
      const response = await createAttempt(quiz.id);

      const attempt = response?.data ?? response;

      if (!attempt?.id) {
        throw new Error(text.attemptIdMissing);
      }

      navigate(`/student/attempts/${attempt.id}`);
    } catch (err) {
      if (err.response?.status === 409) {
        try {
          const response = await getAttempts();
          const updatedAttempts = response.data || [];

          setAttempts(updatedAttempts);

          const existing = updatedAttempts.find(
            (item) => Number(item.quiz_id) === Number(quiz.id),
          );

          if (existing) {
            openAttempt(existing);
            return;
          }
        } catch {
          // Show the original error below
        }
      }

      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        text.unableStart;

      showMessage(errorMessage);
    } finally {
      setStartingQuizId(null);
    }
  };

  // Pagination
  const goToPage = (page) => {
    if (page < 1 || page > pagination.lastPage) return;

    setCurrentPage(page);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Pagination numbers
  const getPageNumbers = () => {
    const pages = [];
    const lastPage = pagination.lastPage;

    let start = Math.max(1, currentPage - 2);
    let end = Math.min(lastPage, currentPage + 2);

    if (currentPage <= 2) {
      end = Math.min(lastPage, 5);
    }

    if (currentPage >= lastPage - 1) {
      start = Math.max(1, lastPage - 4);
    }

    for (let page = start; page <= end; page++) {
      pages.push(page);
    }

    return pages;
  };

  // Attempt status badge
  const getAttemptStatus = (attempt) => {
    if (!attempt) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {text.available}
        </span>
      );
    }

    if (attempt.status === "in_progress") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-[10px] font-semibold text-sky-700">
          <RotateCw size={11} />
          {text.inProgress}
        </span>
      );
    }

    if (
      ["completed", "expired"].includes(attempt.status) &&
      attempt.final_score_ready === false
    ) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-700">
          <Hourglass size={11} />
          {text.pendingGrading}
        </span>
      );
    }

    if (attempt.status === "expired") {
      return (
        <span className="inline-flex items-center rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-semibold text-rose-700">
          {text.expired}
        </span>
      );
    }

    if (attempt.status === "completed") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-[10px] font-semibold text-teal-700">
          {text.completed}
        </span>
      );
    }

    return (
      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
        {text.available}
      </span>
    );
  };

  // Action button content
  const getActionContent = (attempt, isStarting) => {
    if (isStarting) {
      return (
        <>
          <LoaderCircle size={14} className="animate-spin" />
          {text.loading}
        </>
      );
    }

    if (attempt?.status === "in_progress") {
      return (
        <>
          <Play size={14} fill="currentColor" />
          {text.continueQuiz}
        </>
      );
    }

    if (
      attempt &&
      ["completed", "expired"].includes(attempt.status)
    ) {
      return (
        <>
          <Eye size={14} />
          {text.viewResult}
        </>
      );
    }

    return (
      <>
        <Play size={14} fill="currentColor" />
        {text.startQuiz}
      </>
    );
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <PageHeader
        title={text.title}
        description={text.description}
      />

      {/* Notification */}
      {message && (
        <div
          role="alert"
          className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-xs font-medium ${
            message.type === "info"
              ? "border-sky-200 bg-sky-50 text-sky-700"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          <AlertCircle size={15} />
          {message.text}
        </div>
      )}

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-slate-800">
            {text.findQuiz}
          </h3>

          <p className="mt-1 text-[11px] text-slate-400">
            {text.filterDescription}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Search */}
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
              placeholder={text.searchPlaceholder}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-9 pr-9 text-xs text-slate-700 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100 placeholder:text-slate-400"
            />

            {search && (
              <button
                type="button"
                onClick={() => handleSearch("")}
                aria-label={text.clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(event) => handleCategoryChange(event.target.value)}
            className="h-10 cursor-pointer rounded-lg border border-slate-200 bg-slate-50/50 px-3 text-xs text-slate-700 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
          >
            <option value="">{text.allCategories}</option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quiz Section */}
      <div className="space-y-4">
        {/* Section Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              {text.exploreQuizzes}
            </h3>

            <p className="mt-1 text-[11px] text-slate-400">
              {text.exploreDescription}
            </p>
          </div>

          {!loading && (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-[10px] font-semibold text-indigo-600">
              <ClipboardList size={13} />
              {pagination.total} {text.quizzes}
            </span>
          )}
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-white">
            <LoaderCircle
              size={30}
              className="animate-spin text-indigo-500"
            />

            <p className="mt-3 text-xs font-medium text-slate-500">
              {text.loadingQuizzes}
            </p>
          </div>
        ) : error ? (
          /* Error */
          <div className="flex min-h-[250px] flex-col items-center justify-center rounded-xl border border-rose-200 bg-rose-50/50 px-4 text-center">
            <AlertCircle size={30} className="text-rose-500" />

            <p className="mt-3 text-sm font-semibold text-slate-700">
              {text.unableLoadQuizzes}
            </p>

            <p className="mt-1 text-xs text-slate-500">{error}</p>

            <button
              type="button"
              onClick={fetchQuizzes}
              className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
            >
              {text.tryAgain}
            </button>
          </div>
        ) : quizzes.length === 0 ? (
          /* Empty State */
          <div className="flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-4 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50">
              <BookOpen size={25} className="text-indigo-500" />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-slate-700">
              {text.noQuizzes}
            </h3>

            <p className="mt-1 max-w-xs text-xs leading-5 text-slate-400">
              {text.noQuizzesDescription}
            </p>

            {(search || categoryFilter) && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategoryFilter("");
                  setCurrentPage(1);
                }}
                className="mt-4 text-xs font-semibold text-indigo-600 transition hover:text-indigo-700"
              >
                {text.clearFilters}
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Quiz Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {quizzes.map((quiz) => {
                const isStarting = startingQuizId === quiz.id;
                const attempt = getQuizAttempt(quiz.id);

                return (
                  <div
                    key={quiz.id}
                    className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100/60"
                  >
                    {/* Card Top */}
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                      <span className="inline-flex items-center rounded-md bg-violet-50 px-2.5 py-1 text-[10px] font-semibold text-violet-700">
                        {getCategoryName(quiz.category_id)}
                      </span>

                      {getAttemptStatus(attempt)}
                    </div>

                    {/* Card Content */}
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-slate-800 transition-colors group-hover:text-indigo-700">
                        {quiz.title}
                      </h3>

                      <p className="mt-2 line-clamp-2 min-h-9 text-[11px] leading-5 text-slate-500">
                        {quiz.description || text.noDescription}
                      </p>

                      {/* Quiz Information */}
                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <div className="flex items-center gap-2 rounded-lg bg-amber-50/80 px-3 py-2.5">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-100">
                            <Clock size={14} className="text-amber-600" />
                          </div>

                          <div className="min-w-0">
                            <p className="text-[9px] text-slate-400">
                              {text.duration}
                            </p>

                            <p className="text-[11px] font-bold text-slate-700">
                              {quiz.duration} {text.minutes}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 rounded-lg bg-teal-50/80 px-3 py-2.5">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-100">
                            <FileQuestion
                              size={14}
                              className="text-teal-600"
                            />
                          </div>

                          <div className="min-w-0">
                            <p className="text-[9px] text-slate-400">
                              {text.questions}
                            </p>

                            <p className="text-[11px] font-bold text-slate-700">
                              {quiz.questions_count ?? 0}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Quiz Action */}
                      <button
                        type="button"
                        onClick={() => handleQuizAction(quiz)}
                        disabled={startingQuizId !== null}
                        className="mt-4 flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 text-[11px] font-semibold text-white shadow-sm shadow-indigo-200 transition-all duration-200 hover:bg-indigo-700 hover:shadow-md hover:shadow-indigo-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {getActionContent(attempt, isStarting)}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {pagination.lastPage > 1 && (
              <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[11px] text-slate-500">
                  {text.showing}{" "}
                  <span className="font-semibold text-slate-700">
                    {(currentPage - 1) * perPage + 1}
                  </span>
                  {" - "}
                  <span className="font-semibold text-slate-700">
                    {Math.min(currentPage * perPage, pagination.total)}
                  </span>
                  {" "}
                  {text.of}{" "}
                  <span className="font-semibold text-slate-700">
                    {pagination.total}
                  </span>
                  {" "}
                  {text.quizzes}
                </p>

                <div className="flex items-center justify-center gap-1.5">
                  {/* Previous */}
                  <button
                    type="button"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    aria-label={text.previousPage}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-500"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  {/* Page Numbers */}
                  {getPageNumbers().map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => goToPage(page)}
                      aria-current={currentPage === page ? "page" : undefined}
                      className={`flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-[11px] font-semibold transition ${
                        currentPage === page
                          ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                          : "border border-slate-200 text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  {/* Next */}
                  <button
                    type="button"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === pagination.lastPage}
                    aria-label={text.nextPage}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-500"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default AvailableQuizzesPage;