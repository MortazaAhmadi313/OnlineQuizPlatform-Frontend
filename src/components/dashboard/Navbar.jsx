import { useState } from 'react'
import {
  Menu,
  ChevronDown,
  LogOut,
  UserRound,
} from 'lucide-react'

function Navbar({ user, onMenuClick, onLogout }) {
  const [profileOpen, setProfileOpen] = useState(false)

  const initials = user?.name
    ?.split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U'

  const role = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : 'User'

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6 py-2 sm:px-7">
      {/* Left Section */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100 lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu size={18} />
        </button>

        <div>
          <h2 className="text-sm font-semibold text-slate-800">
            Dashboard
          </h2>
          <p className="text-[11px] text-slate-500">
            Welcome back, {user?.name || 'User'}
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="relative">
        <button
          onClick={() => setProfileOpen(!profileOpen)}
          className="flex items-center gap-1.5 rounded-lg px-1.5 py-1 transition hover:bg-slate-100"
          aria-expanded={profileOpen}
          aria-label="Open profile menu"
        >
          {/* Avatar */}
          {user?.avatar_url ? (
            <img
              src={user.avatar_url}
              alt={user?.name || 'User'}
              className="h-7 w-7 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-semibold text-indigo-700">
              {initials}
            </div>
          )}

          {/* User Info */}
          <div className="hidden text-left sm:block">
            <p className="max-w-28 truncate text-xs font-semibold text-slate-800">
              {user?.name || 'User'}
            </p>
            <p className="text-[10px] text-slate-500">
              {role}
            </p>
          </div>

          <ChevronDown
            size={14}
            className={`text-slate-500 transition-transform ${
              profileOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* Dropdown */}
        {profileOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setProfileOpen(false)}
            />

            <div className="absolute right-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
              {/* User Details */}
              <div className="border-b border-slate-100 px-3 py-2.5">
                <p className="truncate text-xs font-semibold text-slate-800">
                  {user?.name || 'User'}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {user?.email || ''}
                </p>
              </div>

              {/* Profile */}
              <button
                onClick={() => setProfileOpen(false)}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-xs text-slate-600 transition hover:bg-slate-50"
              >
                <UserRound size={15} />
                <span>Profile</span>
              </button>

              {/* Logout */}
              <button
                onClick={() => {
                  setProfileOpen(false)
                  onLogout()
                }}
                className="flex w-full items-center gap-2.5 border-t border-slate-100 px-3 py-2 text-xs text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  )
}

export default Navbar