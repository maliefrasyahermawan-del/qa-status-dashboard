const MONTH_LABELS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export function applyFilters(records, filters) {
  return records.filter((r) => {
    if (filters.year && String(r.releaseDate.getFullYear()) !== filters.year) return false
    if (filters.batchNo && !r.batchNo.includes(filters.batchNo.trim())) return false
    if (filters.statusMutu && r.statusMutu !== filters.statusMutu) return false
    if (filters.reviewer && r.reviewer !== filters.reviewer) return false
    if (filters.division && r.division !== filters.division) return false
    if (filters.department && r.department !== filters.department) return false
    if (filters.productType && r.productType !== filters.productType) return false
    if (filters.product && r.product !== filters.product) return false
    return true
  })
}

export function uniqueSorted(records, field) {
  return Array.from(new Set(records.map((r) => r[field]))).sort()
}

export function countByStatus(records) {
  const counts = { Release: 0, Reject: 0, Karantina: 0 }
  for (const r of records) counts[r.statusMutu] = (counts[r.statusMutu] || 0) + 1
  return counts
}

export function groupCount(records, field) {
  const map = new Map()
  for (const r of records) {
    const key = r[field]
    if (key == null) continue
    map.set(key, (map.get(key) || 0) + 1)
  }
  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
}

export function proportionWithPercent(rows) {
  const total = rows.reduce((s, r) => s + r.value, 0) || 1
  return rows.map((r) => ({ ...r, percent: (r.value / total) * 100 }))
}

export function groupByDivisionStatus(records) {
  const map = new Map()
  for (const r of records) {
    if (!map.has(r.division))
      map.set(r.division, { name: r.division, Release: 0, Reject: 0, Karantina: 0, Pending: 0 })
    map.get(r.division)[r.statusMutu]++
  }
  return Array.from(map.values()).sort(
    (a, b) =>
      b.Release + b.Reject + b.Karantina + b.Pending - (a.Release + a.Reject + a.Karantina + a.Pending),
  )
}

export function groupByMonth(records) {
  const map = new Map()
  for (const r of records) {
    const key = `${r.releaseDate.getFullYear()}-${pad(r.releaseDate.getMonth())}`
    if (!map.has(key)) {
      map.set(key, {
        key,
        label: MONTH_LABELS[r.releaseDate.getMonth()],
        year: r.releaseDate.getFullYear(),
        month: r.releaseDate.getMonth(),
        Release: 0,
        Reject: 0,
        Karantina: 0,
        Pending: 0,
      })
    }
    map.get(key)[r.statusMutu]++
  }
  return Array.from(map.values()).sort((a, b) => a.year - b.year || a.month - b.month)
}

function pad(n) {
  return String(n).padStart(2, '0')
}

import { STATUS_COLORS } from '../data/catalog'

const TREEMAP_FALLBACK = ['#3d8bd4', '#8c54c9', '#2fae7e', '#d97706', '#64748b', '#0e6b6b']

function hashStr(str) {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (h << 5) - h + str.charCodeAt(i)
  return h
}

export function buildTreeMapData(records) {
  const root = { name: 'Total Mutu', children: [] }
  const statusMap = new Map()

  for (const r of records) {
    if (!statusMap.has(r.statusMutu)) statusMap.set(r.statusMutu, new Map())
    const divMap = statusMap.get(r.statusMutu)
    if (!divMap.has(r.division)) divMap.set(r.division, new Map())
    const deptMap = divMap.get(r.division)
    if (!deptMap.has(r.department)) deptMap.set(r.department, new Map())
    const typeMap = deptMap.get(r.department)
    if (!typeMap.has(r.productType)) typeMap.set(r.productType, new Map())
    const nameMap = typeMap.get(r.productType)
    nameMap.set(r.product, (nameMap.get(r.product) || 0) + 1)
  }

  for (const [statusMutu, divMap] of statusMap.entries()) {
    const color =
      STATUS_COLORS[statusMutu] || TREEMAP_FALLBACK[Math.abs(hashStr(statusMutu)) % TREEMAP_FALLBACK.length]
    const statusNode = { name: statusMutu, fill: color, children: [] }
    for (const [division, deptMap] of divMap.entries()) {
      const divNode = { name: division, fill: color, children: [] }
      for (const [department, typeMap] of deptMap.entries()) {
        const deptNode = { name: department, fill: color, children: [] }
        for (const [productType, nameMap] of typeMap.entries()) {
          const typeNode = { name: productType, fill: color, children: [] }
          for (const [product, count] of nameMap.entries()) {
            typeNode.children.push({ name: product, size: count, fill: color })
          }
          deptNode.children.push(typeNode)
        }
        divNode.children.push(deptNode)
      }
      statusNode.children.push(divNode)
    }
    root.children.push(statusNode)
  }

  return root.children
}

export function averageDuration(records) {
  const decided = records.filter((r) => r.durationDays != null)
  if (!decided.length) return 0
  return decided.reduce((s, r) => s + r.durationDays, 0) / decided.length
}
