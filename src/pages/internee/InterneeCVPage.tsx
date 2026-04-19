import { useEffect, useState } from 'react'
import { Sparkles, Upload } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { useAuthStore } from '../../store/auth'
import { api } from '../../lib/api'
import type { CVRecord } from '../../types'

export default function InterneeCVPage() {
  const user = useAuthStore((s) => s.currentUser)!
  const [current, setCurrent] = useState<CVRecord | null>(null)
  const [busy, setBusy] = useState(false)

  const fetchCV = async () => {
    try {
      const res = await api.get('/internee/cv')
      const c = res.data
      setCurrent({
        userId: c.userId,
        fileName: c.fileName,
        fileSize: c.fileSize,
        dataUrl: c.fileUrl ?? undefined,
        uploadedAt: c.uploadedAt,
        aiScore: c.aiScore ?? undefined,
        aiReasoning: c.aiReasoning ?? undefined,
      })
    } catch (e: any) {
      if (e?.response?.status === 404) {
        setCurrent(null)
        return
      }
      throw e
    }
  }

  useEffect(() => {
    fetchCV().catch((e) => console.error('Failed to fetch CV', e))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id])

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Upload CV</CardTitle>
          <div className="mt-1 text-sm text-slate-500">
            Stored in MySQL via backend. AI score is generated server-side.
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5">
            <div className="text-sm font-semibold text-slate-900">Drop your CV here</div>
            <div className="mt-1 text-sm text-slate-600">PDF recommended. This is frontend-only storage.</div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">
                <Upload className="h-4 w-4" />
                Choose file
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    
                    // Check file size (max 5MB)
                    if (file.size > 5 * 1024 * 1024) {
                      alert('File size must be less than 5MB')
                      return
                    }
                    
                    setBusy(true)
                    try {
                      console.log('Uploading CV:', file.name, file.size, file.type)
                      const dataUrl = await readAsDataUrl(file)
                      console.log('File converted to dataUrl, length:', dataUrl.length)
                      
                      const res = await api.post('/internee/cv/upload', {
                        fileName: file.name,
                        fileSize: file.size,
                        dataUrl,
                      })

                      console.log('CV upload response:', res.data)
                      const c = res.data
                      setCurrent({
                        userId: c.userId,
                        fileName: c.fileName,
                        fileSize: c.fileSize,
                        dataUrl: c.fileUrl ?? undefined,
                        uploadedAt: c.uploadedAt,
                        aiScore: c.aiScore ?? undefined,
                        aiReasoning: c.aiReasoning ?? undefined,
                      })
                      alert('CV uploaded successfully!')
                    } catch (err: any) {
                      console.error('CV upload error:', err)
                      alert(err.response?.data?.error || 'Failed to upload CV. Please try again.')
                    } finally {
                      setBusy(false)
                      e.currentTarget.value = ''
                    }
                  }}
                />
              </label>
              <Button
                variant="secondary"
                disabled={!current || busy}
                onClick={() => {
                  if (!current?.dataUrl) return
                  const a = document.createElement('a')
                  a.href = current.dataUrl
                  a.download = current.fileName
                  a.click()
                }}
              >
                Download stored CV
              </Button>
              {busy ? <Badge tone="info">Scoring…</Badge> : null}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle>AI resume ranking (simulated)</CardTitle>
            <Badge tone={current?.aiScore && current.aiScore >= 85 ? 'success' : 'info'}>
              {current?.aiScore ? `${current.aiScore}/100` : '—'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {!current ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
              Upload your CV to generate an AI score.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                <div className="text-xs font-semibold text-slate-700">File</div>
                <div className="mt-1 text-sm text-slate-900 font-semibold">{current.fileName}</div>
                <div className="mt-1 text-xs text-slate-500">
                  {(current.fileSize / 1024).toFixed(0)} KB • uploaded{' '}
                  {new Date(current.uploadedAt).toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Sparkles className="h-4 w-4" /> Reasoning
                </div>
                <div className="mt-2 text-sm text-slate-700">{current.aiReasoning ?? '—'}</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const r = new FileReader()
    r.onerror = () => reject(new Error('Failed to read file'))
    r.onload = () => resolve(String(r.result ?? ''))
    r.readAsDataURL(file)
  })
}

