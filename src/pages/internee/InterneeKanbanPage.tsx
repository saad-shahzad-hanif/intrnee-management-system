import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { useAuthStore } from '../../store/auth'
import { api } from '../../lib/api'
import type { TaskItem } from '../../types'

const columns: { key: TaskItem['status']; label: string; tone: 'neutral' | 'info' | 'success' }[] = [
  { key: 'TODO', label: 'To do', tone: 'neutral' },
  { key: 'IN_PROGRESS', label: 'In progress', tone: 'info' },
  { key: 'DONE', label: 'Done', tone: 'success' },
]

export default function InterneeKanbanPage() {
  const user = useAuthStore((s) => s.currentUser)!
  const [tasks, setTasks] = useState<TaskItem[]>([])
  const [loading, setLoading] = useState(true)

  const fetchTasks = async () => {
    const res = await api.get('/internee/tasks')
    const rows: TaskItem[] = res.data.map((t: any) => ({
      id: t.id,
      title: t.title,
      description: t.description ?? undefined,
      status: t.status,
      // Backend field is `assignedTo` (Int). Frontend expects `assigneeId`.
      assigneeId: t.assignedTo,
      createdById: t.createdBy ?? 0,
      cloIds: [],
      createdAt: t.createdAt,
      dueAt: t.dueDate ?? undefined,
    }))
    setTasks(rows)
  }

  useEffect(() => {
    setLoading(true)
    fetchTasks()
      .catch((e) => console.error('Failed to fetch tasks', e))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id])

  const updateTaskStatus = async (taskId: number, status: TaskItem['status']) => {
    await api.put('/internee/update-task', { taskId, status })
    await fetchTasks()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Kanban</CardTitle>
        <div className="mt-1 text-sm text-slate-500">
          Basic MVP board. Changes are saved to MySQL.
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {columns.map((col) => {
            const items = tasks.filter((t) => t.status === col.key)
            return (
              <div key={col.key} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <div className="mb-3 flex items-center justify-between">
                  <div className="font-semibold text-slate-900">{col.label}</div>
                  <Badge tone={col.tone}>{items.length}</Badge>
                </div>
                <div className="space-y-2">
                  {items.map((t) => (
                    <motion.div
                      key={t.id}
                      layout
                      className="rounded-xl border border-slate-200 bg-white p-3"
                    >
                      <div className="font-semibold text-slate-900">{t.title}</div>
                      {t.description ? <div className="mt-1 text-sm text-slate-600">{t.description}</div> : null}
                      <div className="mt-3 flex flex-wrap gap-2">
                        {col.key !== 'TODO' ? (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => updateTaskStatus(Number(t.id), 'TODO')}
                          >
                            To do
                          </Button>
                        ) : null}
                        {col.key !== 'IN_PROGRESS' ? (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => updateTaskStatus(Number(t.id), 'IN_PROGRESS')}
                          >
                            In progress
                          </Button>
                        ) : null}
                        {col.key !== 'DONE' ? (
                          <Button size="sm" onClick={() => updateTaskStatus(Number(t.id), 'DONE')}>
                            Done
                          </Button>
                        ) : null}
                      </div>
                    </motion.div>
                  ))}
                  {items.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-white/60 px-3 py-8 text-center text-sm text-slate-600">
                      {loading ? 'Loading…' : 'Empty'}
                    </div>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

