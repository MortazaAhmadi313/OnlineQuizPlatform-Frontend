import { Outlet, useNavigate } from 'react-router-dom'

import { useAuth } from '../contexts/AuthContext'
import DashboardLayout from './DashboardLayout'

function TeacherLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <Outlet />
    </DashboardLayout>
  )
}

export default TeacherLayout