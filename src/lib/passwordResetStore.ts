import 'server-only'

import { randomBytes } from 'node:crypto'
import { createListRepository } from './fileStore'

export interface PasswordResetToken {
  id: string
  userId: string
  email: string
  token: string
  expiresAt: string
  createdAt: string
}

const resets = createListRepository<PasswordResetToken>('password-resets.json')

const TOKEN_TTL_MS = 60 * 60 * 1000

export async function createPasswordResetToken(input: {
  userId: string
  email: string
}): Promise<PasswordResetToken> {
  const token = randomBytes(32).toString('hex')
  const now = new Date()
  const record: PasswordResetToken = {
    id: `rst-${now.getTime().toString(36)}-${randomBytes(4).toString('hex')}`,
    userId: input.userId,
    email: input.email.trim().toLowerCase(),
    token,
    expiresAt: new Date(now.getTime() + TOKEN_TTL_MS).toISOString(),
    createdAt: now.toISOString(),
  }
  await resets.add(record)
  return record
}

/**
 * Returns the matching non-expired token and removes it (single use).
 * Expired tokens are also removed.
 */
export async function consumePasswordResetToken(
  token: string,
): Promise<PasswordResetToken | null> {
  const all = await resets.list()
  const match = all.find((r) => r.token === token)
  if (!match) return null

  await resets.remove(match.id)

  if (new Date(match.expiresAt).getTime() < Date.now()) return null
  return match
}
