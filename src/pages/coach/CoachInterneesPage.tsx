import { useEffect, useMemo, useState } from 'react'
import { HeartPulse, MapPin, ShieldCheck, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { useAuthStore } from '../../store/auth'
import { useDataStore } from '../../store/data'
import { attendancePct, evaluationScorePct, healthScore, latestBurnoutScore, taskCompletionPct } from '../../lib/metrics'
import { api } from '../../lib/api'

interface Internee {
  id: string | number
  name: string
  email: string
  company: string
}

export default function CoachInterneesPage() {
  const coach = useAuthStore((s) => s.currentUser)!
  const tasks = useDataStore((s) => s.tasks)
  const att = useDataStore((s) => s.attendance)
  const evals = useDataStore((s) => s.evaluations)
  const burnout = useDataStore((s) => s.burnout)
  const setApproval = useDataStore((s) => s.setInterneeApproval)
  const approvals = useDataStore((s) => s.interneeApprovals)

  const [internees, setInternees] = useState<Internee[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchInternees = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.get('/coach/internees')
      const data = response.data || []
      if (!Array.isArray(data)) {
        throw new Error('Invalid internee data format')
      }
      setInternees(data)
    } catch (err: any) {
      console.error('Failed to fetch internees', err)
      const errorMsg =
        err.response?.data?.error ||
        err.message ||
        'Failed to load internees. Please try again.'
      setError(errorMsg)
      setInternees([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInternees()
  }, [])

  const rows = useMemo(() => {
    const interns = coach.company
      ? internees.filter((u) => u.company === coach.company)
      : internees

    return interns.map((u) => {
      const userId = String(u.id)
      const a = attendancePct(att, userId)
      const t = taskCompletionPct(tasks, userId)
      const e = evaluationScorePct(evals, userId)
      const b = latestBurnoutScore(burnout, userId)
      const h = healthScore({ attendancePct: a, taskCompletionPct: t, evaluationPct: e, burnoutScore: b })
      return { u, approved: !!approvals[userId], a, t, b, h }
    })
  }, [approvals, att, burnout, coach.company, evals, tasks, internees])

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle>Internees</CardTitle>
            <div className="mt-1 text-sm text-slate-500">Internees from your company</div>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="info">{rows.length}</Badge>
            <Button
              variant="secondary"
              size="sm"
              onClick={fetchInternees}
              disabled={loading}
              title="Refresh internee list"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <strong>Error loading internees:</strong> {error}
            <Button
              size="sm"
              variant="outline"
              className="ml-3 inline-block"
              onClick={fetchInternees}
            >
              Retry
            </Button>
          </div>
        )}

        {loading ? (
          <div className="text-center text-slate-600">Loading internees...</div>
        ) : (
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
                    <Button variant="secondary" size="sm" onClick={() => setApproval({ userId: String(r.u.id), approved: false })}>
                      Reject
                    </Button>
                    <Button size="sm" onClick={() => setApproval({ userId: String(r.u.id), approved: true })}>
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
        )}
      </CardContent>
    </Card>
  )
}

