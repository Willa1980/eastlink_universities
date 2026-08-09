import 'server-only'

import { createListRepository } from './fileStore'
import type { Scholarship } from '@/data/scholarships'

export interface StoredScholarship extends Scholarship {
  custom: boolean
}

const scholarships = createListRepository<StoredScholarship>('custom-scholarships.json')

export async function listCustomScholarships(): Promise<StoredScholarship[]> {
  return scholarships.list()
}

export async function addCustomScholarship(input: StoredScholarship): Promise<StoredScholarship> {
  return scholarships.add(input)
}

export async function updateCustomScholarship(id: string, patch: Partial<StoredScholarship>): Promise<boolean> {
  return scholarships.update(id, patch)
}

export async function deleteCustomScholarship(id: string): Promise<boolean> {
  return scholarships.remove(id)
}
