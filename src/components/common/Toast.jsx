import { useEffect } from 'react'
import {
  CheckCircle2,
  AlertCircle,
  Info,
  X,
} from 'lucide-react'
import { useLanguage } from '../../contexts/LanguageContext'

const toastStyles = {
  success: {
    icon: CheckCircle2,
    container: 'border-emerald-200 bg-emerald-50',
    iconColor: 'text-emerald-600',
    textColor: 'text-emerald-800',
  },
  error: {
    icon: AlertCircle,
    container: 'border-red-200 bg-red-50',
    iconColor: 'text-red-600',
    textColor: 'text-red-800',
  },
  info: {
    icon: Info,
    container: 'border-blue-200 bg-blue-50',
    iconColor: 'text-blue-600',
    textColor: 'text-blue-800',
  },
}

function Toast({
  message,
  type = 'success',
  onClose,
}) {
  const { isDari } = useLanguage()

  useEffect(() => {
    if (!message) return

    const timer = setTimeout(() => {
      onClose()
    }, 4000)

    return () => clearTimeout(timer)
  }, [message, onClose])

  if (!message) return null

  const style = toastStyles[type] || toastStyles.success
  const Icon = style.icon

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`fixed right-4 top-20 z-[60] flex w-[calc(100%-2rem)] max-w-sm items-start gap-3 rounded-xl border p-4 shadow-lg ${style.container}`}
    >
      <Icon
        size={20}
        className={`mt-0.5 shrink-0 ${style.iconColor}`}
      />

      <p className={`flex-1 text-sm leading-5 ${style.textColor}`}>
        {message}
      </p>

      <button
        type="button"
        onClick={onClose}
        aria-label={isDari ? 'بستن اعلان' : 'Close notification'}
        className={`shrink-0 rounded-md p-0.5 opacity-70 transition hover:opacity-100 ${style.textColor}`}
      >
        <X size={17} />
      </button>
    </div>
  )
}

export default Toast