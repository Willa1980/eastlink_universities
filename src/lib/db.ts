import 'server-only'

import Database from 'better-sqlite3'
import { join } from 'node:path'

const DB_PATH = join(process.cwd(), 'storage', 'app.db')

let _db: Database.Database | null = null

function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH)
    _db.pragma('journal_mode = WAL')
    _db.pragma('foreign_keys = ON')
    initSchema(_db)
  }
  return _db
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL DEFAULT 'student',
      passwordHash TEXT DEFAULT '',
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS applications (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      country TEXT DEFAULT '',
      university TEXT DEFAULT '',
      program TEXT DEFAULT '',
      intake TEXT DEFAULT '',
      universityId TEXT,
      documents TEXT DEFAULT '[]',
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      purpose TEXT NOT NULL,
      reference TEXT NOT NULL,
      amountUSD REAL NOT NULL,
      method TEXT NOT NULL DEFAULT 'mpesa',
      status TEXT NOT NULL DEFAULT 'pending',
      createdAt TEXT NOT NULL,
      universityId TEXT,
      universityName TEXT,
      applicationId TEXT,
      payerEmail TEXT,
      payerName TEXT,
      checkoutRequestId TEXT,
      mpesaReceipt TEXT,
      paidAt TEXT,
      failureReason TEXT
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      channel TEXT NOT NULL,
      to_address TEXT NOT NULL,
      subject TEXT,
      body TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'queued'
    );

    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      studentId TEXT NOT NULL,
      studentName TEXT NOT NULL,
      studentEmail TEXT DEFAULT '',
      subject TEXT NOT NULL,
      universityId TEXT,
      universityName TEXT,
      status TEXT NOT NULL DEFAULT 'open',
      createdAt TEXT NOT NULL,
      lastMessageAt TEXT NOT NULL,
      lastMessagePreview TEXT DEFAULT '',
      unreadByAdmin INTEGER DEFAULT 0,
      unreadByStudent INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY,
      conversationId TEXT NOT NULL,
      senderId TEXT NOT NULL,
      senderRole TEXT NOT NULL,
      senderName TEXT NOT NULL,
      body TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      readAt TEXT
    );
  `)
}

// ---------------------------------------------------------------------------
// Generic JSON-compatible store backed by SQLite
// ---------------------------------------------------------------------------

export interface SqliteStore<T extends { id: string }> {
  list(): Promise<T[]>
  get(id: string): Promise<T | undefined>
  add(record: T): Promise<T>
  update(id: string, patch: Partial<T>): Promise<boolean>
  remove(id: string): Promise<boolean>
}

type ColumnMap = Record<string, string>

function toJsonRow<T>(row: Record<string, unknown>, colMap: ColumnMap): T {
  const obj: Record<string, unknown> = {}
  for (const [jsKey, sqlCol] of Object.entries(colMap)) {
    const val = row[sqlCol]
    // Parse JSON arrays/objects stored as TEXT
    if (typeof val === 'string' && (val.startsWith('[') || val.startsWith('{'))) {
      try { obj[jsKey] = JSON.parse(val) } catch { obj[jsKey] = val }
    } else {
      obj[jsKey] = val
    }
  }
  return obj as T
}

function toSqlValues<T>(record: T, colMap: ColumnMap): Record<string, unknown> {
  const vals: Record<string, unknown> = {}
  for (const [jsKey, sqlCol] of Object.entries(colMap)) {
    const val = (record as Record<string, unknown>)[jsKey]
    if (Array.isArray(val) || (typeof val === 'object' && val !== null)) {
      vals[sqlCol] = JSON.stringify(val)
    } else {
      vals[sqlCol] = val ?? null
    }
  }
  return vals
}

export function createSqliteStore<T extends { id: string }>(
  tableName: string,
  columnMap: ColumnMap,
): SqliteStore<T> {
  const cols = Object.values(columnMap)
  const placeholders = cols.map(() => '?').join(', ')
  const colNames = cols.join(', ')

  return {
    async list(): Promise<T[]> {
      const db = getDb()
      const rows = db.prepare(`SELECT * FROM ${tableName}`).all() as Record<string, unknown>[]
      return rows.map((r) => toJsonRow<T>(r, columnMap))
    },

    async get(id: string): Promise<T | undefined> {
      const db = getDb()
      const row = db.prepare(`SELECT * FROM ${tableName} WHERE id = ?`).get(id) as Record<string, unknown> | undefined
      return row ? toJsonRow<T>(row, columnMap) : undefined
    },

    async add(record: T): Promise<T> {
      const db = getDb()
      const vals = toSqlValues(record, columnMap)
      const sqlVals = cols.map((c) => vals[c])
      db.prepare(`INSERT INTO ${tableName} (${colNames}) VALUES (${placeholders})`).run(...sqlVals)
      return record
    },

    async update(id: string, patch: Partial<T>): Promise<boolean> {
      const db = getDb()
      const vals = toSqlValues(patch as T, columnMap)
      const sets: string[] = []
      const sqlVals: unknown[] = []
      for (const [sqlCol, val] of Object.entries(vals)) {
        if (val !== undefined) {
          sets.push(`${sqlCol} = ?`)
          sqlVals.push(val)
        }
      }
      if (sets.length === 0) return false
      sqlVals.push(id)
      const result = db.prepare(`UPDATE ${tableName} SET ${sets.join(', ')} WHERE id = ?`).run(...sqlVals)
      return result.changes > 0
    },

    async remove(id: string): Promise<boolean> {
      const db = getDb()
      const result = db.prepare(`DELETE FROM ${tableName} WHERE id = ?`).run(id)
      return result.changes > 0
    },
  }
}

export { getDb }
