import { useEffect } from 'react'
import { X } from 'lucide-react'
import { useLanguage } from '../../contexts/LanguageContext'

function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
}) {
  const { isDari } = useLanguage()

  useEffect(() => {
    if (!isOpen) return

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleEscape)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const sizes = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={`w-full ${sizes[size] || sizes.md} overflow-hidden rounded-xl bg-white shadow-xl`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2
            id="modal-title"
            className="text-base font-semibold text-slate-800"
          >
            {title}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label={isDari ? 'بستن پنجره' : 'Close modal'}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        <div className="max-h-[85vh] overflow-y-auto p-4">
          {children}
        </div>
      </div>
    </div>
  )
}

export default Modal