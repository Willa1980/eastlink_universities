import 'server-only'

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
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

const DIR = join(process.cwd(), 'storage')
const FILE = join(DIR, 'users.json')

async function readUsers(): Promise<StoredUser[]> {
  try {
    const parsed = JSON.parse(await readFile(FILE, 'utf8')) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed as StoredUser[]
  } catch {
    return []
  }
}

async function writeUsers(users: StoredUser[]) {
  await mkdir(DIR, { recursive: true })
  await writeFile(FILE, JSON.stringify(users, null, 2), 'utf8')
}

function toAuthUser(u: StoredUser): AuthUser {
  return { id: u.id, name: u.name, email: u.email, role: u.role }
}

function makeId() {
  return `usr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export async function findUserByEmail(email: string): Promise<StoredUser | undefined> {
  const users = await readUsers()
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase())
}

export async function findUserById(id: string): Promise<AuthUser | null> {
  const users = await readUsers()
  const user = users.find((u) => u.id === id)
  return user ? toAuthUser(user) : null
}

export async function createUser(input: {
  name: string
  email: string
  password: string
  role?: Role
}): Promise<AuthUser> {
  const users = await readUsers()
  const email = input.email.trim().toLowerCase()
  const user: StoredUser = {
    id: makeId(),
    name: input.name.trim(),
    email,
    role: input.role ?? 'student',
    passwordHash: await hashPassword(input.password),
    createdAt: new Date().toISOString(),
  }
  users.push(user)
  await writeUsers(users)
  return toAuthUser(user)
}

export async function listUsers(): Promise<AuthUser[]> {
  const users = await readUsers()
  return users
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .map(toAuthUser)
}

export async function ensureAdmin(): Promise<void> {
  const users = await readUsers()
  if (users.some((u) => u.role === 'admin')) return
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
  users.push(admin)
  await writeUsers(users)
}
