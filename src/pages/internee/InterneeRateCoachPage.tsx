import { useEffect, useMemo, useState } from 'react'
import { Star } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { useAuthStore } from '../../store/auth'
import { api } from '../../lib/api'

export default function InterneeRateCoachPage() {
  const user = useAuthStore((s) => s.currentUser)!
  const [coaches, setCoaches] = useState<{ id: number; name: string; company: string | null }[]>([])
  const [loading, setLoading] = useState(true)

  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5)
  const [comment, setComment] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  const coach = useMemo(() => {
    return coaches.find((c) => c.company === user.company) ?? coaches[0]
  }, [coaches, user.company])

  useEffect(() => {
    setLoading(true)
    api
      .get('/auth/coaches')
      .then((res) => setCoaches(res.data))
      .catch((e) => console.error('Failed to fetch coaches', e))
      .finally(() => setLoading(false))
  }, [])

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Rate your coach (anonymous)</CardTitle>
          {sent ? <Badge tone="success">Submitted</Badge> : <Badge tone="info">Anonymous</Badge>}
        </div>
        <div className="mt-1 text-sm text-slate-500">
          Rating is stored in MySQL and visible to university reports.
        </div>
      </CardHeader>
      <CardContent>
        <div className="max-w-xl space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
            <div className="text-xs font-semibold text-slate-700">Coach</div>
            <div className="mt-1 text-sm font-semibold text-slate-900">
              {loading ? 'Loading…' : coach?.name ?? 'No coaches found'}
            </div>
            <div className="mt-1 text-xs text-slate-500">{user.company ?? '—'}</div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="text-xs font-semibold text-slate-700">Rating</div>
            <div className="mt-2 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <button
                  key={i}
                  className="rounded-lg p-2 hover:bg-white"
                  onClick={() => setRating(i as 1 | 2 | 3 | 4 | 5)}
                  type="button"
                  aria-label={`Rate ${i}`}
                >
                  <Star className={i <= rating ? 'h-5 w-5 text-amber-500 fill-amber-500' : 'h-5 w-5 text-slate-300'} />
                </button>
              ))}
              <span className="ml-2 text-sm font-semibold text-slate-900">{rating}/5</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-700">Comment (optional)</div>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={5}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-300"
              placeholder="What went well? What can be improved?"
            />
          </div>

          <Button
            disabled={busy || loading || !coach}
            onClick={async () => {
              if (!coach) return
              setBusy(true)
              try {
                await api.post('/internee/coach/rate', {
                  coachId: coach.id,
                  rating,
                  comment: comment.trim() || undefined,
                })
                setSent(true)
                setComment('')
              } catch (e) {
                console.error('Failed to submit coach rating', e)
                alert('Failed to submit rating')
              } finally {
                setBusy(false)
              }
            }}
          >
            Submit rating
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

