import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Tag } from "lucide-react";

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../services/categoryService";

import { useLanguage } from "../../contexts/LanguageContext";

import PageHeader from "../../components/common/PageHeader";
import SearchInput from "../../components/common/SearchInput";
import DataTable from "../../components/common/DataTable";
import Pagination from "../../components/common/Pagination";
import Toast from "../../components/common/Toast";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import CategoryForm from "../../components/admin/CategoryForm";

function CategoriesPage() {
  const { isDari } = useLanguage();

  const text = {
    title: isDari ? "دسته‌بندی‌ها" : "Categories",
    description: isDari
      ? "دسته‌بندی‌های آزمون را مدیریت و تنظیم کنید."
      : "Manage and organize quiz categories.",
    addCategory: isDari ? "افزودن دسته‌بندی" : "Add Category",
    allCategories: isDari ? "تمام دسته‌بندی‌ها" : "All Categories",
    showing: isDari ? "نمایش" : "Showing",
    of: isDari ? "از" : "of",
    categories: isDari ? "دسته‌بندی" : "categories",
    search: isDari ? "جستجوی دسته‌بندی‌ها..." : "Search categories...",
    categoryName: isDari ? "نام دسته‌بندی" : "Category Name",
    descriptionLabel: isDari ? "توضیحات" : "Description",
    noDescription: isDari ? "بدون توضیحات" : "No description",
    actions: isDari ? "عملیات" : "Actions",
    edit: isDari ? "ویرایش دسته‌بندی" : "Edit category",
    delete: isDari ? "حذف دسته‌بندی" : "Delete category",
    noSearchResults: isDari
      ? "هیچ دسته‌بندی مطابق جستجوی شما پیدا نشد."
      : "No categories match your search.",
    noCategories: isDari
      ? "هنوز هیچ دسته‌بندی ایجاد نشده است."
      : "No categories have been created yet.",
    categoryUpdated: isDari
      ? "دسته‌بندی با موفقیت به‌روزرسانی شد."
      : "Category updated successfully.",
    categoryCreated: isDari
      ? "دسته‌بندی با موفقیت ایجاد شد."
      : "Category created successfully.",
    saveError: isDari
      ? "ذخیره دسته‌بندی ناموفق بود. لطفاً دوباره تلاش کنید."
      : "Unable to save category. Please try again.",
    categoryDeleted: isDari
      ? "دسته‌بندی با موفقیت حذف شد."
      : "Category deleted successfully.",
    deleteError: isDari
      ? "حذف دسته‌بندی ناموفق بود. لطفاً دوباره تلاش کنید."
      : "Unable to delete category. Please try again.",
    loadError: isDari
      ? "بارگذاری دسته‌بندی‌ها ناموفق بود. لطفاً دوباره تلاش کنید."
      : "Unable to load categories. Please try again.",
    deleteTitle: isDari ? "حذف دسته‌بندی" : "Delete Category",
    deleteConfirmation: isDari
      ? "آیا مطمئن هستید که می‌خواهید این دسته‌بندی را حذف کنید؟ این عملیات قابل بازگشت نیست."
      : "Are you sure you want to delete this category? This action cannot be undone.",
    confirmDelete: isDari ? "حذف" : "Delete",
    cancel: isDari ? "لغو" : "Cancel",
  };

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    lastPage: 1,
    total: 0,
    from: 0,
    to: 0,
  });

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  // Delete states
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Toast state
  const [toast, setToast] = useState({
    message: "",
    type: "success",
  });

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getCategories({
          search,
          page: currentPage,
          per_page: 10,
          sort: "created_at",
          direction: "desc",
        });

        setCategories(response.data || []);

        setPagination({
          currentPage: response.meta?.current_page || 1,
          lastPage: response.meta?.last_page || 1,
          total: response.meta?.total || 0,
          from: response.meta?.from || 0,
          to: response.meta?.to || 0,
        });
      } catch (err) {
        setError(
          err.response?.data?.message || text.loadError
        );
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchCategories, 300);

    return () => clearTimeout(timer);
  }, [search, currentPage, refreshKey, isDari]);

  // Open create form
  const handleCreate = () => {
    setSelectedCategory(null);
    setFormErrors({});
    setIsFormOpen(true);
  };

  // Open edit form
  const handleEdit = (category) => {
    setSelectedCategory(category);
    setFormErrors({});
    setIsFormOpen(true);
  };

  // Close form
  const handleCloseForm = () => {
    if (saving) return;

    setIsFormOpen(false);
    setSelectedCategory(null);
    setFormErrors({});
  };

  // Clear individual field error
  const handleClearError = (field) => {
    setFormErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));
  };

  // Create or update category
  const handleSubmit = async (formData) => {
    try {
      setSaving(true);
      setFormErrors({});

      if (selectedCategory) {
        await updateCategory(selectedCategory.id, formData);

        setToast({
          message: text.categoryUpdated,
          type: "success",
        });
      } else {
        await createCategory(formData);

        setToast({
          message: text.categoryCreated,
          type: "success",
        });

        setCurrentPage(1);
      }

      setIsFormOpen(false);
      setSelectedCategory(null);
      setFormErrors({});
      setRefreshKey((previous) => previous + 1);
    } catch (err) {
      const validationErrors = err.response?.data?.errors;

      if (err.response?.status === 422 && validationErrors) {
        setFormErrors(validationErrors);
        return;
      }

      setToast({
        message:
          err.response?.data?.message || text.saveError,
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  // Open delete confirmation
  const handleDelete = (category) => {
    setCategoryToDelete(category);
  };

  // Close delete confirmation
  const handleCloseDelete = () => {
    if (deleting) return;

    setCategoryToDelete(null);
  };

  // Confirm category deletion
  const handleConfirmDelete = async () => {
    if (!categoryToDelete || deleting) return;

    try {
      setDeleting(true);

      await deleteCategory(categoryToDelete.id);

      setToast({
        message: text.categoryDeleted,
        type: "success",
      });

      setCategoryToDelete(null);

      // Move to previous page if current page becomes empty
      if (categories.length === 1 && currentPage > 1) {
        setCurrentPage((previous) => previous - 1);
      } else {
        setRefreshKey((previous) => previous + 1);
      }
    } catch (err) {
      setCategoryToDelete(null);

      setToast({
        message:
          err.response?.data?.message || text.deleteError,
        type: "error",
      });
    } finally {
      setDeleting(false);
    }
  };

  // Table columns
  const columns = [
    {
      key: "name",
      label: text.categoryName,
      render: (category) => (
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Tag size={15} />
          </div>

          <span className="font-semibold text-indigo-700">
            {category.name}
          </span>
        </div>
      ),
    },
    {
      key: "description",
      label: text.descriptionLabel,
      className: "max-w-md",
      render: (category) => (
        <span className="line-clamp-2 text-slate-500">
          {category.description || text.noDescription}
        </span>
      ),
    },
    {
      key: "actions",
      label: text.actions,
      className: "w-24 text-right",
      render: (category) => (
        <div className="flex justify-end gap-1">
          {/* Edit */}
          <button
            type="button"
            onClick={() => handleEdit(category)}
            title={text.edit}
            aria-label={`${text.edit}: ${category.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 transition-all duration-200 hover:bg-indigo-600 hover:text-white"
          >
            <Pencil size={15} />
          </button>

          {/* Delete */}
          <button
            type="button"
            onClick={() => handleDelete(category)}
            title={text.delete}
            aria-label={`${text.delete}: ${category.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 transition-all duration-200 hover:bg-red-600 hover:text-white"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* Page Header */}
      <PageHeader
        title={text.title}
        description={text.description}
        action={
          <button
            type="button"
            onClick={handleCreate}
            className="group flex w-fit items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 px-3.5 py-2 text-[11px] font-semibold text-white shadow-md shadow-indigo-200/70 transition-all duration-200 hover:shadow-lg hover:shadow-indigo-300/70"
          >
            <Plus size={15} />
            {text.addCategory}
          </button>
        }
      />

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/40 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">
              {text.allCategories}
            </h2>

            <p className="mt-1 text-[11px] text-slate-500">
              {text.showing} {pagination.from}–{pagination.to} {text.of}{" "}
              {pagination.total} {text.categories}
            </p>
          </div>

          <SearchInput
            value={search}
            onChange={(value) => {
              setSearch(value);
              setCurrentPage(1);
            }}
            placeholder={text.search}
          />
        </div>

        {/* Error */}
        {error && (
          <div className="m-4 rounded-lg border border-red-200 bg-red-50 p-4 text-xs text-red-700">
            {error}
          </div>
        )}

        {/* Table */}
        <DataTable
          columns={columns}
          data={categories}
          loading={loading}
          emptyMessage={
            search
              ? text.noSearchResults
              : text.noCategories
          }
        />

        {/* Pagination */}
        {!error && pagination.lastPage > 1 && (
          <Pagination
            currentPage={pagination.currentPage}
            lastPage={pagination.lastPage}
            onPageChange={setCurrentPage}
          />
        )}
      </section>

      {/* Category Form */}
      <CategoryForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={handleSubmit}
        initialData={selectedCategory}
        loading={saving}
        errors={formErrors}
        onClearError={handleClearError}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(categoryToDelete)}
        onClose={handleCloseDelete}
        onConfirm={handleConfirmDelete}
        title={text.deleteTitle}
        message={
          categoryToDelete
            ? isDari
              ? `آیا مطمئن هستید که می‌خواهید دسته‌بندی «${categoryToDelete.name}» را حذف کنید؟ این عملیات قابل بازگشت نیست.`
              : `Are you sure you want to delete "${categoryToDelete.name}"? This action cannot be undone.`
            : ""
        }
        confirmText={text.confirmDelete}
        cancelText={text.cancel}
        loading={deleting}
      />

      {/* Toast */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
    </div>
  );
}

export default CategoriesPage;