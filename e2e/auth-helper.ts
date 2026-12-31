import fs from 'node:fs'
import path from 'node:path'
import { hkdfSync } from 'node:crypto'
import type { Page } from '@playwright/test'
import { EncryptJWT, base64url, calculateJwkThumbprint } from 'jose'

const COOKIE_NAME = 'authjs.session-token'

export interface SessionClaims {
  sub: string
  uid: string
  role: 'student' | 'admin'
  name: string
  email: string
  picture: string | null
}

const ACCOUNTS: Record<'student' | 'admin', SessionClaims> = {
  student: {
    sub: 'usr-e2e-student',
    uid: 'usr-e2e-student',
    role: 'student',
    name: 'E2E Student',
    email: 'e2e.student@test.eau',
    picture: null,
  },
  admin: {
    sub: 'usr-e2e-admin',
    uid: 'usr-e2e-admin',
    role: 'admin',
    name: 'E2E Admin',
    email: 'admin@eastafricanuniversities.education',
    picture: null,
  },
}

function loadSecret(): Uint8Array {
  const env = fs.readFileSync(path.join(process.cwd(), '.env.local'), 'utf8')
  const m = env.match(/^AUTH_SECRET=(.+)$/m)
  if (!m) throw new Error('AUTH_SECRET not found in .env.local')
  return new TextEncoder().encode(m[1].trim())
}

// Mirrors @auth/core jwt.ts: HKDF-SHA256 key derived from the cookie name as
// salt, then a JWE (dir / A256GCM) with a JWK-thumbprint `kid` header.
export async function forgeToken(claims: Record<string, unknown>): Promise<string> {
  const salt = new TextEncoder().encode(COOKIE_NAME)
  const key = new Uint8Array(
    hkdfSync(
      'sha256',
      loadSecret(),
      salt,
      new TextEncoder().encode(`Auth.js Generated Encryption Key (${COOKIE_NAME})`),
      32,
    ),
  )
  const kid = await calculateJwkThumbprint({ kty: 'oct', k: base64url.encode(key) }, 'sha256')
  const now = Math.floor(Date.now() / 1000)
  return new EncryptJWT(claims)
    .setProtectedHeader({ alg: 'dir', enc: 'A256GCM', kid })
    .setIssuedAt(now)
    .setExpirationTime(now + 30 * 24 * 3600)
    .encrypt(key)
}

/**
 * Ensure the forged e2e accounts exist in the active user store, so server-side
 * session lookups (findUserById) resolve for these sessions. The app defaults to
 * the JSON backend (storage/users.json); only seeds when sqlite backend is off.
 */
function seedE2EUsers(): void {
  if (process.env.STORAGE_BACKEND === 'sqlite') return
  const file = path.join(process.cwd(), 'storage', 'users.json')
  if (!fs.existsSync(file)) return
  const rows: { id: string; email?: string }[] = JSON.parse(fs.readFileSync(file, 'utf8'))
  const have = new Set(rows.map((r) => r.id))
  const emails = new Set(rows.map((r) => (r.email ?? '').toLowerCase()))
  let changed = false
  for (const claims of Object.values(ACCOUNTS)) {
    if (have.has(claims.uid)) continue
    const email = emails.has(claims.email.toLowerCase()) ? `${claims.uid}@e2e.local` : claims.email
    rows.push({
      id: claims.uid,
      name: claims.name,
      email,
      role: claims.role,
      passwordHash: '',
      createdAt: new Date().toISOString(),
    } as unknown as { id: string; email?: string })
    emails.add(email.toLowerCase())
    changed = true
  }
  if (changed) fs.writeFileSync(file, JSON.stringify(rows, null, 2), 'utf8')
}

/**
 * Seed a valid Auth.js session cookie on the page context.
 * Works with both `localhost` and `127.0.0.1` origins.
 */
export async function loginAs(page: Page, role: 'student' | 'admin'): Promise<void> {
  const claims = ACCOUNTS[role]
  seedE2EUsers()
  const token = await forgeToken(claims as unknown as Record<string, unknown>)
  await page.context().addCookies([
    {
      name: COOKIE_NAME,
      value: token,
      domain: 'localhost',
      path: '/',
      httpOnly: true,
      sameSite: 'Lax',
    },
  ])
}

/**
 * Return a raw forged token string (for use in fetch / API tests).
 */
export async function seedSession(role: 'student' | 'admin'): Promise<string> {
  return forgeToken(ACCOUNTS[role] as unknown as Record<string, unknown>)
}

export { ACCOUNTS, COOKIE_NAME }
