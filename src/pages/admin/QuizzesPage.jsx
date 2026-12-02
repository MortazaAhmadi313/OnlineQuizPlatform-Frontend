import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";

import {
  Edit2,
  Plus,
  Trash2,
  Clock,
  FileQuestion,
  ListChecks,
  X,
  Search,
} from "lucide-react";

import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import Pagination from "../../components/common/Pagination";
import QuizForm from "../../components/admin/QuizForm";

import {
  getQuizzes,
  createQuiz,
  updateQuiz,
  deleteQuiz,
} from "../../services/quizService";

import { getCategories } from "../../services/categoryService";
import ConfirmDialog from "../../components/common/ConfirmDialog";

function QuizzesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isDari } = useLanguage();

  const [quizzes, setQuizzes] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    lastPage: 1,
  });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState(null);

  const text = {
    title: isDari ? "مدیریت آزمون‌ها" : "Quizzes Management",
    description: isDari
      ? "ایجاد، مدیریت و نظارت بر آزمون‌های پلتفرم."
      : "Create, manage and monitor platform quizzes.",

    addQuiz: isDari ? "افزودن آزمون" : "Add Quiz",

    filterQuizzes: isDari ? "فیلتر آزمون‌ها" : "Filter Quizzes",
    filterDescription: isDari
      ? "جستجو و فیلتر آزمون‌ها بر اساس دسته‌بندی یا وضعیت."
      : "Search and filter quizzes by category or status.",

    searchQuiz: isDari ? "جستجوی آزمون..." : "Search Quiz...",
    clearSearch: isDari ? "پاک کردن جستجو" : "Clear search",

    allCategories: isDari ? "تمام دسته‌بندی‌ها" : "All Categories",
    allStatuses: isDari ? "تمام وضعیت‌ها" : "All Statuses",

    draft: isDari ? "پیش‌نویس" : "Draft",
    published: isDari ? "منتشرشده" : "Published",
    closed: isDari ? "بسته‌شده" : "Closed",

    allQuizzes: isDari ? "تمام آزمون‌ها" : "All Quizzes",
    manageDescription: isDari
      ? "مدیریت آزمون‌های پلتفرم."
      : "Manage your platform quizzes.",

    records: isDari ? "رکورد" : "Records",
    noQuizzes: isDari ? "هیچ آزمونی یافت نشد." : "No quizzes found.",

    quiz: isDari ? "آزمون" : "Quiz",
    category: isDari ? "دسته‌بندی" : "Category",
    duration: isDari ? "مدت زمان" : "Duration",
    questions: isDari ? "سؤالات" : "Questions",
    status: isDari ? "وضعیت" : "Status",
    actions: isDari ? "عملیات" : "Actions",

    noDescription: isDari
      ? "توضیحاتی موجود نیست"
      : "No description available",

    unknown: isDari ? "نامشخص" : "Unknown",
    minute: isDari ? "دقیقه" : "min",

    manageQuestions: isDari ? "مدیریت سؤالات" : "Manage Questions",
    editQuiz: isDari ? "ویرایش آزمون" : "Edit quiz",
    deleteQuiz: isDari ? "حذف آزمون" : "Delete quiz",

    failedQuizzes: isDari
      ? "بارگذاری آزمون‌ها ناموفق بود."
      : "Failed to load quizzes.",

    failedCategories: isDari
      ? "بارگذاری دسته‌بندی‌ها ناموفق بود."
      : "Failed to load categories.",

    quizUpdated: isDari
      ? "آزمون با موفقیت ویرایش شد."
      : "Quiz updated successfully.",

    quizCreated: isDari
      ? "آزمون با موفقیت ایجاد شد."
      : "Quiz created successfully.",

    somethingWrong: isDari
      ? "مشکلی رخ داده است."
      : "Something went wrong.",

    quizDeleted: isDari
      ? "آزمون با موفقیت حذف شد."
      : "Quiz deleted successfully.",

    failedDelete: isDari
      ? "حذف آزمون ناموفق بود."
      : "Failed to delete quiz.",

    deleteTitle: isDari ? "حذف آزمون؟" : "Delete Quiz?",

    deleteMessage: isDari
      ? `آیا مطمئن هستید که می‌خواهید آزمون "${selectedQuiz?.title}" را حذف کنید؟ این عملیات قابل بازگشت نیست.`
      : `Are you sure you want to delete "${selectedQuiz?.title}"? This action cannot be undone.`,
  };

  const showMessage = (messageText, type = "success") => {
    setMessage({ text: messageText, type });

    window.setTimeout(() => {
      setMessage(null);
    }, 3500);
  };

  // Fetch quizzes
  const fetchQuizzes = useCallback(async () => {
    setLoading(true);

    try {
      const params = {
        search: search || undefined,
        category_id: categoryFilter || undefined,
        status: statusFilter || undefined,
        page: currentPage,
        per_page: 10,
        sort: "created_at",
        direction: "desc",
      };

      const response = await getQuizzes(params);

      setQuizzes(response.data || []);

      setPagination({
        currentPage: response.meta?.current_page || 1,
        lastPage: response.meta?.last_page || 1,
      });
    } catch (error) {
      showMessage(
        error.response?.data?.message || text.failedQuizzes,
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, statusFilter, currentPage, isDari]);

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const response = await getCategories({ per_page: 100 });
      setCategories(response.data || []);
    } catch {
      showMessage(text.failedCategories, "error");
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchQuizzes();
  }, [fetchQuizzes]);

  // Search and filters
  const handleSearch = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleFilterChange = (setter, value) => {
    setter(value);
    setCurrentPage(1);
  };

  // Form handlers
  const openCreateForm = () => {
    setEditingQuiz(null);
    setErrors({});
    setIsFormOpen(true);
  };

  const openEditForm = (quiz) => {
    setEditingQuiz(quiz);
    setErrors({});
    setIsFormOpen(true);
  };

  const closeForm = () => {
    if (saving) return;

    setIsFormOpen(false);
    setEditingQuiz(null);
    setErrors({});
  };

  const handleSubmit = async (data) => {
    setSaving(true);
    setErrors({});

    try {
      if (editingQuiz) {
        await updateQuiz(editingQuiz.id, data);
        showMessage(text.quizUpdated);
      } else {
        await createQuiz(data);
        showMessage(text.quizCreated);
      }

      setIsFormOpen(false);
      setEditingQuiz(null);
      setErrors({});

      fetchQuizzes();
    } catch (error) {
      const response = error.response?.data;

      if (response?.errors) {
        setErrors(response.errors);
      } else {
        showMessage(response?.message || text.somethingWrong, "error");
      }
    } finally {
      setSaving(false);
    }
  };

  // Open delete confirmation dialog
  const handleDelete = (quiz) => {
    setSelectedQuiz(quiz);
    setIsDeleteDialogOpen(true);
  };

  // Confirm and delete quiz
  const confirmDelete = async () => {
    if (!selectedQuiz) return;

    setDeletingId(selectedQuiz.id);

    try {
      await deleteQuiz(selectedQuiz.id);

      showMessage(text.quizDeleted);

      setIsDeleteDialogOpen(false);
      setSelectedQuiz(null);

      if (quizzes.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      } else {
        fetchQuizzes();
      }
    } catch (error) {
      showMessage(
        error.response?.data?.message || text.failedDelete,
        "error",
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Category name
  const getCategoryName = (categoryId) => {
    return (
      categories.find((category) => Number(category.id) === Number(categoryId))
        ?.name || text.unknown
    );
  };

  // Status styles
  const statusStyles = {
    draft: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
    published: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    closed: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
  };

  const getStatusLabel = (status) => {
    if (!isDari) return status;

    const labels = {
      draft: "پیش‌نویس",
      published: "منتشرشده",
      closed: "بسته‌شده",
    };

    return labels[status] || status;
  };

  // Table columns
  const columns = [
    {
      key: "title",
      label: text.quiz,
      render: (quiz) => (
        <div className="min-w-[170px]">
          <p className="font-semibold text-slate-800">{quiz.title}</p>

          <p className="mt-1 line-clamp-1 text-[11px] text-slate-400">
            {quiz.description || text.noDescription}
          </p>
        </div>
      ),
    },

    {
      key: "category_id",
      label: text.category,
      render: (quiz) => (
        <span className="inline-flex items-center rounded-md bg-violet-50 px-2.5 py-1 text-[11px] font-medium text-violet-700">
          {getCategoryName(quiz.category_id)}
        </span>
      ),
    },

    {
      key: "duration",
      label: text.duration,
      render: (quiz) => (
        <span className="inline-flex items-center gap-1.5 text-slate-600">
          <Clock size={14} className="text-indigo-500" />
          {quiz.duration} {text.minute}
        </span>
      ),
    },

    {
      key: "questions_count",
      label: text.questions,
      render: (quiz) => (
        <span className="inline-flex items-center gap-1.5 text-slate-600">
          <FileQuestion size={14} className="text-violet-500" />
          {quiz.questions_count ?? 0}
        </span>
      ),
    },

    {
      key: "status",
      label: text.status,
      render: (quiz) => (
        <span
          className={`inline-flex items-center rounded-md px-2.5 py-1 text-[10px] font-semibold capitalize ${
            statusStyles[quiz.status] || statusStyles.draft
          }`}
        >
          {getStatusLabel(quiz.status)}
        </span>
      ),
    },

    {
      key: "actions",
      label: text.actions,
      className: "text-right",
      render: (quiz) => (
        <div className="flex justify-end gap-1.5">
          <button
            type="button"
            onClick={() =>
              navigate(`/${user.role}/quizzes/${quiz.id}/questions`)
            }
            title={text.manageQuestions}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-violet-200 bg-violet-50 px-2.5 text-[11px] font-semibold text-violet-700 shadow-sm transition-all duration-200 hover:border-violet-500 hover:bg-violet-600 hover:text-white hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 focus-visible:ring-offset-1"
          >
            <ListChecks size={14} />
            <span>{text.questions}</span>
          </button>

          <button
            type="button"
            onClick={() => openEditForm(quiz)}
            title={text.editQuiz}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-indigo-600 transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-600 hover:text-white"
          >
            <Edit2 size={14} />
          </button>

          <button
            type="button"
            onClick={() => handleDelete(quiz)}
            disabled={deletingId === quiz.id}
            title={text.deleteQuiz}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-100 bg-red-50 text-red-500 transition-all duration-200 hover:border-red-200 hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            {deletingId === quiz.id ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              <Trash2 size={14} />
            )}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <PageHeader
        title={text.title}
        description={text.description}
        action={
          <button
            type="button"
            onClick={openCreateForm}
            className="group flex w-fit items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 px-3.5 py-2 text-[11px] font-semibold text-white shadow-md shadow-indigo-200/70 transition-all duration-200 hover:shadow-lg hover:shadow-indigo-300/70"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white/20">
              <Plus size={13} />
            </span>
            {text.addQuiz}
          </button>
        }
      />

      {/* Notification */}
      {message && (
        <div
          role="alert"
          className={`flex items-center rounded-lg border px-4 py-3 text-xs font-medium ${
            message.type === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Filters */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3">
          <h3 className="text-xs font-semibold text-slate-700">
            {text.filterQuizzes}
          </h3>

          <p className="mt-1 text-[11px] text-slate-400">
            {text.filterDescription}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {/* Search */}
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder={text.searchQuiz}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-[11px] text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 placeholder:text-[10px]"
            />

            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCurrentPage(1);
                }}
                aria-label={text.clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(event) =>
              handleFilterChange(setCategoryFilter, event.target.value)
            }
            className="h-10 cursor-pointer rounded-lg border border-slate-200 bg-slate-50/50 px-3 text-xs text-slate-700 outline-none transition-all duration-200 hover:border-indigo-300 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
          >
            <option value="">{text.allCategories}</option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(event) =>
              handleFilterChange(setStatusFilter, event.target.value)
            }
            className="h-10 cursor-pointer rounded-lg border border-slate-200 bg-slate-50/50 px-3 text-xs text-slate-700 outline-none transition-all duration-200 hover:border-indigo-300 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
          >
            <option value="">{text.allStatuses}</option>
            <option value="draft">{text.draft}</option>
            <option value="published">{text.published}</option>
            <option value="closed">{text.closed}</option>
          </select>
        </div>
      </div>

      {/* Quiz Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <div>
            <h3 className="text-xs font-semibold text-slate-800">
              {text.allQuizzes}
            </h3>

            <p className="mt-0.5 text-[10px] text-slate-400">
              {text.manageDescription}
            </p>
          </div>

          <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-[10px] font-semibold text-indigo-600">
            {quizzes.length} {text.records}
          </span>
        </div>

        <div className="[&_thead]:bg-slate-50 [&_thead_th]:border-b [&_thead_th]:border-slate-200 [&_thead_th]:px-4 [&_thead_th]:py-3 [&_thead_th]:text-[10px] [&_thead_th]:font-bold [&_thead_th]:uppercase [&_thead_th]:tracking-wider [&_thead_th]:text-slate-500 [&_tbody_tr]:border-b [&_tbody_tr]:border-slate-100 [&_tbody_tr]:transition-colors [&_tbody_tr:hover]:bg-indigo-50/40 [&_tbody_td]:px-4 [&_tbody_td]:py-3.5">
          <DataTable
            columns={columns}
            data={quizzes}
            loading={loading}
            emptyMessage={text.noQuizzes}
          />
        </div>

        <div className="border-t border-slate-100">
          <Pagination
            currentPage={pagination.currentPage}
            lastPage={pagination.lastPage}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>

      {/* Quiz Form */}
      <QuizForm
        isOpen={isFormOpen}
        onClose={closeForm}
        onSubmit={handleSubmit}
        initialData={editingQuiz}
        categories={categories}
        loading={saving}
        errors={errors}
        onClearError={(field) =>
          setErrors((previous) => ({
            ...previous,
            [field]: [],
          }))
        }
      />

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          if (deletingId !== null) return;

          setIsDeleteDialogOpen(false);
          setSelectedQuiz(null);
        }}
        onConfirm={confirmDelete}
        title={text.deleteTitle}
        message={text.deleteMessage}
        confirmText={text.deleteQuiz}
        loading={deletingId !== null}
      />
    </div>
  );
}

export default QuizzesPage;