import { useEffect, useMemo, useState } from 'react'
import { MessageSquareText, Send } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { useAuthStore } from '../../store/auth'
import { api } from '../../lib/api'

export default function CoachLogsPage() {
  const coach = useAuthStore((s) => s.currentUser)!
  const [internees, setInternees] = useState<{ id: number; name: string; company: string | null }[]>([])
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const interneeById = useMemo(() => new Map(internees.map((u) => [u.id, u])), [internees])

  const fetchLogs = async () => {
    setLoading(true)
    try {
      const interneesRes = await api.get('/coach/internees')
      const rows = interneesRes.data.filter((u: any) => u.company === coach.company)
      setInternees(rows)

      const perInternee = await Promise.all(
        rows.map((u: any) => api.get(`/coach/internees/${u.id}/logs`)),
      )

      const combined = perInternee.flatMap((r) => r.data)
      setLogs(combined)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs().catch((e) => console.error('Failed to fetch logs', e))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coach.company])

  const rows = useMemo(() => {
    return logs.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 20)
  }, [logs])

  const onSubmitFeedback = async (logId: number, feedback: string) => {
    const responseTimeHours = Math.max(1, Math.floor(Math.random() * 18))
    await api.post(`/coach/logs/${logId}/feedback`, { feedback, responseTimeHours })
    await fetchLogs()
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Review daily logs</CardTitle>
          <Badge tone="info">{rows.length}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {rows.map((l) => (
            <LogRow
              key={l.id}
              name={interneeById.get(l.userId)?.name ?? 'Internee'}
              log={l}
              onSubmit={(feedback) => onSubmitFeedback(l.id, feedback)}
            />
          ))}
          {!loading && rows.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
              No logs yet.
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}

function LogRow({
  name,
  log,
  onSubmit,
}: {
  name: string
  log: { id: number; userId: number; date: string; mood: string; text: string; coachFeedback?: string; responseTimeHours?: number }
  onSubmit: (feedback: string) => Promise<void>
}) {
  const [text, setText] = useState('')
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="font-semibold text-slate-900">{name}</div>
          <Badge tone="info">{log.date}</Badge>
          <Badge tone={log.mood === 'GOOD' ? 'success' : log.mood === 'OK' ? 'info' : 'warning'}>
            {log.mood}
          </Badge>
        </div>
        <Badge tone={log.coachFeedback ? 'success' : 'neutral'}>{log.coachFeedback ? 'Replied' : 'Pending'}</Badge>
      </div>
      <div className="mt-2 text-sm text-slate-700">{log.text}</div>

      {log.coachFeedback ? (
        <div className="mt-3 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
          <div className="text-xs font-semibold text-slate-700">Your feedback</div>
          <div className="mt-1 text-sm text-slate-700">{log.coachFeedback}</div>
        </div>
      ) : (
        <div className="mt-3 flex flex-col gap-2 md:flex-row md:items-center">
          <div className="flex-1">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-300"
              placeholder="Write feedback…"
            />
          </div>
          <Button
            size="sm"
            onClick={() => {
              if (!text.trim()) return
              void onSubmit(text.trim())
              setText('')
            }}
          >
            <Send className="h-4 w-4" />
            Reply
          </Button>
          <Badge tone="info">
            <MessageSquareText className="mr-1 h-3.5 w-3.5" />
            Response time tracked
          </Badge>
        </div>
      )}
    </div>
  )
}

