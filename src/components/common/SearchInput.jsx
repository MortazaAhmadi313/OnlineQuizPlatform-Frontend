import { Search, X } from 'lucide-react'
import { useLanguage } from '../../contexts/LanguageContext'

function SearchInput({
  value,
  onChange,
  placeholder,
}) {
  const { isDari } = useLanguage()

  const searchPlaceholder =
    placeholder || (isDari ? 'جستجو...' : 'Search...')

  return (
    <div className="group relative w-full sm:max-w-xs">
      <Search
        size={16}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors duration-200 group-focus-within:text-indigo-500"
      />

      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={searchPlaceholder}
        aria-label={searchPlaceholder}
        className="h-9 w-full rounded-lg border border-transparent bg-slate-50 pl-9 pr-9 text-[11px] text-slate-700 outline-none transition-all duration-200 placeholder:text-[11px] placeholder:text-slate-400 hover:bg-slate-100 focus:border-transparent focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:shadow-sm"
      />

      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={isDari ? 'پاک کردن جستجو' : 'Clear search'}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-all duration-200 hover:scale-110 hover:text-slate-700"
        >
          <X size={15} />
        </button>
      )}
    </div>
  )
}

export default SearchInput