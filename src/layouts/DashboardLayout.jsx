import { useState } from 'react'
import Sidebar from '../components/dashboard/Sidebar'
import Navbar from '../components/dashboard/Navbar'

function DashboardLayout({ user, onLogout, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-50">

      <div className="flex min-h-screen">

        {/* Sidebar */}
        <Sidebar
          role={user?.role}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main Content */}
        <div className="flex min-w-0 flex-1 flex-col">

          <Navbar
            user={user}
            onMenuClick={() => setSidebarOpen(true)}
            onLogout={onLogout}
          />

          <main className="flex-1 px-4 pb-5 pt-3 sm:px-5 sm:pb-6 sm:pt-4 lg:px-6">
            {children}
          </main>

        </div>
      </div>
    </div>
  )
}

export default DashboardLayout