import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Clock3,
  FileQuestion,
  Award,
  Search,
  ListChecks,
  CheckCircle2,
  CircleHelp,
  LoaderCircle,
  AlertCircle,
  Filter,
  Plus,
  X,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  XCircle,
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";
import { getQuiz } from "../../services/quizService";
import {
  getQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
} from "../../services/questionService";
import {
  createOption,
  updateOption,
  deleteOption,
} from "../../services/optionService";
import QuestionForm from "../../components/questions/QuestionForm";

const ITEMS_PER_PAGE = 10;

const QUESTION_TYPES = [
  { value: "multiple_choice", key: "multipleChoice" },
  { value: "true_false", key: "trueFalse" },
  { value: "short_answer", key: "shortAnswer" },
  { value: "essay", key: "essay" },
];

const translations = {
  en: {
    loadingQuestions: "Loading questions...",
    unableToLoad: "Unable to load quiz questions. Please try again.",
    tryAgain: "Try Again",
    back: "Back",
    quizQuestions: "Quiz Questions",
    manageQuizQuestions: "Manage questions and answer options for this quiz.",
    questions: "Questions",
    totalPoints: "Total Points",
    duration: "Duration",
    minutes: "min",
    manageQuestions: "Manage all questions in this quiz.",
    searchQuestions: "Search questions...",
    clearSearch: "Clear search",
    allQuestionTypes: "All Question Types",
    allLevels: "All Levels",
    easy: "Easy",
    medium: "Medium",
    hard: "Hard",
    addQuestion: "Add Question",
    defaultOrder: "Default Order",
    newestFirst: "Newest First",
    pointsLowHigh: "Points: Low to High",
    pointsHighLow: "Points: High to Low",
    difficulty: "Difficulty",
    dismissError: "Dismiss error",
    dismissWarning: "Dismiss warning",
    noMatchingQuestions: "No matching questions",
    noQuestionsYet: "No questions yet",
    changeSearchFilters: "Try changing your search or filters.",
    addFirstQuestionDescription:
      "Start by adding the first question to this quiz.",
    clearFilters: "Clear Filters",
    addFirstQuestion: "Add First Question",
    notSpecified: "Not specified",
    editQuestion: "Edit Question",
    deleteQuestion: "Delete Question",
    essayManualGrading:
      "Essay question — answers require manual grading.",
    acceptedAnswers: "Accepted Answers",
    answerOptions: "Answer Options",
    correct: "Correct",
    incorrect: "Incorrect",
    noOptions: "No answer options available.",
    showing: "Showing",
    to: "to",
    of: "of",
    previous: "Previous",
    next: "Next",
    page: "Page",
    addNewQuestion: "Add New Question",
    updateQuestionDetails:
      "Update question details and answer options.",
    createQuestionDescription: "Create a question for this quiz.",
    closeModal: "Close modal",
    unableToCreate: "Unable to create the question. Please try again.",
    questionCreatedWarning:
      "The question was created, but some options could not be saved. Please check this question before using the quiz.",
    unableToUpdate: "Unable to update the question. Please try again.",
    questionUpdatedWarning:
      "The question was updated, but some answer options could not be updated. Please review the question.",
    unableToDelete:
      "Unable to delete this question. It may already be used in student attempts.",
    deleteQuestionTitle: "Delete Question?",
    confirmDelete:
      "Are you sure you want to delete this question? This action cannot be undone.",
    cancel: "Cancel",
    deleting: "Deleting...",
    multipleChoice: "Multiple Choice",
    trueFalse: "True / False",
    shortAnswer: "Short Answer",
    essay: "Essay",
  },
  fa: {
    loadingQuestions: "در حال بارگذاری سؤالات...",
    unableToLoad: "بارگذاری سؤالات این آزمون موفق نشد. لطفاً دوباره تلاش کنید.",
    tryAgain: "تلاش دوباره",
    back: "بازگشت",
    quizQuestions: "سؤالات آزمون",
    manageQuizQuestions: "مدیریت سؤالات و گزینه‌های پاسخ این آزمون.",
    questions: "سؤالات",
    totalPoints: "مجموع امتیازات",
    duration: "مدت زمان",
    minutes: "دقیقه",
    manageQuestions: "مدیریت تمام سؤالات این آزمون.",
    searchQuestions: "جستجوی سؤالات...",
    clearSearch: "پاک کردن جستجو",
    allQuestionTypes: "تمام انواع سؤال",
    allLevels: "تمام سطوح",
    easy: "آسان",
    medium: "متوسط",
    hard: "سخت",
    addQuestion: "افزودن سؤال",
    defaultOrder: "ترتیب پیش‌فرض",
    newestFirst: "جدیدترین ابتدا",
    pointsLowHigh: "امتیاز: کم به زیاد",
    pointsHighLow: "امتیاز: زیاد به کم",
    difficulty: "درجه دشواری",
    dismissError: "بستن پیام خطا",
    dismissWarning: "بستن پیام هشدار",
    noMatchingQuestions: "هیچ سؤال مطابقی یافت نشد",
    noQuestionsYet: "هنوز سؤالی وجود ندارد",
    changeSearchFilters: "عبارت جستجو یا فیلترها را تغییر دهید.",
    addFirstQuestionDescription:
      "با افزودن اولین سؤال به این آزمون شروع کنید.",
    clearFilters: "پاک کردن فیلترها",
    addFirstQuestion: "افزودن اولین سؤال",
    notSpecified: "مشخص نشده",
    editQuestion: "ویرایش سؤال",
    deleteQuestion: "حذف سؤال",
    essayManualGrading:
      "سؤال تشریحی — پاسخ‌ها نیاز به ارزیابی دستی دارند.",
    acceptedAnswers: "پاسخ‌های قابل قبول",
    answerOptions: "گزینه‌های پاسخ",
    correct: "درست",
    incorrect: "نادرست",
    noOptions: "هیچ گزینه‌ای برای پاسخ وجود ندارد.",
    showing: "نمایش",
    to: "تا",
    of: "از",
    previous: "قبلی",
    next: "بعدی",
    page: "صفحه",
    addNewQuestion: "افزودن سؤال جدید",
    updateQuestionDetails:
      "جزئیات سؤال و گزینه‌های پاسخ را ویرایش کنید.",
    createQuestionDescription: "یک سؤال برای این آزمون ایجاد کنید.",
    closeModal: "بستن پنجره",
    unableToCreate: "ایجاد سؤال موفق نشد. لطفاً دوباره تلاش کنید.",
    questionCreatedWarning:
      "سؤال ایجاد شد، اما برخی گزینه‌ها ذخیره نشدند. پیش از استفاده از آزمون، این سؤال را بررسی کنید.",
    unableToUpdate: "ویرایش سؤال موفق نشد. لطفاً دوباره تلاش کنید.",
    questionUpdatedWarning:
      "سؤال ویرایش شد، اما برخی گزینه‌های پاسخ به‌روزرسانی نشدند. لطفاً سؤال را بررسی کنید.",
    unableToDelete:
      "حذف این سؤال موفق نشد. ممکن است قبلاً در تلاش‌های دانشجویان استفاده شده باشد.",
    deleteQuestionTitle: "حذف سؤال؟",
    confirmDelete:
      "آیا مطمئن هستید که می‌خواهید این سؤال را حذف کنید؟ این عمل قابل بازگشت نیست.",
    cancel: "لغو",
    deleting: "در حال حذف...",
    multipleChoice: "چندگزینه‌ای",
    trueFalse: "درست / نادرست",
    shortAnswer: "پاسخ کوتاه",
    essay: "تشریحی",
  },
};

