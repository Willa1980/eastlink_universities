import 'server-only'

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export interface SyncData {
  applications?: unknown
  savedUniversities?: string[]
  savedScholarships?: string[]
  studentId?: unknown
}

const DIR = join(process.cwd(), 'storage', 'userdata')

function fileFor(userId: string) {
  const safe = userId.replace(/[^a-zA-Z0-9_-]/g, '')
  return join(DIR, `${safe}.json`)
}

export async function loadUserData(userId: string): Promise<SyncData> {
  try {
    const parsed = JSON.parse(await readFile(fileFor(userId), 'utf8')) as unknown
    return typeof parsed === 'object' && parsed !== null ? (parsed as SyncData) : {}
  } catch {
    return {}
  }
}

export async function saveUserData(userId: string, data: SyncData): Promise<void> {
  await mkdir(DIR, { recursive: true })
  await writeFile(fileFor(userId), JSON.stringify(data, null, 2), 'utf8')
}
