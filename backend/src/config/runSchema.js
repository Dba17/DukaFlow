
import 'dotenv/config'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import pool from './database.js'

async function runSchema() {
  try {
    const schemaPath = new URL('../database/schema.sql', import.meta.url)
    const schema = await readFile(schemaPath, 'utf8')

    await pool.query(schema)

    console.log('DukaFlow database schema created successfully!')
  } catch (error) {
    console.error('Database schema creation failed:', error.message)
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}

runSchema()
