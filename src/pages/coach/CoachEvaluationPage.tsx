import { useEffect, useMemo, useState } from 'react'
import { FileText } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Select } from '../../components/ui/Select'
import { Input } from '../../components/ui/Input'
import { Badge } from '../../components/ui/Badge'
import { useAuthStore } from '../../store/auth'
import { api } from '../../lib/api'

export default function CoachEvaluationPage() {
  const coach = useAuthStore((s) => s.currentUser)!

  const [internees, setInternees] = useState<{ id: number; name: string; company: string | null }[]>([])
  const [evaluations, setEvaluations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [userId, setUserId] = useState('')
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7))
  const [technical, setTechnical] = useState(4)
  const [communication, setCommunication] = useState(4)
  const [professionalism, setProfessionalism] = useState(4)
  const [notes, setNotes] = useState('')

  const recent = useMemo(() => evaluations.slice(0, 8), [evaluations])

  useEffect(() => {
    setLoading(true)
    Promise.all([api.get('/coach/internees'), api.get('/coach/evaluations')])
      .then(([interneesRes, evalRes]) => {
        const rows = interneesRes.data.filter((u: any) => u.company === coach.company)
        setInternees(rows)
        setUserId(rows[0]?.id ? String(rows[0].id) : '')
        setEvaluations(evalRes.data)
      })
      .catch((e) => console.error('Failed to load evaluation page data', e))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coach.company])

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Monthly evaluation</CardTitle>
          <div className="mt-1 text-sm text-slate-500">Saved to MySQL and shown in university reports.</div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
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
                <div className="text-xs font-semibold text-slate-700">Month</div>
                <Input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
              </div>
            </div>

            <Score label="Technical" value={technical} onChange={setTechnical} />
            <Score label="Communication" value={communication} onChange={setCommunication} />
            <Score label="Professionalism" value={professionalism} onChange={setProfessionalism} />

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-700">Notes</div>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-300"
              />
            </div>

            <Button
              disabled={loading}
              onClick={async () => {
                if (!userId) return
                try {
                  await api.post('/coach/evaluations', {
                    interneeId: Number(userId),
                    month,
                    technical,
                    communication,
                    professionalism,
                    notes: notes.trim() || undefined,
                  })
                  setNotes('')
                  const evalRes = await api.get('/coach/evaluations')
                  setEvaluations(evalRes.data)
                } catch (e) {
                  console.error('Failed to submit evaluation', e)
                  alert('Failed to submit evaluation')
                }
              }}
            >
              <FileText className="h-4 w-4" />
              Submit evaluation
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle>Recent submissions</CardTitle>
            <Badge tone="info">{recent.length}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {recent.map((e) => (
              <div key={e.id} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="font-semibold text-slate-900">{e.month}</div>
                  <div className="text-xs text-slate-400">{new Date(e.createdAt).toLocaleString()}</div>
                </div>
                <div className="mt-2 flex flex-wrap gap-2 text-sm">
                  <Badge tone="info">Tech {e.technical}/5</Badge>
                  <Badge tone="info">Comms {e.communication}/5</Badge>
                  <Badge tone="info">Prof {e.professionalism}/5</Badge>
                </div>
                {e.notes ? <div className="mt-2 text-sm text-slate-700">{e.notes}</div> : null}
              </div>
            ))}
            {recent.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
                No evaluations yet.
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function Score({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="text-xs font-semibold text-slate-700">{label}</div>
        <div className="text-xs text-slate-500">{value}/5</div>
      </div>
      <input
        type="range"
        min={1}
        max={5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
    </div>
  )
}

