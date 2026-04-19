import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Activity, AlertTriangle, BadgeCheck, Clock, FileText, Flame, Users } from 'lucide-react'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { StatCard } from '../../components/ui/StatCard'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuthStore } from '../../store/auth'
import { useDataStore } from '../../store/data'

export default function CoachOverviewPage() {
  const coach = useAuthStore((s) => s.currentUser)!
  const users = useDataStore((s) => s.users)
  const interneeApprovals = useDataStore((s) => s.interneeApprovals)
  const cvs = useDataStore((s) => s.cvs)
  const logs = useDataStore((s) => s.logs)
  const burnout = useDataStore((s) => s.burnout)

  const internees = useMemo(
    () => users.filter((u) => u.role === 'INTERNEE' && u.company === coach.company),
    [coach.company, users],
  )

  const approvedCount = internees.filter((u) => interneeApprovals[u.id]).length
  const cvCount = cvs.length
  const burnoutAlerts = burnout.filter((b) => b.alert).length
  const highBurnoutCount = burnout.filter((b) => b.score > 60 && b.userId && internees.find(i => i.id === b.userId)).length

  const avgResponse = useMemo(() => {
    const withResponse = logs.filter((l) => typeof l.responseTimeHours === 'number')
    if (!withResponse.length) return null
    const avg = withResponse.reduce((acc, l) => acc + (l.responseTimeHours ?? 0), 0) / withResponse.length
    return Math.round(avg * 10) / 10
  }, [logs])

  const chart = useMemo(() => {
    const rows = internees.map((u) => {
      const b = burnout.find((x) => x.userId === u.id)
      return { name: u.name.split(' ')[0], burnout: b?.score ?? 0 }
    })
    return rows.length ? rows : [{ name: '—', burnout: 0 }]
  }, [burnout, internees])

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <PageHeader 
        icon={Activity}
        title="Coach Dashboard"
        description="Manage internees and monitor their well-being"
      />

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          label="Internees"
          value={internees.length}
          icon={Users}
          color="blue"
        />
        <StatCard
          label="Approved"
          value={`${approvedCount}/${internees.length}`}
          icon={BadgeCheck}
          color="green"
        />
        <StatCard
          label="High Burnout"
          value={highBurnoutCount}
          icon={Flame}
          color={highBurnoutCount > 0 ? 'red' : 'orange'}
        />
        <StatCard
          label="CVs Ranked"
          value={cvCount}
          icon={FileText}
          color="purple"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Burnout Risk Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-2"
        >
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Flame className="h-5 w-5 text-orange-600" />
                    Burnout Risk by Internee
                  </CardTitle>
                  <p className="mt-1 text-sm text-slate-600">Based on daily logs and activity patterns</p>
                </div>
                <Badge tone={burnoutAlerts ? 'warning' : 'success'}>
                  {burnoutAlerts} {burnoutAlerts === 1 ? 'alert' : 'alerts'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-72 rounded-xl border-2 border-slate-200/60 bg-gradient-to-br from-slate-50 to-orange-50 p-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chart} margin={{ left: -12, right: 8, top: 8, bottom: 0 }}>
                    <defs>
                      <linearGradient id="burnoutGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f97316" />
                        <stop offset="100%" stopColor="#ea580c" />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '2px solid #fed7aa',
                        backgroundColor: '#fffbeb',
                      }}
                      labelStyle={{ color: '#92400e', fontWeight: 'bold' }}
                    />
                    <Bar dataKey="burnout" fill="url(#burnoutGradient)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="space-y-5"
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-blue-50 border border-blue-200">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="text-xs text-blue-600 font-medium">CVs Ranked</p>
                    <p className="text-2xl font-bold text-blue-900">{cvCount}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg bg-green-50 border border-green-200">
                <div className="flex items-center gap-3">
                  <BadgeCheck className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="text-xs text-green-600 font-medium">Approved</p>
                    <p className="text-2xl font-bold text-green-900">{approvedCount}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg bg-amber-50 border border-amber-200">
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-amber-600" />
                  <div>
                    <p className="text-xs text-amber-600 font-medium">Avg Response</p>
                    <p className="text-2xl font-bold text-amber-900">{avgResponse === null ? '—' : `${avgResponse}h`}</p>
                  </div>
                </div>
              </div>

              <div className={`flex items-center justify-between p-4 rounded-lg ${burnoutAlerts ? 'bg-red-50 border border-red-200' : 'bg-slate-50 border border-slate-200'}`}>
                <div className="flex items-center gap-3">
                  <AlertTriangle className={`h-5 w-5 ${burnoutAlerts ? 'text-red-600' : 'text-slate-400'}`} />
                  <div>
                    <p className={`text-xs font-medium ${burnoutAlerts ? 'text-red-600' : 'text-slate-600'}`}>Alert Status</p>
                    <p className={`text-2xl font-bold ${burnoutAlerts ? 'text-red-900' : 'text-slate-700'}`}>
                      {burnoutAlerts > 0 ? 'Active' : 'Clear'}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {burnoutAlerts > 0 && (
            <Card className="border-2 border-red-200 bg-red-50">
              <CardHeader>
                <CardTitle className="text-sm text-red-900 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Action Needed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-red-800">
                  {burnoutAlerts} internee{burnoutAlerts > 1 ? 's' : ''} showing high burnout risk. Check the alerts page for details.
                </p>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>
    </div>
  )
}

