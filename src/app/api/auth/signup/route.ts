import { NextRequest, NextResponse } from 'next/server'
import { createUser, findUserByEmail } from '@/lib/userStore'
import { enforceRateLimit, RATE_LIMITS } from '@/lib/apiSecurity'

/**
 * POST /api/auth/signup
 *
 * Register a new student account.
 * Body: { name, email, password }
 */
export async function POST(req: NextRequest) {
  const blocked = enforceRateLimit(req, RATE_LIMITS.auth)
  if (blocked) return blocked

  try {
    const body = await req.json()
    const name = String(body.name || '').trim()
    const email = String(body.email || '').trim().toLowerCase()
    const password = String(body.password || '')

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 })
    }
    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 })
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }

    const existing = await findUserByEmail(email)
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 })
    }

    const user = await createUser({
      name: name || email.split('@')[0],
      email,
      password,
    })

    return NextResponse.json({ ok: true, user: { id: user.id, email: user.email } }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Signup failed. Please try again.' }, { status: 500 })
  }
}
