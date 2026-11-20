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

import AuthLayout from '../../components/auth/AuthLayout'
import AuthInput from '../../components/auth/AuthInput'
import AuthButton from '../../components/auth/AuthButton'
import PasswordStrengthMeter from '../../components/auth/PasswordStrengthMeter'

function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register'

  const { login, register } = useAuth()

  const navigate = useNavigate()
  const location = useLocation()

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
          password: 'Password must contain at least 8 characters.',
        })
        return
      }

      if (formData.password !== formData.password_confirmation) {
        setFieldErrors({
          password_confirmation: 'Passwords do not match.',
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
        setError(
          response?.message ||
          'Something went wrong. Please try again.'
        )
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
          {isRegister ? 'Create Account' : 'Login'}
        </h1>

        <p className="mt-1 text-[10px] text-slate-500">
          {isRegister
            ? 'Create your account and start learning.'
            : 'Welcome back! Please enter your details.'}
        </p>
      </div>

      {/* Authentication Form */}
      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Full Name */}
        {isRegister && (
          <AuthInput
            id="name"
            name="name"
            label="Full Name"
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
          label="Email Address"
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
            label="Password"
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
                aria-label={showPassword ? 'Hide password' : 'Show password'}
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
            label="Confirm Password"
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
                  showConfirmPassword ? 'Hide password' : 'Show password'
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
          loadingText={isRegister ? 'Creating account...' : 'Signing in...'}
        >
          <span>{isRegister ? 'Create Account' : 'Login'}</span>
          <ArrowRight size={14} />
        </AuthButton>

      </form>

      {/* Mobile Switch */}
      <p className="mt-3 text-center text-[10px] text-slate-500 lg:hidden">
        {isRegister
          ? 'Already have an account? '
          : "Don't have an account? "}

        <Link
          to={isRegister ? '/login' : '/register'}
          className="font-semibold text-indigo-600 hover:text-indigo-800"
        >
          {isRegister ? 'Login' : 'Register'}
        </Link>
      </p>

    </AuthLayout>
  )
}

export default AuthPage