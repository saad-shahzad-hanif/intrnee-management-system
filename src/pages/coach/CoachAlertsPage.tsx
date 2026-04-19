import { useEffect, useMemo, useState } from 'react'
import { Flame } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { useAuthStore } from '../../store/auth'
import { api } from '../../lib/api'

export default function CoachAlertsPage() {
  const coach = useAuthStore((s) => s.currentUser)!
  const [alerts, setAlerts] = useState<any[]>([])

  useEffect(() => {
    api
      .get('/coach/alerts/burnout')
      .then((res) => {
        const rows = res.data
          .filter((b: any) => b.user?.company === coach.company)
          .slice(0, 20)
        setAlerts(rows)
      })
      .catch((e) => console.error('Failed to fetch burnout alerts', e))
  }, [coach.company])

  const interneeNameById = useMemo(() => new Map(alerts.map((a) => [a.userId, a.user?.name])), [alerts])

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Burnout alerts</CardTitle>
          <Badge tone={alerts.length ? 'warning' : 'success'}>{alerts.length} alerts</Badge>
        </div>
        <div className="mt-1 text-sm text-slate-500">
          Alerts come from burnout analysis stored in MySQL.
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {alerts.map((a) => (
            <div key={`${a.userId}_${a.weekOf}`} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Flame className="h-4 w-4 text-rose-600" />
                  <div className="font-semibold text-slate-900">
                    {interneeNameById.get(a.userId) ?? a.userId}
                  </div>
                  <Badge tone="warning">score {a.score}/100</Badge>
                  <Badge tone="info">week {a.weekOf}</Badge>
                </div>
                <div className="text-xs text-slate-400">{new Date(a.createdAt).toLocaleString()}</div>
              </div>
              <div className="mt-2 text-sm text-slate-700">{a.reasoning}</div>
            </div>
          ))}
          {alerts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
              No active alerts.
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}

