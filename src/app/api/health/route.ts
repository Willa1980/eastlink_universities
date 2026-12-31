import { NextResponse } from 'next/server'
import { validateEnv } from '@/lib/env'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const revalidate = 0

/**
 * GET /api/health
 *
 * Liveness/readiness probe. Returns 200 when configuration is healthy and
 * 503 when a fatal problem is detected (e.g. missing AUTH_SECRET in prod).
 */
export async function GET() {
  const issues = validateEnv()
  const errors = issues.filter((issue) => issue.severity === 'error')

  const body = {
    status: errors.length > 0 ? 'error' : 'ok',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    checks: {
      auth: !errors.some((issue) => issue.key === 'AUTH_SECRET'),
      storage:
        process.env.STORAGE_BACKEND ||
        (process.env.BLOB_READ_WRITE_TOKEN ? 'blob' : 'file'),
      push: Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY),
      payments: process.env.PAYMENT_PROVIDER || 'mock',
    },
    errors: errors.map((issue) => issue.key),
    warnings: issues.filter((issue) => issue.severity === 'warning').length,
  }

  return NextResponse.json(body, {
    status: errors.length > 0 ? 503 : 200,
    headers: { 'Cache-Control': 'no-store' },
  })
}
