import { useEffect, useRef, useState } from 'react'

import {
  Camera,
  UserRound,
  Mail,
  ShieldCheck,
  BadgeCheck,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Pencil,
  Save,
  X,
  LockKeyhole,
  Eye,
  EyeOff,
  KeyRound,
  Fingerprint,
  Sparkles,
  RefreshCw,
} from 'lucide-react'

import { useAuth } from '../../contexts/AuthContext'
import { useLanguage } from '../../contexts/LanguageContext'
import api from '../../services/api'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

const getBackendUrl = () => {
  try {
    return new URL(API_BASE_URL).origin
  } catch {
    return window.location.origin
  }
}

const normalizeAvatarUrl = (url) => {
  if (!url) return null

  if (url.startsWith('data:') || url.startsWith('blob:')) {
    return url
  }

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }

  const backendUrl = getBackendUrl()
  const cleanPath = url.startsWith('/') ? url : `/${url}`

  return `${backendUrl}${cleanPath}`
}

const inputClass =
  'w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 disabled:bg-gray-50'

const getErrorMessage = (error, field, fallback) => {
  return (
    (field ? error.response?.data?.errors?.[field]?.[0] : null) ||
    error.response?.data?.message ||
    error.message ||
    fallback
  )
}

const ProfilePage = () => {
  const { user, refreshUser } = useAuth()
  const { isDari } = useLanguage()

  const text = isDari
    ? {
        accountManagement: 'مدیریت حساب کاربری',
        myProfile: 'پروفایل من',
        profileDescription: 'اطلاعات شخصی و امنیت حساب خود را مدیریت کنید.',
        dismissMessage: 'بستن پیام',
        loading: 'در حال بارگذاری پروفایل...',
        changePicture: 'تغییر تصویر پروفایل',
        activeAccount: 'حساب فعال',
        imageHelper: 'JPG، PNG یا WEBP · حداکثر ۲ مگابایت',
        personalInformation: 'اطلاعات شخصی',
        personalDetails: 'جزئیات حساب شخصی شما.',
        editInformation: 'ویرایش اطلاعات',
        fullName: 'نام کامل',
        enterName: 'نام کامل خود را وارد کنید',
        emailAddress: 'آدرس ایمیل',
        enterEmail: 'آدرس ایمیل خود را وارد کنید',
        accountRole: 'نقش حساب',
        readOnly: 'فقط خواندنی',
        cancel: 'لغو',
        saving: 'در حال ذخیره...',
        saveChanges: 'ذخیره تغییرات',
        notAvailable: 'موجود نیست',
        accountId: 'شناسه حساب',
        synchronized: 'اطلاعات حساب شما با سرور همگام‌سازی شده است.',
        accountSecurity: 'امنیت حساب',
        securityDescription:
          'با حفظ امنیت و به‌روز نگه‌داشتن رمز عبور، از حساب خود محافظت کنید.',
        currentPassword: 'رمز عبور فعلی',
        newPassword: 'رمز عبور جدید',
        confirmPassword: 'تأیید رمز عبور جدید',
        currentPasswordPlaceholder: 'رمز عبور فعلی',
        newPasswordPlaceholder: 'رمز عبور جدید را وارد کنید',
        confirmPasswordPlaceholder: 'رمز عبور جدید را تأیید کنید',
        minimumPassword: 'حداقل ۸ کاراکتر.',
        hidePasswords: 'پنهان کردن رمزهای عبور',
        showPasswords: 'نمایش رمزهای عبور',
        updatingPassword: 'در حال تغییر رمز عبور...',
        updatePassword: 'تغییر رمز عبور',
        securityNotice:
          'رمز عبور شما پیش از ذخیره‌سازی به‌صورت امن Hash می‌شود. هرگز رمز عبور خود را با کسی شریک نسازید.',
        administrator: 'مدیر',
        teacher: 'استاد',
        student: 'شاگرد',
        user: 'کاربر',
        nameRequired: 'وارد کردن نام الزامی است.',
        emailRequired: 'وارد کردن ایمیل الزامی است.',
        invalidEmail: 'لطفاً یک آدرس ایمیل معتبر وارد کنید.',
        profileUpdated: 'اطلاعات پروفایل شما با موفقیت به‌روزرسانی شد.',
        onlyImages: 'فقط تصاویر JPG، PNG و WEBP مجاز هستند.',
        imageTooLarge: 'حجم تصویر نباید بیشتر از ۲ مگابایت باشد.',
        pictureUpdated: 'تصویر پروفایل با موفقیت به‌روزرسانی شد.',
        currentRequired: 'رمز عبور فعلی الزامی است.',
        newRequired: 'رمز عبور جدید الزامی است.',
        passwordLength: 'رمز عبور باید حداقل ۸ کاراکتر داشته باشد.',
        confirmRequired: 'لطفاً رمز عبور جدید را تأیید کنید.',
        passwordMismatch: 'رمزهای عبور مطابقت ندارند.',
        passwordDifferent:
          'رمز عبور جدید باید با رمز عبور فعلی متفاوت باشد.',
        passwordChanged: 'رمز عبور شما با موفقیت تغییر کرد.',
        genericError: 'مشکلی رخ داده است. لطفاً دوباره تلاش کنید.',
        refreshError: 'بارگذاری دوباره اطلاعات پروفایل ممکن نشد.',
        avatarError: 'سرور آدرس معتبر تصویر پروفایل را ارسال نکرد.',
        profileAlt: 'پروفایل',
      }
    : {
        accountManagement: 'Account Management',
        myProfile: 'My Profile',
        profileDescription:
          'Manage your personal information and account security.',
        dismissMessage: 'Dismiss message',
        loading: 'Loading your profile...',
        changePicture: 'Change profile picture',
        activeAccount: 'Active Account',
        imageHelper: 'JPG, PNG or WEBP · Maximum 2MB',
        personalInformation: 'Personal Information',
        personalDetails: 'Your personal account details.',
        editInformation: 'Edit information',
        fullName: 'Full Name',
        enterName: 'Enter your full name',
        emailAddress: 'Email Address',
        enterEmail: 'Enter your email address',
        accountRole: 'Account Role',
        readOnly: 'Read only',
        cancel: 'Cancel',
        saving: 'Saving...',
        saveChanges: 'Save Changes',
        notAvailable: 'Not available',
        accountId: 'Account ID',
        synchronized:
          'Your account information is synchronized with the server.',
        accountSecurity: 'Account Security',
        securityDescription:
          'Protect your account by keeping your password secure and up to date.',
        currentPassword: 'Current Password',
        newPassword: 'New Password',
        confirmPassword: 'Confirm New Password',
        currentPasswordPlaceholder: 'Current password',
        newPasswordPlaceholder: 'Enter new password',
        confirmPasswordPlaceholder: 'Confirm new password',
        minimumPassword: 'Minimum 8 characters.',
        hidePasswords: 'Hide passwords',
        showPasswords: 'Show passwords',
        updatingPassword: 'Updating Password...',
        updatePassword: 'Update Password',
        securityNotice:
          'Your password is securely hashed before being stored. Never share your password with anyone.',
        administrator: 'Administrator',
        teacher: 'Teacher',
        student: 'Student',
        user: 'User',
        nameRequired: 'Name is required.',
        emailRequired: 'Email is required.',
        invalidEmail: 'Please enter a valid email address.',
        profileUpdated: 'Your profile has been updated successfully.',
        onlyImages: 'Only JPG, PNG and WEBP images are allowed.',
        imageTooLarge: 'Image size must not exceed 2MB.',
        pictureUpdated: 'Profile picture updated successfully.',
        currentRequired: 'Current password is required.',
        newRequired: 'New password is required.',
        passwordLength: 'Password must be at least 8 characters.',
        confirmRequired: 'Please confirm your new password.',
        passwordMismatch: 'Passwords do not match.',
        passwordDifferent:
          'New password must be different from current password.',
        passwordChanged: 'Your password has been changed successfully.',
        genericError: 'Something went wrong. Please try again.',
        refreshError: 'Could not refresh profile information.',
        avatarError: 'The server did not return a valid avatar URL.',
        profileAlt: 'Profile',
      }

  const roleLabels = {
    admin: text.administrator,
    teacher: text.teacher,
    student: text.student,
  }

  const fileInputRef = useRef(null)

  const [profile, setProfile] = useState(user || {})
  const [avatar, setAvatar] = useState(
    normalizeAvatarUrl(user?.avatar_url)
  )

  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)

  const [editing, setEditing] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
  })

  const [profileErrors, setProfileErrors] = useState({})

  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  })

  const [passwordErrors, setPasswordErrors] = useState({})
  const [changingPassword, setChangingPassword] = useState(false)
  const [showPasswords, setShowPasswords] = useState(false)

  const [message, setMessage] = useState(null)

  const role = roleLabels[profile?.role] || profile?.role || text.user

  const iconPosition = isDari ? 'right-3.5' : 'left-3.5'
  const iconPadding = isDari ? 'pr-10' : 'pl-10'
  const passwordIconPadding = isDari
    ? 'pr-10 pl-10'
    : 'pl-10 pr-10'
  const passwordTogglePosition = isDari ? 'left-3' : 'right-3'

  // Fetch latest profile information
  useEffect(() => {
    let active = true

    const fetchProfile = async () => {
      try {
        const latestUser = await refreshUser()

        if (!active || !latestUser) return

        setProfile(latestUser)
        setAvatar(normalizeAvatarUrl(latestUser.avatar_url))

        setForm({
          name: latestUser.name || '',
          email: latestUser.email || '',
        })
      } catch (error) {
        console.error('Profile loading error:', error)
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchProfile()

    return () => {
      active = false
    }
  }, [refreshUser])

  // Update form values
  const handleProfileChange = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    setProfileErrors((previous) => ({
      ...previous,
      [name]: '',
    }))
  }

  // Start editing profile
  const handleEditProfile = () => {
    setForm({
      name: profile?.name || '',
      email: profile?.email || '',
    })

    setProfileErrors({})
    setMessage(null)
    setEditing(true)
  }

  // Cancel editing
  const handleCancelEdit = () => {
    setForm({
      name: profile?.name || '',
      email: profile?.email || '',
    })

    setProfileErrors({})
    setEditing(false)
  }

  // Save profile information
  const handleSaveProfile = async (event) => {
    event.preventDefault()

    setMessage(null)
    setProfileErrors({})

    const name = form.name.trim()
    const email = form.email.trim()

    const errors = {}

    if (!name) {
      errors.name = text.nameRequired
    }

    if (!email) {
      errors.email = text.emailRequired
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = text.invalidEmail
    }

    if (Object.keys(errors).length > 0) {
      setProfileErrors(errors)
      return
    }

    try {
      setSavingProfile(true)

      await api.put('/me', {
        name,
        email,
      })

      // Refresh global authenticated user
      const updatedUser = await refreshUser()

      if (!updatedUser) {
        throw new Error(text.refreshError)
      }

      setProfile(updatedUser)

      setForm({
        name: updatedUser.name || '',
        email: updatedUser.email || '',
      })

      setEditing(false)

      setMessage({
        type: 'success',
        text: text.profileUpdated,
      })
    } catch (error) {
      console.error('Profile update error:', error)

      const errors = error.response?.data?.errors || {}

      setProfileErrors({
        name: errors.name?.[0] || '',
        email: errors.email?.[0] || '',
      })

      if (!Object.keys(errors).length) {
        setMessage({
          type: 'error',
          text: getErrorMessage(error, null, text.genericError),
        })
      }
    } finally {
      setSavingProfile(false)
    }
  }

  // Upload profile picture
  const handleAvatarUpload = async (event) => {
    const file = event.target.files?.[0]

    if (!file) return

    setMessage(null)

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!allowedTypes.includes(file.type)) {
      setMessage({
        type: 'error',
        text: text.onlyImages,
      })

      event.target.value = ''
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessage({
        type: 'error',
        text: text.imageTooLarge,
      })

      event.target.value = ''
      return
    }

    const formData = new FormData()
    formData.append('avatar', file)

    try {
      setUploading(true)

      await api.post('/me/avatar', formData)

      // Update global user and retrieve latest avatar URL
      const updatedUser = await refreshUser()

      if (!updatedUser?.avatar_url) {
        throw new Error(text.avatarError)
      }

      setProfile(updatedUser)

      const newAvatar = normalizeAvatarUrl(updatedUser.avatar_url)
      const separator = newAvatar.includes('?') ? '&' : '?'

      setAvatar(`${newAvatar}${separator}t=${Date.now()}`)

      setMessage({
        type: 'success',
        text: text.pictureUpdated,
      })
    } catch (error) {
      console.error('Avatar upload error:', error)

      setMessage({
        type: 'error',
        text:
          error.response?.data?.errors?.avatar?.[0] ||
          getErrorMessage(error, 'avatar', text.genericError),
      })
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  // Update password form
  const handlePasswordChange = (event) => {
    const { name, value } = event.target

    setPasswordForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    setPasswordErrors((previous) => ({
      ...previous,
      [name]: '',
    }))
  }

  // Change password
  const handleChangePassword = async (event) => {
    event.preventDefault()

    setMessage(null)
    setPasswordErrors({})

    const errors = {}

    if (!passwordForm.current_password) {
      errors.current_password = text.currentRequired
    }

    if (!passwordForm.new_password) {
      errors.new_password = text.newRequired
    } else if (passwordForm.new_password.length < 8) {
      errors.new_password = text.passwordLength
    }

    if (!passwordForm.new_password_confirmation) {
      errors.new_password_confirmation = text.confirmRequired
    } else if (
      passwordForm.new_password !==
      passwordForm.new_password_confirmation
    ) {
      errors.new_password_confirmation = text.passwordMismatch
    }

    if (
      passwordForm.current_password &&
      passwordForm.current_password === passwordForm.new_password
    ) {
      errors.new_password = text.passwordDifferent
    }

    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors)
      return
    }

    try {
      setChangingPassword(true)

      await api.put('/me/password', passwordForm)

      setPasswordForm({
        current_password: '',
        new_password: '',
        new_password_confirmation: '',
      })

      setPasswordErrors({})
      setShowPasswords(false)

      setMessage({
        type: 'success',
        text: text.passwordChanged,
      })
    } catch (error) {
      console.error('Password update error:', error)

      const errors = error.response?.data?.errors || {}

      setPasswordErrors({
        current_password: errors.current_password?.[0] || '',
        new_password: errors.new_password?.[0] || '',
        new_password_confirmation:
          errors.new_password_confirmation?.[0] || '',
      })

      if (!Object.keys(errors).length) {
        setMessage({
          type: 'error',
          text: getErrorMessage(error, null, text.genericError),
        })
      }
    } finally {
      setChangingPassword(false)
    }
  }

  const initials =
    profile?.name
      ?.split(' ')
      .filter(Boolean)
      .map((word) => word[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'U'

  return (
    <div
      dir={isDari ? 'rtl' : 'ltr'}
      className="h-full min-h-0 overflow-y-auto bg-gray-50/70"
    >
      <div className="mx-auto w-full max-w-6xl space-y-6 p-4 pb-8 sm:p-6 lg:p-7">

        {/* Page Header */}
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">
            <Sparkles size={14} />
            {text.accountManagement}
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">
            {text.myProfile}
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            {text.profileDescription}
          </p>
        </div>

        {/* Global Message */}
        {message && (
          <div
            role="alert"
            className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
              message.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            ) : (
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
            )}

            <span className="flex-1">{message.text}</span>

            <button
              type="button"
              onClick={() => setMessage(null)}
              className="rounded-md p-1 transition hover:bg-black/5"
              aria-label={text.dismissMessage}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-80 items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <LoaderCircle
                size={30}
                className="animate-spin text-indigo-600"
              />
              <p className="text-sm text-gray-500">
                {text.loading}
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Profile Hero */}
            <section className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-500" />

              <div className="absolute -right-10 -top-20 h-56 w-56 rounded-full border-[30px] border-white/10" />
              <div className="absolute right-36 top-10 h-24 w-24 rounded-full bg-white/10 blur-xl" />

              <div className="relative px-5 pb-6 pt-12 sm:px-7">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

                  {/* User Identity */}
                  <div className="flex min-w-0 flex-col items-center gap-4 sm:flex-row sm:items-end">

                    <div className="relative shrink-0">
                      <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-indigo-100 shadow-lg sm:h-32 sm:w-32">

                        {avatar ? (
                          <img
                            key={avatar}
                            src={avatar}
                            alt={profile?.name || text.profileAlt}
                            className="h-full w-full object-cover"
                            onError={() => {
                              console.error(
                                'Failed to load avatar:',
                                avatar
                              )
                              setAvatar(null)
                            }}
                          />
                        ) : (
                          <span className="text-3xl font-bold text-indigo-600">
                            {initials}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        title={text.changePicture}
                        aria-label={text.changePicture}
                        className="absolute -bottom-2 -right-2 flex h-10 w-10 items-center justify-center rounded-xl border-2 border-white bg-indigo-600 text-white shadow-md transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {uploading ? (
                          <LoaderCircle
                            size={17}
                            className="animate-spin"
                          />
                        ) : (
                          <Camera size={17} />
                        )}
                      </button>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={handleAvatarUpload}
                      />
                    </div>

                    <div
                      className={`min-w-0 pb-1 text-center ${
                        isDari ? 'sm:text-right' : 'sm:text-left'
                      }`}
                    >
                      <h2 className="break-words text-xl font-bold text-gray-900 sm:text-2xl">
                        {profile?.name || text.user}
                      </h2>

                      <p
                        dir="ltr"
                        className="mt-1 break-all text-sm text-gray-500"
                      >
                        {profile?.email}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
                          <BadgeCheck size={14} />
                          {role}
                        </span>

                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 size={14} />
                          {text.activeAccount}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Edit Button */}
                  {/* <div className="flex shrink-0 justify-center sm:justify-end">
                    {!editing && (
                      <button
                        type="button"
                        onClick={handleEditProfile}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-indigo-100"
                      >
                        <Pencil size={16} />
                        Edit Profile
                      </button>
                    )}
                  </div> */}
                </div>

                {/* Avatar Helper */}
                <div
                  className={`mt-5 flex items-center justify-center gap-2 text-xs text-gray-400 ${
                    isDari ? 'sm:justify-start' : 'sm:justify-start'
                  }`}
                >
                  <ImagePlus size={14} />
                  {text.imageHelper}
                </div>
              </div>
            </section>

            {/* Main Grid */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">

              {/* Personal Information */}
              <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-3">

                <div className="mb-6 flex items-center justify-between gap-3 border-b border-gray-100 pb-5">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                        <UserRound size={19} />
                      </div>

                      <h3 className="font-bold text-gray-900">
                        {text.personalInformation}
                      </h3>
                    </div>

                    <p className="mt-2 text-xs text-gray-500">
                      {text.personalDetails}
                    </p>
                  </div>

                  {!editing && (
                    <button
                      type="button"
                      onClick={handleEditProfile}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                      title={text.editInformation}
                      aria-label={text.editInformation}
                    >
                      <Pencil size={16} />
                    </button>
                  )}
                </div>

                {editing ? (
                  <form
                    onSubmit={handleSaveProfile}
                    className="space-y-5"
                  >
                    {/* Name */}
                    <div>
                      <label
                        htmlFor="profile-name"
                        className="mb-2 block text-sm font-semibold text-gray-700"
                      >
                        {text.fullName}
                      </label>

                      <div className="relative">
                        <UserRound
                          size={17}
                          className={`absolute ${iconPosition} top-1/2 -translate-y-1/2 text-gray-400`}
                        />

                        <input
                          id="profile-name"
                          name="name"
                          type="text"
                          value={form.name}
                          onChange={handleProfileChange}
                          maxLength={255}
                          disabled={savingProfile}
                          className={`${inputClass} ${iconPadding} ${
                            profileErrors.name
                              ? 'border-red-300 focus:border-red-400 focus:ring-red-50'
                              : ''
                          }`}
                          placeholder={text.enterName}
                        />
                      </div>

                      {profileErrors.name && (
                        <p className="mt-1.5 text-xs text-red-600">
                          {profileErrors.name}
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label
                        htmlFor="profile-email"
                        className="mb-2 block text-sm font-semibold text-gray-700"
                      >
                        {text.emailAddress}
                      </label>

                      <div className="relative">
                        <Mail
                          size={17}
                          className={`absolute ${iconPosition} top-1/2 -translate-y-1/2 text-gray-400`}
                        />

                        <input
                          id="profile-email"
                          name="email"
                          type="email"
                          dir="ltr"
                          value={form.email}
                          onChange={handleProfileChange}
                          maxLength={255}
                          disabled={savingProfile}
                          className={`${inputClass} ${iconPadding} text-left ${
                            profileErrors.email
                              ? 'border-red-300 focus:border-red-400 focus:ring-red-50'
                              : ''
                          }`}
                          placeholder={text.enterEmail}
                        />
                      </div>

                      {profileErrors.email && (
                        <p className="mt-1.5 text-xs text-red-600">
                          {profileErrors.email}
                        </p>
                      )}
                    </div>

                    {/* Role - Read Only */}
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-gray-700">
                        {text.accountRole}
                      </label>

                      <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-600">
                        <ShieldCheck size={17} className="text-indigo-500" />
                        {role}
                        <span
                          className={`${
                            isDari ? 'mr-auto' : 'ml-auto'
                          } text-xs text-gray-400`}
                        >
                          {text.readOnly}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        disabled={savingProfile}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                      >
                        <X size={16} />
                        {text.cancel}
                      </button>

                      <button
                        type="submit"
                        disabled={savingProfile}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {savingProfile ? (
                          <LoaderCircle
                            size={17}
                            className="animate-spin"
                          />
                        ) : (
                          <Save size={17} />
                        )}

                        {savingProfile
                          ? text.saving
                          : text.saveChanges}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-4">

                    {/* Full Name */}
                    <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                        <UserRound size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-gray-400">
                          {text.fullName}
                        </p>

                        <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                          {profile?.name || text.notAvailable}
                        </p>
                      </div>
                    </div>

                    {/* Email */}
                    <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                        <Mail size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-gray-400">
                          {text.emailAddress}
                        </p>

                        <p
                          dir="ltr"
                          className="mt-1 break-all text-left text-sm font-semibold text-gray-800"
                        >
                          {profile?.email || text.notAvailable}
                        </p>
                      </div>
                    </div>

                    {/* Role */}
                    <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                        <ShieldCheck size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-gray-400">
                          {text.accountRole}
                        </p>

                        <p className="mt-1 text-sm font-semibold text-gray-800">
                          {role}
                        </p>
                      </div>
                    </div>

                    {/* Account ID */}
                    <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                        <Fingerprint size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-gray-400">
                          {text.accountId}
                        </p>

                        <p
                          dir="ltr"
                          className="mt-1 text-sm font-semibold text-gray-800"
                        >
                          #{profile?.id || '—'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 border-t border-gray-100 pt-5 text-xs text-gray-400">
                      <RefreshCw size={14} />
                      {text.synchronized}
                    </div>
                  </div>
                )}
              </section>

              {/* Account Security */}
              <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">

                <div className="mb-6 border-b border-gray-100 pb-5">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                      <LockKeyhole size={19} />
                    </div>

                    <h3 className="font-bold text-gray-900">
                      {text.accountSecurity}
                    </h3>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-gray-500">
                    {text.securityDescription}
                  </p>
                </div>

                <form
                  onSubmit={handleChangePassword}
                  className="space-y-4"
                >
                  {/* Current Password */}
                  <div>
                    <label
                      htmlFor="current-password"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      {text.currentPassword}
                    </label>

                    <div className="relative">
                      <KeyRound
                        size={16}
                        className={`absolute ${iconPosition} top-1/2 -translate-y-1/2 text-gray-400`}
                      />

                      <input
                        id="current-password"
                        dir="ltr"
                        type={showPasswords ? 'text' : 'password'}
                        name="current_password"
                        value={passwordForm.current_password}
                        onChange={handlePasswordChange}
                        disabled={changingPassword}
                        className={`${inputClass} ${passwordIconPadding} text-left ${
                          passwordErrors.current_password
                            ? 'border-red-300 focus:border-red-400 focus:ring-red-50'
                            : ''
                        }`}
                        placeholder={text.currentPasswordPlaceholder}
                        autoComplete="current-password"
                      />

                      <button
                        type="button"
                        onClick={() => setShowPasswords((value) => !value)}
                        className={`absolute ${passwordTogglePosition} top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-700`}
                        aria-label={
                          showPasswords
                            ? text.hidePasswords
                            : text.showPasswords
                        }
                      >
                        {showPasswords ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>
                    </div>

                    {passwordErrors.current_password && (
                      <p className="mt-1.5 text-xs text-red-600">
                        {passwordErrors.current_password}
                      </p>
                    )}
                  </div>

                  {/* New Password */}
                  <div>
                    <label
                      htmlFor="new-password"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      {text.newPassword}
                    </label>

                    <input
                      id="new-password"
                      dir="ltr"
                      type={showPasswords ? 'text' : 'password'}
                      name="new_password"
                      value={passwordForm.new_password}
                      onChange={handlePasswordChange}
                      disabled={changingPassword}
                      className={`${inputClass} text-left ${
                        passwordErrors.new_password
                          ? 'border-red-300 focus:border-red-400 focus:ring-red-50'
                          : ''
                      }`}
                      placeholder={text.newPasswordPlaceholder}
                      autoComplete="new-password"
                    />

                    {passwordErrors.new_password ? (
                      <p className="mt-1.5 text-xs text-red-600">
                        {passwordErrors.new_password}
                      </p>
                    ) : (
                      <p className="mt-1.5 text-xs text-gray-400">
                        {text.minimumPassword}
                      </p>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label
                      htmlFor="confirm-password"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      {text.confirmPassword}
                    </label>

                    <input
                      id="confirm-password"
                      dir="ltr"
                      type={showPasswords ? 'text' : 'password'}
                      name="new_password_confirmation"
                      value={passwordForm.new_password_confirmation}
                      onChange={handlePasswordChange}
                      disabled={changingPassword}
                      className={`${inputClass} text-left ${
                        passwordErrors.new_password_confirmation
                          ? 'border-red-300 focus:border-red-400 focus:ring-red-50'
                          : ''
                      }`}
                      placeholder={text.confirmPasswordPlaceholder}
                      autoComplete="new-password"
                    />

                    {passwordErrors.new_password_confirmation && (
                      <p className="mt-1.5 text-xs text-red-600">
                        {passwordErrors.new_password_confirmation}
                      </p>
                    )}
                  </div>

                  {/* Password Button */}
                  <button
                    type="submit"
                    disabled={changingPassword}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {changingPassword ? (
                      <LoaderCircle
                        size={17}
                        className="animate-spin"
                      />
                    ) : (
                      <ShieldCheck size={17} />
                    )}

                    {changingPassword
                      ? text.updatingPassword
                      : text.updatePassword}
                  </button>
                </form>

                {/* Security Information */}
                <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3.5">
                  <ShieldCheck
                    size={18}
                    className="mt-0.5 shrink-0 text-emerald-600"
                  />

                  <p className="text-xs leading-5 text-emerald-800">
                    {text.securityNotice}
                  </p>
                </div>
              </section>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default ProfilePage