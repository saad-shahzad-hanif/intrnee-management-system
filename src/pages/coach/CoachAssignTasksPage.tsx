import { useEffect, useState } from 'react'
import { ClipboardList, Plus, RefreshCw } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Badge } from '../../components/ui/Badge'
import { useDataStore } from '../../store/data'
import { seedCLOs } from '../../mock/seed'
import { api } from '../../lib/api'

interface Internee {
  id: number
  name: string
  email: string
  role: string
}

export default function CoachAssignTasksPage() {

  const pushNotification = useDataStore((s) => s.pushNotification)

  const [internees, setInternees] = useState<Internee[]>([])
  const [loadingInternees, setLoadingInternees] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [assigneeId, setAssigneeId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [cloIds, setCloIds] = useState<string[]>(['CLO-1'])
  const [loading, setLoading] = useState(false)
  const [formErrors, setFormErrors] = useState({ assignee: '', title: '' })

  // Fetch internees from backend
  const fetchInternees = async () => {
    setLoadingInternees(true)
    setFetchError(null)
    try {
      const response = await api.get('/coach/internees')
      const data = response.data || []
      if (!Array.isArray(data)) {
        throw new Error('Invalid internee data format')
      }
      setInternees(data)
      if (data.length > 0 && !assigneeId) {
        setAssigneeId(String(data[0].id))
      }
    } catch (error: any) {
      console.error('Failed to fetch internees', error)
      const errorMsg =
        error.response?.data?.error ||
        error.message ||
        'Failed to load internees. Please try again.'
      setFetchError(errorMsg)
      setInternees([])
    } finally {
      setLoadingInternees(false)
    }
  }

  useEffect(() => {
    fetchInternees()
  }, [])

  const toggleClo = (id: string) =>
    setCloIds((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  const handleCreateTask = async () => {
    // Validation
    const errors = { assignee: '', title: '' }
    let hasError = false

    if (!assigneeId || assigneeId.trim() === '') {
      errors.assignee = 'Please select an internee'
      hasError = true
    }

    if (!title || !title.trim()) {
      errors.title = 'Please enter a task title'
      hasError = true
    }

    if (hasError) {
      setFormErrors(errors)
      return
    }

    setFormErrors({ assignee: '', title: '' })
    setLoading(true)

    try {
      const userId = Number(assigneeId)
      if (isNaN(userId) || userId <= 0) {
        setFormErrors({ assignee: 'Invalid internee selection', title: '' })
        setLoading(false)
        return
      }

      // Verify the selected internee exists
      const selectedInternee = internees.find((i) => i.id === userId)
      if (!selectedInternee) {
        setFormErrors({ assignee: 'Selected internee no longer exists', title: '' })
        setLoading(false)
        return
      }

      await api.post('/coach/assign-task', {
        title: title.trim(),
        description: description.trim() || null,
        assignedToId: userId,
      })

      // Local notification
      pushNotification({
        role: 'INTERNEE',
        userId: assigneeId,
        title: 'New task assigned',
        message: title.trim(),
        severity: 'INFO',
      })

      // Reset form
      setTitle('')
      setDescription('')
      setCloIds(['CLO-1'])
      
      // Show success message
      alert(`Task "${title.trim()}" assigned to ${selectedInternee.name} successfully!`)
    } catch (error: any) {
      console.error('Task assignment failed', error)
      const errorMsg =
        error.response?.data?.error ||
        error.message ||
        'Failed to assign task. Please try again.'
      alert(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Assign task</CardTitle>
            <div className="mt-1 text-sm text-slate-500">
              Tasks are assigned to internees from the database.
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={fetchInternees}
            disabled={loadingInternees}
            title="Refresh internee list"
          >
            <RefreshCw className={`h-4 w-4 ${loadingInternees ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {fetchError && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <strong>Error loading internees:</strong> {fetchError}
            <Button
              size="sm"
              variant="outline"
              className="ml-3 inline-block"
              onClick={fetchInternees}
            >
              Retry
            </Button>
          </div>
        )}

        {loadingInternees ? (
          <div className="text-center text-slate-600">Loading internees...</div>
        ) : (
          <div className="max-w-2xl space-y-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="internee-select" className="text-xs font-semibold text-slate-700">
                  Internee <span className="text-red-600">*</span>
                </label>
                <Select
                  id="internee-select"
                  value={assigneeId}
                  onChange={(e) => {
                    setAssigneeId(e.target.value)
                    setFormErrors({ ...formErrors, assignee: '' })
                  }}
                >
                  <option value="">Select internee</option>
                  {internees.map((internee) => (
                    <option key={internee.id} value={String(internee.id)}>
                      {internee.name} ({internee.email})
                    </option>
                  ))}
                </Select>
                {internees.length === 0 && !fetchError && (
                  <div className="text-xs text-amber-600">No internees found in the system.</div>
                )}
                {formErrors.assignee && (
                  <div className="text-xs text-red-600">{formErrors.assignee}</div>
                )}
              </div>
              <div className="space-y-1.5">
                <label htmlFor="due-date" className="text-xs font-semibold text-slate-700">
                  Due date (optional)
                </label>
                <Input id="due-date" type="date" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="task-title" className="text-xs font-semibold text-slate-700">
                Title <span className="text-red-600">*</span>
              </label>
              <Input
                id="task-title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  setFormErrors({ ...formErrors, title: '' })
                }}
                placeholder="e.g. Build weekly report flow"
              />
              {formErrors.title && <div className="text-xs text-red-600">{formErrors.title}</div>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="task-description" className="text-xs font-semibold text-slate-700">
                Description
              </label>
              <textarea
                id="task-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-300"
                placeholder="Acceptance criteria, links, notes…"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-700">CLO tags</div>
              <div className="flex flex-wrap gap-2">
                {seedCLOs.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleClo(c.id)}
                    className={`rounded-lg border px-3 py-1.5 text-sm transition ${
                      cloIds.includes(c.id)
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {c.id}
                  </button>
                ))}
              </div>
              <div className="text-xs text-slate-500">
                Selected: {cloIds.length ? cloIds.join(', ') : '—'}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                onClick={handleCreateTask}
                disabled={loading || internees.length === 0}
              >
                <Plus className="h-4 w-4" />
                {loading ? 'Creating...' : 'Create task'}
              </Button>
              <Badge tone="info">
                <ClipboardList className="mr-1 h-3.5 w-3.5" />
                Database-backed
              </Badge>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

