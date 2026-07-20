import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { pool } from './db.js'
import { DIVISIONS, REVIEWERS } from '../../src/data/catalog.js'
import { DATASET } from '../../src/data/generateDataset.js'

function slugEmail(name) {
  return `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@qadash.local`
}

// Extract the calendar date using LOCAL getters, not toISOString() (which is UTC and
// would shift the date backward by a day in any positive-offset timezone, since these
// Date objects were built with the local-time `new Date(y, m, d)` constructor).
function toDateOnly(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function buildPendingBatches(count) {
  const batches = []
  const today = new Date()
  for (let i = 0; i < count; i++) {
    const division = pick(DIVISIONS)
    const department = pick(division.departments)
    const productType = pick(department.productTypes)
    const product = pick(productType.products)
    const releaseDate = new Date(today)
    releaseDate.setDate(releaseDate.getDate() - Math.floor(Math.random() * 10))

    batches.push({
      batchNo: `PEND${toDateOnly(today).replace(/-/g, '')}${String(i + 1).padStart(3, '0')}`,
      product,
      productType: productType.name,
      division: division.name,
      department: department.name,
      reviewer: pick(REVIEWERS),
      releaseDate: toDateOnly(releaseDate),
      description: 'Batch baru, menunggu keputusan QA.',
    })
  }
  return batches
}

async function main() {
  console.log('Seeding qa_dashboard...')

  await pool.query('TRUNCATE TABLE audit_log, batches, users CASCADE')

  const userIdByName = new Map()

  const corePassword = await bcrypt.hash('Admin123!', 10)
  const { rows: adminRows } = await pool.query(
    `INSERT INTO users (email, password_hash, full_name, role) VALUES ($1,$2,$3,'admin') RETURNING id, full_name`,
    ['admin@qadash.local', corePassword, 'QA Admin'],
  )
  userIdByName.set(adminRows[0].full_name, adminRows[0].id)

  const leadPassword = await bcrypt.hash('QaLead123!', 10)
  const { rows: leadRows } = await pool.query(
    `INSERT INTO users (email, password_hash, full_name, role) VALUES ($1,$2,$3,'qa_lead') RETURNING id, full_name`,
    ['qalead@qadash.local', leadPassword, 'QA Lead Demo'],
  )
  userIdByName.set(leadRows[0].full_name, leadRows[0].id)

  const reviewerPassword = await bcrypt.hash('Reviewer123!', 10)
  for (const name of REVIEWERS) {
    const { rows } = await pool.query(
      `INSERT INTO users (email, password_hash, full_name, role) VALUES ($1,$2,$3,'reviewer') RETURNING id, full_name`,
      [slugEmail(name), reviewerPassword, name],
    )
    userIdByName.set(rows[0].full_name, rows[0].id)
  }
  console.log(`Created ${userIdByName.size} demo users.`)

  let inserted = 0
  for (const r of DATASET) {
    const actorId = userIdByName.get(r.reviewer) || null
    const { rows } = await pool.query(
      `INSERT INTO batches
         (batch_no, product, product_type, division, department, reviewer, status_mutu,
          release_date, close_dev_date, duration_days, reject_type, quarantine_type, description,
          created_by, decided_by, decided_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
       RETURNING id`,
      [
        r.batchNo,
        r.product,
        r.productType,
        r.division,
        r.department,
        r.reviewer,
        r.statusMutu,
        toDateOnly(r.releaseDate),
        toDateOnly(r.closeDevDate),
        r.durationDays,
        r.rejectType || null,
        r.quarantineType || null,
        r.description,
        actorId,
        actorId,
        r.closeDevDate.toISOString(),
      ],
    )
    await pool.query(
      `INSERT INTO audit_log (batch_id, actor_id, action, from_status, to_status, note)
       VALUES ($1,$2,'decided','Pending',$3,'Seed data — historical decision.')`,
      [rows[0].id, actorId, r.statusMutu],
    )
    inserted++
  }
  console.log(`Inserted ${inserted} historical batches.`)

  const pending = buildPendingBatches(20)
  const adminId = adminRows[0].id
  for (const p of pending) {
    const { rows } = await pool.query(
      `INSERT INTO batches
         (batch_no, product, product_type, division, department, reviewer, status_mutu, release_date, description, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,'Pending',$7,$8,$9)
       RETURNING id`,
      [p.batchNo, p.product, p.productType, p.division, p.department, p.reviewer, p.releaseDate, p.description, adminId],
    )
    await pool.query(
      `INSERT INTO audit_log (batch_id, actor_id, action, from_status, to_status, note)
       VALUES ($1,$2,'created',NULL,'Pending','Seed data — awaiting decision.')`,
      [rows[0].id, adminId],
    )
  }
  console.log(`Inserted ${pending.length} pending batches awaiting decision.`)

  console.log('Done. Demo logins:')
  console.log('  admin@qadash.local / Admin123!  (role: admin)')
  console.log('  qalead@qadash.local / QaLead123! (role: qa_lead)')
  console.log('  <reviewer-name>@qadash.local / Reviewer123! (role: reviewer) — e.g. aisyah.putri@qadash.local')

  await pool.end()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
