import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useLanguage } from '../../contexts/LanguageContext'

function Pagination({
  currentPage,
  lastPage,
  onPageChange,
}) {
  const { isDari } = useLanguage()

  if (lastPage <= 1) return null

  const pages = Array.from(
    { length: lastPage },
    (_, index) => index + 1
  )

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-4 py-4 sm:flex-row sm:px-5">
      <p className="text-xs text-slate-500">
        {isDari ? 'صفحه' : 'Page'}{' '}
        <span className="font-medium text-slate-700">{currentPage}</span>
        {' '}
        {isDari ? 'از' : 'of'}{' '}
        <span className="font-medium text-slate-700">{lastPage}</span>
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label={isDari ? 'صفحه قبلی' : 'Previous page'}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={16} />
        </button>

        {pages.map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            aria-label={
              isDari ? `رفتن به صفحه ${page}` : `Go to page ${page}`
            }
            aria-current={currentPage === page ? 'page' : undefined}
            className={`h-9 min-w-9 rounded-lg px-2 text-sm font-medium transition ${
              currentPage === page
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {page}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= lastPage}
          aria-label={isDari ? 'صفحه بعدی' : 'Next page'}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}

export default Pagination