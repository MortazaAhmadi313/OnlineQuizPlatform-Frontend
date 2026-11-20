import { useEffect, useState } from "react";
import {
  X,
  UserRound,
  Mail,
  ShieldCheck,
  LockKeyhole,
  Save,
} from "lucide-react";

function UserEditModal({
  user,
  onClose,
  onSubmit,
  isSubmitting = false,
  error = "",
}) {
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    role: user?.role || "student",
    password: "",
  });

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [onClose, isSubmitting]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const updatedData = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      role: formData.role,
    };

    // Password is optional during editing.
    if (formData.password.trim()) {
      updatedData.password = formData.password;
    }

    onSubmit(updatedData);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]">
      {/* Outside Click */}
      <div
        className="absolute inset-0"
        onClick={() => !isSubmitting && onClose()}
      />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-user-title"
        className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-100 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <div>
            <h2
              id="edit-user-title"
              className="text-[13px] font-bold text-slate-800"
            >
              Edit User
            </h2>

            <p className="mt-0.5 text-[10px] text-slate-400">
              Update user account information
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={15} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="space-y-3 p-4">
            {/* User ID */}
            <div className="rounded-lg border border-indigo-100 bg-indigo-50/50 px-3 py-2">
              <p className="text-[9px] text-slate-400">User ID</p>

              <p className="mt-0.5 text-[11px] font-bold text-indigo-700">
                #{user.id}
              </p>
            </div>

            {/* Name */}
            <div>
              <label
                htmlFor="edit-user-name"
                className="mb-1.5 block text-[10px] font-semibold text-slate-600"
              >
                Full Name
              </label>

              <div className="relative">
                <UserRound
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="edit-user-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  maxLength={255}
                  autoComplete="name"
                  className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-[11px] text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  placeholder="Enter full name"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="edit-user-email"
                className="mb-1.5 block text-[10px] font-semibold text-slate-600"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="edit-user-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  maxLength={255}
                  autoComplete="email"
                  className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-[11px] text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  placeholder="Enter email address"
                />
              </div>
            </div>

            {/* Role */}
            <div>
              <label
                htmlFor="edit-user-role"
                className="mb-1.5 block text-[10px] font-semibold text-slate-600"
              >
                Account Role
              </label>

              <div className="relative">
                <ShieldCheck
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <select
                  id="edit-user-role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                  className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-[11px] text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="edit-user-password"
                className="mb-1.5 block text-[10px] font-semibold text-slate-600"
              >
                New Password
                <span className="ml-1 font-normal text-slate-400">
                  (Optional)
                </span>
              </label>

              <div className="relative">
                <LockKeyhole
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="edit-user-password"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={8}
                  maxLength={255}
                  autoComplete="new-password"
                  className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-[11px] text-slate-700 outline-none transition placeholder:text-[9px] focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  placeholder="Leave empty to keep current password"
                />
              </div>

              <p className="mt-1 text-[9px] text-slate-400">
                Password must contain at least 8 characters.
              </p>
            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-rose-100 bg-rose-50 px-3 py-2 text-[10px] text-rose-600"
              >
                {error}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-2 border-t border-slate-100 px-4 py-3">
            {/* Cancel Button */}
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-[9px] font-semibold text-rose-600 transition-all hover:border-rose-300 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            {/* Save Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-[9px] font-semibold text-white shadow-sm shadow-indigo-200 transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default UserEditModal;
