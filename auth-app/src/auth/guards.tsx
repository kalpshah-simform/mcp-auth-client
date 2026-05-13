import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from './auth.store'

export function RequireAuth() {
  const status = useAuthStore((state) => state.status)
  const location = useLocation()

  if (status === 'checking' || status === 'unknown') {
    return <div className="page-center">Checking session...</div>
  }

  if (status === 'guest') {
    return <Navigate to="/login" replace state={{ next: location.pathname }} />
  }

  return <Outlet />
}

export function RequireGuest() {
  const status = useAuthStore((state) => state.status)

  if (status === 'checking' || status === 'unknown') {
    return <div className="page-center">Checking session...</div>
  }

  if (status === 'authenticated') {
    return <Navigate to="/profile" replace />
  }

  return <Outlet />
}
