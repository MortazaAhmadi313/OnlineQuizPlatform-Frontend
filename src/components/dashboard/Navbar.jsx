import { useEffect, useState } from 'react'

import {
  Menu,
  ChevronDown,
  LogOut,
  UserRound,
  CalendarDays,
  Clock3,
  Sun,
  Moon,
} from 'lucide-react'

import { useNavigate } from 'react-router-dom'
import { useLanguage } from '../../contexts/LanguageContext'

function Navbar({ user, onMenuClick, onLogout }) {
  const [profileOpen, setProfileOpen] = useState(false)
  const [now, setNow] = useState(new Date())

  const navigate = useNavigate()

  const { isDari, changeLanguage, t } = useLanguage()

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const hour = now.getHours()

  const greeting =
    hour >= 5 && hour < 12
      ? t('greeting.morning')
      : hour >= 12 && hour < 17
        ? t('greeting.afternoon')
        : hour >= 17 && hour < 22
          ? t('greeting.evening')
          : t('greeting.night')

  const GreetingIcon = hour >= 5 && hour < 17 ? Sun : Moon

  const initials = user?.name
    ?.split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U'

  const role = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : t('user')

  const locale = isDari ? 'fa-AF' : 'en-US'

  const formattedDate = new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(now)

  const formattedTime = new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: !isDari,
  }).format(now)

  const handleProfileClick = () => {
    setProfileOpen(false)

    if (user?.role) {
      navigate(`/${user.role}/profile`)
    }
  }

  const handleLanguageChange = (language) => {
    changeLanguage(language)
  }

  return (
    <header
      dir={isDari ? 'rtl' : 'ltr'}
      className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 sm:h-[68px] sm:px-5 lg:px-7"
    >
      {/* Greeting Section */}
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">

        {/* Mobile Menu */}
        <button
          onClick={onMenuClick}
          className="shrink-0 rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100 lg:hidden"
          aria-label={isDari ? 'باز کردن منوی کناری' : 'Open sidebar'}
        >
          <Menu size={19} />
        </button>

        {/* Greeting - Desktop Only */}
        <div className="hidden min-w-0 sm:block">
          <div className="flex min-w-0 items-center gap-2">
            <GreetingIcon
              size={17}
              className={
                hour >= 5 && hour < 17
                  ? 'shrink-0 text-amber-500'
                  : 'shrink-0 text-indigo-500'
              }
            />

            <h1 className="truncate text-sm font-bold text-slate-800 lg:text-base">
              {greeting}
              {isDari ? '، ' : ', '}
              {user?.name || t('user')}
            </h1>

            <span className="shrink-0 text-base">👋</span>
          </div>

          {/* Date & Time */}
          <div
            className={`mt-1 flex flex-wrap items-center gap-3 ${
              isDari ? 'pr-[25px]' : 'pl-[25px]'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[10px] text-slate-500 lg:text-xs">
              <CalendarDays size={12} className="shrink-0 text-indigo-500" />
              <span>{formattedDate}</span>
            </div>

            <span className="h-3 w-px bg-slate-200" />

            <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-600 lg:text-xs">
              <Clock3 size={12} className="shrink-0 text-emerald-600" />
              <span>{formattedTime}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Language & Profile Section */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">

        {/* Compact Language Switcher */}
        <div
          dir="ltr"
          role="group"
          aria-label={isDari ? 'انتخاب زبان' : 'Select language'}
          className="
            relative flex h-8 w-[76px] shrink-0 items-center
            rounded-full border border-slate-200
            bg-slate-100 p-[3px]
            sm:h-9 sm:w-[100px] sm:p-1
          "
        >
          {/* Animated Indicator */}
          <span
            className={`
              absolute left-[3px] top-[3px]
              h-[24px] w-[calc(50%-3px)]
              rounded-full bg-white shadow-sm
              transition-transform duration-300 ease-in-out
              sm:left-1 sm:top-1 sm:h-[27px]
              sm:w-[calc(50%-4px)]
              ${isDari ? 'translate-x-full' : 'translate-x-0'}
            `}
          />

          {/* English */}
          <button
            type="button"
            onClick={() => handleLanguageChange('en')}
            aria-pressed={!isDari}
            className={`
              relative z-10 flex h-full flex-1
              items-center justify-center rounded-full
              text-[10px] font-bold transition-colors duration-300
              sm:text-xs
              ${!isDari
                ? 'text-slate-800'
                : 'text-slate-500 hover:text-slate-700'
              }
            `}
          >
            EN
          </button>

          {/* Dari */}
          <button
            type="button"
            onClick={() => handleLanguageChange('fa')}
            aria-pressed={isDari}
            className={`
              relative z-10 flex h-full flex-1
              items-center justify-center rounded-full
              text-[10px] font-bold transition-colors duration-300
              sm:text-xs
              ${isDari
                ? 'text-slate-800'
                : 'text-slate-500 hover:text-slate-700'
              }
            `}
          >
            دری
          </button>
        </div>

        {/* Profile Menu */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-1.5 rounded-lg px-1 py-1 transition hover:bg-slate-100 sm:px-1.5"
            aria-expanded={profileOpen}
            aria-label={isDari ? 'باز کردن منوی پروفایل' : 'Open profile menu'}
          >
            {/* Avatar */}
            {user?.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={user?.name || t('user')}
                className="h-8 w-8 shrink-0 rounded-full border border-slate-200 object-cover sm:h-9 sm:w-9"
              />
            ) : (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700 sm:h-9 sm:w-9">
                {initials}
              </div>
            )}

            {/* User Info - Desktop */}
            <div
              className={`hidden min-w-0 sm:block ${
                isDari ? 'text-right' : 'text-left'
              }`}
            >
              <p className="max-w-28 truncate text-xs font-semibold text-slate-800">
                {user?.name || t('user')}
              </p>

              <p className="text-[10px] text-slate-500">
                {role}
              </p>
            </div>

            <ChevronDown
              size={14}
              className={`hidden shrink-0 text-slate-500 transition-transform duration-300 sm:block ${
                profileOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Profile Dropdown */}
          {profileOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setProfileOpen(false)}
              />

              <div
                dir={isDari ? 'rtl' : 'ltr'}
                className={`
                  absolute top-full z-50 mt-2
                  w-48 max-w-[calc(100vw-24px)]
                  overflow-hidden rounded-xl border border-slate-200
                  bg-white shadow-lg
                  ${isDari ? 'left-0' : 'right-0'}
                `}
              >
                <div className="border-b border-slate-100 px-3 py-2.5">
                  <p className="truncate text-xs font-semibold text-slate-800">
                    {user?.name || t('user')}
                  </p>

                  <p className="truncate text-[11px] text-slate-500">
                    {user?.email || ''}
                  </p>
                </div>

                {/* Profile */}
                <button
                  type="button"
                  onClick={handleProfileClick}
                  className="flex w-full items-center gap-2.5 px-3 py-2.5 text-xs text-slate-600 transition hover:bg-slate-50"
                >
                  <UserRound size={15} className="shrink-0" />
                  <span>{t('profile')}</span>
                </button>

                {/* Logout */}
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false)
                    onLogout()
                  }}
                  className="flex w-full items-center gap-2.5 border-t border-slate-100 px-3 py-2.5 text-xs text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={15} className="shrink-0" />
                  <span>{t('logout')}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

export default Navbar