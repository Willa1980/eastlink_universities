import 'server-only'

import { createSqliteStore, type SqliteStore } from './db'
import type { ListRepository } from './fileStore'

// ---------------------------------------------------------------------------
// Column maps for each JSON store → SQLite table
// ---------------------------------------------------------------------------

const COLUMN_MAPS: Record<string, Record<string, string>> = {
  'users.json': {
    id: 'id', name: 'name', email: 'email', role: 'role',
    passwordHash: 'passwordHash', createdAt: 'createdAt',
  },
  'applications.json': {
    id: 'id', name: 'name', email: 'email', phone: 'phone',
    country: 'country', university: 'university', program: 'program',
    intake: 'intake', universityId: 'universityId', documents: 'documents',
    createdAt: 'createdAt',
  },
  'contact.json': {
    id: 'id', name: 'name', email: 'email', subject: 'subject',
    message: 'message', createdAt: 'createdAt',
  },
  'payments.json': {
    id: 'id', purpose: 'purpose', reference: 'reference', amountUSD: 'amountUSD',
    method: 'method', status: 'status', createdAt: 'createdAt',
    universityId: 'universityId', universityName: 'universityName',
    applicationId: 'applicationId', payerEmail: 'payerEmail',
    payerName: 'payerName', checkoutRequestId: 'checkoutRequestId',
    mpesaReceipt: 'mpesaReceipt', paidAt: 'paidAt', failureReason: 'failureReason',
  },
  'notifications.json': {
    id: 'id', channel: 'channel', to: 'to_address', subject: 'subject',
    body: 'body', createdAt: 'createdAt', status: 'status',
  },
  'conversations.json': {
    id: 'id', studentId: 'studentId', studentName: 'studentName',
    studentEmail: 'studentEmail', subject: 'subject', universityId: 'universityId',
    universityName: 'universityName', status: 'status', createdAt: 'createdAt',
    lastMessageAt: 'lastMessageAt', lastMessagePreview: 'lastMessagePreview',
    unreadByAdmin: 'unreadByAdmin', unreadByStudent: 'unreadByStudent',
  },
  'chat-messages.json': {
    id: 'id', conversationId: 'conversationId', senderId: 'senderId',
    senderRole: 'senderRole', senderName: 'senderName', body: 'body',
    createdAt: 'createdAt', readAt: 'readAt',
  },
}

// Cache stores so we don't recreate them
const storeCache = new Map<string, SqliteStore<{ id: string }>>()

/** Whether a JSON store has a matching SQLite table/column map. */
export function hasSqliteStore(name: string): boolean {
  return Boolean(COLUMN_MAPS[name])
}

function getStore(name: string): SqliteStore<{ id: string }> {
  if (!storeCache.has(name)) {
    const colMap = COLUMN_MAPS[name]
    if (!colMap) throw new Error(`No column map for store: ${name}`)
    storeCache.set(name, createSqliteStore<{ id: string }>(name.replace('.json', '').replace('-', '_'), colMap))
  }
  return storeCache.get(name)!
}

/**
 * Drop-in replacement for the JSON-based createListRepository.
 * Uses SQLite for persistence (WAL mode, ACID transactions).
 */
export function createSqliteRepository<T extends { id: string }>(
  name: string,
): ListRepository<T> {
  const store = getStore(name)
  return {
    async list(): Promise<T[]> {
      return store.list() as Promise<T[]>
    },
    async get(id: string): Promise<T | undefined> {
      return store.get(id) as Promise<T | undefined>
    },
    async add(record: T): Promise<T> {
      return store.add(record) as Promise<T>
    },
    async update(id: string, patch: Partial<T>): Promise<boolean> {
      return store.update(id, patch as Record<string, unknown>)
    },
    async remove(id: string): Promise<boolean> {
      return store.remove(id)
    },
  }
}
