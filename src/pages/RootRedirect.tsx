import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../store/auth'

export default function RootRedirect() {
  const user = useAuthStore((s) => s.currentUser)
  if (!user) return <Navigate to="/auth/login" replace />
  return <Navigate to={`/${user.role.toLowerCase()}`} replace />
}

