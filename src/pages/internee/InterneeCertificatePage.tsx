import { useEffect, useMemo, useState } from 'react'
import { Download, ShieldCheck, FileText, Loader2 } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { useAuthStore } from '../../store/auth'
import { api } from '../../lib/api'
import { seedCLOs } from '../../mock/seed'

// jsPDF is loaded via CDN script tag in index.html
// The UMD build exports as window.jspdf.jsPDF
declare const jspdf: {
  jsPDF: new (options?: any) => any
}

export default function InterneeCertificatePage() {
  const user = useAuthStore((s) => s.currentUser)!
  const [cert, setCert] = useState<null | {
    id: number
    userId: number
    company: string
    durationLabel: string
    cloIds: string[]
    finalScore: number
    issuedAt: string
    approvedByUniversity: boolean
  }>(null)
  const [pdfBusy, setPdfBusy] = useState(false)

  useEffect(() => {
    api
      .get('/internee/certificate')
      .then((res) => setCert(res.data))
      .catch((e) => {
        if (e?.response?.status === 404) setCert(null)
        else console.error('Failed to fetch certificate', e)
      })
  }, [user.id])

  const cloTitles = useMemo(() => {
    if (!cert) return []
    const map = new Map(seedCLOs.map((c) => [c.id, c.title]))
    return cert.cloIds.map((id) => ({ id, title: map.get(id) ?? id }))
  }, [cert])

  // ── PDF generation ────────────────────────────────────────────────────────
  const downloadPDF = async () => {
    if (!cert) return
    setPdfBusy(true)
    try {
      // Dynamically load jsPDF if not already loaded
      if (typeof jspdf === 'undefined') {
        await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')
      }

      const doc = new jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const W = 210 // A4 width mm
      const H = 297 // A4 height mm

      // ── Background ──
      doc.setFillColor(248, 250, 252) // slate-50
      doc.rect(0, 0, W, H, 'F')

      // ── Top border bar ──
      doc.setFillColor(15, 110, 86) // teal-700
      doc.rect(0, 0, W, 8, 'F')

      // ── Bottom border bar ──
      doc.setFillColor(15, 110, 86)
      doc.rect(0, H - 8, W, 8, 'F')

      // ── Side accent lines ──
      doc.setFillColor(15, 110, 86)
      doc.rect(0, 0, 4, H, 'F')
      doc.rect(W - 4, 0, 4, H, 'F')

      // ── University header ──
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.setTextColor(15, 110, 86)
      doc.text('THE SUPERIOR UNIVERSITY, LAHORE', W / 2, 22, { align: 'center' })

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(100, 116, 139) // slate-500
      doc.text('Department of Software Engineering — 1M Internship Program', W / 2, 28, {
        align: 'center',
      })

      // ── Divider ──
      doc.setDrawColor(15, 110, 86)
      doc.setLineWidth(0.4)
      doc.line(20, 33, W - 20, 33)

      // ── CERTIFICATE title ──
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(26)
      doc.setTextColor(30, 41, 59) // slate-800
      doc.text('CERTIFICATE OF COMPLETION', W / 2, 50, { align: 'center' })

      // ── Sub title ──
      doc.setFont('helvetica', 'italic')
      doc.setFontSize(11)
      doc.setTextColor(100, 116, 139)
      doc.text('This is to certify that', W / 2, 62, { align: 'center' })

      // ── Intern name ──
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(22)
      doc.setTextColor(15, 110, 86)
      doc.text(user.name.toUpperCase(), W / 2, 76, { align: 'center' })

      // ── Name underline ──
      const nameWidth = doc.getTextWidth(user.name.toUpperCase())
      doc.setDrawColor(15, 110, 86)
      doc.setLineWidth(0.5)
      doc.line(W / 2 - nameWidth / 2, 79, W / 2 + nameWidth / 2, 79)

      // ── Body text ──
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(11)
      doc.setTextColor(51, 65, 85) // slate-700
      doc.text(
        `has successfully completed the Final Year Internship Program at`,
        W / 2,
        90,
        { align: 'center' },
      )

      // ── Company name ──
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(14)
      doc.setTextColor(30, 41, 59)
      doc.text(cert.company, W / 2, 100, { align: 'center' })

      // ── Details box ──
      doc.setFillColor(255, 255, 255)
      doc.setDrawColor(203, 213, 225) // slate-300
      doc.setLineWidth(0.3)
      doc.roundedRect(20, 110, W - 40, 50, 3, 3, 'FD')

      const col1 = 40
      const col2 = W / 2 + 10
      const rowH = 12

      // Row labels
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.setTextColor(100, 116, 139)
      doc.text('DURATION', col1, 122)
      doc.text('FINAL SCORE', col1, 122 + rowH)
      doc.text('ISSUED ON', col1, 122 + rowH * 2)
      doc.text('UNIVERSITY SUPERVISOR', col2, 122)
      doc.text('STATUS', col2, 122 + rowH)

      // Row values
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.setTextColor(30, 41, 59)
      doc.text(cert.durationLabel, col1, 127)
      doc.text(`${cert.finalScore} / 100`, col1, 127 + rowH)
      doc.text(new Date(cert.issuedAt).toLocaleDateString('en-PK', {
        year: 'numeric', month: 'long', day: 'numeric',
      }), col1, 127 + rowH * 2)
      doc.text('Approved', col2, 127)
      doc.setTextColor(15, 110, 86)
      doc.setFont('helvetica', 'bold')
      doc.text('VERIFIED & APPROVED', col2, 127 + rowH)

      // ── CLO section ──
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.setTextColor(30, 41, 59)
      doc.text('COURSE LEARNING OUTCOMES ACHIEVED', 20, 172)

      doc.setDrawColor(203, 213, 225)
      doc.setLineWidth(0.3)
      doc.line(20, 175, W - 20, 175)

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(51, 65, 85)

      let cloY = 182
      const half = Math.ceil(cloTitles.length / 2)
      cloTitles.slice(0, half).forEach((c, i) => {
        doc.setTextColor(15, 110, 86)
        doc.setFont('helvetica', 'bold')
        doc.text(`${c.id}`, 22, cloY + i * 9)
        doc.setTextColor(51, 65, 85)
        doc.setFont('helvetica', 'normal')
        doc.text(`— ${c.title}`, 38, cloY + i * 9)
      })
      cloTitles.slice(half).forEach((c, i) => {
        doc.setTextColor(15, 110, 86)
        doc.setFont('helvetica', 'bold')
        doc.text(`${c.id}`, W / 2 + 5, cloY + i * 9)
        doc.setTextColor(51, 65, 85)
        doc.setFont('helvetica', 'normal')
        doc.text(`— ${c.title}`, W / 2 + 21, cloY + i * 9)
      })

      // ── Signature section ──
      const sigY = 240
      doc.setDrawColor(30, 41, 59)
      doc.setLineWidth(0.3)
      doc.line(30, sigY, 90, sigY)
      doc.line(W - 90, sigY, W - 30, sigY)

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.setTextColor(30, 41, 59)
      doc.text('Industry Coach', 60, sigY + 5, { align: 'center' })
      doc.text('University Supervisor', W - 60, sigY + 5, { align: 'center' })

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(100, 116, 139)
      doc.text('Software House, Faisalabad', 60, sigY + 10, { align: 'center' })
      doc.text('The Superior University, Lahore', W - 60, sigY + 10, { align: 'center' })

      // ── Certificate ID / footer ──
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(7)
      doc.setTextColor(148, 163, 184) // slate-400
      doc.text(
        `Certificate ID: IMS-${cert.id}-${new Date().getFullYear()} | Issued by InternBridge — AI-Powered Internship Management System`,
        W / 2,
        H - 12,
        { align: 'center' },
      )

      // ── Save ──
      doc.save(`InternBridge_Certificate_${user.name.replaceAll(' ', '_')}.pdf`)
    } catch (err) {
      console.error('PDF generation failed:', err)
      alert('PDF generation failed. Please try again.')
    } finally {
      setPdfBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card className="border-l-4 border-l-teal-600">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-6 w-6 text-teal-600" />
              <CardTitle>My Certificate</CardTitle>
            </div>
            <Badge tone={cert?.approvedByUniversity ? 'success' : cert ? 'warning' : 'neutral'}>
              {cert?.approvedByUniversity ? '✓ Approved' : cert ? '⏳ Pending' : 'Not Generated'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-sm text-slate-500">
            Your certificate is generated when your coach marks the internship as complete.
          </p>
        </CardContent>
      </Card>

      {!cert ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="rounded-full bg-slate-100 p-4">
              <FileText className="h-8 w-8 text-slate-400" />
            </div>
            <p className="mt-4 text-center text-slate-600">
              No certificate yet. Ask your coach to mark the internship as complete.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Name & Company Card */}
          <Card className="border-l-4 border-l-teal-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Internship Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Row k="Name" v={user.name} />
              <Row k="Company" v={cert.company} />
              <Row k="Duration" v={cert.durationLabel} />
            </CardContent>
          </Card>

          {/* Score & Date Card */}
          <Card className="border-l-4 border-l-emerald-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Performance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Row k="Final Score" v={`${cert.finalScore}/100`} />
              <Row k="Issued On" v={new Date(cert.issuedAt).toLocaleDateString()} />
              <Row
                k="Status"
                v={cert.approvedByUniversity ? '✓ Approved' : '⏳ Pending'}
              />
            </CardContent>
          </Card>

          {/* CLOs Card */}
          <Card className="border-l-4 border-l-cyan-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">CLOs Achieved</CardTitle>
            </CardHeader>
            <CardContent>
              {cloTitles.length > 0 ? (
                <div className="space-y-2">
                  {cloTitles.map((c) => (
                    <div key={c.id} className="flex items-start gap-2 text-sm">
                      <span className="rounded bg-teal-100 px-1.5 py-0.5 text-xs font-semibold text-teal-700">
                        {c.id}
                      </span>
                      <span className="text-slate-700">{c.title}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">No CLOs recorded</p>
              )}
            </CardContent>
          </Card>

          {/* Download Card */}
          <Card className="md:col-span-2 lg:col-span-3 border-l-4 border-l-amber-500">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Download className="h-5 w-5 text-amber-600" />
                <CardTitle className="text-base">Download Certificate</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap items-center gap-4">
                <Button
                  disabled={!cert.approvedByUniversity || pdfBusy}
                  onClick={downloadPDF}
                  className="gap-2"
                >
                  {pdfBusy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  {pdfBusy ? 'Generating PDF…' : 'Download PDF'}
                </Button>

                {!cert.approvedByUniversity && (
                  <Badge tone="warning">Waiting for university approval</Badge>
                )}
                {cert.approvedByUniversity && (
                  <Badge tone="success">Ready to download</Badge>
                )}
              </div>

              {cert.approvedByUniversity && (
                <div className="mt-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-700">
                  <strong>PDF includes:</strong> Your name, company, duration, CLO list, final
                  score, issue date, and signature blocks for coach and university supervisor.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <div className="text-slate-500">{k}</div>
      <div className="font-semibold text-slate-900">{v}</div>
    </div>
  )
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve()
      return
    }
    const script = document.createElement('script')
    script.src = src
    script.onload = () => resolve()
    script.onerror = () => reject(new Error(`Failed to load script: ${src}`))
    document.head.appendChild(script)
  })
}
