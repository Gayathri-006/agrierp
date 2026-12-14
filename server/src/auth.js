import jwt from 'jsonwebtoken'
import { pool } from './db.js'

const SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me'
if (!process.env.JWT_SECRET) console.warn('⚠  JWT_SECRET is not set. Using an insecure development secret.')

export const signToken = member => jwt.sign({ sub: member.id }, SECRET, { expiresIn: '8h' })

/** Express middleware: only logged-in members may continue. */
export async function requireMember(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ error: 'Please log in.' })
  try {
    const { sub } = jwt.verify(token, SECRET)
    const { rows } = await pool.query('SELECT id, full_name, email FROM members WHERE id = $1', [sub])
    if (!rows[0]) return res.status(401).json({ error: 'Account not found.' })
    req.member = rows[0]
    next()
  } catch {
    res.status(401).json({ error: 'Session expired. Please log in again.' })
  }
}
