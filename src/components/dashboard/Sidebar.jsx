import { NavLink } from 'react-router-dom'
import { X, GraduationCap } from 'lucide-react'
import { dashboardNavigation } from '../../config/dashboardNavigation'

function Sidebar({ role, isOpen, onClose }) {
  const navigation = dashboardNavigation[role] || []

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-56 flex-col
          bg-slate-900 text-white
          transition-transform duration-300
          lg:sticky lg:top-0 lg:bottom-auto lg:h-screen lg:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Logo */}
        <div className="mt-4 flex h-14 shrink-0 items-center justify-between border-b border-white/10 px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
              <GraduationCap size={19} />
            </div>

            <div>
              <h1 className="text-sm font-bold">
                Quiz Platform
              </h1>
              <p className="text-[11px] text-slate-400">
                Learning & Assessment
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Main Menu
          </p>

          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) => `
                  flex items-center gap-2.5 rounded-lg px-3 py-2
                  text-xs font-medium transition-colors
                  ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }
                `}
              >
                <Icon size={17} strokeWidth={2} />
                <span>{item.title}</span>
              </NavLink>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-white/10 px-4 py-3">
          <p className="text-[11px] text-slate-500">
            Online Quiz Platform
          </p>
        </div>
      </aside>
    </>
  )
}

export default Sidebar