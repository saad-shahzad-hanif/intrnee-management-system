import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  Attendance,
  BurnoutSignal,
  Certificate,
  CoachRating,
  CVRecord,
  DailyLog,
  Evaluation,
  Notification,
  TaskItem,
  User,
  WeeklyReport,
} from '../types'
import {
  seedAttendance,
  seedBurnout,
  seedCoachRatings,
  seedCVs,
  seedEvaluations,
  seedLogs,
  seedNotifications,
  seedTasks,
  seedUsers,
  seedWeeklyReports,
} from '../mock/seed'
import { uid } from '../lib/id'

const nowIso = () => new Date().toISOString()
const today = () => new Date().toISOString().slice(0, 10)

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

function scoreResume() {
  const score = Math.floor(60 + Math.random() * 41)
  const reasoningPool = [
    'Relevant tools and projects; would benefit from stronger measurable impact.',
    'Good structure and clarity; add more outcomes and leadership signals.',
    'Strong fundamentals; highlight collaboration and delivery timelines.',
    'Clear project focus; consider adding testing and production experience.',
  ]
  return { score, reasoning: reasoningPool[Math.floor(Math.random() * reasoningPool.length)] }
}

function detectBurnout(logs: DailyLog[]) {
  const last7 = [...logs].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 7)
  const badCount = last7.filter((l) => l.mood === 'BAD').length
  const okCount = last7.filter((l) => l.mood === 'OK').length
  const score = clamp(badCount * 28 + okCount * 10 + Math.floor(Math.random() * 10), 0, 100)
  const alert = score >= 65
  const reasoning = alert
    ? 'Detected sustained negative sentiment + low energy indicators (simulated).'
    : 'No strong burnout pattern detected in recent logs (simulated).'
  return { score, alert, reasoning }
}

