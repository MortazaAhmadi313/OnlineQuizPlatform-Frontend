import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useLanguage } from '../contexts/LanguageContext'

function GuestRoute() {
  const { user, isLoading } = useAuth()
  const { isDari } = useLanguage()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-slate-600">
          {isDari ? 'در حال بارگذاری...' : 'Loading...'}
        </p>
      </div>
    )
  }

  if (user) {
    return <Navigate to={`/${user.role}`} replace />
  }

  return <Outlet />
}

export default GuestRoute