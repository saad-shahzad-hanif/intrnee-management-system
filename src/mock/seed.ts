import type {
  Attendance,
  BurnoutSignal,
  CLO,
  CoachRating,
  CVRecord,
  DailyLog,
  Evaluation,
  Notification,
  TaskItem,
  User,
  WeeklyReport,
} from '../types'
import { uid } from '../lib/id'

const nowIso = () => new Date().toISOString()
const today = () => new Date().toISOString().slice(0, 10)

export const seedCLOs: CLO[] = [
  { id: 'CLO-1', title: 'Apply professional software practices' },
  { id: 'CLO-2', title: 'Collaborate effectively in a team' },
  { id: 'CLO-3', title: 'Communicate progress and blockers' },
  { id: 'CLO-4', title: 'Deliver features with quality and testing' },
]

export const seedUsers: User[] = [
  {
    id: 'u_internee_1',
    name: 'Ayesha Khan',
    email: 'internee@demo.com',
    role: 'INTERNEE',
    company: 'Northwind Labs',
    university: 'Demo University',
    createdAt: nowIso(),
  },
  {
    id: 'u_coach_1',
    name: 'Hassan Ali',
    email: 'coach@demo.com',
    role: 'COACH',
    company: 'Northwind Labs',
    createdAt: nowIso(),
  },
  {
    id: 'u_uni_1',
    name: 'Dr. Sana Noor',
    email: 'university@demo.com',
    role: 'UNIVERSITY',
    university: 'Demo University',
    createdAt: nowIso(),
  },
]

export const seedCVs: CVRecord[] = [
  {
    userId: 'u_internee_1',
    fileName: 'Ayesha_Khan_CV.pdf',
    fileSize: 324_000,
    uploadedAt: nowIso(),
    aiScore: 86,
    aiReasoning:
      'Strong fundamentals, clear projects, and relevant tools. Minor gaps in measurable impact.',
  },
]

export const seedTasks: TaskItem[] = [
  {
    id: uid('task'),
    title: 'Implement onboarding checklist',
    description: 'Add basic checklist UI and persist completion state.',
    cloIds: ['CLO-1', 'CLO-3'],
    assigneeId: 'u_internee_1',
    createdById: 'u_coach_1',
    status: 'IN_PROGRESS',
    createdAt: nowIso(),
    dueAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5).toISOString(),
  },
  {
    id: uid('task'),
    title: 'Write weekly report (Week 1)',
    description: 'Summarize achievements, blockers, and next steps.',
    cloIds: ['CLO-3'],
    assigneeId: 'u_internee_1',
    createdById: 'u_coach_1',
    status: 'TODO',
    createdAt: nowIso(),
  },
  {
    id: uid('task'),
    title: 'Bugfix: validation + empty states',
    description: 'Improve forms and add empty states for key pages.',
    cloIds: ['CLO-4'],
    assigneeId: 'u_internee_1',
    createdById: 'u_coach_1',
    status: 'DONE',
    createdAt: nowIso(),
  },
]

export const seedLogs: DailyLog[] = [
  {
    id: uid('log'),
    userId: 'u_internee_1',
    date: today(),
    mood: 'OK',
    text: 'Worked on Kanban UI and fixed routing guards. Blocked by certificate download formatting.',
    createdAt: nowIso(),
    coachFeedback: 'Good progress. Keep the scope tight; ship MVP first.',
    responseTimeHours: 6,
  },
]

export const seedAttendance: Attendance[] = [
  {
    id: uid('att'),
    userId: 'u_internee_1',
    date: today(),
    status: 'PRESENT',
    method: 'GPS_SIM',
    locationLabel: 'Office vicinity (simulated)',
    createdAt: nowIso(),
  },
]

export const seedEvaluations: Evaluation[] = [
  {
    id: uid('eval'),
    userId: 'u_internee_1',
    coachId: 'u_coach_1',
    month: new Date().toISOString().slice(0, 7),
    technical: 4,
    communication: 4,
    professionalism: 5,
    notes: 'Solid communication and consistent delivery.',
    createdAt: nowIso(),
  },
]

export const seedBurnout: BurnoutSignal[] = [
  {
    userId: 'u_internee_1',
    weekOf: today(),
    score: 22,
    alert: false,
    reasoning: 'No sustained negative sentiment detected. Activity level is steady.',
    createdAt: nowIso(),
  },
]

export const seedWeeklyReports: WeeklyReport[] = []

export const seedCoachRatings: CoachRating[] = []

export const seedNotifications: Notification[] = [
  {
    id: uid('ntf'),
    role: 'INTERNEE',
    userId: 'u_internee_1',
    title: 'Task assigned',
    message: 'New task: Implement onboarding checklist.',
    createdAt: nowIso(),
    read: false,
    severity: 'INFO',
  },
  {
    id: uid('ntf'),
    role: 'COACH',
    title: 'New CV uploaded',
    message: 'Ayesha Khan uploaded a CV. AI score generated automatically.',
    createdAt: nowIso(),
    read: false,
    severity: 'SUCCESS',
  },
]

