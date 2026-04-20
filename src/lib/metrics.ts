import type { Attendance, BurnoutSignal, Evaluation, TaskItem } from '../types'

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

export function attendancePct(att: Attendance[], userId: string) {
  const a = att.filter((x) => x.userId === userId).slice(0, 20)
  if (!a.length) return 0
  const present = a.filter((x) => x.status === 'PRESENT').length
  return Math.round((present / a.length) * 100)
}

export function taskCompletionPct(tasks: TaskItem[], userId: string) {
  const t = tasks.filter((x) => x.assigneeId === userId)
  if (!t.length) return 0
  const done = t.filter((x) => x.status === 'DONE').length
  return Math.round((done / t.length) * 100)
}

export function evaluationScorePct(evals: Evaluation[], userId: string) {
  const e = evals.filter((x) => x.userId === userId).slice(0, 3)
  if (!e.length) return 70
  const avg = e.reduce((acc, x) => acc + (x.technical + x.communication + x.professionalism) / 3, 0) / e.length
  return Math.round((avg / 5) * 100)
}

export function latestBurnoutScore(burnout: BurnoutSignal[], userId: string) {
  const b = burnout.find((x) => x.userId === userId)
  return b ? b.score : 0
}

export function healthScore(args: {
  attendancePct: number
  taskCompletionPct: number
  evaluationPct: number
  burnoutScore: number
}) {
  const score = Math.round(
    0.35 * args.attendancePct +
      0.35 * args.taskCompletionPct +
      0.2 * args.evaluationPct +
      0.1 * (100 - args.burnoutScore),
  )
  return clamp(score, 0, 100)
}

