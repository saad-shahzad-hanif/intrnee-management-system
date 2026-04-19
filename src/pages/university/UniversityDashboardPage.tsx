import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { HeartPulse, Users, TrendingUp, Zap, AlertCircle } from 'lucide-react'
import { Pie, PieChart, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { StatCard } from '../../components/ui/StatCard'
import { PageHeader } from '../../components/ui/PageHeader'
import { useDataStore } from '../../store/data'
import { attendancePct, evaluationScorePct, healthScore, latestBurnoutScore, taskCompletionPct } from '../../lib/metrics'

export default function UniversityDashboardPage() {
  const users = useDataStore((s) => s.users)
  const tasks = useDataStore((s) => s.tasks)
  const att = useDataStore((s) => s.attendance)
  const evals = useDataStore((s) => s.evaluations)
  const burnout = useDataStore((s) => s.burnout)

  const internees = useMemo(() => users.filter((u) => u.role === 'INTERNEE'), [users])

  const scores = useMemo(() => {
    const hs = internees.map((u) => {
      const a = attendancePct(att, u.id)
      const t = taskCompletionPct(tasks, u.id)
      const e = evaluationScorePct(evals, u.id)
      const b = latestBurnoutScore(burnout, u.id)
      return healthScore({ attendancePct: a, taskCompletionPct: t, evaluationPct: e, burnoutScore: b })
    })
    const buckets = {
      Excellent: hs.filter((x) => x >= 80).length,
      Good: hs.filter((x) => x >= 60 && x < 80).length,
      AtRisk: hs.filter((x) => x < 60).length,
    }
    return buckets
  }, [att, burnout, evals, internees, tasks])

  const pie = useMemo(
    () => [
      { name: 'Excellent', value: scores.Excellent, color: '#16a34a' },
      { name: 'Good', value: scores.Good, color: '#06b6d4' },
      { name: 'At Risk', value: scores.AtRisk, color: '#f59e0b' },
    ],
    [scores],
  )

  const excellentPercent = Math.round((scores.Excellent / internees.length) * 100)
  const goodPercent = Math.round((scores.Good / internees.length) * 100)
  const atRiskPercent = Math.round((scores.AtRisk / internees.length) * 100)

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <PageHeader 
        icon={Users}
        title="Cohort Dashboard"
        description="Monitor internee progress and cohort health"
      />

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          label="Total Internees"
          value={internees.length}
          icon={Users}
          color="blue"
        />
        <StatCard
          label="Excellent Health"
          value={scores.Excellent}
          icon={TrendingUp}
          color="green"
        />
        <StatCard
          label="Good Health"
          value={scores.Good}
          icon={Zap}
          color="blue"
        />
        <StatCard
          label="At Risk"
          value={scores.AtRisk}
          icon={AlertCircle}
          color={scores.AtRisk > 0 ? 'red' : 'orange'}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Health Distribution Chart */}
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
                    <HeartPulse className="h-5 w-5 text-emerald-600" />
                    Cohort Health Overview
                  </CardTitle>
                  <p className="mt-1 text-sm text-slate-600">Distribution of health scores across all internees</p>
                </div>
                <Badge tone="info">{internees.length} students</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-80 rounded-xl border-2 border-slate-200/60 bg-gradient-to-br from-slate-50 to-green-50 p-6 flex items-center justify-center">
                {internees.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: '2px solid #e2e8f0',
                          backgroundColor: '#ffffff',
                          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                        }}
                        formatter={(value) => `${value} internees`}
                      />
                      <Pie data={pie} dataKey="value" nameKey="name" outerRadius={100} innerRadius={60} paddingAngle={3}>
                        {pie.map((p) => (
                          <Cell key={p.name} fill={p.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center text-slate-500">No internee data available</div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Health Statistics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="space-y-5"
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Health Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Excellent */}
              <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-emerald-900">Excellent</span>
                  <span className="text-lg font-bold text-emerald-600">{scores.Excellent}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-emerald-200 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${excellentPercent}%` }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-600"
                  />
                </div>
                <p className="text-xs text-emerald-700 mt-2">{excellentPercent}% of cohort</p>
              </div>

              {/* Good */}
              <div className="p-4 rounded-lg bg-cyan-50 border border-cyan-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-cyan-900">Good</span>
                  <span className="text-lg font-bold text-cyan-600">{scores.Good}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-cyan-200 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${goodPercent}%` }}
                    transition={{ duration: 1, delay: 0.4 }}
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-600"
                  />
                </div>
                <p className="text-xs text-cyan-700 mt-2">{goodPercent}% of cohort</p>
              </div>

              {/* At Risk */}
              <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-amber-900">At Risk</span>
                  <span className="text-lg font-bold text-amber-600">{scores.AtRisk}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-amber-200 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${atRiskPercent}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-full bg-gradient-to-r from-amber-500 to-orange-600"
                  />
                </div>
                <p className="text-xs text-amber-700 mt-2">{atRiskPercent}% of cohort</p>
              </div>
            </CardContent>
          </Card>

          {scores.AtRisk > 0 && (
            <Card className="border-2 border-amber-200 bg-amber-50">
              <CardHeader>
                <CardTitle className="text-sm text-amber-900 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  Attention Required
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-amber-800">
                  {scores.AtRisk} internee{scores.AtRisk > 1 ? 's' : ''} need support. Review their progress in the alerts section.
                </p>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>

      {/* Key Insights */}
      <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-900">
            <Zap className="h-5 w-5" />
            Key Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-blue-900 font-medium mb-2">✓ Cohort Strengths:</p>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• {excellentPercent}% showing excellent progress</li>
                <li>• Strong engagement across program</li>
              </ul>
            </div>
            <div>
              <p className="text-sm text-blue-900 font-medium mb-2">→ Recommendations:</p>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Monitor at-risk students closely</li>
                <li>• Encourage peer mentoring from top performers</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

