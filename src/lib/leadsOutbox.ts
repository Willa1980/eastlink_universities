import 'server-only'

import { universities } from '@/data/universities'

export interface UniversityContact {
  name: string
  email: string
  phone?: string
}

const contactByKey = new Map<string, UniversityContact>()
for (const u of universities) {
  const c = u.contact
  if (c?.email) {
    const entry = { name: u.name, email: c.email, ...(c.phone ? { phone: c.phone } : {}) }
    if (u.id) contactByKey.set(u.id, entry)
    if (u.slug) contactByKey.set(u.slug, entry)
  }
}

export function getUniversityContact(key: string): UniversityContact | null {
  return contactByKey.get(key) ?? null
}

export function buildUniversityContacts(keys: (string | undefined)[]): Record<string, UniversityContact> {
  const out: Record<string, UniversityContact> = {}
  for (const k of keys) {
    if (k && !out[k]) {
      const c = contactByKey.get(k)
      if (c) out[k] = c
    }
  }
  return out
}