import 'server-only'

import { createListRepository } from './fileStore'

export interface SubmittedReview {
  id: string
  universityId: string
  author: string
  role: string
  rating: number
  text: string
  date: string
  moderated: boolean
  createdAt: string
}

const reviews = createListRepository<SubmittedReview>('reviews.json')

export async function listSubmittedReviews(options?: { universityId?: string; moderated?: boolean }): Promise<SubmittedReview[]> {
  const rows = await reviews.list()
  let filtered = rows
  if (options?.universityId) filtered = filtered.filter((r) => r.universityId === options.universityId)
  if (options?.moderated !== undefined) filtered = filtered.filter((r) => r.moderated === options.moderated)
  return filtered.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
}

export async function addSubmittedReview(record: SubmittedReview): Promise<SubmittedReview> {
  return reviews.add(record)
}

export async function setReviewModerated(id: string, moderated: boolean): Promise<boolean> {
  return reviews.update(id, { moderated })
}

export async function deleteSubmittedReview(id: string): Promise<boolean> {
  return reviews.remove(id)
}
