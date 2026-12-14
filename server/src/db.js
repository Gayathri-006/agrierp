import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const here = path.dirname(fileURLToPath(import.meta.url))

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/farmer_portal',
})

/** Creates the tables if they do not exist yet. */
export async function migrate() {
  const sql = fs.readFileSync(path.join(here, '..', 'schema.sql'), 'utf8')
  await pool.query(sql)
}
