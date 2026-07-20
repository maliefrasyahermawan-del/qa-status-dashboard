import { Router } from 'express'
import { pool } from '../db.js'
import { requireAuth, requireRole } from '../middleware/requireAuth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const batchesRouter = Router()

const DECIDABLE_STATUSES = ['Release', 'Reject', 'Karantina']

function serializeBatch(row) {
  return {
    id: row.id,
    batchNo: row.batch_no,
    product: row.product,
    productType: row.product_type,
    division: row.division,
    department: row.department,
    reviewer: row.reviewer,
    statusMutu: row.status_mutu,
    releaseDate: row.release_date,
    closeDevDate: row.close_dev_date,
    durationDays: row.duration_days,
    rejectType: row.reject_type,
    quarantineType: row.quarantine_type,
    description: row.description,
    createdByName: row.created_by_name,
    decidedByName: row.decided_by_name,
    decidedAt: row.decided_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

batchesRouter.use(requireAuth)

batchesRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(`
      SELECT b.*, cu.full_name AS created_by_name, du.full_name AS decided_by_name
      FROM batches b
      LEFT JOIN users cu ON cu.id = b.created_by
      LEFT JOIN users du ON du.id = b.decided_by
      ORDER BY b.release_date DESC, b.created_at DESC
    `)
    res.json({ batches: rows.map(serializeBatch) })
  }),
)

batchesRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const { batchNo, product, productType, division, department, reviewer, releaseDate, description } =
      req.body || {}

    if (!batchNo || !product || !productType || !division || !department || !releaseDate) {
      return res.status(400).json({
        error: 'batchNo, product, productType, division, department, releaseDate are required',
      })
    }

    try {
      const { rows } = await pool.query(
        `INSERT INTO batches (batch_no, product, product_type, division, department, reviewer, release_date, description, status_mutu, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'Pending',$9)
         RETURNING *`,
        [batchNo, product, productType, division, department, reviewer || null, releaseDate, description || null, req.user.sub],
      )
      await pool.query(
        `INSERT INTO audit_log (batch_id, actor_id, action, from_status, to_status, note)
         VALUES ($1,$2,'created',NULL,'Pending',$3)`,
        [rows[0].id, req.user.sub, 'Batch registered, awaiting decision.'],
      )
      res.status(201).json({ batch: serializeBatch(rows[0]) })
    } catch (err) {
      if (err.code === '23505') return res.status(409).json({ error: 'batchNo already exists' })
      throw err
    }
  }),
)

batchesRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const { product, productType, division, department, reviewer, description } = req.body || {}

    const { rows } = await pool.query(
      `UPDATE batches SET
         product = COALESCE($1, product),
         product_type = COALESCE($2, product_type),
         division = COALESCE($3, division),
         department = COALESCE($4, department),
         reviewer = COALESCE($5, reviewer),
         description = COALESCE($6, description)
       WHERE id = $7
       RETURNING *`,
      [product, productType, division, department, reviewer, description, req.params.id],
    )
    if (!rows[0]) return res.status(404).json({ error: 'Batch not found' })
    res.json({ batch: serializeBatch(rows[0]) })
  }),
)

batchesRouter.post(
  '/:id/decide',
  requireRole('reviewer', 'qa_lead', 'admin'),
  asyncHandler(async (req, res) => {
    const { status, rejectType, quarantineType, note } = req.body || {}
    if (!DECIDABLE_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'status must be one of Release, Reject, Karantina' })
    }
    if (status === 'Reject' && !rejectType) {
      return res.status(400).json({ error: 'rejectType is required when rejecting a batch' })
    }
    if (status === 'Karantina' && !quarantineType) {
      return res.status(400).json({ error: 'quarantineType is required when quarantining a batch' })
    }

    const client = await pool.connect()
    try {
      await client.query('BEGIN')

      const { rows: existingRows } = await client.query('SELECT * FROM batches WHERE id = $1 FOR UPDATE', [
        req.params.id,
      ])
      const existing = existingRows[0]
      if (!existing) {
        await client.query('ROLLBACK')
        return res.status(404).json({ error: 'Batch not found' })
      }

      const { rows } = await client.query(
        `UPDATE batches SET
           status_mutu = $1,
           reject_type = CASE WHEN $1 = 'Reject' THEN $2 ELSE NULL END,
           quarantine_type = CASE WHEN $1 = 'Karantina' THEN $3 ELSE NULL END,
           close_dev_date = CURRENT_DATE,
           duration_days = CURRENT_DATE - release_date,
           decided_by = $4,
           decided_at = now(),
           description = COALESCE($5, description)
         WHERE id = $6
         RETURNING *`,
        [status, rejectType || null, quarantineType || null, req.user.sub, note || null, req.params.id],
      )

      await client.query(
        `INSERT INTO audit_log (batch_id, actor_id, action, from_status, to_status, note)
         VALUES ($1,$2,'decided',$3,$4,$5)`,
        [req.params.id, req.user.sub, existing.status_mutu, status, note || null],
      )

      await client.query('COMMIT')
      res.json({ batch: serializeBatch(rows[0]) })
    } catch (err) {
      await client.query('ROLLBACK')
      throw err
    } finally {
      client.release()
    }
  }),
)

batchesRouter.get(
  '/:id/audit',
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
      `SELECT a.*, u.full_name AS actor_name
       FROM audit_log a
       LEFT JOIN users u ON u.id = a.actor_id
       WHERE a.batch_id = $1
       ORDER BY a.created_at ASC`,
      [req.params.id],
    )
    res.json({
      audit: rows.map((r) => ({
        id: r.id,
        action: r.action,
        fromStatus: r.from_status,
        toStatus: r.to_status,
        note: r.note,
        actorName: r.actor_name,
        createdAt: r.created_at,
      })),
    })
  }),
)

batchesRouter.post(
  '/import',
  asyncHandler(async (req, res) => {
    const { rows: incoming } = req.body || {}
    if (!Array.isArray(incoming) || incoming.length === 0) {
      return res.status(400).json({ error: 'rows must be a non-empty array' })
    }

    const client = await pool.connect()
    let inserted = 0
    let skipped = 0
    const errors = []

    try {
      await client.query('BEGIN')
      for (let i = 0; i < incoming.length; i++) {
        const r = incoming[i]
        if (!r.batchNo || !r.product || !r.productType || !r.division || !r.department || !r.releaseDate) {
          skipped++
          errors.push({ row: i + 1, reason: 'missing required field' })
          continue
        }
        const result = await client.query(
          `INSERT INTO batches (batch_no, product, product_type, division, department, reviewer, release_date, description, status_mutu, created_by)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,COALESCE($9,'Pending'),$10)
           ON CONFLICT (batch_no) DO NOTHING
           RETURNING id`,
          [
            r.batchNo,
            r.product,
            r.productType,
            r.division,
            r.department,
            r.reviewer || null,
            r.releaseDate,
            r.description || null,
            DECIDABLE_STATUSES.includes(r.statusMutu) ? r.statusMutu : null,
            req.user.sub,
          ],
        )
        if (result.rows[0]) inserted++
        else {
          skipped++
          errors.push({ row: i + 1, reason: 'duplicate batchNo' })
        }
      }
      await client.query('COMMIT')
      res.json({ inserted, skipped, errors })
    } catch (err) {
      await client.query('ROLLBACK')
      throw err
    } finally {
      client.release()
    }
  }),
)
