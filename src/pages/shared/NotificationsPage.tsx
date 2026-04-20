import { useMemo } from 'react'
import { Check, CircleAlert, Info, ShieldAlert } from 'lucide-react'
import type { Role } from '../../types'
import { useAuthStore } from '../../store/auth'
import { useDataStore } from '../../store/data'
import { Button } from '../../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'

const iconBySeverity = {
  INFO: Info,
  SUCCESS: Check,
  WARNING: CircleAlert,
  DANGER: ShieldAlert,
} as const

export default function NotificationsPage({ role }: { role: Role }) {
  const user = useAuthStore((s) => s.currentUser)
  const notifications = useDataStore((s) => s.notifications)
  const markRead = useDataStore((s) => s.markNotificationRead)

  const items = useMemo(
    () =>
      notifications.filter(
        (n) => n.role === role && (n.userId ? n.userId === user?.id : true),
      ),
    [notifications, role, user?.id],
  )

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Notifications</CardTitle>
          <Badge tone="info">{items.filter((i) => !i.read).length} unread</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
              No notifications yet.
            </div>
          ) : (
            items.map((n) => {
              const Icon = iconBySeverity[n.severity]
              const tone =
                n.severity === 'SUCCESS'
                  ? 'success'
                  : n.severity === 'WARNING'
                    ? 'warning'
                    : n.severity === 'DANGER'
                      ? 'danger'
                      : 'info'
              return (
                <div
                  key={n.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 rounded-lg bg-slate-100 p-2 text-slate-700">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <div className="font-semibold text-slate-900">{n.title}</div>
                        <Badge tone={tone}>{n.severity}</Badge>
                        {!n.read ? <Badge tone="info">NEW</Badge> : null}
                      </div>
                      <div className="mt-1 text-sm text-slate-600">{n.message}</div>
                      <div className="mt-1 text-xs text-slate-400">
                        {new Date(n.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  {!n.read ? (
                    <Button variant="secondary" size="sm" onClick={() => markRead(n.id)}>
                      Mark read
                    </Button>
                  ) : null}
                </div>
              )
            })
          )}
        </div>
      </CardContent>
    </Card>
  )
}

