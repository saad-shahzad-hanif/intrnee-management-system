import { useEffect, useMemo, useState } from 'react'
import { MapPin, Radar, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { useAuthStore } from '../../store/auth'
import { api } from '../../lib/api'
import type { Attendance } from '../../types'

// ─── CONFIGURATION ────────────────────────────────────────────────────────────
// Set your company's GPS coordinates here.
// Go to Google Maps, right-click the company location → "What's here?" → copy lat/lng
const COMPANY_LAT = 31.423925908296372  // ← Replace with your company latitude
const COMPANY_LNG = 73.1232459996647  // ← Replace with your company longitude
const ALLOWED_RADIUS_METRES = 200

// ─── HAVERSINE DISTANCE (metres) ─────────────────────────────────────────────
function haversineMetres(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6_371_000
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

const today = () => new Date().toISOString().slice(0, 10)

function toYMD(value: string | Date) {
  return new Date(value).toISOString().slice(0, 10)
}

type GpsState =
  | { phase: 'idle' }
  | { phase: 'locating' }
  | { phase: 'success'; distance: number; lat: number; lng: number }
  | { phase: 'tooFar'; distance: number; lat: number; lng: number }
  | { phase: 'denied' }
  | { phase: 'error'; message: string }

export default function InterneeAttendancePage() {
  const user = useAuthStore((s) => s.currentUser)!

  const [attendance, setAttendance] = useState<Attendance[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [gps, setGps] = useState<GpsState>({ phase: 'idle' })

  const fetchAttendance = async () => {
    const res = await api.get('/internee/attendance')
    const rows: Attendance[] = res.data.map((a: any) => ({
      id: a.id,
      userId: a.userId,
      date: toYMD(a.date),
      status: a.status,
      method: a.method,
      locationLabel: a.locationLabel ?? undefined,
      createdAt: a.createdAt,
    }))
    setAttendance(rows)
  }

  const todaysRecord = useMemo(
    () => attendance.find((a) => a.userId === user.id && a.date === today()),
    [attendance, user.id],
  )

  useEffect(() => {
    fetchAttendance()
      .catch((e) => console.error('Failed to fetch attendance', e))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id])

  // ── Main check-in handler ──────────────────────────────────────────────────
  const handleCheckIn = async () => {
    if (!navigator.geolocation) {
      setGps({ phase: 'error', message: 'Geolocation is not supported by your browser.' })
      return
    }

    setGps({ phase: 'locating' })
    setBusy(true)

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords
        const distance = Math.round(haversineMetres(latitude, longitude, COMPANY_LAT, COMPANY_LNG))
        const withinRadius = distance <= ALLOWED_RADIUS_METRES

        if (withinRadius) {
          setGps({ phase: 'success', distance, lat: latitude, lng: longitude })
        } else {
          setGps({ phase: 'tooFar', distance, lat: latitude, lng: longitude })
          setBusy(false)
          return // Do NOT save attendance if outside radius
        }

        try {
          await api.post('/internee/attendance/check-in', {
            date: today(),
            status: 'PRESENT',
            latitude,
            longitude,
            locationLabel: `${distance}m from office (GPS, ±${Math.round(accuracy)}m)`,
          })
          await fetchAttendance()
        } catch (err: any) {
          console.error('Check-in save error:', err)
          setGps({ phase: 'error', message: 'Location verified but failed to save. Try again.' })
        } finally {
          setBusy(false)
        }
      },
      (error) => {
        setBusy(false)
        if (error.code === error.PERMISSION_DENIED) {
          setGps({ phase: 'denied' })
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setGps({ phase: 'error', message: 'Location unavailable. Check GPS/WiFi settings.' })
        } else {
          setGps({ phase: 'error', message: 'Location request timed out. Please retry.' })
        }
      },
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 0 },
    )
  }

  // ── Attendance percentage ──────────────────────────────────────────────────
  const myRecords = attendance.filter((a) => a.userId === user.id)
  const presentCount = myRecords.filter((a) => a.status === 'PRESENT').length
  const percentage =
    myRecords.length > 0 ? Math.round((presentCount / myRecords.length) * 100) : 0

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* ── Check-in card ── */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle>GPS attendance check</CardTitle>
            <Badge tone={todaysRecord?.status === 'PRESENT' ? 'success' : 'warning'}>
              {todaysRecord ? todaysRecord.status : 'Not checked-in'}
            </Badge>
          </div>
          <div className="mt-1 text-sm text-slate-500">
            You must be within {ALLOWED_RADIUS_METRES}m of the office to check in.
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            {/* Today info */}
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Radar className="h-4 w-4" /> Today ({today()})
            </div>

            {todaysRecord && (
              <div className="mt-2 text-sm text-slate-600">
                Recorded:{' '}
                <span className="font-semibold text-slate-900">
                  {todaysRecord.locationLabel ?? '—'}
                </span>
              </div>
            )}

            {/* GPS feedback panel */}
            <GpsFeedback state={gps} radius={ALLOWED_RADIUS_METRES} />

            {/* Check-in button */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {!todaysRecord ? (
                <Button disabled={busy || gps.phase === 'locating'} onClick={handleCheckIn}>
                  <MapPin className="h-4 w-4" />
                  {gps.phase === 'locating' ? 'Getting location…' : 'Check in with GPS'}
                </Button>
              ) : (
                <div className="flex items-center gap-2 rounded-lg bg-green-50 px-4 py-2 text-sm font-semibold text-green-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Attendance recorded for today
                </div>
              )}
            </div>

            {/* Radius info */}
            <div className="mt-3 rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-700">
              <strong>Allowed radius:</strong> {ALLOWED_RADIUS_METRES}m from company coordinates (
              {COMPANY_LAT}, {COMPANY_LNG})
            </div>
          </div>

          {/* Stats row */}
          <div className="mt-4 grid grid-cols-3 gap-3">
            <StatBox label="Total days" value={myRecords.length} />
            <StatBox label="Present" value={presentCount} />
            <StatBox label="Attendance %" value={`${percentage}%`} />
          </div>
        </CardContent>
      </Card>

      {/* ── History card ── */}
      <Card>
        <CardHeader>
          <CardTitle>Recent attendance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {loading && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                Loading attendance…
              </div>
            )}

            {!loading &&
              myRecords.slice(0, 14).map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{a.date}</div>
                    <div className="text-xs text-slate-500">{a.locationLabel ?? '—'}</div>
                  </div>
                  <Badge tone={a.status === 'PRESENT' ? 'success' : 'danger'}>{a.status}</Badge>
                </div>
              ))}

            {!loading && myRecords.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
                No attendance records yet.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function GpsFeedback({ state, radius }: { state: GpsState; radius: number }) {
  if (state.phase === 'idle') return null

  if (state.phase === 'locating') {
    return (
      <div className="mt-3 flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-700">
        <Radar className="h-4 w-4 animate-pulse" />
        Acquiring GPS location… please wait
      </div>
    )
  }

  if (state.phase === 'success') {
    return (
      <div className="mt-3 flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
        <CheckCircle2 className="h-4 w-4" />
        You are <strong>{state.distance}m</strong> from office — within {radius}m ✓
      </div>
    )
  }

  if (state.phase === 'tooFar') {
    return (
      <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
        <div className="flex items-center gap-2 font-semibold">
          <XCircle className="h-4 w-4" />
          Check-in blocked — you are {state.distance}m away
        </div>
        <div className="mt-1 text-xs">
          You must be within {radius}m of the office. Your distance: {state.distance}m. Please
          move closer and try again.
        </div>
      </div>
    )
  }

  if (state.phase === 'denied') {
    return (
      <div className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">
        <div className="flex items-center gap-2 font-semibold">
          <AlertTriangle className="h-4 w-4" />
          Location permission denied
        </div>
        <div className="mt-1 text-xs">
          Please allow location access in your browser settings and reload the page.
        </div>
      </div>
    )
  }

  if (state.phase === 'error') {
    return (
      <div className="mt-3 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
        <AlertTriangle className="h-4 w-4" />
        {state.message}
      </div>
    )
  }

  return null
}

function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-center">
      <div className="text-lg font-bold text-slate-900">{value}</div>
      <div className="text-xs text-slate-500">{label}</div>
    </div>
  )
}
