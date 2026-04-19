import { useEffect, useMemo, useState } from 'react'
import { MessageSquareText } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Badge } from '../../components/ui/Badge'
import { useAuthStore } from '../../store/auth'
import type { DailyLog } from '../../types'
import { api } from '../../lib/api'

const today = () => new Date().toISOString().slice(0, 10)

export default function InterneeLogsPage() {
  const user = useAuthStore((s) => s.currentUser)!
  const [logs, setLogs] = useState<DailyLog[]>([])
  const [loading, setLoading] = useState(true)

  const [date, setDate] = useState(today())
  const [mood, setMood] = useState<DailyLog['mood']>('OK')
  const [text, setText] = useState('')

  const fetchLogs = async () => {
    const res = await api.get('/internee/logs')
    const rows: DailyLog[] = res.data.map((l: any) => ({
      id: l.id,
      userId: l.userId,
      date: new Date(l.date).toISOString().slice(0, 10),
      mood: l.mood,
      text: l.text,
      createdAt: l.createdAt,
      coachFeedback: l.coachFeedback ?? undefined,
      responseTimeHours: typeof l.responseTimeHours === 'number' ? l.responseTimeHours : undefined,
    }))
    setLogs(rows)
  }

  useEffect(() => {
    setLoading(true)
    fetchLogs()
      .catch((e) => console.error('Failed to fetch logs', e))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id])

  const mine = useMemo(
    () => logs.filter((l) => l.userId === user.id).sort((a, b) => (a.date < b.date ? 1 : -1)),
    [logs, user.id],
  )

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Submit daily log</CardTitle>
          <div className="mt-1 text-sm text-slate-500">Saved to MySQL and shown immediately.</div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-700">Date</div>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-700">Mood</div>
                <Select value={mood} onChange={(e) => setMood(e.target.value as DailyLog['mood'])}>
                  <option value="GOOD">Good</option>
                  <option value="OK">Ok</option>
                  <option value="BAD">Bad</option>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-700">What did you do today?</div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={6}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-300"
                placeholder="Keep it short: progress, blockers, next steps…"
              />
            </div>
            <Button
              onClick={async () => {
                if (!text.trim()) return
                try {
                  await api.post('/internee/logs', { date, mood, text: text.trim() })
                  setText('')
                  await fetchLogs()
                } catch (e) {
                  console.error('Failed to submit daily log', e)
                  alert('Failed to submit log')
                }
              }}
            >
              <MessageSquareText className="h-4 w-4" />
              Submit log
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle>Your logs</CardTitle>
            <Badge tone="info">{mine.length}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {loading ? (
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-6 text-center text-sm text-slate-500">
                Loading logs…
              </div>
            ) : null}

            {mine.slice(0, 12).map((l) => (
              <div key={l.id} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm font-semibold text-slate-900">{l.date}</div>
                  <Badge tone={l.mood === 'GOOD' ? 'success' : l.mood === 'OK' ? 'info' : 'danger'}>
                    {l.mood}
                  </Badge>
                </div>
                <div className="mt-2 text-sm text-slate-700">{l.text}</div>
                {l.coachFeedback ? (
                  <div className="mt-3 rounded-lg bg-slate-50 border border-slate-100 px-3 py-2">
                    <div className="text-xs font-semibold text-slate-700">Coach feedback</div>
                    <div className="mt-1 text-sm text-slate-700">{l.coachFeedback}</div>
                    {typeof l.responseTimeHours === 'number' ? (
                      <div className="mt-1 text-xs text-slate-500">Response time: {l.responseTimeHours}h</div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ))}
            {mine.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
                No logs yet.
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

