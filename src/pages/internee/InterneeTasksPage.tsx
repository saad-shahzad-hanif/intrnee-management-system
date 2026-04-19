import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, Circle, Timer, ClipboardList, Zap } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'
import { api } from '../../lib/api'

type Task = {
  id: number
  title: string
  description: string
  status: string
  assigned_to: number
  created_at: string
}

export default function InterneeTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<number | null>(null)

  const fetchTasks = async () => {
    try {
      const response = await api.get('/internee/tasks')
      setTasks(response.data)
    } catch (error) {
      console.error('Failed to fetch tasks', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  const handleUpdateStatus = async (taskId: number, status: string) => {
    setUpdatingId(taskId)
    try {
      await api.put('/internee/update-task', { taskId, status })
      await fetchTasks()
    } catch (error) {
      console.error('Failed to update task', error)
      alert('Failed to update task')
    } finally {
      setUpdatingId(null)
    }
  }

  const completedCount = tasks.filter(t => t.status === 'DONE').length
  const inProgressCount = tasks.filter(t => t.status === 'IN_PROGRESS').length


  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader icon={ClipboardList} title="Loading Tasks..." />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-24 rounded-xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <PageHeader 
        icon={ClipboardList}
        title="Your Tasks"
        description="Manage and track your assigned tasks"
      />

      {/* Task Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total Tasks</p>
                  <p className="text-3xl font-bold text-slate-900 mt-2">{tasks.length}</p>
                </div>
                <div className="h-14 w-14 rounded-full bg-blue-100 flex items-center justify-center">
                  <Zap className="h-7 w-7 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">In Progress</p>
                  <p className="text-3xl font-bold text-cyan-600 mt-2">{inProgressCount}</p>
                </div>
                <div className="h-14 w-14 rounded-full bg-cyan-100 flex items-center justify-center">
                  <Timer className="h-7 w-7 text-cyan-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Completed</p>
                  <p className="text-3xl font-bold text-emerald-600 mt-2">{completedCount}</p>
                </div>
                <div className="h-14 w-14 rounded-full bg-emerald-100 flex items-center justify-center">
                  <CheckCircle2 className="h-7 w-7 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Tasks List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-cyan-600" />
            All Tasks
          </CardTitle>
        </CardHeader>
        <CardContent>
          {tasks.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-12 text-center"
            >
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-slate-100 mb-4">
                <ClipboardList className="h-8 w-8 text-slate-400" />
              </div>
              <p className="text-slate-600 font-medium">No tasks assigned yet</p>
              <p className="text-slate-500 text-sm mt-1">Check back soon for new assignments</p>
            </motion.div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task, idx) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <div className="rounded-xl border-2 border-slate-200/60 bg-white hover:border-cyan-300/60 transition-all duration-300 p-5 hover:shadow-md">
                    <div className="flex flex-col sm:flex-row sm:items-start lg:items-center justify-between gap-4">
                      {/* Task Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="flex-shrink-0">
                            <StatusIcon status={task.status} />
                          </div>
                          <h3 className="font-semibold text-slate-900 text-lg">{task.title}</h3>
                          <Badge tone={task.status === 'DONE' ? 'success' : task.status === 'IN_PROGRESS' ? 'info' : 'neutral'}>
                            {task.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        {task.description && (
                          <p className="text-sm text-slate-600 mt-2 ml-7">{task.description}</p>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-wrap gap-2 sm:flex-nowrap">
                        {task.status !== 'TODO' && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleUpdateStatus(task.id, 'TODO')}
                            disabled={updatingId === task.id}
                          >
                            Todo
                          </Button>
                        )}
                        {task.status !== 'IN_PROGRESS' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleUpdateStatus(task.id, 'IN_PROGRESS')}
                            disabled={updatingId === task.id}
                          >
                            In Progress
                          </Button>
                        )}
                        {task.status !== 'DONE' && (
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => handleUpdateStatus(task.id, 'DONE')}
                            isLoading={updatingId === task.id}
                          >
                            Mark Done
                          </Button>
                        )}
                        {task.status === 'DONE' && (
                          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            <span className="text-sm font-medium text-emerald-700">Completed</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function StatusIcon({ status }: { status: string }) {
  if (status === 'DONE') return <CheckCircle2 className="h-5 w-5 text-emerald-600" />
  if (status === 'IN_PROGRESS') return <Timer className="h-5 w-5 text-cyan-600" />
  return <Circle className="h-5 w-5 text-slate-400" />
}

