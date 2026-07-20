import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { authRouter } from './routes/auth.js'
import { batchesRouter } from './routes/batches.js'

const app = express()

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }))
app.use(express.json({ limit: '5mb' }))

app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api/auth', authRouter)
app.use('/api/batches', batchesRouter)

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' })
})

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err)
  if (err.code === '23503') {
    return res.status(401).json({ error: 'Your session refers to data that no longer exists — please log in again.' })
  }
  if (err.code === '23505') {
    return res.status(409).json({ error: 'That record already exists.' })
  }
  if (err.code === '23514' || err.code === '22P02') {
    return res.status(400).json({ error: 'Invalid request data.' })
  }
  res.status(500).json({ error: 'Internal server error' })
})

// Last-resort safety net: never let an unexpected rejection outside a request
// (e.g. in a timer or an unawaited call) take the whole process down.
process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection:', err)
})

const port = Number(process.env.PORT || 4000)
app.listen(port, () => {
  console.log(`QA Dashboard API listening on http://localhost:${port}`)
})
