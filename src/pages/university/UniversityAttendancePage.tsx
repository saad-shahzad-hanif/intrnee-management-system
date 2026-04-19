import { useEffect, useMemo, useState } from 'react'
import { ResponsiveContainer, LineChart, Line, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { api } from '../../lib/api'

export default function UniversityAttendancePage() {
  const [internees, setInternees] = useState<{ id: number; name: string }[]>([])
  const [attendance, setAttendance] = useState<any[]>([])

  useEffect(() => {
    Promise.all([api.get('/university/internees'), api.get('/university/attendance/report')])
      .then(([usersRes, attRes]) => {
        setInternees(usersRes.data)
        setAttendance(attRes.data)
      })
      .catch((e) => console.error('Failed to fetch attendance page data', e))
  }, [])

  const toYMD = (value: any) => new Date(value).toISOString().slice(0, 10)

  const trend = useMemo(() => {
    const days = [...new Set(attendance.map((a) => toYMD(a.date)))].sort().slice(-10)
    const rows = days.map((d) => {
      const day = attendance.filter((a) => toYMD(a.date) === d && internees.some((u) => u.id === a.userId))
      const present = day.filter((a) => a.status === 'PRESENT').length
      return { day: d.slice(5), pct: day.length ? Math.round((present / day.length) * 100) : 0 }
    })
    return rows.length ? rows : [{ day: '—', pct: 0 }]
  }, [attendance, internees])

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle>Attendance trend</CardTitle>
            <Badge tone="info">last 10 days</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-56 rounded-xl border border-slate-100 bg-slate-50 p-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ left: -12, right: 8, top: 8, bottom: 0 }}>
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
                <Line type="monotone" dataKey="pct" stroke="#0f172a" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent records</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {attendance.slice(0, 15).map((a) => {
              const name = internees.find((u) => u.id === a.userId)?.name ?? a.userId
              return (
                <div key={a.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-slate-900">{name}</div>
                    <div className="text-xs text-slate-500">
                      {toYMD(a.date)} • {a.locationLabel ?? '—'}
                    </div>
                  </div>
                  <Badge tone={a.status === 'PRESENT' ? 'success' : 'danger'}>{a.status}</Badge>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

