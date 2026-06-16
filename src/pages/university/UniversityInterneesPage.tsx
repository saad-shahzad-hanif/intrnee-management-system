import { useEffect, useMemo, useState } from 'react'
import { Building2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { useDataStore } from '../../store/data'
import { api } from '../../lib/api'
import { attendancePct, evaluationScorePct, healthScore, latestBurnoutScore, taskCompletionPct } from '../../lib/metrics'
import type { User } from '../../types'

export default function UniversityInterneesPage() {
  const users = useDataStore((s) => s.users)
  const tasks = useDataStore((s) => s.tasks)
  const att = useDataStore((s) => s.attendance)
  const evals = useDataStore((s) => s.evaluations)
  const burnout = useDataStore((s) => s.burnout)

  const [fetchedInternees, setFetchedInternees] = useState<User[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchInternees = async () => {
      try {
        setLoading(true)
        const response = await api.get<User[]>('/university/internees')
        setFetchedInternees(response.data)
        setError(null)
      } catch (err: any) {
        console.error('Failed to fetch university internees', err)
        setError('Unable to load internees from the server.')
      } finally {
        setLoading(false)
      }
    }

    fetchInternees()
  }, [])

  const rows = useMemo(() => {
    const interns = (fetchedInternees ?? users.filter((u) => u.role === 'INTERNEE'))
    return interns
      .map((u) => {
        const a = attendancePct(att, u.id)
        const t = taskCompletionPct(tasks, u.id)
        const e = evaluationScorePct(evals, u.id)
        const b = latestBurnoutScore(burnout, u.id)
        const h = healthScore({ attendancePct: a, taskCompletionPct: t, evaluationPct: e, burnoutScore: b })
        return { u, a, t, b, h }
      })
      .sort((a, b) => b.h - a.h)
  }, [att, burnout, evals, tasks, users, fetchedInternees])

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>All internees</CardTitle>
          <Badge tone="info">{rows.length}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {loading && (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
              Loading internees...
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-rose-600">
              {error}
            </div>
          )}

          {!loading && !error && rows.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
              No internees found.
            </div>
          )}

          {!loading && !error && rows.map((r) => (
            <div key={r.u.id} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="font-semibold text-slate-900">{r.u.name}</div>
                    <Badge tone={r.h >= 80 ? 'success' : r.h >= 60 ? 'info' : 'warning'}>
                      health {r.h}/100
                    </Badge>
                    <Badge tone={r.b >= 65 ? 'warning' : 'neutral'}>burnout {r.b}/100</Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2 text-sm">
                    <Badge tone="info">
                      <Building2 className="mr-1 h-3.5 w-3.5" />
                      {r.u.company ?? '—'}
                    </Badge>
                    <Badge tone="info">{r.a}% attendance</Badge>
                    <Badge tone="info">{r.t}% tasks</Badge>
                  </div>
                </div>
                <div className="text-xs text-slate-400">{r.u.email}</div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

