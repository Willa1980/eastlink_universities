import 'server-only'

import { createListRepository } from './fileStore'
import { hashPassword } from './auth'
import type { AuthUser, Role } from './auth'

export interface StoredUser {
  id: string
  name: string
  email: string
  role: Role
  passwordHash: string
  createdAt: string
}

const users = createListRepository<StoredUser>('users.json')

function toAuthUser(u: StoredUser): AuthUser {
  return { id: u.id, name: u.name, email: u.email, role: u.role }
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

export async function createUser(input: {
  name: string
  email: string
  password: string
  role?: Role
}): Promise<AuthUser> {
  const email = input.email.trim().toLowerCase()
  const user: StoredUser = {
    id: makeId(),
    name: input.name.trim(),
    email,
    role: input.role ?? 'student',
    passwordHash: await hashPassword(input.password),
    createdAt: new Date().toISOString(),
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

export async function ensureAdmin(): Promise<void> {
  const rows = await users.list()
  if (rows.some((u) => u.role === 'admin')) return
  const email = (process.env.ADMIN_EMAIL || 'admin@eastlink.africa').toLowerCase()
  const password = process.env.ADMIN_PASSWORD || 'Eastlink@123'
  const admin: StoredUser = {
    id: makeId(),
    name: 'EastLink Admin',
    email,
    role: 'admin',
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
  }
  await users.add(admin)
}
