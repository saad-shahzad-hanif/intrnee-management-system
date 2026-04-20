import { useEffect, useMemo, useState } from 'react'
import { Flame } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { api } from '../../lib/api'

export default function UniversityAlertsPage() {
  const [alerts, setAlerts] = useState<any[]>([])

  useEffect(() => {
    api
      .get('/university/alerts/burnout')
      .then((res) => setAlerts(res.data))
      .catch((e) => console.error('Failed to fetch burnout alerts', e))
  }, [])

  const visibleAlerts = useMemo(() => alerts.slice(0, 30), [alerts])

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>AI burnout alerts</CardTitle>
          <div className="flex items-center gap-2">
            <Badge tone={visibleAlerts.length ? 'warning' : 'success'}>{visibleAlerts.length} alerts</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {visibleAlerts.map((a) => (
            <div key={`${a.userId}_${a.weekOf}`} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Flame className="h-4 w-4 text-rose-600" />
                  <div className="font-semibold text-slate-900">{a.user?.name ?? a.userId}</div>
                  <Badge tone="warning">score {a.score}/100</Badge>
                  <Badge tone="info">week {a.weekOf}</Badge>
                </div>
                <div className="text-xs text-slate-400">{new Date(a.createdAt).toLocaleString()}</div>
              </div>
              <div className="mt-2 text-sm text-slate-700">{a.reasoning}</div>
            </div>
          ))}
          {visibleAlerts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
              No active alerts.
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}

