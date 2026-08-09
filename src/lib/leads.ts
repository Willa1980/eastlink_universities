import 'server-only'

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export interface ApplicationLead {
  id: string
  name: string
  email: string
  phone: string
  country: string
  university: string
  program: string
  intake: string
  createdAt: string
}

export interface ContactLead {
  id: string
  name: string
  email: string
  subject: string
  message: string
  createdAt: string
}

async function readJson<T>(path: string): Promise<T[]> {
  try {
    const parsed = JSON.parse(await readFile(path, 'utf8')) as unknown
    return Array.isArray(parsed) ? (parsed as T[]) : []
  } catch {
    return []
  }
}

export async function listApplications(): Promise<ApplicationLead[]> {
  const rows = await readJson<ApplicationLead>(join(process.cwd(), 'storage', 'applications.json'))
  return rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
}

export async function listContactMessages(): Promise<ContactLead[]> {
  const rows = await readJson<ContactLead>(join(process.cwd(), 'storage', 'contact.json'))
  return rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
}
