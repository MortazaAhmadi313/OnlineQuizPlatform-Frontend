import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Tag } from "lucide-react";

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../services/categoryService";

import PageHeader from "../../components/common/PageHeader";
import SearchInput from "../../components/common/SearchInput";
import DataTable from "../../components/common/DataTable";
import Pagination from "../../components/common/Pagination";
import Toast from "../../components/common/Toast";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import CategoryForm from "../../components/admin/CategoryForm";

function CategoriesPage() {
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
          err.response?.data?.message ||
            "Unable to load categories. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchCategories, 300);

    return () => clearTimeout(timer);
  }, [search, currentPage, refreshKey]);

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
          message: "Category updated successfully.",
          type: "success",
        });
      } else {
        await createCategory(formData);

        setToast({
          message: "Category created successfully.",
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
          err.response?.data?.message ||
          "Unable to save category. Please try again.",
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
        message: "Category deleted successfully.",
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
          err.response?.data?.message ||
          "Unable to delete category. Please try again.",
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
      label: "Category Name",
      render: (category) => (
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Tag size={15} />
          </div>

          <span className="font-semibold text-indigo-700">{category.name}</span>
        </div>
      ),
    },
    {
      key: "description",
      label: "Description",
      className: "max-w-md",
      render: (category) => (
        <span className="line-clamp-2 text-slate-500">
          {category.description || "No description"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      className: "w-24 text-right",
      render: (category) => (
        <div className="flex justify-end gap-1">
          {/* Edit */}
          <button
            type="button"
            onClick={() => handleEdit(category)}
            title="Edit category"
            aria-label={`Edit ${category.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 transition-all duration-200 hover:bg-indigo-600 hover:text-white"
          >
            <Pencil size={15} />
          </button>

          {/* Delete */}
          <button
            type="button"
            onClick={() => handleDelete(category)}
            title="Delete category"
            aria-label={`Delete ${category.name}`}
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
        title="Categories"
        description="Manage and organize quiz categories."
        action={
          <button
            type="button"
            onClick={handleCreate}
            className="flex h-9 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-indigo-700"
          >
            <Plus size={15} />
            Add Category
          </button>
        }
      />

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/40 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">
              All Categories
            </h2>

            <p className="mt-1 text-[11px] text-slate-500">
              Showing {pagination.from}–{pagination.to} of {pagination.total}{" "}
              categories
            </p>
          </div>

          <SearchInput
            value={search}
            onChange={(value) => {
              setSearch(value);
              setCurrentPage(1);
            }}
            placeholder="Search categories..."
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
              ? "No categories match your search."
              : "No categories have been created yet."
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
        title="Delete Category"
        message={
          categoryToDelete
            ? `Are you sure you want to delete "${categoryToDelete.name}"? This action cannot be undone.`
            : ""
        }
        confirmText="Delete"
        cancelText="Cancel"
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
