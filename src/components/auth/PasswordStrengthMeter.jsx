import { useLanguage } from '../../contexts/LanguageContext'

function PasswordStrengthMeter({ password = '' }) {
  const { isDari } = useLanguage()

  const requirements = [
    {
      label: isDari ? 'حداقل ۸ کاراکتر' : 'At least 8 characters',
      test: (password) => password.length >= 8,
    },
    {
      label: isDari ? 'یک حرف بزرگ انگلیسی' : 'One uppercase letter',
      test: (password) => /[A-Z]/.test(password),
    },
    {
      label: isDari ? 'یک حرف کوچک انگلیسی' : 'One lowercase letter',
      test: (password) => /[a-z]/.test(password),
    },
    {
      label: isDari ? 'یک عدد' : 'One number',
      test: (password) => /\d/.test(password),
    },
    {
      label: isDari ? 'یک علامت خاص' : 'One special character',
      test: (password) => /[^A-Za-z0-9]/.test(password),
    },
  ]

  if (!password) return null

  const passedCount = requirements.filter((item) =>
    item.test(password)
  ).length

  const strength = {
    0: {
      label: isDari ? 'بسیار ضعیف' : 'Very Weak',
      color: 'bg-red-500',
    },
    1: {
      label: isDari ? 'ضعیف' : 'Weak',
      color: 'bg-red-500',
    },
    2: {
      label: isDari ? 'متوسط' : 'Fair',
      color: 'bg-orange-500',
    },
    3: {
      label: isDari ? 'خوب' : 'Good',
      color: 'bg-yellow-500',
    },
    4: {
      label: isDari ? 'قوی' : 'Strong',
      color: 'bg-emerald-500',
    },
    5: {
      label: isDari ? 'بسیار قوی' : 'Very Strong',
      color: 'bg-emerald-600',
    },
  }[passedCount]

  return (
    <div className="mt-1.5 space-y-1.5">
      {/* Strength Indicator */}
      <div>
        <div className="mb-1 flex items-center justify-between">
          <span className="text-[10px] font-medium text-slate-600">
            {isDari ? 'قدرت رمز عبور' : 'Password Strength'}
          </span>

          <span className="text-[10px] font-semibold text-slate-700">
            {strength.label}
          </span>
        </div>

        <div className="flex gap-1">
          {requirements.map((_, index) => (
            <div
              key={index}
              className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                index < passedCount
                  ? strength.color
                  : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Password Requirements */}
      <div className="grid grid-cols-2 gap-x-2 gap-y-1">
        {requirements.map((item) => {
          const passed = item.test(password)

          return (
            <div
              key={item.label}
              className={`flex items-center gap-1 text-[9px] ${
                passed ? 'text-emerald-600' : 'text-slate-500'
              }`}
            >
              <span
                className={`flex h-3 w-3 shrink-0 items-center justify-center rounded-full text-[8px] ${
                  passed
                    ? 'bg-emerald-100'
                    : 'bg-slate-100'
                }`}
              >
                {passed ? '✓' : '○'}
              </span>

              {item.label}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default PasswordStrengthMeter