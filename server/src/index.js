import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { migrate, pool } from './db.js'
import router from './routes.js'

const app = express()
app.disable('x-powered-by')
app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }))
app.use(express.json({ limit: '100kb' }))
app.get('/api/health', (_req, res) => res.json({ ok: true }))
app.use('/api', router)
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }))

// After `npm run build`, the server also serves the website itself.
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'client', 'dist')
if (fs.existsSync(dist)) {
  app.use(express.static(dist))
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')))
}

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(err.type === 'entity.parse.failed' ? 400 : 500).json({ error: err.type === 'entity.parse.failed' ? 'Invalid request.' : 'Something went wrong on the server.' })
})

const port = Number(process.env.PORT) || 4000
try {
  await migrate()
  app.listen(port, () => console.log(`✓ API running at http://localhost:${port}  (database connected)`))
} catch (e) {
  console.error('\n✗ Could not connect to PostgreSQL:', e.message)
  console.error('  Check DATABASE_URL in server/.env and make sure the database exists.\n')
  await pool.end().catch(() => {})
  process.exit(1)
}
