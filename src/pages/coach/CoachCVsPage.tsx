import { useEffect, useMemo, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { useAuthStore } from '../../store/auth'
import { api } from '../../lib/api'

export default function CoachCVsPage() {
  const coach = useAuthStore((s) => s.currentUser)!
  const [cvs, setCvs] = useState<any[]>([])

  useEffect(() => {
    api
      .get('/coach/cvs')
      .then((res) => setCvs(res.data))
      .catch((e) => console.error('Failed to fetch CVs', e))
  }, [])

  const rows = useMemo(() => {
    return cvs
      .filter((cv) => cv.user?.company === coach.company)
      .sort((a, b) => (b.aiScore ?? 0) - (a.aiScore ?? 0))
  }, [coach.company, cvs])

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>AI-ranked CVs</CardTitle>
          <Badge tone="info">{rows.length}</Badge>
        </div>
        <div className="mt-1 text-sm text-slate-500">
          CV uploads are stored in MySQL and scored server-side.
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {rows.map((cv) => (
            <div key={cv.id} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="font-semibold text-slate-900">{cv.user?.name ?? 'Internee'}</div>
                    <Badge tone={(cv?.aiScore ?? 0) >= 85 ? 'success' : 'info'}>{cv?.aiScore ?? '—'}/100</Badge>
                  </div>
                  <div className="mt-1 text-sm text-slate-600">{cv?.fileName}</div>
                  <div className="mt-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <Sparkles className="h-4 w-4" /> AI reasoning
                    </div>
                    <div className="mt-1 text-sm text-slate-700">{cv?.aiReasoning ?? '—'}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {rows.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
              No CVs uploaded yet.
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}

