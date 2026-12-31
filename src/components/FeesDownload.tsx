'use client'

interface FeesDownloadProps {
  slug: string
  city: string
  country: string
  type: string
  founded: number
  tuitionUSD: number
  tuitionLocalLabel: string
  feeSchedule?: { undergraduate: string; postgraduate: string } | null
  feeNote?: string | null
  programs?: { name: string; tuition: string }[] | null
  labels: {
    downloadFees: string
    pdfTitle: string
    pdfSource: string
    pdfTuitionUsd: string
    pdfTuitionLocal: string
    pdfFeeSchedule: string
    pdfUndergrad: string
    pdfPostgrad: string
    pdfPrograms: string
    pdfProgram: string
    pdfTuition: string
    pdfFeeNote: string
    pdfDisclaimer: string
    pdfContact: string
  }
}

const NAVY: [number, number, number] = [0, 51, 102]
const GOLD: [number, number, number] = [212, 168, 83]

export default function FeesDownload({ slug, city, country, type, founded, tuitionUSD, tuitionLocalLabel, feeSchedule, feeNote, programs, labels }: FeesDownloadProps) {
  const handleDownload = async () => {
    const [{ jsPDF }, { default: autoTable }] = await Promise.all([
      import('jspdf'),
      import('jspdf-autotable'),
    ])
    const doc = new jsPDF({ unit: 'mm', format: 'a4' })
    const pageW = 210
    const margin = 14
    let y = 0

    doc.setFillColor(...NAVY)
    doc.rect(0, 0, pageW, 30, 'F')
    doc.setFillColor(...GOLD)
    doc.rect(0, 30, pageW, 1.2, 'F')

    doc.setTextColor(255, 255, 255)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.text(labels.pdfTitle, margin, 12)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.text(`${city}, ${country}  ·  ${type}  ·  Est. ${founded}`, margin, 19)
    doc.setFontSize(8)
    doc.setTextColor(220, 227, 240)
    doc.text(labels.pdfSource, margin, 25)

    y = 42
    doc.setTextColor(15, 23, 42)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.text(labels.pdfTuitionUsd, margin, y)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(15)
    doc.setTextColor(...NAVY)
    doc.text(`$${tuitionUSD.toLocaleString()} / yr`, margin + 2, y + 7)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(90, 100, 120)
    doc.text(tuitionLocalLabel, margin + 2, y + 12)

    y += 20

    if (feeSchedule) {
      autoTable(doc, {
        startY: y,
        head: [[labels.pdfFeeSchedule]],
        body: [
          [labels.pdfUndergrad, feeSchedule.undergraduate],
          [labels.pdfPostgrad, feeSchedule.postgraduate],
        ],
        theme: 'grid',
        headStyles: { fillColor: NAVY, fontSize: 9 },
        styles: { fontSize: 9, cellPadding: 2.5 },
        columnStyles: { 0: { fontStyle: 'bold', cellWidth: 45 } },
        margin: { left: margin, right: margin },
      })
      y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8
    }

    if (programs && programs.length > 0) {
      autoTable(doc, {
        startY: y,
        head: [[labels.pdfProgram, labels.pdfTuition]],
        body: programs.map((p) => [p.name, p.tuition]),
        theme: 'striped',
        headStyles: { fillColor: NAVY, fontSize: 9 },
        styles: { fontSize: 9, cellPadding: 2.5 },
        columnStyles: { 0: { cellWidth: 120 } },
        margin: { left: margin, right: margin },
      })
      y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8
    }

    if (feeNote) {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.setTextColor(15, 23, 42)
      doc.text(labels.pdfFeeNote + ':', margin, y)
      y += 5
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(60, 70, 88)
      const lines = doc.splitTextToSize(feeNote, pageW - margin * 2)
      doc.text(lines, margin, y)
      y += lines.length * 4.5 + 6
    }

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(90, 100, 120)
    const disclaimers = doc.splitTextToSize(`${labels.pdfDisclaimer}  ${labels.pdfContact}`, pageW - margin * 2)
    doc.text(disclaimers, margin, y)

    const pages = doc.getNumberOfPages()
    for (let i = 1; i <= pages; i++) {
      doc.setPage(i)
      doc.setFontSize(8)
      doc.setTextColor(140, 148, 162)
      doc.text('EAU  ·  East African Universities', margin, 287)
      doc.text(`${i} / ${pages}`, pageW - margin, 287, { align: 'right' })
    }

    doc.save(`${slug}-fees-structure.pdf`)
  }

  return (
    <button
      onClick={handleDownload}
      className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20 active:scale-[0.98]"
    >
      <span className="material-symbols-outlined text-[18px]">download</span>
      {labels.downloadFees}
    </button>
  )
}