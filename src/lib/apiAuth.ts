import 'server-only'

import { getSessionUser } from './auth'
import type { AuthUser } from './auth'
import { findUserById } from './userStore'

/**
 * Resolves the current session user from the request cookies.
 * Returns null for anonymous requests.
 */
export async function getApiUser(): Promise<AuthUser | null> {
  return getSessionUser(findUserById)
}

export function isAdminUser(user: AuthUser | null): boolean {
  return user?.role === 'admin'
}

export function isUniversityAdminUser(user: AuthUser | null): boolean {
  return user?.role === 'university_admin'
}

export function canManageUniversity(user: AuthUser | null, universityId?: string): boolean {
  if (!user) return false
  if (user.role === 'admin') return true
  if (user.role === 'university_admin' && universityId && (user as AuthUser & { universityId?: string }).universityId === universityId) return true
  return false
}

export async function requireUser(): Promise<AuthUser | null> {
  return getApiUser()
}

export async function requireAdmin(): Promise<AuthUser | null> {
  const user = await getApiUser()
  return user?.role === 'admin' ? user : null
}
