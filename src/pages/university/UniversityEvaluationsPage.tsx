import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { api } from '../../lib/api'

export default function UniversityEvaluationsPage() {
  const [evaluations, setEvaluations] = useState<any[]>([])

  useEffect(() => {
    api
      .get('/university/evaluations')
      .then((res) => {
        const rows = res.data.map((e: any) => ({
          id: e.id,
          userId: e.interneeId,
          coachId: e.coachId,
          month: e.month ? new Date(e.month).toISOString().slice(0, 10) : e.month,
          technical: e.technical,
          communication: e.communication,
          professionalism: e.professionalism,
          notes: e.notes ?? undefined,
          createdAt: e.createdAt,
          interneeName: e.internee?.name ?? undefined,
          coachName: e.coach?.name ?? undefined,
        }))
        setEvaluations(rows)
      })
      .catch((e) => console.error('Failed to fetch evaluations', e))
  }, [])

  const rows = useMemo(() => evaluations.slice(0, 30), [evaluations])

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Evaluations</CardTitle>
          <Badge tone="info">{rows.length}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {rows.map((e) => (
            <div key={e.id} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900">
                    {e.interneeName ?? e.userId} • {e.month}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2 text-sm">
                    <Badge tone="info">Tech {e.technical}/5</Badge>
                    <Badge tone="info">Comms {e.communication}/5</Badge>
                    <Badge tone="info">Prof {e.professionalism}/5</Badge>
                    <Badge tone="neutral">Coach: {e.coachName ?? e.coachId}</Badge>
                  </div>
                  {e.notes ? <div className="mt-2 text-sm text-slate-700">{e.notes}</div> : null}
                </div>
                <div className="text-xs text-slate-400">{new Date(e.createdAt).toLocaleString()}</div>
              </div>
            </div>
          ))}
          {rows.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
              No evaluations yet.
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}

