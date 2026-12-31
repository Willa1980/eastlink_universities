import { NextRequest } from 'next/server'
import { applyRateLimit, type RateLimitConfig } from './rateLimit'

// Rate limit configs for different endpoint types
export const RATE_LIMITS = {
  // General API: 60 req/min
  general: { windowMs: 60_000, max: 60 } as RateLimitConfig,
  // Auth endpoints: 10 req/min (brute force protection)
  auth: { windowMs: 60_000, max: 10, keyPrefix: 'auth' } as RateLimitConfig,
  // Payment/StkPush: 5 req/min (financial safety)
  payment: { windowMs: 60_000, max: 5, keyPrefix: 'pay' } as RateLimitConfig,
  // Contact form: 3 req/min (spam prevention)
  contact: { windowMs: 60_000, max: 3, keyPrefix: 'contact' } as RateLimitConfig,
  // Chat messages: 30 req/min
  chat: { windowMs: 60_000, max: 30, keyPrefix: 'chat' } as RateLimitConfig,
  // File upload: 10 req/min
  upload: { windowMs: 60_000, max: 10, keyPrefix: 'upload' } as RateLimitConfig,
} as const

/**
 * Convenience: call at the top of a route handler to enforce rate limiting.
 * Returns a NextResponse (429) if rate limited, or null if allowed.
 */
export function enforceRateLimit(
  req: NextRequest,
  config: RateLimitConfig = RATE_LIMITS.general,
) {
  return applyRateLimit(req, config)
}