function QuestionManagementPage() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isDari } = useLanguage();

  const language = isDari ? "fa" : "en";
  const t = (key) => translations[language][key] ?? translations.en[key] ?? key;

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);

  // Search and filters
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [currentPage, setCurrentPage] = useState(1);

  // Loading and errors
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [submitWarning, setSubmitWarning] = useState("");

  // Form modal
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Delete modal
  const [deletingQuestion, setDeletingQuestion] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const backPath = `/${user?.role}/quizzes`;

  // -----------------------------------------
  // Fetch quiz and questions
  // -----------------------------------------

  const fetchData = async (showLoader = true) => {
    try {
      if (showLoader) {
        setIsLoading(true);
      }

      setError("");

      const [quizResponse, questionsResponse] = await Promise.all([
        getQuiz(quizId),
        getQuestions({
          quiz_id: quizId,
          per_page: 100,
        }),
      ]);

      const quizData = quizResponse.data ?? quizResponse;
      const questionsPayload = questionsResponse.data ?? questionsResponse;

      const questionsData = Array.isArray(questionsPayload)
        ? questionsPayload
        : (questionsPayload?.data ?? []);

      setQuiz(quizData);
      setQuestions(questionsData);
    } catch (err) {
      setError(
        err.response?.data?.message || t("unableToLoad"),
      );
    } finally {
      if (showLoader) {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchData();
  }, [quizId]);

  // -----------------------------------------
  // Helpers
  // -----------------------------------------

  const getTypeLabel = (type) => {
    const labels = {
      multiple_choice: "multipleChoice",
      true_false: "trueFalse",
      short_answer: "shortAnswer",
      essay: "essay",
    };

    return labels[type] ? t(labels[type]) : type;
  };

  const getDifficultyLabel = (difficulty) => {
    const labels = {
      easy: "easy",
      medium: "medium",
      hard: "hard",
    };

    return labels[difficulty?.toLowerCase()] 
      ? t(labels[difficulty.toLowerCase()])
      : difficulty || t("notSpecified");
  };

  const getDifficultyStyle = (difficulty) => {
    const styles = {
      easy: "border-emerald-200 bg-emerald-50 text-emerald-700",
      medium: "border-amber-200 bg-amber-50 text-amber-700",
      hard: "border-rose-200 bg-rose-50 text-rose-700",
    };

    return (
      styles[difficulty?.toLowerCase()] ||
      "border-slate-200 bg-slate-50 text-slate-600"
    );
  };

  const getTypeStyle = (type) => {
    const styles = {
      multiple_choice: "border-violet-200 bg-violet-50 text-violet-700",
      true_false: "border-sky-200 bg-sky-50 text-sky-700",
      short_answer: "border-indigo-200 bg-indigo-50 text-indigo-700",
      essay: "border-amber-200 bg-amber-50 text-amber-700",
    };

    return styles[type] || "border-slate-200 bg-slate-50 text-slate-600";
  };

  const totalPoints = questions.reduce(
    (total, question) => total + Number(question.points || 0),
    0,
  );

  const typeCounts = useMemo(() => {
    return {
      multiple_choice: questions.filter((q) => q.type === "multiple_choice")
        .length,
      true_false: questions.filter((q) => q.type === "true_false").length,
      short_answer: questions.filter((q) => q.type === "short_answer").length,
      essay: questions.filter((q) => q.type === "essay").length,
    };
  }, [questions]);

  // -----------------------------------------
  // Search, filters and sorting
  // -----------------------------------------

  const filteredQuestions = useMemo(() => {
    let result = questions.filter((question) => {
      const matchesSearch = question.question_text
        ?.toLowerCase()
        .includes(search.trim().toLowerCase());

      const matchesType = typeFilter === "all" || question.type === typeFilter;

      const matchesDifficulty =
        difficultyFilter === "all" || question.difficulty === difficultyFilter;

      return matchesSearch && matchesType && matchesDifficulty;
    });

    if (sortBy === "points_asc") {
      result = [...result].sort((a, b) => Number(a.points) - Number(b.points));
    }

    if (sortBy === "points_desc") {
      result = [...result].sort((a, b) => Number(b.points) - Number(a.points));
    }

    if (sortBy === "difficulty") {
      const difficultyOrder = {
        easy: 1,
        medium: 2,
        hard: 3,
      };

      result = [...result].sort(
        (a, b) =>
          (difficultyOrder[a.difficulty] || 4) -
          (difficultyOrder[b.difficulty] || 4),
      );
    }

    if (sortBy === "newest") {
      result = [...result].reverse();
    }

    return result;
  }, [questions, search, typeFilter, difficultyFilter, sortBy]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, typeFilter, difficultyFilter, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredQuestions.length / ITEMS_PER_PAGE),
  );

  const paginatedQuestions = filteredQuestions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  // -----------------------------------------
  // Modal helpers
  // -----------------------------------------

  const openCreateModal = () => {
    setEditingQuestion(null);
    setSubmitError("");
    setSubmitWarning("");
    setShowQuestionForm(true);
  };

  const openEditModal = (question) => {
    setEditingQuestion(question);
    setSubmitError("");
    setSubmitWarning("");
    setShowQuestionForm(true);
  };

  const closeQuestionModal = () => {
    if (isSubmitting) return;

    setShowQuestionForm(false);
    setEditingQuestion(null);
    setSubmitError("");
  };

  // -----------------------------------------
  // Create question
  // -----------------------------------------

  const handleCreateQuestion = async ({ questionData, options }) => {
    let createdQuestion = null;

    try {
      setIsSubmitting(true);
      setSubmitError("");
      setSubmitWarning("");

      const questionResponse = await createQuestion({
        ...questionData,
        quiz_id: Number(quizId),
      });

      createdQuestion = questionResponse.data ?? questionResponse;

      for (const option of options) {
        await createOption({
          option_text: option.option_text,
          is_correct: option.is_correct,
          question_id: createdQuestion.id,
        });
      }

      await fetchData(false);

      setShowQuestionForm(false);
      setEditingQuestion(null);
    } catch (err) {
      if (createdQuestion) {
        await fetchData(false);

        setShowQuestionForm(false);
        setEditingQuestion(null);

        setSubmitWarning(t("questionCreatedWarning"));
      } else {
        setSubmitError(
          err.response?.data?.message || t("unableToCreate"),
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // -----------------------------------------
  // Update question and options
  // -----------------------------------------

  const handleUpdateQuestion = async ({ questionData, options }) => {
    let questionUpdated = false;

    try {
      setIsSubmitting(true);
      setSubmitError("");
      setSubmitWarning("");

      await updateQuestion(editingQuestion.id, {
        ...questionData,
        quiz_id: Number(quizId),
      });

      questionUpdated = true;

      const existingOptions = editingQuestion.options || [];

      const submittedOptionIds = options
        .filter((option) => option.id)
        .map((option) => option.id);

      // Update existing options and create new options
      for (const option of options) {
        if (option.id) {
          await updateOption(option.id, {
            option_text: option.option_text,
            is_correct: option.is_correct,
            question_id: editingQuestion.id,
          });
        } else {
          await createOption({
            option_text: option.option_text,
            is_correct: option.is_correct,
            question_id: editingQuestion.id,
          });
        }
      }

      // Remove options that were removed from the form
      const removedOptions = existingOptions.filter(
        (option) => !submittedOptionIds.includes(option.id),
      );

      for (const option of removedOptions) {
        await deleteOption(option.id);
      }

      await fetchData(false);

      setShowQuestionForm(false);
      setEditingQuestion(null);
    } catch (err) {
      if (questionUpdated) {
        await fetchData(false);

        setShowQuestionForm(false);
        setEditingQuestion(null);

        setSubmitWarning(t("questionUpdatedWarning"));
      } else {
        setSubmitError(
          err.response?.data?.message || t("unableToUpdate"),
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuestionSubmit = async (formData) => {
    if (editingQuestion) {
      await handleUpdateQuestion(formData);
    } else {
      await handleCreateQuestion(formData);
    }
  };

  // -----------------------------------------
  // Delete question
  // -----------------------------------------

  const handleDeleteQuestion = async () => {
    if (!deletingQuestion) return;

    try {
      setIsDeleting(true);
      setActionError("");

      await deleteQuestion(deletingQuestion.id);

      setDeletingQuestion(null);

      await fetchData(false);
    } catch (err) {
      setActionError(
        err.response?.data?.message || t("unableToDelete"),
      );

      setDeletingQuestion(null);
    } finally {
      setIsDeleting(false);
    }
  };

  // -----------------------------------------
  // Loading state
  // -----------------------------------------

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <LoaderCircle className="animate-spin text-violet-600" size={36} />

          <p className="text-sm font-medium text-slate-500">
            {t("loadingQuestions")}
          </p>
        </div>
      </div>
    );
  }

  // -----------------------------------------
  // Error state
  // -----------------------------------------

  if (error) {
    return (
      <div className="mx-4 mt-6 rounded-xl border border-rose-200 bg-rose-50 p-5 sm:mx-6 lg:mx-8">
        <div className="flex items-center gap-3 text-rose-700">
          <AlertCircle size={22} />
          <p className="text-sm font-medium">{error}</p>
        </div>

        <button
          type="button"
          onClick={() => fetchData()}
          className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
        >
          {t("tryAgain")}
        </button>
      </div>
    );
  }

  // -----------------------------------------
  // Main page
  // -----------------------------------------

  return (
    <div className="space-y-5 px-4 pt-4 pb-8 sm:px-6 lg:px-8">
      {/* Back Button */}
      <button
        type="button"
        onClick={() => navigate(backPath)}
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 text-sm font-semibold text-violet-700 transition hover:bg-violet-100"
      >
        <ArrowLeft size={17} />
        {t("back")}
      </button>

      {/* Quiz Overview */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Quiz Title and Description */}
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
              <BookOpen size={23} />
            </div>

            <div className="min-w-0">
              <h1 className="text-xl font-bold text-slate-800">
                {quiz?.title || t("quizQuestions")}
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                {t("manageQuizQuestions")}
              </p>
            </div>
          </div>

          {/* Compact Statistics */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:w-[570px] lg:shrink-0">
            <div className="flex items-center gap-2 rounded-xl border border-violet-100 bg-violet-50 px-3 py-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                <FileQuestion size={18} />
              </div>

              <div>
                <p className="text-xs font-medium text-violet-600">
                  {t("questions")}
                </p>

                <p className="text-base font-bold text-slate-800">
                  {questions.length}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-amber-100 bg-amber-50 px-3 py-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                <Award size={18} />
              </div>

              <div>
                <p className="text-xs font-medium text-amber-600">
                  {t("totalPoints")}
                </p>

                <p className="text-base font-bold text-slate-800">
                  {totalPoints}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-sky-100 bg-sky-50 px-3 py-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-600">
                <Clock3 size={18} />
              </div>

              <div>
                <p className="text-xs font-medium text-sky-600">
                  {t("duration")}
                </p>

                <p className="text-base font-bold text-slate-800">
                  {quiz?.duration ?? 0}
                  <span className="ml-1 text-xs font-medium">
                    {t("minutes")}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Questions Management */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 xl:flex-row xl:items-center">
          {/* Title */}
          <div className="flex shrink-0 items-center gap-3 xl:w-64">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
              <ListChecks size={22} />
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-800">
                {t("questions")}
                <span className="ml-1.5 text-sm font-semibold text-slate-400">
                  ({questions.length})
                </span>
              </h2>

              <p className="text-xs text-slate-500">
                {t("manageQuestions")}
              </p>
            </div>
          </div>

          {/* Search */}
          <div className="relative min-w-0 flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("searchQuestions")}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label={t("clearSearch")}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Question Type Filter */}
          <div className="relative shrink-0 xl:w-48">
            <Filter
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            >
              <option value="all">{t("allQuestionTypes")}</option>

              {QUESTION_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {t(type.key)}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty Filter */}
          <div className="shrink-0 xl:w-36">
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            >
              <option value="all">{t("allLevels")}</option>
              <option value="easy">{t("easy")}</option>
              <option value="medium">{t("medium")}</option>
              <option value="hard">{t("hard")}</option>
            </select>
          </div>

          {/* Add Question */}
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-4 text-sm font-semibold text-violet-700 transition hover:bg-violet-100"
          >
            <Plus size={18} />
            {t("addQuestion")}
          </button>
        </div>

        {/* Sorting and Question Type Summary */}
        <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {QUESTION_TYPES.map((type) => (
              <span
                key={type.value}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600"
              >
                {t(type.key)}: <strong>{typeCounts[type.value]}</strong>
              </span>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ArrowUpDown size={15} className="text-slate-400" />

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            >
              <option value="default">{t("defaultOrder")}</option>
              <option value="newest">{t("newestFirst")}</option>
              <option value="points_asc">{t("pointsLowHigh")}</option>
              <option value="points_desc">{t("pointsHighLow")}</option>
              <option value="difficulty">{t("difficulty")}</option>
            </select>
          </div>
        </div>

        {/* Action Error */}
        {actionError && (
          <div className="mx-4 mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />

            <p className="flex-1">{actionError}</p>

            <button
              type="button"
              onClick={() => setActionError("")}
              aria-label={t("dismissError")}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Partial Save Warning */}
        {submitWarning && (
          <div className="mx-4 mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />

            <p className="flex-1">{submitWarning}</p>

            <button
              type="button"
              onClick={() => setSubmitWarning("")}
              aria-label={t("dismissWarning")}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Questions List */}
        <div className="space-y-4 p-4 sm:p-5">
          {filteredQuestions.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-12 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-violet-100 text-violet-600">
                <CircleHelp size={28} />
              </div>

              <h3 className="text-base font-bold text-slate-700">
                {search || typeFilter !== "all" || difficultyFilter !== "all"
                  ? t("noMatchingQuestions")
                  : t("noQuestionsYet")}
              </h3>

              <p className="mt-1 max-w-sm text-sm text-slate-500">
                {search || typeFilter !== "all" || difficultyFilter !== "all"
                  ? t("changeSearchFilters")
                  : t("addFirstQuestionDescription")}
              </p>

              {search || typeFilter !== "all" || difficultyFilter !== "all" ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setTypeFilter("all");
                    setDifficultyFilter("all");
                    setSortBy("default");
                  }}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                >
                  <XCircle size={16} />
                  {t("clearFilters")}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-4 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-100"
                >
                  <Plus size={17} />
                  {t("addFirstQuestion")}
                </button>
              )}
            </div>
          ) : (
            paginatedQuestions.map((question, index) => {
              const questionNumber =
                (currentPage - 1) * ITEMS_PER_PAGE + index + 1;

              return (
                <div
                  key={question.id}
                  className="overflow-hidden rounded-xl border border-slate-200 transition hover:border-violet-200 hover:shadow-sm"
                >
                  {/* Question Header */}
                  <div className="flex flex-col gap-4 bg-slate-50/80 p-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-sm font-bold text-violet-700">
                        {questionNumber}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="whitespace-pre-wrap break-words text-sm font-semibold leading-6 text-slate-800">
                          {question.question_text}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-md border px-2 py-1 text-xs font-medium ${getTypeStyle(
                              question.type,
                            )}`}
                          >
                            {getTypeLabel(question.type)}
                          </span>

                          <span
                            className={`rounded-md border px-2 py-1 text-xs font-medium ${getDifficultyStyle(
                              question.difficulty,
                            )}`}
                          >
                            {getDifficultyLabel(question.difficulty)}
                          </span>

                          <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700">
                            {question.points} {isDari ? "امتیاز" : "Points"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex shrink-0 items-center gap-1 self-end sm:self-start">
                      <button
                        type="button"
                        onClick={() => openEditModal(question)}
                        title={t("editQuestion")}
                        aria-label={t("editQuestion")}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-indigo-600 transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-600 hover:text-white"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingQuestion(question)}
                        title={t("deleteQuestion")}
                        aria-label={t("deleteQuestion")}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-100 bg-red-50 text-red-500 transition-all duration-200 hover:border-red-200 hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Answer Options */}
                  {question.type === "essay" ? (
                    <div className="p-4">
                      <div className="rounded-lg border border-sky-100 bg-sky-50 p-3 text-sm text-sky-700">
                        {t("essayManualGrading")}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {question.type === "short_answer"
                          ? t("acceptedAnswers")
                          : t("answerOptions")}
                      </p>

                      {question.options?.length > 0 ? (
                        <div className="space-y-2">
                          {question.options.map((option, optionIndex) => (
                            <div
                              key={option.id}
                              className={`flex min-w-0 items-start gap-3 rounded-lg border p-3 ${
                                option.is_correct
                                  ? "border-emerald-200 bg-emerald-50/70"
                                  : "border-slate-200 bg-white"
                              }`}
                            >
                              <div
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                                  option.is_correct
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-slate-100 text-slate-500"
                                }`}
                              >
                                {String.fromCharCode(65 + optionIndex)}
                              </div>

                              <span className="min-w-0 flex-1 whitespace-pre-wrap break-words pt-1 text-sm leading-5 text-slate-700">
                                {option.option_text}
                              </span>

                              {option.is_correct ? (
                                <span className="inline-flex shrink-0 items-center gap-1 pt-1 text-xs font-semibold text-emerald-700">
                                  <CheckCircle2 size={16} />
                                  {t("correct")}
                                </span>
                              ) : (
                                <span className="shrink-0 pt-1 text-xs text-slate-400">
                                  {t("incorrect")}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-500">
                          {t("noOptions")}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Pagination */}
        {filteredQuestions.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              {t("showing")}{" "}
              <strong className="text-slate-700">
                {(currentPage - 1) * ITEMS_PER_PAGE + 1}
              </strong>{" "}
              {t("to")}{" "}
              <strong className="text-slate-700">
                {Math.min(
                  currentPage * ITEMS_PER_PAGE,
                  filteredQuestions.length,
                )}
              </strong>{" "}
              {t("of")}{" "}
              <strong className="text-slate-700">
                {filteredQuestions.length}
              </strong>{" "}
              {t("questions").toLowerCase()}
            </p>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                disabled={currentPage === 1}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                {t("previous")}
              </button>

              <span className="px-2 text-xs font-medium text-slate-600">
                {t("page")} {currentPage} {isDari ? "از" : "of"} {totalPages}
              </span>

              <button
                type="button"
                onClick={() =>
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
                }
                disabled={currentPage === totalPages}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t("next")}
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Question Modal */}
      {showQuestionForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-slate-50 shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {editingQuestion
                    ? t("editQuestion")
                    : t("addNewQuestion")}
                </h2>

                <p className="text-xs text-slate-500">
                  {editingQuestion
                    ? t("updateQuestionDetails")
                    : t("createQuestionDescription")}
                </p>
              </div>

              <button
                type="button"
                onClick={closeQuestionModal}
                disabled={isSubmitting}
                aria-label={t("closeModal")}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-5">
              {submitError && (
                <div className="mb-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  <p>{submitError}</p>
                </div>
              )}

              <QuestionForm
                key={editingQuestion?.id ?? "new-question"}
                initialData={editingQuestion}
                onSubmit={handleQuestionSubmit}
                onCancel={closeQuestionModal}
                isSubmitting={isSubmitting}
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingQuestion && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                <Trash2 size={22} />
              </div>

              <div>
                <h2 className="text-base font-bold text-slate-800">
                  {t("deleteQuestionTitle")}
                </h2>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  {t("confirmDelete")}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="line-clamp-3 whitespace-pre-wrap text-sm font-medium text-slate-700">
                {deletingQuestion.question_text}
              </p>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingQuestion(null)}
                disabled={isDeleting}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                {t("cancel")}
              </button>

              <button
                type="button"
                onClick={handleDeleteQuestion}
                disabled={isDeleting}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-rose-600 px-4 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeleting ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Trash2 size={17} />
                )}

                {isDeleting ? t("deleting") : t("deleteQuestion")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default QuestionManagementPage;