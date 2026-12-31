/**
 * migrate-to-sqlite.ts
 *
 * Run with: npx tsx scripts/migrate-to-sqlite.ts
 *
 * Reads all JSON files from storage/ and inserts them into storage/app.db.
 * Safe to run multiple times (skips existing rows).
 */

import Database from 'better-sqlite3'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const STORAGE = join(process.cwd(), 'storage')
const DB_PATH = join(STORAGE, 'app.db')

const TABLES: { file: string; table: string; columns: string[] }[] = [
  { file: 'users.json', table: 'users', columns: ['id', 'name', 'email', 'role', 'passwordHash', 'createdAt'] },
  { file: 'applications.json', table: 'applications', columns: ['id', 'name', 'email', 'phone', 'country', 'university', 'program', 'intake', 'universityId', 'documents', 'createdAt'] },
  { file: 'contact.json', table: 'contact_messages', columns: ['id', 'name', 'email', 'subject', 'message', 'createdAt'] },
  { file: 'payments.json', table: 'payments', columns: ['id', 'purpose', 'reference', 'amountUSD', 'method', 'status', 'createdAt', 'universityId', 'universityName', 'applicationId', 'payerEmail', 'payerName', 'checkoutRequestId', 'mpesaReceipt', 'paidAt', 'failureReason'] },
  { file: 'notifications.json', table: 'notifications', columns: ['id', 'channel', 'to_address', 'subject', 'body', 'createdAt', 'status'] },
  { file: 'conversations.json', table: 'conversations', columns: ['id', 'studentId', 'studentName', 'studentEmail', 'subject', 'universityId', 'universityName', 'status', 'createdAt', 'lastMessageAt', 'lastMessagePreview', 'unreadByAdmin'] },
  { file: 'chat-messages.json', table: 'chat_messages', columns: ['id', 'conversationId', 'senderId', 'senderRole', 'senderName', 'body', 'createdAt', 'readAt'] },
]

function initDb(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL DEFAULT 'student', passwordHash TEXT DEFAULT '', createdAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS applications (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT DEFAULT '',
      country TEXT DEFAULT '', university TEXT DEFAULT '', program TEXT DEFAULT '',
      intake TEXT DEFAULT '', universityId TEXT, documents TEXT DEFAULT '[]', createdAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS contact_messages (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL,
      subject TEXT NOT NULL, message TEXT NOT NULL, createdAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY, purpose TEXT NOT NULL, reference TEXT NOT NULL,
      amountUSD REAL NOT NULL, method TEXT NOT NULL DEFAULT 'mpesa',
      status TEXT NOT NULL DEFAULT 'pending', createdAt TEXT NOT NULL,
      universityId TEXT, universityName TEXT, applicationId TEXT,
      payerEmail TEXT, payerName TEXT, checkoutRequestId TEXT,
      mpesaReceipt TEXT, paidAt TEXT, failureReason TEXT
    );
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY, channel TEXT NOT NULL, to_address TEXT NOT NULL,
      subject TEXT, body TEXT NOT NULL, createdAt TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'queued'
    );
    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY, studentId TEXT NOT NULL, studentName TEXT NOT NULL,
      studentEmail TEXT DEFAULT '', subject TEXT NOT NULL, universityId TEXT,
      universityName TEXT, status TEXT NOT NULL DEFAULT 'open', createdAt TEXT NOT NULL,
      lastMessageAt TEXT NOT NULL, lastMessagePreview TEXT DEFAULT '', unreadByAdmin INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY, conversationId TEXT NOT NULL, senderId TEXT NOT NULL,
      senderRole TEXT NOT NULL, senderName TEXT NOT NULL, body TEXT NOT NULL,
      createdAt TEXT NOT NULL, readAt TEXT
    );
  `)
}

function migrateTable(db: Database.Database, config: { file: string; table: string; columns: string[] }) {
  const filePath = join(STORAGE, config.file)
  if (!existsSync(filePath)) {
    console.log(`  Skipping ${config.file} (not found)`)
    return
  }

  const raw = readFileSync(filePath, 'utf8')
  const rows = JSON.parse(raw) as Record<string, unknown>[]
  if (rows.length === 0) {
    console.log(`  ${config.file}: 0 rows (empty)`)
    return
  }

  const cols = config.columns
  const placeholders = cols.map(() => '?').join(', ')
  const insert = db.prepare(`INSERT OR IGNORE INTO ${config.table} (${cols.join(', ')}) VALUES (${placeholders})`)

  let inserted = 0
  const tx = db.transaction(() => {
    for (const row of rows) {
      const values = cols.map((c) => {
        const val = row[c]
        if (Array.isArray(val) || (typeof val === 'object' && val !== null)) {
          return JSON.stringify(val)
        }
        return val ?? null
      })
      const result = insert.run(...values)
      if (result.changes > 0) inserted++
    }
  })
  tx()

  console.log(`  ${config.file}: ${inserted} new / ${rows.length} total → ${config.table}`)
}

function main() {
  console.log('Migration: JSON → SQLite')
  console.log(`Database: ${DB_PATH}\n`)

  const db = new Database(DB_PATH)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')
  initDb(db)

  for (const config of TABLES) {
    migrateTable(db, config)
  }

  db.close()
  console.log('\nDone.')
}

main()
