import 'server-only'
import { createListRepository } from './fileStore'

export interface UniversityClaim {
  id: string
  slug: string
  universityName: string
  email: string
  contactName: string
  contactPhone?: string
  position?: string
  status: 'pending' | 'verified' | 'rejected'
  verifiedAt?: string
  verifiedBy?: string
  createdAt: string
  updatedAt: string
}

export interface UniversityUpdate {
  id: string
  slug: string
  field: string
  oldValue: unknown
  newValue: unknown
  submittedBy: string
  submittedAt: string
  status: 'pending' | 'applied' | 'rejected'
  reviewedAt?: string
  reviewedBy?: string
  adminNote?: string
}

const claims = createListRepository<UniversityClaim>('university-claims.json')
const updates = createListRepository<UniversityUpdate>('university-updates.json')

export const universityClaimStore = {
  list: () => claims.list(),
  get: (id: string) => claims.get(id),
  add: (record: UniversityClaim) => claims.add(record),
  update: (id: string, patch: Partial<UniversityClaim>) => claims.update(id, patch),
}

export const universityUpdateStore = {
  list: () => updates.list(),
  get: (id: string) => updates.get(id),
  add: (record: UniversityUpdate) => updates.add(record),
  update: (id: string, patch: Partial<UniversityUpdate>) => updates.update(id, patch),
}

export function findClaimBySlug(slug: string): Promise<UniversityClaim | undefined> {
  return claims.list().then((rows) => rows.find((c) => c.slug === slug))
}

export function findClaimByEmail(email: string): Promise<UniversityClaim | undefined> {
  return claims.list().then((rows) => rows.find((c) => c.email === email))
}
