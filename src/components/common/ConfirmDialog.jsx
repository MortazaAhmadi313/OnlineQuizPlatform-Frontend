import { AlertTriangle, X } from "lucide-react";
import Modal from "./Modal";
import { useLanguage } from "../../contexts/LanguageContext";

function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText,
  cancelText,
  loading = false,
}) {
  const { isDari } = useLanguage();

  const translations = {
    title: isDari ? "آیا مطمئن هستید؟" : "Are you sure?",
    message: isDari
      ? "این عملیات قابل بازگشت نیست."
      : "This action cannot be undone.",
    confirm: isDari ? "حذف" : "Delete",
    cancel: isDari ? "لغو" : "Cancel",
    deleting: isDari ? "در حال حذف..." : "Deleting...",
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={loading ? () => {} : onClose}
      title={title || translations.title}
      size="sm"
    >
      <div className="flex gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertTriangle size={20} />
        </div>

        <p className="pt-1 text-sm leading-6 text-slate-600">
          {message || translations.message}
        </p>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="h-9 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
        >
          {cancelText || translations.cancel}
        </button>

        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className="flex h-9 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          )}

          {loading ? translations.deleting : confirmText || translations.confirm}
        </button>
      </div>
    </Modal>
  );
}

export default ConfirmDialog;