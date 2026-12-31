import 'server-only'

import { createListRepository } from './fileStore'

export interface StoredPushSubscription {
  id: string
  endpoint: string
  p256dh: string
  auth: string
  userId?: string
  createdAt: string
}

const repo = createListRepository<StoredPushSubscription>('push-subscriptions.json')

export async function listSubscriptions(): Promise<StoredPushSubscription[]> {
  return repo.list()
}

export async function saveSubscription(input: {
  endpoint: string
  p256dh: string
  auth: string
  userId?: string
}): Promise<StoredPushSubscription> {
  const all = await repo.list()
  const existing = all.find((s) => s.endpoint === input.endpoint)
  if (existing) {
    await repo.update(existing.id, { ...input })
    return { ...existing, ...input }
  }
  const record: StoredPushSubscription = {
    id: `push-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    ...input,
  }
  return repo.add(record)
}

export async function removeSubscription(id: string): Promise<boolean> {
  return repo.remove(id)
}
