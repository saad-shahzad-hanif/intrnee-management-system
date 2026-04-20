import { useEffect, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Select } from '../../components/ui/Select'
import { Badge } from '../../components/ui/Badge'
import { Input } from '../../components/ui/Input'
import { useAuthStore } from '../../store/auth'
import { api } from '../../lib/api'
import { seedCLOs } from '../../mock/seed'

export default function CoachCompletionPage() {
  const coach = useAuthStore((s) => s.currentUser)!
  const [internees, setInternees] = useState<{ id: number; name: string; company: string | null }[]>([])
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState('')
  const [durationLabel, setDurationLabel] = useState('8 weeks')
  const [cloIds, setCloIds] = useState<string[]>(['CLO-1', 'CLO-2'])
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  const refreshInternees = async () => {
    setLoading(true)
    try {
      const res = await api.get('/coach/internees')
      const rows = res.data.filter((u: any) => u.company === coach.company)
      setInternees(rows)
      setUserId(rows[0]?.id ? String(rows[0].id) : '')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refreshInternees().catch((e) => console.error('Failed to fetch internees', e))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coach.company])

  const toggle = (id: string) =>
    setCloIds((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Mark internship complete</CardTitle>
          <Badge tone={sent ? 'success' : 'neutral'}>{sent ? 'Certificate created' : 'Ready'}</Badge>
        </div>
        <div className="mt-1 text-sm text-slate-500">
          Creates a certificate record in MySQL. University approval happens later.
        </div>
      </CardHeader>
      <CardContent>
        <div className="max-w-2xl space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-700">Internee</div>
              <Select value={userId} onChange={(e) => setUserId(e.target.value)} disabled={loading}>
                {internees.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-700">Duration</div>
              <Input value={durationLabel} onChange={(e) => setDurationLabel(e.target.value)} placeholder="e.g. 8 weeks" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-700">CLOs achieved</div>
            <div className="flex flex-wrap gap-2">
              {seedCLOs.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggle(c.id)}
                  className={`rounded-lg border px-3 py-1.5 text-sm transition ${
                    cloIds.includes(c.id)
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {c.id}
                </button>
              ))}
            </div>
          </div>

          <Button
            disabled={busy || loading || !userId}
            onClick={async () => {
              if (!userId) return
              setBusy(true)
              try {
                await api.post(`/coach/internees/${userId}/complete`, {
                  company: coach.company ?? 'Company',
                  durationLabel: durationLabel.trim() || '—',
                  cloIds,
                })
                setSent(true)
              } catch (e) {
                console.error('Failed to create certificate', e)
                alert('Failed to create certificate')
              } finally {
                setBusy(false)
              }
            }}
          >
            <ShieldCheck className="h-4 w-4" />
            Generate certificate
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

