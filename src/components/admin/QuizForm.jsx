import { useEffect, useState } from "react";
import Modal from "../common/Modal";
import { useLanguage } from "../../contexts/LanguageContext";

function QuizForm({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  categories = [],
  loading = false,
  errors = {},
  onClearError,
}) {
  const { isDari } = useLanguage();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [duration, setDuration] = useState("30");
  const [status, setStatus] = useState("draft");

  const isEditing = Boolean(initialData);

  const text = {
    editQuiz: isDari ? "ویرایش آزمون" : "Edit Quiz",
    createQuiz: isDari ? "ایجاد آزمون جدید" : "Create New Quiz",
    quizTitle: isDari ? "عنوان آزمون" : "Quiz Title",
    titlePlaceholder: isDari
      ? "مثلاً: مبانی JavaScript"
      : "e.g. JavaScript Fundamentals",
    description: isDari ? "توضیحات" : "Description",
    optional: isDari ? "(اختیاری)" : "(Optional)",
    descriptionPlaceholder: isDari
      ? "توضیحات کوتاهی درباره آزمون بنویسید..."
      : "Write a short description...",
    category: isDari ? "دسته‌بندی" : "Category",
    selectCategory: isDari ? "یک دسته‌بندی انتخاب کنید" : "Select a category",
    duration: isDari ? "مدت زمان (دقیقه)" : "Duration (Minutes)",
    status: isDari ? "وضعیت" : "Status",
    draft: isDari ? "پیش‌نویس" : "Draft",
    published: isDari ? "منتشرشده" : "Published",
    closed: isDari ? "بسته‌شده" : "Closed",
    cancel: isDari ? "لغو" : "Cancel",
    saving: isDari ? "در حال ذخیره..." : "Saving...",
    saveChanges: isDari ? "ذخیره تغییرات" : "Save Changes",
    create: isDari ? "ایجاد آزمون" : "Create Quiz",
  };

  useEffect(() => {
    if (isOpen) {
      setTitle(initialData?.title || "");
      setDescription(initialData?.description || "");
      setCategoryId(
        initialData?.category_id ? String(initialData.category_id) : ""
      );
      setDuration(String(initialData?.duration ?? 30));
      setStatus(initialData?.status || "draft");
    }
  }, [isOpen, initialData]);

  const handleSubmit = (event) => {
    event.preventDefault();

    onSubmit({
      title: title.trim(),
      description: description.trim() || null,
      category_id: Number(categoryId),
      duration: Number(duration),
      status,
    });
  };

  const hasError = (field) => Boolean(errors[field]?.length);

  const inputClass = (field) =>
    `h-9 w-full rounded-lg border bg-white px-3 text-[11px] text-slate-700 outline-none transition duration-200 disabled:cursor-not-allowed disabled:bg-slate-50 ${
      hasError(field)
        ? "border-red-400 focus:border-red-400 focus:ring-2 focus:ring-red-100"
        : "border-slate-200 hover:border-slate-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
    }`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={loading ? () => {} : onClose}
      title={isEditing ? text.editQuiz : text.createQuiz}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Quiz Title */}
        <div>
          <label
            htmlFor="quiz-title"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            {text.quizTitle}
            <span className="ml-1 text-red-500">*</span>
          </label>

          <input
            id="quiz-title"
            type="text"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              onClearError?.("title");
            }}
            placeholder={text.titlePlaceholder}
            maxLength={255}
            required
            disabled={loading}
            autoFocus
            aria-invalid={hasError("title")}
            className={`placeholder:text-[10px] text-[10px] ${inputClass(
              "title"
            )}`}
          />

          {hasError("title") && (
            <p className="mt-1 text-[11px] text-red-600">
              {errors.title[0]}
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="quiz-description"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            {text.description}
            <span className="ml-1 text-slate-400">{text.optional}</span>
          </label>

          <textarea
            id="quiz-description"
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              onClearError?.("description");
            }}
            placeholder={text.descriptionPlaceholder}
            rows={3}
            disabled={loading}
            aria-invalid={hasError("description")}
            className={`w-full resize-none rounded-lg border bg-white px-3 py-2.5 text-[10px] placeholder:text-[10px] leading-5 text-slate-700 outline-none transition duration-200 disabled:cursor-not-allowed disabled:bg-slate-50 ${
              hasError("description")
                ? "border-red-400 focus:border-red-400 focus:ring-2 focus:ring-red-100"
                : "border-slate-200 hover:border-slate-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            }`}
          />

          {hasError("description") && (
            <p className="mt-1 text-[11px] text-red-600">
              {errors.description[0]}
            </p>
          )}
        </div>

        {/* Category */}
        <div>
          <label
            htmlFor="quiz-category"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            {text.category}
            <span className="ml-1 text-red-500">*</span>
          </label>

          <select
            id="quiz-category"
            value={categoryId}
            onChange={(event) => {
              setCategoryId(event.target.value);
              onClearError?.("category_id");
            }}
            required
            disabled={loading}
            aria-invalid={hasError("category_id")}
            className={inputClass("category_id")}
          >
            <option value="">{text.selectCategory}</option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          {hasError("category_id") && (
            <p className="mt-1 text-[11px] text-red-600">
              {errors.category_id[0]}
            </p>
          )}
        </div>

        {/* Duration and Status */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="quiz-duration"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              {text.duration}
              <span className="ml-1 text-red-500">*</span>
            </label>

            <input
              id="quiz-duration"
              type="number"
              min="1"
              value={duration}
              onChange={(event) => {
                setDuration(event.target.value);
                onClearError?.("duration");
              }}
              required
              disabled={loading}
              aria-invalid={hasError("duration")}
              className={inputClass("duration")}
            />

            {hasError("duration") && (
              <p className="mt-1 text-[11px] text-red-600">
                {errors.duration[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="quiz-status"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              {text.status}
            </label>

            <select
              id="quiz-status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                onClearError?.("status");
              }}
              disabled={loading}
              className={inputClass("status")}
            >
              <option value="draft">{text.draft}</option>
              <option value="published">{text.published}</option>
              <option value="closed">{text.closed}</option>
            </select>

            {hasError("status") && (
              <p className="mt-1 text-[11px] text-red-600">
                {errors.status[0]}
              </p>
            )}
          </div>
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
            disabled={
              loading ||
              !title.trim() ||
              !categoryId ||
              !duration ||
              Number(duration) < 1
            }
            className="flex h-9 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-xs font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading && (
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            )}

            {loading
              ? text.saving
              : isEditing
                ? text.saveChanges
                : text.create}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default QuizForm;