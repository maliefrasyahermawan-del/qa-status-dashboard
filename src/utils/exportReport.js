import * as XLSX from 'xlsx'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import { countByStatus } from './aggregate'

function fmtDate(d) {
  return d ? new Date(d).toLocaleDateString('en-GB') : ''
}

function toRows(records) {
  return records.map((r) => ({
    'No Batch': r.batchNo,
    Produk: r.product,
    'Product Type': r.productType,
    Division: r.division,
    Department: r.department,
    Reviewer: r.reviewer || '',
    'Status Mutu': r.statusMutu,
    'Release Date': fmtDate(r.releaseDate),
    'Close Dev Date': fmtDate(r.closeDevDate),
    'Reject Type': r.rejectType || '',
    'Quarantine Type': r.quarantineType || '',
    Description: r.description || '',
  }))
}

function buildSummary(records) {
  const counts = countByStatus(records)
  return [
    { Metric: 'Total Records', Value: records.length },
    { Metric: 'Release', Value: counts.Release || 0 },
    { Metric: 'Reject', Value: counts.Reject || 0 },
    { Metric: 'Karantina', Value: counts.Karantina || 0 },
    { Metric: 'Pending', Value: counts.Pending || 0 },
  ]
}

export function exportToExcel(records, filename = 'qa-dashboard-report.xlsx') {
  const wb = XLSX.utils.book_new()
  const summarySheet = XLSX.utils.json_to_sheet(buildSummary(records))
  const dataSheet = XLSX.utils.json_to_sheet(toRows(records))
  XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary')
  XLSX.utils.book_append_sheet(wb, dataSheet, 'Batches')
  XLSX.writeFile(wb, filename)
}

export function exportToPdf(records, filename = 'qa-dashboard-report.pdf') {
  const doc = new jsPDF({ orientation: 'landscape' })
  const counts = countByStatus(records)

  doc.setFontSize(14)
  doc.text('QA Dashboard — Product Quality Status Report', 14, 16)
  doc.setFontSize(9)
  doc.text(`Generated: ${new Date().toLocaleString('en-GB')}`, 14, 22)
  doc.text(
    `Total: ${records.length}   Release: ${counts.Release || 0}   Reject: ${counts.Reject || 0}   Karantina: ${counts.Karantina || 0}   Pending: ${counts.Pending || 0}`,
    14,
    28,
  )

  autoTable(doc, {
    startY: 34,
    styles: { fontSize: 7, cellPadding: 1.5 },
    headStyles: { fillColor: [14, 107, 107] },
    head: [['No Batch', 'Produk', 'Type', 'Division', 'Department', 'Reviewer', 'Status', 'Release Date', 'Description']],
    body: records.map((r) => [
      r.batchNo,
      r.product,
      r.productType,
      r.division,
      r.department,
      r.reviewer || '',
      r.statusMutu,
      fmtDate(r.releaseDate),
      r.description || '',
    ]),
  })

  doc.save(filename)
}
