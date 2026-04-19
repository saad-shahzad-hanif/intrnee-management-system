import { useEffect, useMemo, useState } from 'react'
import { FileText } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Badge } from '../../components/ui/Badge'
import { useAuthStore } from '../../store/auth'
import { api } from '../../lib/api'
import type { WeeklyReport } from '../../types'

export default function InterneeReportsPage() {
  const user = useAuthStore((s) => s.currentUser)!

  const [weeklyReports, setWeeklyReports] = useState<WeeklyReport[]>([])
  const [loading, setLoading] = useState(true)

  const [weekOf, setWeekOf] = useState(new Date().toISOString().slice(0, 10))
  const [accomplishments, setAccomplishments] = useState('')
  const [blockers, setBlockers] = useState('')
  const [nextSteps, setNextSteps] = useState('')

  const mine = useMemo(
    () => weeklyReports.filter((r) => r.userId === user.id).sort((a, b) => (a.weekOf < b.weekOf ? 1 : -1)),
    [user.id, weeklyReports],
  )

  const fetchReports = async () => {
    const res = await api.get('/internee/reports/weekly')
    const rows: WeeklyReport[] = res.data.map((r: any) => ({
      id: r.id,
      userId: r.userId,
      weekOf: new Date(r.weekOf).toISOString().slice(0, 10),
      accomplishments: r.accomplishments,
      blockers: r.blockers ?? '',
      nextSteps: r.nextSteps ?? '',
      createdAt: r.createdAt,
    }))
    setWeeklyReports(rows)
  }

  useEffect(() => {
    setLoading(true)
    fetchReports()
      .catch((e) => console.error('Failed to fetch weekly reports', e))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id])

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Weekly report</CardTitle>
          <div className="mt-1 text-sm text-slate-500">Saved to MySQL and shown immediately.</div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-700">Week of</div>
              <Input type="date" value={weekOf} onChange={(e) => setWeekOf(e.target.value)} />
            </div>
            <TextArea label="Accomplishments" value={accomplishments} onChange={setAccomplishments} />
            <TextArea label="Blockers" value={blockers} onChange={setBlockers} />
            <TextArea label="Next steps" value={nextSteps} onChange={setNextSteps} />
            <Button
              onClick={async () => {
                if (!accomplishments.trim()) return
                try {
                  await api.post('/internee/reports/weekly', {
                    weekOf,
                    accomplishments: accomplishments.trim(),
                    blockers: blockers.trim(),
                    nextSteps: nextSteps.trim(),
                  })
                  setAccomplishments('')
                  setBlockers('')
                  setNextSteps('')
                  await fetchReports()
                } catch (e) {
                  console.error('Failed to submit weekly report', e)
                  alert('Failed to submit weekly report')
                }
              }}
            >
              <FileText className="h-4 w-4" />
              Submit report
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle>Your submissions</CardTitle>
            <Badge tone="info">{mine.length}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {loading ? (
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-6 text-center text-sm text-slate-500">
                Loading reports…
              </div>
            ) : null}

            {mine.slice(0, 10).map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="font-semibold text-slate-900">Week of {r.weekOf}</div>
                  <div className="text-xs text-slate-400">{new Date(r.createdAt).toLocaleString()}</div>
                </div>
                <div className="mt-2 text-sm text-slate-700">
                  <div className="font-semibold text-slate-900">Accomplishments</div>
                  <div className="text-slate-700">{r.accomplishments}</div>
                </div>
                {r.blockers ? (
                  <div className="mt-2 text-sm text-slate-700">
                    <div className="font-semibold text-slate-900">Blockers</div>
                    <div className="text-slate-700">{r.blockers}</div>
                  </div>
                ) : null}
                {r.nextSteps ? (
                  <div className="mt-2 text-sm text-slate-700">
                    <div className="font-semibold text-slate-900">Next</div>
                    <div className="text-slate-700">{r.nextSteps}</div>
                  </div>
                ) : null}
              </div>
            ))}
            {mine.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
                No weekly reports yet.
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function TextArea({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div className="space-y-1.5">
      <div className="text-xs font-semibold text-slate-700">{label}</div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-300"
      />
    </div>
  )
}

