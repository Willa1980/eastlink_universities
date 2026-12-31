import { createHmac, randomBytes } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'

// ---------------------------------------------------------------------------
// In-memory rate limiter (per-IP, sliding window)
// Suitable for single-instance dev/staging. For production, use Redis.
// ---------------------------------------------------------------------------

interface RateEntry {
  count: number
  resetAt: number
}

const store = new Map<string, RateEntry>()
const CLEANUP_INTERVAL = 60_000
let lastCleanup = Date.now()

function cleanup() {
  const now = Date.now()
  if (now - lastCleanup < CLEANUP_INTERVAL) return
  lastCleanup = now
  for (const [key, entry] of store) {
    if (entry.resetAt <= now) store.delete(key)
  }
}

export interface RateLimitConfig {
  windowMs: number
  max: number
  keyPrefix?: string
}

export function checkRateLimit(
  ip: string,
  config: RateLimitConfig,
): { allowed: boolean; remaining: number; resetAt: number } {
  cleanup()
  const key = `${config.keyPrefix || 'global'}:${ip}`
  const now = Date.now()
  const entry = store.get(key)

  if (!entry || entry.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + config.windowMs })
    return { allowed: true, remaining: config.max - 1, resetAt: now + config.windowMs }
  }

  entry.count++
  if (entry.count > config.max) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt }
  }
  return { allowed: true, remaining: config.max - entry.count, resetAt: entry.resetAt }
}

export function rateLimitResponse(resetAt: number): NextResponse {
  const retryAfter = Math.ceil((resetAt - Date.now()) / 1000)
  return NextResponse.json(
    { error: 'Too many requests. Please try again later.' },
    {
      status: 429,
      headers: {
        'Retry-After': String(retryAfter),
        'X-RateLimit-Limit': '60',
        'X-RateLimit-Remaining': '0',
      },
    },
  )
}

// ---------------------------------------------------------------------------
// CSRF token helpers
// ---------------------------------------------------------------------------

const CSRF_SECRET = process.env.CSRF_SECRET || process.env.AUTH_SECRET || 'csrf-fallback'
const CSRF_COOKIE = 'csrf-token'
const CSRF_HEADER = 'x-csrf-token'

function generateToken(): string {
  const nonce = randomBytes(16).toString('hex')
  const sig = createHmac('sha256', CSRF_SECRET).update(nonce).digest('hex')
  return `${nonce}.${sig}`
}

export function validateCsrf(req: NextRequest): boolean {
  const token = req.headers.get(CSRF_HEADER)
  if (!token) return false

  const [nonce, sig] = token.split('.')
  if (!nonce || !sig) return false

  const expected = createHmac('sha256', CSRF_SECRET).update(nonce).digest('hex')
  return sig === expected
}

export function csrfTokenResponse(): NextResponse {
  const token = generateToken()
  const res = NextResponse.json({ csrfToken: token })
  res.cookies.set(CSRF_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 3600,
  })
  return res
}

// ---------------------------------------------------------------------------
// Apply rate limit to a request
// ---------------------------------------------------------------------------

export function applyRateLimit(
  req: NextRequest,
  config: RateLimitConfig = { windowMs: 60_000, max: 60 },
): NextResponse | null {
  if (process.env.RATE_LIMIT_DISABLED === 'true') return null

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || req.headers.get('x-real-ip')
    || '127.0.0.1'

  const result = checkRateLimit(ip, config)
  if (!result.allowed) {
    return rateLimitResponse(result.resetAt)
  }
  return null
}
