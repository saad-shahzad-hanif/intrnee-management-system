export type Role = 'INTERNEE' | 'COACH' | 'UNIVERSITY'

export type UUID = string

export type User = {
  id: UUID
  name: string
  email: string
  role: Role
  company?: string
  university?: string
  program?: string
  organization?: string
  profilePicture?: string
  createdAt: string
}

export type CVRecord = {
  userId: UUID
  fileName: string
  fileSize: number
  dataUrl?: string
  uploadedAt: string
  aiScore?: number
  aiReasoning?: string
}

export type CLO = {
  id: string
  title: string
}

export type TaskItem = {
  id: UUID
  title: string
  description?: string
  cloIds: string[]
  assigneeId: UUID
  createdById: UUID
  status: 'TODO' | 'IN_PROGRESS' | 'DONE'
  createdAt: string
  dueAt?: string
}

export type DailyLog = {
  id: UUID
  userId: UUID
  date: string // YYYY-MM-DD
  mood: 'GOOD' | 'OK' | 'BAD'
  text: string
  createdAt: string
  coachFeedback?: string
  responseTimeHours?: number
}

export type Attendance = {
  id: UUID
  userId: UUID
  date: string // YYYY-MM-DD
  status: 'PRESENT' | 'ABSENT'
  method: 'GPS_SIM'
  locationLabel?: string
  createdAt: string
}

export type Evaluation = {
  id: UUID
  userId: UUID
  coachId: UUID
  month: string // YYYY-MM
  technical: number // 1-5
  communication: number // 1-5
  professionalism: number // 1-5
  notes?: string
  createdAt: string
}

export type BurnoutSignal = {
  userId: UUID
  weekOf: string // YYYY-MM-DD
  score: number // 0-100
  alert: boolean
  reasoning: string
  createdAt: string
}

export type WeeklyReport = {
  id: UUID
  userId: UUID
  weekOf: string // YYYY-MM-DD
  accomplishments: string
  blockers: string
  nextSteps: string
  createdAt: string
}

export type CoachRating = {
  id: UUID
  interneeId: UUID
  coachId?: UUID
  rating: 1 | 2 | 3 | 4 | 5
  comment?: string
  createdAt: string
}

export type Certificate = {
  userId: UUID
  company: string
  durationLabel: string
  cloIds: string[]
  finalScore: number
  issuedAt: string
  approvedByUniversity: boolean
}

export type Notification = {
  id: UUID
  role: Role
  userId?: UUID
  title: string
  message: string
  createdAt: string
  read: boolean
  severity: 'INFO' | 'SUCCESS' | 'WARNING' | 'DANGER'
}

