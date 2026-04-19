import { Outlet } from 'react-router-dom'
import type { Role } from '../../types'
import { AppShell } from '../../components/layout/AppShell'

export default function RoleLayout({ role }: { role: Role }) {
  return (
    <AppShell role={role}>
      <Outlet />
    </AppShell>
  )
}

