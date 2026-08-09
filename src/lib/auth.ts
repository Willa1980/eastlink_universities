import 'server-only'

import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { cookies } from 'next/headers'

const scryptAsync = promisify(scrypt)

const COOKIE_NAME = 'eastlink_session'
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7

export type Role = 'student' | 'admin'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: Role
}

function secret(): string {
  const value = process.env.AUTH_SECRET
  if (value) return value
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'AUTH_SECRET is not set. Set a strong random secret (e.g. `openssl rand -base64 32`) in production.',
    )
  }
  return 'eastlink-dev-secret-change-me-in-production'
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex')
  const derived = (await scryptAsync(password, salt, 64)) as Buffer
  return `${salt}:${derived.toString('hex')}`
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hash] = stored.split(':')
  if (!salt || !hash) return false
  const derived = (await scryptAsync(password, salt, 64)) as Buffer
  const expected = Buffer.from(hash, 'hex')
  return derived.length === expected.length && timingSafeEqual(derived, expected)
}

function signToken(payload: { uid: string; role: Role }): string {
  const body = Buffer.from(
    JSON.stringify({ ...payload, exp: Date.now() + SESSION_TTL_SECONDS * 1000 }),
  ).toString('base64url')
  const sig = createHmac('sha256', secret()).update(body).digest('base64url')
  return `${body}.${sig}`
}

function verifyToken(token: string): { uid: string; role: Role } | null {
  const [body, sig] = token.split('.')
  if (!body || !sig) return null
  const expected = createHmac('sha256', secret()).update(body).digest('base64url')
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as {
      uid: string
      role: Role
      exp: number
    }
    if (!payload.exp || payload.exp < Date.now()) return null
    return { uid: payload.uid, role: payload.role }
  } catch {
    return null
  }
}

export async function setSessionCookie(user: AuthUser, opts?: { secure?: boolean }) {
  const secure = opts?.secure ?? process.env.NODE_ENV === 'production'
  const store = await cookies()
  store.set(COOKIE_NAME, signToken({ uid: user.id, role: user.role }), {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })
}

export async function clearSessionCookie() {
  const store = await cookies()
  store.delete(COOKIE_NAME)
}

export async function getSessionUser(userById: (id: string) => Promise<AuthUser | null>): Promise<AuthUser | null> {
  const store = await cookies()
  const token = store.get(COOKIE_NAME)?.value
  if (!token) return null
  const payload = verifyToken(token)
  if (!payload) return null
  return userById(payload.uid)
}

export function requestIsHttps(req: Request): boolean {
  return (req.headers.get('x-forwarded-proto') ?? 'http').split(',')[0].trim() === 'https'
}

export { COOKIE_NAME }