type DataState = {
  seeded: boolean
  users: User[]
  cvs: CVRecord[]
  tasks: TaskItem[]
  logs: DailyLog[]
  attendance: Attendance[]
  evaluations: Evaluation[]
  burnout: BurnoutSignal[]
  certificates: Certificate[]
  weeklyReports: WeeklyReport[]
  coachRatings: CoachRating[]
  notifications: Notification[]

  seedIfEmpty: () => void

  addUser: (u: User) => void
  pushNotification: (n: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void
  markNotificationRead: (id: string) => void

  uploadCV: (args: { userId: string; fileName: string; fileSize: number; dataUrl?: string }) => void
  submitDailyLog: (args: { userId: string; date: string; mood: DailyLog['mood']; text: string }) => void
  coachFeedback: (args: { logId: string; feedback: string; responseTimeHours: number }) => void
  gpsCheckIn: (args: { userId: string; ok: boolean; locationLabel: string }) => void

  upsertTask: (t: TaskItem) => void
  setTaskStatus: (args: { taskId: string; status: TaskItem['status'] }) => void

  submitEvaluation: (e: Omit<Evaluation, 'id' | 'createdAt'>) => void
  submitWeeklyReport: (r: Omit<WeeklyReport, 'id' | 'createdAt'>) => void
  submitCoachRating: (r: Omit<CoachRating, 'id' | 'createdAt'>) => void
  simulateWeeklyBurnout: () => void

  markInternshipComplete: (args: { userId: string; company: string; durationLabel: string; cloIds: string[] }) => void
  approveCertificate: (userId: string) => void
  setInterneeApproval: (args: { userId: string; approved: boolean }) => void
  interneeApprovals: Record<string, boolean>
}

export const useDataStore = create<DataState>()(
  persist(
    (set, get) => ({
      seeded: false,
      users: [],
      cvs: [],
      tasks: [],
      logs: [],
      attendance: [],
      evaluations: [],
      burnout: [],
      certificates: [],
      weeklyReports: [],
      coachRatings: [],
      notifications: [],
      interneeApprovals: {},

      seedIfEmpty: () => {
        const s = get()
        if (s.seeded && s.users.length) return
        set({
          seeded: true,
          users: seedUsers,
          cvs: seedCVs,
          tasks: seedTasks,
          logs: seedLogs,
          attendance: seedAttendance,
          evaluations: seedEvaluations,
          burnout: seedBurnout,
          notifications: seedNotifications,
          certificates: [],
          weeklyReports: seedWeeklyReports,
          coachRatings: seedCoachRatings,
          interneeApprovals: { u_internee_1: true },
        })
      },

      addUser: (u) => set((s) => ({ users: [u, ...s.users] })),
      pushNotification: (n) =>
        set((s) => ({
          notifications: [
            {
              id: uid('ntf'),
              createdAt: nowIso(),
              read: false,
              ...n,
            },
            ...s.notifications,
          ],
        })),
      markNotificationRead: (id) =>
        set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),

      uploadCV: ({ userId, fileName, fileSize, dataUrl }) => {
        const { score, reasoning } = scoreResume()
        set((s) => ({
          cvs: [
            {
              userId,
              fileName,
              fileSize,
              dataUrl,
              uploadedAt: nowIso(),
              aiScore: score,
              aiReasoning: reasoning,
            },
            ...s.cvs.filter((c) => c.userId !== userId),
          ],
        }))
        get().pushNotification({
          role: 'COACH',
          title: 'New CV uploaded',
          message: 'A CV was uploaded and auto-ranked by AI (simulated).',
          severity: 'SUCCESS',
        })
      },

      submitDailyLog: ({ userId, date, mood, text }) => {
        const log: DailyLog = { id: uid('log'), userId, date, mood, text, createdAt: nowIso() }
        set((s) => ({ logs: [log, ...s.logs] }))
        get().pushNotification({
          role: 'COACH',
          title: 'Daily log submitted',
          message: 'An internee submitted a daily log.',
          severity: 'INFO',
        })
      },

      coachFeedback: ({ logId, feedback, responseTimeHours }) =>
        set((s) => ({
          logs: s.logs.map((l) =>
            l.id === logId ? { ...l, coachFeedback: feedback, responseTimeHours } : l,
          ),
        })),

      gpsCheckIn: ({ userId, ok, locationLabel }) => {
        const record: Attendance = {
          id: uid('att'),
          userId,
          date: today(),
          status: ok ? 'PRESENT' : 'ABSENT',
          method: 'GPS_SIM',
          locationLabel,
          createdAt: nowIso(),
        }
        set((s) => ({ attendance: [record, ...s.attendance.filter((a) => !(a.userId === userId && a.date === record.date))] }))
      },

      upsertTask: (t) =>
        set((s) => ({
          tasks: s.tasks.some((x) => x.id === t.id) ? s.tasks.map((x) => (x.id === t.id ? t : x)) : [t, ...s.tasks],
        })),
      setTaskStatus: ({ taskId, status }) => set((s) => ({ tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)) })),

      submitEvaluation: (e) => {
        const evalRec: Evaluation = { id: uid('eval'), createdAt: nowIso(), ...e }
        set((s) => ({ evaluations: [evalRec, ...s.evaluations] }))
        get().pushNotification({
          role: 'UNIVERSITY',
          title: 'New evaluation submitted',
          message: 'A monthly evaluation has been submitted by a coach.',
          severity: 'INFO',
        })
      },

      submitWeeklyReport: (r) => {
        const rep: WeeklyReport = { id: uid('wr'), createdAt: nowIso(), ...r }
        set((s) => ({ weeklyReports: [rep, ...s.weeklyReports] }))
        get().pushNotification({
          role: 'COACH',
          title: 'Weekly report submitted',
          message: 'An internee submitted a weekly report.',
          severity: 'INFO',
        })
      },

      submitCoachRating: (r) => {
        const rating: CoachRating = { id: uid('rate'), createdAt: nowIso(), ...r }
        set((s) => ({ coachRatings: [rating, ...s.coachRatings] }))
        get().pushNotification({
          role: 'UNIVERSITY',
          title: 'Anonymous coach rating received',
          message: 'A new anonymous coach rating was submitted.',
          severity: 'INFO',
        })
      },

      simulateWeeklyBurnout: () => {
        const s = get()
        const internees = s.users.filter((u) => u.role === 'INTERNEE')
        for (const u of internees) {
          const uLogs = s.logs.filter((l) => l.userId === u.id)
          const res = detectBurnout(uLogs)
          const signal: BurnoutSignal = {
            userId: u.id,
            weekOf: today(),
            score: res.score,
            alert: res.alert,
            reasoning: res.reasoning,
            createdAt: nowIso(),
          }
          set((st) => ({ burnout: [signal, ...st.burnout.filter((b) => !(b.userId === u.id && b.weekOf === signal.weekOf))] }))
          if (res.alert) {
            get().pushNotification({
              role: 'COACH',
              title: 'Burnout alert',
              message: `${u.name} shows high burnout risk (score ${res.score}).`,
              severity: 'WARNING',
            })
            get().pushNotification({
              role: 'UNIVERSITY',
              title: 'Burnout alert',
              message: `${u.name} shows high burnout risk (score ${res.score}).`,
              severity: 'WARNING',
            })
          }
        }
      },

      markInternshipComplete: ({ userId, company, durationLabel, cloIds }) => {
        const s = get()
        const finalScore = clamp(
          Math.round(0.45 * calcAttendancePct(s.attendance, userId) + 0.35 * calcTaskCompletionPct(s.tasks, userId) + 0.2 * calcEvalScore(s.evaluations, userId)),
          0,
          100,
        )
        const cert: Certificate = {
          userId,
          company,
          durationLabel,
          cloIds,
          finalScore,
          issuedAt: nowIso(),
          approvedByUniversity: false,
        }
        set((st) => ({
          certificates: [cert, ...st.certificates.filter((c) => c.userId !== userId)],
        }))
        get().pushNotification({
          role: 'INTERNEE',
          userId,
          title: 'Certificate generated',
          message: 'Your certificate is ready and pending university approval (mock).',
          severity: 'SUCCESS',
        })
        get().pushNotification({
          role: 'UNIVERSITY',
          title: 'Certificate pending approval',
          message: 'A certificate is ready for approval.',
          severity: 'INFO',
        })
      },

      approveCertificate: (userId) =>
        set((s) => ({
          certificates: s.certificates.map((c) => (c.userId === userId ? { ...c, approvedByUniversity: true } : c)),
        })),

      setInterneeApproval: ({ userId, approved }) =>
        set((s) => ({ interneeApprovals: { ...s.interneeApprovals, [userId]: approved } })),
    }),
    { name: 'ims_data_v1' },
  ),
)

function calcAttendancePct(att: Attendance[], userId: string) {
  const a = att.filter((x) => x.userId === userId).slice(0, 20)
  if (!a.length) return 0
  const present = a.filter((x) => x.status === 'PRESENT').length
  return Math.round((present / a.length) * 100)
}

function calcTaskCompletionPct(tasks: TaskItem[], userId: string) {
  const t = tasks.filter((x) => x.assigneeId === userId)
  if (!t.length) return 0
  const done = t.filter((x) => x.status === 'DONE').length
  return Math.round((done / t.length) * 100)
}

function calcEvalScore(evals: Evaluation[], userId: string) {
  const e = evals.filter((x) => x.userId === userId).slice(0, 3)
  if (!e.length) return 70
  const avg = e.reduce((acc, x) => acc + (x.technical + x.communication + x.professionalism) / 3, 0) / e.length
  return Math.round((avg / 5) * 100)
}

