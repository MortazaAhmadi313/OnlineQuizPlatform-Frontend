import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import {
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
} from 'lucide-react'

import { useAuth } from '../../contexts/AuthContext'
import { useLanguage } from '../../contexts/LanguageContext'

import AuthLayout from '../../components/auth/AuthLayout'
import AuthInput from '../../components/auth/AuthInput'
import AuthButton from '../../components/auth/AuthButton'
import PasswordStrengthMeter from '../../components/auth/PasswordStrengthMeter'

function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register'

  const { login, register } = useAuth()
  const { isDari } = useLanguage()

  const navigate = useNavigate()
  const location = useLocation()

  const text = {
    createAccount: isDari ? 'ایجاد حساب کاربری' : 'Create Account',
    login: isDari ? 'ورود' : 'Login',
    headingRegister: isDari
      ? 'حساب کاربری خود را ایجاد کنید و یادگیری را آغاز نمایید.'
      : 'Create your account and start learning.',
    headingLogin: isDari
      ? 'خوش آمدید! لطفاً مشخصات خود را وارد کنید.'
      : 'Welcome back! Please enter your details.',
    fullName: isDari ? 'نام کامل' : 'Full Name',
    email: isDari ? 'آدرس ایمیل' : 'Email Address',
    password: isDari ? 'رمز عبور' : 'Password',
    confirmPassword: isDari ? 'تأیید رمز عبور' : 'Confirm Password',
    hidePassword: isDari ? 'پنهان کردن رمز عبور' : 'Hide password',
    showPassword: isDari ? 'نمایش رمز عبور' : 'Show password',
    creatingAccount: isDari ? 'در حال ایجاد حساب...' : 'Creating account...',
    signingIn: isDari ? 'در حال ورود...' : 'Signing in...',
    alreadyHaveAccount: isDari
      ? 'از قبل حساب کاربری دارید؟ '
      : 'Already have an account? ',
    doNotHaveAccount: isDari
      ? 'حساب کاربری ندارید؟ '
      : "Don't have an account? ",
    register: isDari ? 'ثبت‌نام' : 'Register',
    passwordMinLength: isDari
      ? 'رمز عبور باید حداقل ۸ حرف داشته باشد.'
      : 'Password must contain at least 8 characters.',
    passwordMismatch: isDari
      ? 'رمزهای عبور مطابقت ندارند.'
      : 'Passwords do not match.',
    generalError: isDari
      ? 'مشکلی پیش آمده است. لطفاً دوباره تلاش کنید.'
      : 'Something went wrong. Please try again.',
  }

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  useEffect(() => {
    setFormData({
      name: '',
      email: '',
      password: '',
      password_confirmation: '',
    })

    setError('')
    setFieldErrors({})
    setShowPassword(false)
    setShowConfirmPassword(false)
  }, [mode])

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

    setError('')

    setFieldErrors((previous) => ({
      ...previous,
      [name]: '',
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setFieldErrors({})

    if (isRegister) {
      if (formData.password.length < 8) {
        setFieldErrors({
          password: text.passwordMinLength,
        })
        return
      }

      if (formData.password !== formData.password_confirmation) {
        setFieldErrors({
          password_confirmation: text.passwordMismatch,
        })
        return
      }
    }

    setIsSubmitting(true)

    try {
      let authenticatedUser

      if (isRegister) {
        authenticatedUser = await register({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          password_confirmation: formData.password_confirmation,
        })
      } else {
        authenticatedUser = await login({
          email: formData.email.trim(),
          password: formData.password,
        })
      }

      const redirectPath = location.state?.from?.pathname

      navigate(
        redirectPath || `/${authenticatedUser.role}/dashboard`,
        { replace: true }
      )
    } catch (err) {
      const response = err.response?.data

      if (response?.errors) {
        const errors = {}

        Object.entries(response.errors).forEach(([field, messages]) => {
          errors[field] = messages[0]
        })

        setFieldErrors(errors)
      } else {
        setError(response?.message || text.generalError)
      }

      console.error('LOGIN ERROR:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      isRegister={isRegister}
      footer="© 2026 Online Quiz Platform. All rights reserved."
    >
      {/* Heading */}
      <div className="mb-4 text-center">
        <h1 className="text-lg font-bold tracking-tight text-slate-800">
          {isRegister ? text.createAccount : text.login}
        </h1>

        <p className="mt-1 text-[10px] text-slate-500">
          {isRegister
            ? text.headingRegister
            : text.headingLogin}
        </p>
      </div>

      {/* Authentication Form */}
      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Full Name */}
        {isRegister && (
          <AuthInput
            id="name"
            name="name"
            label={text.fullName}
            icon={UserRound}
            autoComplete="name"
            value={formData.name}
            onChange={handleChange}
            error={fieldErrors.name}
            required
          />
        )}

        {/* Email */}
        <AuthInput
          id="email"
          name="email"
          type="email"
          label={text.email}
          icon={Mail}
          autoComplete="email"
          value={formData.email}
          onChange={handleChange}
          error={fieldErrors.email}
          required
        />

        {/* Password */}
        <div>
          <AuthInput
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            label={text.password}
            icon={LockKeyhole}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            value={formData.password}
            onChange={handleChange}
            error={fieldErrors.password}
            required
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((previous) => !previous)}
                className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600"
                aria-label={
                  showPassword ? text.hidePassword : text.showPassword
                }
              >
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            }
          />

          {isRegister && !fieldErrors.password && (
            <PasswordStrengthMeter password={formData.password} />
          )}
        </div>

        {/* Confirm Password */}
        {isRegister && (
          <AuthInput
            id="password_confirmation"
            name="password_confirmation"
            type={showConfirmPassword ? 'text' : 'password'}
            label={text.confirmPassword}
            icon={LockKeyhole}
            autoComplete="new-password"
            value={formData.password_confirmation}
            onChange={handleChange}
            error={fieldErrors.password_confirmation}
            required
            rightElement={
              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword((previous) => !previous)
                }
                className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600"
                aria-label={
                  showConfirmPassword ? text.hidePassword : text.showPassword
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={14} />
                ) : (
                  <Eye size={14} />
                )}
              </button>
            }
          />
        )}

        {/* General Error */}
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[9px] text-red-700"
          >
            {error}
          </div>
        )}

        {/* Submit Button */}
        <AuthButton
          isLoading={isSubmitting}
          loadingText={
            isRegister ? text.creatingAccount : text.signingIn
          }
        >
          <span>
            {isRegister ? text.createAccount : text.login}
          </span>
          <ArrowRight size={14} />
        </AuthButton>

      </form>

      {/* Mobile Switch */}
      <p className="mt-3 text-center text-[10px] text-slate-500 lg:hidden">
        {isRegister
          ? text.alreadyHaveAccount
          : text.doNotHaveAccount}

        <Link
          to={isRegister ? '/login' : '/register'}
          className="font-semibold text-indigo-600 hover:text-indigo-800"
        >
          {isRegister ? text.login : text.register}
        </Link>
      </p>

    </AuthLayout>
  )
}

export default AuthPage