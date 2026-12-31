import 'server-only'

import { randomBytes, scrypt } from 'node:crypto'
import { promisify } from 'node:util'

const scryptAsync = promisify(scrypt)

export type Role = 'student' | 'university_admin' | 'admin'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: Role
  universityId?: string
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex')
  const derived = (await scryptAsync(password, salt, 64)) as Buffer
  return `${salt}:${derived.toString('hex')}`
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hex] = stored.split(':')
  if (!salt || !hex) return false
  const derived = (await scryptAsync(password, salt, 64)) as Buffer
  return derived.toString('hex') === hex
}

export async function getSessionUser(userById: (id: string) => Promise<AuthUser | null>): Promise<AuthUser | null> {
  try {
    const { auth } = await import('@/auth')
    const session = await auth()
    const userId = session?.user?.id
    if (!userId) return null
    return userById(userId)
  } catch {
    return null
  }
}
