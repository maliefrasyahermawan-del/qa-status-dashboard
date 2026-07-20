import * as XLSX from 'xlsx'

const EXPECTED_COLUMNS = [
  'batchNo',
  'product',
  'productType',
  'division',
  'department',
  'reviewer',
  'releaseDate',
  'statusMutu',
  'description',
]

const HEADER_ALIASES = {
  batchno: 'batchNo',
  'no batch': 'batchNo',
  product: 'product',
  produk: 'product',
  producttype: 'productType',
  'product type': 'productType',
  division: 'division',
  department: 'department',
  reviewer: 'reviewer',
  releasedate: 'releaseDate',
  'release date': 'releaseDate',
  tanggal: 'releaseDate',
  statusmutu: 'statusMutu',
  'status mutu': 'statusMutu',
  status: 'statusMutu',
  description: 'description',
  deskripsi: 'description',
}

function normalizeHeader(h) {
  const key = String(h).trim().toLowerCase()
  return HEADER_ALIASES[key] || h
}

function normalizeDate(value) {
  if (value == null || value === '') return ''
  if (typeof value === 'number') {
    // Excel serial date -> JS Date (days since 1899-12-30).
    const epoch = new Date(Date.UTC(1899, 11, 30))
    const d = new Date(epoch.getTime() + value * 86400000)
    return d.toISOString().slice(0, 10)
  }
  const str = String(value).trim()
  const parsed = new Date(str)
  if (Number.isNaN(parsed.getTime())) return str
  return parsed.toISOString().slice(0, 10)
}

export async function parseSpreadsheetFile(file) {
  const buffer = await file.arrayBuffer()
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: false })
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  // raw:false formats every cell as its displayed text — this is what keeps a
  // batch number like "0026070001" from being silently coerced into the number
  // 26070001 (which would drop the leading zero) and gives dates back as
  // plain "YYYY-MM-DD"-ish strings instead of Excel serial day numbers.
  const raw = XLSX.utils.sheet_to_json(sheet, { defval: '', raw: false })

  const rows = raw.map((rawRow) => {
    const row = {}
    for (const [key, value] of Object.entries(rawRow)) {
      const normalized = normalizeHeader(key)
      row[normalized] = value
    }
    if (row.releaseDate) row.releaseDate = normalizeDate(row.releaseDate)
    for (const col of EXPECTED_COLUMNS) {
      if (typeof row[col] === 'string') row[col] = row[col].trim()
    }
    return row
  })

  return rows
}

export function downloadImportTemplate() {
  const header = EXPECTED_COLUMNS.join(',')
  const example = [
    '2026072099',
    'Polio Monovalen Bulk 1',
    'Bulk Product',
    'PV Virus',
    'PV Polio',
    'Aisyah Putri',
    '2026-07-20',
    '',
    'Contoh baris — hapus sebelum upload data asli',
  ].join(',')
  const csv = `${header}\n${example}\n`
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'qa-dashboard-import-template.csv'
  link.click()
  URL.revokeObjectURL(url)
}

export { EXPECTED_COLUMNS }
