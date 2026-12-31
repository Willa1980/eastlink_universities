import 'server-only'

import { createListRepository } from './fileStore'
import { hashPassword, verifyPassword } from './auth'
import type { AuthUser, Role } from './auth'

export { verifyPassword }

export interface StoredUser {
  id: string
  name: string
  email: string
  role: Role
  passwordHash: string
  createdAt: string
  universityId?: string
}

const users = createListRepository<StoredUser>('users.json')

function toAuthUser(u: StoredUser): AuthUser {
  return { id: u.id, name: u.name, email: u.email, role: u.role, universityId: u.universityId }
}

function makeId() {
  return `usr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export async function findUserByEmail(email: string): Promise<StoredUser | undefined> {
  const rows = await users.list()
  const target = email.trim().toLowerCase()
  return rows.find((u) => u.email.toLowerCase() === target)
}

export async function findUserById(id: string): Promise<AuthUser | null> {
  const user = await users.get(id)
  return user ? toAuthUser(user) : null
}

export async function getStoredUserById(id: string): Promise<StoredUser | undefined> {
  return users.get(id)
}

export async function setUserPassword(id: string, password: string): Promise<boolean> {
  const passwordHash = await hashPassword(password)
  return users.update(id, { passwordHash })
}

export async function createUser(input: {
  name: string
  email: string
  password: string
  role?: Role
  universityId?: string
}): Promise<AuthUser> {
  const email = input.email.trim().toLowerCase()
  const user: StoredUser = {
    id: makeId(),
    name: input.name.trim(),
    email,
    role: input.role ?? 'student',
    passwordHash: await hashPassword(input.password),
    createdAt: new Date().toISOString(),
    universityId: input.universityId,
  }
  await users.add(user)
  return toAuthUser(user)
}

export async function listUsers(): Promise<AuthUser[]> {
  const rows = await users.list()
  return rows
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .map(toAuthUser)
}

export async function setUserRole(id: string, role: Role, universityId?: string): Promise<boolean> {
  return users.update(id, { role, universityId })
}

export async function deleteUser(id: string): Promise<boolean> {
  return users.remove(id)
}

export async function findOrCreateSocialUser(input: {
  name: string
  email: string
}): Promise<AuthUser> {
  const email = input.email.trim().toLowerCase()
  const existing = await findUserByEmail(email)
  if (existing) return toAuthUser(existing)

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@eastafricanuniversities.education').toLowerCase()
  const user: StoredUser = {
    id: makeId(),
    name: input.name.trim() || email.split('@')[0],
    email,
    role: email === adminEmail ? 'admin' : 'student',
    passwordHash: '',
    createdAt: new Date().toISOString(),
  }
  await users.add(user)
  return toAuthUser(user)
}

export async function ensureAdmin(): Promise<void> {
  const rows = await users.list()
  if (rows.some((u) => u.role === 'admin')) return
  const email = (process.env.ADMIN_EMAIL || 'admin@eastafricanuniversities.education').toLowerCase()
  const password = process.env.ADMIN_PASSWORD || 'EAU@Admin2026'
  const admin: StoredUser = {
    id: makeId(),
    name: 'East African Universities Admin',
    email,
    role: 'admin',
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
  }
  await users.add(admin)
}
