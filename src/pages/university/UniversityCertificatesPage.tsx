import { useEffect, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { api } from '../../lib/api'

export default function UniversityCertificatesPage() {
  const [certificates, setCertificates] = useState<
    Array<{
      id: number
      userId: number
      company: string
      durationLabel: string
      cloIds: string[]
      finalScore: number
      issuedAt: string
      approvedByUniversity: boolean
      interneeName: string
    }>
  >([])
  const [loading, setLoading] = useState(true)

  const fetchCertificates = async () => {
    const res = await api.get('/university/certificates/pending')
    const rows = res.data.map((c: any) => {
      let cloIds: string[] = []
      try {
        cloIds = c.cloIds ? JSON.parse(c.cloIds) : []
      } catch {
        cloIds = []
      }

      return {
        id: c.id,
        userId: c.interneeId,
        company: c.company,
        durationLabel: c.durationLabel,
        cloIds,
        finalScore: c.finalScore ?? 0,
        issuedAt: c.issuedAt,
        approvedByUniversity: false,
        interneeName: c.internee?.name ?? String(c.interneeId),
      }
    })
    setCertificates(rows)
  }

  useEffect(() => {
    setLoading(true)
    fetchCertificates()
      .catch((e) => console.error('Failed to fetch certificates', e))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Certificates</CardTitle>
          <Badge tone="info">{certificates.length}</Badge>
        </div>
        <div className="mt-1 text-sm text-slate-500">
          Approve certificates stored in MySQL.
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-6 text-center text-sm text-slate-500">
              Loading certificates…
            </div>
          ) : null}

          {certificates.map((c) => (
            <div key={c.id} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="font-semibold text-slate-900">{c.interneeName}</div>
                    <Badge tone={c.approvedByUniversity ? 'success' : 'warning'}>
                      {c.approvedByUniversity ? 'APPROVED' : 'PENDING'}
                    </Badge>
                    <Badge tone="info">{c.finalScore}/100</Badge>
                  </div>
                  <div className="mt-1 text-sm text-slate-600">
                    {c.company} • {c.durationLabel} • issued {new Date(c.issuedAt).toLocaleDateString()}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {c.cloIds.map((id) => (
                      <Badge key={id} tone="info">
                        {id}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={async () => {
                      try {
                        await api.post(`/university/certificates/${c.id}/approve`)
                        await fetchCertificates()
                      } catch (e) {
                        console.error('Failed to approve certificate', e)
                        alert('Failed to approve certificate')
                      }
                    }}
                    disabled={loading}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Approve
                  </Button>
                </div>
              </div>
            </div>
          ))}
          {!loading && certificates.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
              No certificates generated yet.
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}

