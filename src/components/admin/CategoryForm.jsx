import { useEffect, useState } from "react";
import Modal from "../common/Modal";
import { useLanguage } from "../../contexts/LanguageContext";

function CategoryForm({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  loading = false,
  errors = {},
  onClearError,
}) {
  const { isDari } = useLanguage();

  const text = {
    editTitle: isDari ? "ویرایش دسته‌بندی" : "Edit Category",
    addTitle: isDari ? "افزودن دسته‌بندی جدید" : "Add New Category",
    categoryName: isDari ? "نام دسته‌بندی" : "Category Name",
    namePlaceholder: isDari ? "مثلاً برنامه‌نویسی" : "e.g. Programming",
    maxCharacters: isDari ? "حداکثر ۱۰۰ حرف." : "Maximum 100 characters.",
    description: isDari ? "توضیحات" : "Description",
    optional: isDari ? "(اختیاری)" : "(Optional)",
    descriptionPlaceholder: isDari
      ? "توضیحات کوتاهی بنویسید..."
      : "Write a short description...",
    cancel: isDari ? "لغو" : "Cancel",
    saving: isDari ? "در حال ذخیره..." : "Saving...",
    saveChanges: isDari ? "ذخیره تغییرات" : "Save Changes",
    createCategory: isDari ? "ایجاد دسته‌بندی" : "Create Category",
  };

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const isEditing = Boolean(initialData);

  // Populate form when editing or reset when creating
  useEffect(() => {
    if (isOpen) {
      setName(initialData?.name || "");
      setDescription(initialData?.description || "");
    }
  }, [isOpen, initialData]);

  // Handle form submission
  const handleSubmit = (event) => {
    event.preventDefault();

    onSubmit({
      name: name.trim(),
      description: description.trim() || null,
    });
  };

  // Check field errors
  const hasError = (field) => Boolean(errors[field]?.length);

  return (
    <Modal
      isOpen={isOpen}
      onClose={loading ? () => {} : onClose}
      title={isEditing ? text.editTitle : text.addTitle}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Category Name */}
        <div>
          <label
            htmlFor="category-name"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            {text.categoryName}
            <span className="ml-1 text-red-500">*</span>
          </label>

          <input
            id="category-name"
            type="text"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              onClearError?.("name");
            }}
            placeholder={text.namePlaceholder}
            maxLength={100}
            required
            disabled={loading}
            autoFocus
            aria-invalid={hasError("name")}
            aria-describedby={
              hasError("name") ? "category-name-error" : undefined
            }
            className={`h-9 w-full rounded-lg border bg-white px-3 text-[11px] text-slate-700 outline-none transition duration-200 placeholder:text-[11px] placeholder:text-slate-400 hover:border-slate-300 focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 ${
              hasError("name")
                ? "border-red-400 focus:border-red-400 focus:ring-red-100"
                : "border-slate-200 focus:border-indigo-400 focus:ring-indigo-100"
            }`}
          />

          {hasError("name") ? (
            <p
              id="category-name-error"
              className="mt-1 text-[11px] text-red-600"
            >
              {errors.name[0]}
            </p>
          ) : (
            <p className="mt-1 text-[10px] text-slate-400">
              {text.maxCharacters}
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="category-description"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            {text.description}
            <span className="ml-1 text-slate-400">{text.optional}</span>
          </label>

          <textarea
            id="category-description"
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              onClearError?.("description");
            }}
            placeholder={text.descriptionPlaceholder}
            rows={4}
            disabled={loading}
            aria-invalid={hasError("description")}
            aria-describedby={
              hasError("description")
                ? "category-description-error"
                : undefined
            }
            className={`w-full resize-none rounded-lg border bg-white px-3 py-2.5 text-[11px] leading-5 text-slate-700 outline-none transition duration-200 placeholder:text-[11px] placeholder:text-slate-400 disabled:cursor-not-allowed disabled:bg-slate-50 ${
              hasError("description")
                ? "border-red-400 focus:border-red-400 focus:ring-2 focus:ring-red-100"
                : "border-slate-200 hover:border-slate-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            }`}
          />

          {hasError("description") && (
            <p
              id="category-description-error"
              className="mt-1 text-[11px] text-red-600"
            >
              {errors.description[0]}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="h-9 rounded-lg border border-slate-200 px-4 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            {text.cancel}
          </button>

          <button
            type="submit"
            disabled={loading || !name.trim()}
            className="flex h-9 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-xs font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading && (
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            )}

            {loading
              ? text.saving
              : isEditing
                ? text.saveChanges
                : text.createCategory}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default CategoryForm;