import 'server-only'

import { createJsonStore } from './fileStore'

export interface SyncData {
  applications?: unknown
  savedUniversities?: string[]
  savedScholarships?: string[]
  studentId?: unknown
}

function storeFor(userId: string) {
  const safe = userId.replace(/[^a-zA-Z0-9_-]/g, '')
  return createJsonStore<SyncData>(`userdata/${safe}.json`, {})
}

export async function loadUserData(userId: string): Promise<SyncData> {
  return storeFor(userId).read()
}

export async function saveUserData(userId: string, data: SyncData): Promise<void> {
  await storeFor(userId).write(data)
}
