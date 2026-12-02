import { useEffect, useState } from "react";
import {
  UserPlus,
  User,
  Mail,
  Lock,
  ShieldCheck,
  Eye,
  EyeOff,
  Check,
  X,
} from "lucide-react";

import Modal from "../common/Modal";
import PasswordStrengthMeter from "../auth/PasswordStrengthMeter";
import { useLanguage } from "../../contexts/LanguageContext";

const initialFormData = {
  name: "",
  email: "",
  password: "",
  password_confirmation: "",
  role: "student",
};

function UserForm({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting = false,
  errors = {},
  error = "",
}) {
  const { isDari } = useLanguage();

  const text = {
    title: isDari ? "افزودن کاربر جدید" : "Add New User",
    fullName: isDari ? "نام کامل" : "Full Name",
    enterFullName: isDari ? "نام کامل را وارد کنید" : "Enter full name",
    email: isDari ? "آدرس ایمیل" : "Email Address",
    enterEmail: isDari ? "آدرس ایمیل را وارد کنید" : "Enter email address",
    password: isDari ? "رمز عبور" : "Password",
    createStrongPassword: isDari ? "یک رمز عبور قوی ایجاد کنید" : "Create a strong password",
    confirmPassword: isDari ? "تأیید رمز عبور" : "Confirm Password",
    confirmYourPassword: isDari ? "رمز عبور خود را تأیید کنید" : "Confirm your password",
    userRole: isDari ? "نقش کاربر" : "User Role",
    student: isDari ? "شاگرد" : "Student",
    teacher: isDari ? "استاد" : "Teacher",
    admin: isDari ? "مدیر" : "Admin",
    cancel: isDari ? "لغو" : "Cancel",
    creating: isDari ? "در حال ایجاد..." : "Creating...",
    createUser: isDari ? "ایجاد کاربر" : "Create User",
    showPassword: isDari ? "نمایش رمز عبور" : "Show password",
    hidePassword: isDari ? "پنهان کردن رمز عبور" : "Hide password",
    showConfirmPassword: isDari ? "نمایش رمز عبور تأییدی" : "Show confirm password",
    hideConfirmPassword: isDari ? "پنهان کردن رمز عبور تأییدی" : "Hide confirm password",
    passwordsMatch: isDari ? "رمزهای عبور مطابقت دارند." : "Passwords match.",
    passwordsNotMatch: isDari ? "رمزهای عبور مطابقت ندارند." : "Passwords do not match.",
    nameRequired: isDari ? "وارد کردن نام الزامی است." : "Name is required.",
    nameMax: isDari ? "نام نمی‌تواند بیشتر از ۲۵۵ حرف باشد." : "Name cannot exceed 255 characters.",
    emailRequired: isDari ? "وارد کردن ایمیل الزامی است." : "Email is required.",
    emailInvalid: isDari ? "لطفاً یک آدرس ایمیل معتبر وارد کنید." : "Please enter a valid email address.",
    emailMax: isDari ? "ایمیل نمی‌تواند بیشتر از ۲۵۵ حرف باشد." : "Email cannot exceed 255 characters.",
    passwordRequired: isDari ? "وارد کردن رمز عبور الزامی است." : "Password is required.",
    passwordMin: isDari ? "رمز عبور باید حداقل ۸ حرف داشته باشد." : "Password must contain at least 8 characters.",
    passwordRequirements: isDari ? "لطفاً تمام شرایط رمز عبور را رعایت کنید." : "Please fulfill all password requirements.",
    confirmRequired: isDari ? "لطفاً رمز عبور خود را تأیید کنید." : "Please confirm your password.",
  };

  const [formData, setFormData] = useState(initialFormData);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [validationErrors, setValidationErrors] = useState({});

  // Reset form whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData(initialFormData);
      setShowPassword(false);
      setShowConfirmPassword(false);
      setValidationErrors({});
    }
  }, [isOpen]);

  // Update form fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setValidationErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // Password strength validation
  const isPasswordStrong = (password) => {
    return (
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /\d/.test(password) &&
      /[^A-Za-z0-9]/.test(password)
    );
  };

  // Password confirmation validation
  const passwordsMatch =
    formData.password_confirmation.length > 0 &&
    formData.password === formData.password_confirmation;

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = text.nameRequired;
    } else if (formData.name.trim().length > 255) {
      newErrors.name = text.nameMax;
    }

    if (!formData.email.trim()) {
      newErrors.email = text.emailRequired;
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      newErrors.email = text.emailInvalid;
    } else if (formData.email.length > 255) {
      newErrors.email = text.emailMax;
    }

    if (!formData.password) {
      newErrors.password = text.passwordRequired;
    } else if (formData.password.length < 8) {
      newErrors.password = text.passwordMin;
    } else if (!isPasswordStrong(formData.password)) {
      newErrors.password = text.passwordRequirements;
    }

    if (!formData.password_confirmation) {
      newErrors.password_confirmation = text.confirmRequired;
    } else if (
      formData.password !== formData.password_confirmation
    ) {
      newErrors.password_confirmation = text.passwordsNotMatch;
    }

    setValidationErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting || !validateForm()) {
      return;
    }

    const userData = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      password: formData.password,
      role: formData.role,
    };

    await onSubmit(userData);
  };

  // Get validation error
  const getFieldError = (field) => {
    const localError = validationErrors[field];

    if (localError) return localError;

    const backendError = errors?.[field];

    if (Array.isArray(backendError)) {
      return backendError[0];
    }

    return backendError || "";
  };

  // Input styles
  const inputBaseClass =
    "w-full rounded-lg border bg-white py-2 text-xs text-slate-700 outline-none transition-all placeholder:text-[10px] placeholder:text-slate-400 focus:ring-2";

  const getInputClass = (field) => {
    return `${inputBaseClass} ${
      getFieldError(field)
        ? "border-red-300 focus:border-red-400 focus:ring-red-100"
        : "border-slate-200 focus:border-indigo-400 focus:ring-indigo-100"
    }`;
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={text.title}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-2.5">

        {/* General Error */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-600">
            {error}
          </div>
        )}

        {/* Name */}
        <div>
          <label
            htmlFor="user-name"
            className="mb-1 block text-[11px] font-semibold text-slate-700"
          >
            {text.fullName}
          </label>

          <div className="relative">
            <User
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              id="user-name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder={text.enterFullName}
              maxLength={255}
              disabled={isSubmitting}
              className={`${getInputClass("name")} pl-9 pr-3`}
            />
          </div>

          {getFieldError("name") && (
            <p className="mt-1 text-[10px] text-red-500">
              {getFieldError("name")}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="user-email"
            className="mb-1 block text-[11px] font-semibold text-slate-700"
          >
            {text.email}
          </label>

          <div className="relative">
            <Mail
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              id="user-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder={text.enterEmail}
              maxLength={255}
              disabled={isSubmitting}
              className={`${getInputClass("email")} pl-9 pr-3`}
            />
          </div>

          {getFieldError("email") && (
            <p className="mt-1 text-[10px] text-red-500">
              {getFieldError("email")}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="user-password"
            className="mb-1 block text-[11px] font-semibold text-slate-700"
          >
            {text.password}
          </label>

          <div className="relative">
            <Lock
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              id="user-password"
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder={text.createStrongPassword}
              maxLength={255}
              disabled={isSubmitting}
              className={`${getInputClass("password")} pl-9 pr-10`}
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              disabled={isSubmitting}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-indigo-600"
              aria-label={
                showPassword ? text.hidePassword : text.showPassword
              }
            >
              {showPassword ? (
                <EyeOff size={15} />
              ) : (
                <Eye size={15} />
              )}
            </button>
          </div>

          <PasswordStrengthMeter password={formData.password} />

          {getFieldError("password") && (
            <p className="mt-1 text-[10px] text-red-500">
              {getFieldError("password")}
            </p>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label
            htmlFor="user-password-confirmation"
            className="mb-1 block text-[11px] font-semibold text-slate-700"
          >
            {text.confirmPassword}
          </label>

          <div className="relative">
            <Lock
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              id="user-password-confirmation"
              type={showConfirmPassword ? "text" : "password"}
              name="password_confirmation"
              value={formData.password_confirmation}
              onChange={handleChange}
              placeholder={text.confirmYourPassword}
              maxLength={255}
              disabled={isSubmitting}
              className={`${getInputClass(
                "password_confirmation"
              )} pl-9 pr-10`}
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword((prev) => !prev)
              }
              disabled={isSubmitting}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-indigo-600"
              aria-label={
                showConfirmPassword
                  ? text.hideConfirmPassword
                  : text.showConfirmPassword
              }
            >
              {showConfirmPassword ? (
                <EyeOff size={15} />
              ) : (
                <Eye size={15} />
              )}
            </button>
          </div>

          {formData.password_confirmation && (
            <div
              className={`mt-1 flex items-center gap-1 text-[10px] ${
                passwordsMatch
                  ? "text-emerald-600"
                  : "text-red-500"
              }`}
            >
              {passwordsMatch ? (
                <>
                  <Check size={12} />
                  {text.passwordsMatch}
                </>
              ) : (
                <>
                  <X size={12} />
                  {text.passwordsNotMatch}
                </>
              )}
            </div>
          )}

          {getFieldError("password_confirmation") && (
            <p className="mt-1 text-[10px] text-red-500">
              {getFieldError("password_confirmation")}
            </p>
          )}
        </div>

        {/* Role */}
        <div>
          <label
            htmlFor="user-role"
            className="mb-1 block text-[11px] font-semibold text-slate-700"
          >
            {text.userRole}
          </label>

          <div className="relative">
            <ShieldCheck
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <select
              id="user-role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              disabled={isSubmitting}
              className={`${inputBaseClass} appearance-none border-slate-200 pl-9 pr-3 focus:border-indigo-400 focus:ring-indigo-100`}
            >
              <option value="student">{text.student}</option>
              <option value="teacher">{text.teacher}</option>
              <option value="admin">{text.admin}</option>
            </select>
          </div>

          {getFieldError("role") && (
            <p className="mt-1 text-[10px] text-red-500">
              {getFieldError("role")}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">

          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="rounded-lg border border-slate-200 px-4 py-2 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {text.cancel}
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 px-4 py-2 text-[11px] font-semibold text-white shadow-md shadow-indigo-200 transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                {text.creating}
              </>
            ) : (
              <>
                <UserPlus size={14} />
                {text.createUser}
              </>
            )}
          </button>

        </div>
      </form>
    </Modal>
  );
}

export default UserForm;