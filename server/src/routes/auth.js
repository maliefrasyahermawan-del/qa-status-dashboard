import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { pool } from '../db.js'
import { signToken } from '../auth/jwt.js'
import { requireAuth, requireRole } from '../middleware/requireAuth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const authRouter = Router()

authRouter.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {}
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' })
    }

    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [
      String(email).toLowerCase().trim(),
    ])
    const user = rows[0]
    if (!user) return res.status(401).json({ error: 'Invalid email or password' })

    const ok = await bcrypt.compare(password, user.password_hash)
    if (!ok) return res.status(401).json({ error: 'Invalid email or password' })

    const token = signToken(user)
    res.json({
      token,
      user: { id: user.id, email: user.email, fullName: user.full_name, role: user.role },
    })
  }),
)

authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user })
})

// Admin-only: create additional accounts (reviewer / qa_lead / admin).
authRouter.post(
  '/users',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { email, password, fullName, role } = req.body || {}
    if (!email || !password || !fullName || !role) {
      return res.status(400).json({ error: 'email, password, fullName, role are required' })
    }
    if (!['admin', 'qa_lead', 'reviewer'].includes(role)) {
      return res.status(400).json({ error: 'invalid role' })
    }

    const passwordHash = await bcrypt.hash(password, 10)
    try {
      const { rows } = await pool.query(
        `INSERT INTO users (email, password_hash, full_name, role)
         VALUES ($1, $2, $3, $4)
         RETURNING id, email, full_name, role`,
        [String(email).toLowerCase().trim(), passwordHash, fullName, role],
      )
      res.status(201).json({ user: rows[0] })
    } catch (err) {
      if (err.code === '23505') return res.status(409).json({ error: 'email already exists' })
      throw err
    }
  }),
)
