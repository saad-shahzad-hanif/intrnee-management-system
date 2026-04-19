import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { seedCLOs } from '../../mock/seed'

const ploMap: Record<string, { plo: string; description: string }[]> = {
  'CLO-1': [{ plo: 'PLO-1', description: 'Apply computing knowledge to solve problems' }],
  'CLO-2': [{ plo: 'PLO-3', description: 'Teamwork and collaboration' }],
  'CLO-3': [{ plo: 'PLO-4', description: 'Effective communication' }],
  'CLO-4': [
    { plo: 'PLO-2', description: 'Design and deliver quality solutions' },
    { plo: 'PLO-5', description: 'Professional practice and ethics' },
  ],
}

export default function UniversityCloPloPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>CLO / PLO mapping</CardTitle>
        <div className="mt-1 text-sm text-slate-500">
          Static mapping for MVP. Useful for reporting and curriculum alignment.
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {seedCLOs.map((c) => (
            <div key={c.id} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="font-semibold text-slate-900">{c.id}</div>
                    <Badge tone="info">{c.title}</Badge>
                  </div>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {(ploMap[c.id] ?? []).map((p) => (
                  <Badge key={p.plo} tone="success">
                    {p.plo}: {p.description}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

