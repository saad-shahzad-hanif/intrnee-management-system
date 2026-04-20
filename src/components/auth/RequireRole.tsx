import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { Role } from '../../types'
import { useAuthStore } from '../../store/auth'

export function RequireRole({ role }: { role: Role }) {
  const user = useAuthStore((s) => s.currentUser)
  const loc = useLocation()

  if (!user) return <Navigate to="/auth/login" replace state={{ from: loc.pathname }} />
  if (user.role !== role) return <Navigate to={`/${user.role.toLowerCase()}`} replace />
  return <Outlet />
}

