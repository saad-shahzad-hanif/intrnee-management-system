import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Activity, AlertCircle, ClipboardList, HeartPulse, MapPin, Sparkles, Zap } from 'lucide-react'
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { StatCard } from '../../components/ui/StatCard'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuthStore } from '../../store/auth'
import { useDataStore } from '../../store/data'
import { attendancePct, evaluationScorePct, healthScore, latestBurnoutScore, taskCompletionPct } from '../../lib/metrics'

export default function InterneeOverviewPage() {
  const user = useAuthStore((s) => s.currentUser)!
  const tasks = useDataStore((s) => s.tasks)
  const att = useDataStore((s) => s.attendance)
  const evals = useDataStore((s) => s.evaluations)
  const burnout = useDataStore((s) => s.burnout)
  const logs = useDataStore((s) => s.logs)

  const metrics = useMemo(() => {
    const a = attendancePct(att, user.id)
    const t = taskCompletionPct(tasks, user.id)
    const e = evaluationScorePct(evals, user.id)
    const b = latestBurnoutScore(burnout, user.id)
    const h = healthScore({ attendancePct: a, taskCompletionPct: t, evaluationPct: e, burnoutScore: b })
    return { a, t, e, b, h }
  }, [att, burnout, evals, tasks, user.id])

  const trend = useMemo(() => {
    const byDate = [...logs]
      .filter((l) => l.userId === user.id)
      .slice(0, 12)
      .reverse()
      .map((l, idx) => ({
        day: l.date.slice(5),
        sentiment: l.mood === 'GOOD' ? 85 : l.mood === 'OK' ? 65 : 35,
        idx,
      }))
    return byDate.length ? byDate : [{ day: '—', sentiment: 60, idx: 0 }]
  }, [logs, user.id])

  const myTasks = useMemo(() => tasks.filter((t) => t.assigneeId === user.id), [tasks, user.id])
  const todo = myTasks.filter((t) => t.status !== 'DONE').length
  const completed = myTasks.filter((t) => t.status === 'DONE').length

  const healthStatus = metrics.h >= 80 ? 'Excellent' : metrics.h >= 60 ? 'Good' : 'Needs Attention'


  return (
    <div className="space-y-8">
      {/* Page Header */}
      <PageHeader 
        icon={Activity}
        title="Internship Overview"
        description="Track your progress and stay on top of your goals"
      />

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          label="Health Score"
          value={`${metrics.h}/100`}
          icon={Zap}
          color="blue"
          trend={{ value: 5, isPositive: true }}
        />
        <StatCard
          label="Attendance"
          value={`${metrics.a}%`}
          icon={MapPin}
          color="green"
          trend={{ value: 2, isPositive: true }}
        />
        <StatCard
          label="Task Completion"
          value={`${metrics.t}%`}
          icon={ClipboardList}
          color="purple"
          trend={{ value: 8, isPositive: true }}
        />
        <StatCard
          label="Burnout Risk"
          value={`${metrics.b}/100`}
          icon={HeartPulse}
          color={metrics.b > 60 ? 'red' : 'orange'}
          trend={{ value: 3, isPositive: metrics.b <= 60 }}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Health Score & Sentiment Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-2"
        >
          <Card className="h-full">
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-cyan-600" />
                    Sentiment & Mood Trend
                  </CardTitle>
                  <p className="mt-1 text-sm text-slate-600">Your mood over the last 12 logs</p>
                </div>
                <Badge tone="info">Last 12 days</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-64 rounded-xl border-2 border-slate-200/60 bg-gradient-to-br from-slate-50 to-blue-50 p-6">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trend} margin={{ left: -12, right: 8, top: 8, bottom: 0 }}>
                    <defs>
                      <linearGradient id="sentFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis hide domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '2px solid #e2e8f0',
                        backgroundColor: '#ffffff',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                      }}
                      labelStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="sentiment" 
                      stroke="#06b6d4" 
                      fill="url(#sentFill)" 
                      strokeWidth={3}
                      dot={{ fill: '#06b6d4', r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Detailed Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="space-y-5"
        >
          {/* Health Status Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Overall Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 p-4 rounded-lg bg-gradient-to-br from-cyan-50 to-blue-50 border border-cyan-200">
                <div className="flex-shrink-0">
                  <Sparkles className="h-5 w-5 text-cyan-600" />
                </div>
                <div>
                  <div className="font-semibold text-slate-900">{healthStatus}</div>
                  <div className="text-sm text-slate-600">Overall performance</div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">Attendance</span>
                  <span className="text-sm font-bold text-cyan-600">{metrics.a}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${metrics.a}%` }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">Evaluation Score</span>
                  <span className="text-sm font-bold text-purple-600">{metrics.e}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${metrics.e}%` }}
                    transition={{ duration: 1, delay: 0.4 }}
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-600 rounded-full"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">Task Completion</span>
                  <span className="text-sm font-bold text-emerald-600">{metrics.t}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${metrics.t}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Current Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 rounded-lg bg-slate-50">
                <div className="text-xs font-semibold text-slate-600">Company</div>
                <div className="font-semibold text-slate-900 mt-1">{user.company || 'N/A'}</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50">
                <div className="text-xs font-semibold text-slate-600">University</div>
                <div className="font-semibold text-slate-900 mt-1">{user.university || 'N/A'}</div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Tasks Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-purple-600" />
                Your Tasks
              </CardTitle>
              <div className="flex gap-2">
                <Badge tone="success">{completed} Completed</Badge>
                <Badge tone="warning">{todo} Open</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200">
                <div className="text-sm font-medium text-emerald-900">Completed Tasks</div>
                <div className="text-3xl font-bold text-emerald-600 mt-2">{completed}</div>
                <div className="text-xs text-emerald-700 mt-1">Keep up the great work!</div>
              </div>
              <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
                <div className="text-sm font-medium text-amber-900">Open Tasks</div>
                <div className="text-3xl font-bold text-amber-600 mt-2">{todo}</div>
                <div className="text-xs text-amber-700 mt-1">
                  {todo === 0 ? 'All tasks completed! 🎉' : 'Focus on these to improve your score'}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* AI Insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <Card className="border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-900">
              <Sparkles className="h-5 w-5" />
              AI Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <p className="text-sm text-amber-900">
                ✨ Keep submitting daily logs consistently to improve your mood tracking accuracy.
              </p>
              <p className="text-sm text-amber-900">
                ✨ Your attendance is looking good! Continue maintaining regular presence.
              </p>
              <p className="text-sm text-amber-900">
                ✨ Complete your open tasks promptly to boost your overall health score.
              </p>
              {metrics.b > 60 && (
                <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 flex gap-2">
                  <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
                  <div className="text-sm text-red-700">
                    <span className="font-semibold">High burnout risk:</span> Consider taking short breaks and reaching out to your coach.
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}

