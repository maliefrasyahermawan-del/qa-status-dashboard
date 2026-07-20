import {
  DIVISIONS,
  REVIEWERS,
  REJECT_TYPES,
  QUARANTINE_TYPES,
} from './catalog.js'

// Deterministic PRNG (mulberry32) so the demo dataset is stable across reloads.
function mulberry32(seed) {
  let a = seed
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = mulberry32(20250924)

function pickWeighted(items, rng) {
  const total = items.reduce((sum, it) => sum + it.weight, 0)
  let r = rng() * total
  for (const it of items) {
    r -= it.weight
    if (r <= 0) return it
  }
  return items[items.length - 1]
}

function pick(arr, rng) {
  return arr[Math.floor(rng() * arr.length)]
}

function pad(n, len) {
  return String(n).padStart(len, '0')
}

const MONTHS_2024 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
const MONTHS_2025 = [0, 1, 2, 3, 4, 5, 6, 7, 8]

// Weighted so volume ramps up through the year, spiking mid-year (matches
// the shape of the "Product Quality Status Determination Output" chart).
const MONTH_WEIGHTS_2024 = [2, 3, 5, 6, 7, 8, 9, 10, 8, 7, 6, 5]
const MONTH_WEIGHTS_2025 = [6, 8, 9, 10, 11, 12, 10, 9, 7]

function randomDate(rng) {
  const useYear = rng() < 0.42 ? 2024 : 2025
  const months = useYear === 2024 ? MONTHS_2024 : MONTHS_2025
  const weights = useYear === 2024 ? MONTH_WEIGHTS_2024 : MONTH_WEIGHTS_2025
  const weighted = months.map((m, i) => ({ month: m, weight: weights[i] }))
  const chosen = pickWeighted(weighted, rng)
  const day = 1 + Math.floor(rng() * 27)
  return new Date(useYear, chosen.month, day)
}

function formatDate(d) {
  return `${pad(d.getDate(), 2)}/${pad(d.getMonth() + 1, 2)}/${d.getFullYear()}`
}

function addDays(d, days) {
  const nd = new Date(d)
  nd.setDate(nd.getDate() + days)
  return nd
}

function buildRecord(index, statusMutu, rng) {
  const division = pickWeighted(DIVISIONS, rng)
  const department = pickWeighted(division.departments, rng)
  const productType = pickWeighted(department.productTypes, rng)
  const productName = pick(productType.products, rng)
  const reviewer = pick(REVIEWERS, rng)

  const releaseDate = randomDate(rng)
  const durationDays =
    statusMutu === 'Reject'
      ? 5 + Math.floor(rng() * 20)
      : statusMutu === 'Karantina'
        ? 3 + Math.floor(rng() * 15)
        : 1 + Math.floor(rng() * 10)
  const closeDevDate = addDays(releaseDate, durationDays)

  // `index` is a monotonically increasing counter, so this is guaranteed unique
  // even though release month/day are independently randomized.
  const batchNo = `${releaseDate.getFullYear()}${pad(1 + Math.floor(rng() * 12), 2)}${pad(index, 6)}`

  const record = {
    id: index,
    batchNo,
    product: productName,
    productType: productType.name,
    division: division.name,
    department: department.name,
    reviewer,
    statusMutu,
    releaseDate,
    releaseDateLabel: formatDate(releaseDate),
    closeDevDate,
    closeDevDateLabel: formatDate(closeDevDate),
    durationDays,
  }

  if (statusMutu === 'Reject') {
    record.rejectType = pick(REJECT_TYPES, rng)
    record.description = `Batch ditolak: ${record.rejectType.toLowerCase()}.`
  } else if (statusMutu === 'Karantina') {
    record.quarantineType = pick(QUARANTINE_TYPES, rng)
    record.description = `Batch dikarantina: ${record.quarantineType.toLowerCase()}.`
  } else {
    record.description = 'Batch memenuhi syarat mutu dan disetujui untuk release.'
  }

  return record
}

const TARGET_COUNTS = {
  Release: 1376,
  Reject: 15,
  Karantina: 328,
}

function buildDataset() {
  const records = []
  let index = 1
  for (const [statusMutu, count] of Object.entries(TARGET_COUNTS)) {
    for (let i = 0; i < count; i++) {
      records.push(buildRecord(index, statusMutu, rand))
      index++
    }
  }
  // Shuffle deterministically so the natural table order isn't grouped by status.
  for (let i = records.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[records[i], records[j]] = [records[j], records[i]]
  }
  return records
}

export const DATASET = buildDataset()

export const TOTAL_QUALITY_PRODUCT = DATASET.length
