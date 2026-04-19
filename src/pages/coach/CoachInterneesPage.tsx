import { useMemo } from 'react'
import { HeartPulse, MapPin, ShieldCheck } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { useAuthStore } from '../../store/auth'
import { useDataStore } from '../../store/data'
import { attendancePct, evaluationScorePct, healthScore, latestBurnoutScore, taskCompletionPct } from '../../lib/metrics'

export default function CoachInterneesPage() {
  const coach = useAuthStore((s) => s.currentUser)!
  const users = useDataStore((s) => s.users)
  const approvals = useDataStore((s) => s.interneeApprovals)
  const setApproval = useDataStore((s) => s.setInterneeApproval)
  const tasks = useDataStore((s) => s.tasks)
  const att = useDataStore((s) => s.attendance)
  const evals = useDataStore((s) => s.evaluations)
  const burnout = useDataStore((s) => s.burnout)

  const rows = useMemo(() => {
    const interns = users.filter((u) => u.role === 'INTERNEE' && u.company === coach.company)
    return interns.map((u) => {
      const a = attendancePct(att, u.id)
      const t = taskCompletionPct(tasks, u.id)
      const e = evaluationScorePct(evals, u.id)
      const b = latestBurnoutScore(burnout, u.id)
      const h = healthScore({ attendancePct: a, taskCompletionPct: t, evaluationPct: e, burnoutScore: b })
      return { u, approved: !!approvals[u.id], a, t, b, h }
    })
  }, [approvals, att, burnout, coach.company, evals, tasks, users])

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Internees</CardTitle>
          <Badge tone="info">{rows.length}</Badge>
        </div>
        <div className="mt-1 text-sm text-slate-500">Approve/reject is UI state (frontend-only).</div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {rows.map((r) => (
            <div key={r.u.id} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="font-semibold text-slate-900">{r.u.name}</div>
                    <Badge tone={r.approved ? 'success' : 'neutral'}>{r.approved ? 'APPROVED' : 'PENDING'}</Badge>
                    <Badge tone={r.h >= 80 ? 'success' : r.h >= 60 ? 'info' : 'warning'}>
                      <HeartPulse className="mr-1 h-3.5 w-3.5" />
                      {r.h}/100
                    </Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2 text-sm">
                    <Badge tone="info">
                      <MapPin className="mr-1 h-3.5 w-3.5" />
                      {r.a}% attendance
                    </Badge>
                    <Badge tone="info">
                      <ShieldCheck className="mr-1 h-3.5 w-3.5" />
                      {r.t}% tasks
                    </Badge>
                    <Badge tone={r.b >= 65 ? 'warning' : 'neutral'}>burnout {r.b}/100</Badge>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setApproval({ userId: r.u.id, approved: false })}>
                    Reject
                  </Button>
                  <Button size="sm" onClick={() => setApproval({ userId: r.u.id, approved: true })}>
                    Approve
                  </Button>
                </div>
              </div>
            </div>
          ))}
          {rows.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
              No internees found.
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}

