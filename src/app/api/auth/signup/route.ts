import { NextRequest, NextResponse } from 'next/server'
import { findUserByEmail, createUser } from '@/lib/userStore'
import { setSessionCookie, requestIsHttps } from '@/lib/auth'
import { checkRateLimit, clientIp } from '@/lib/rateLimit'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(req: NextRequest) {
  if (!checkRateLimit(`signup:${clientIp(req)}`, 5, 60_000)) {
    return NextResponse.json({ code: 'rate_limited', error: 'Too many attempts. Please try again later.' }, { status: 429 })
  }
  try {
    const body = await req.json()
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body.password === 'string' ? body.password : ''

    if (!name || !email || !password) {
      return NextResponse.json({ code: 'required', error: 'Please fill in all fields.' }, { status: 400 })
    }
    if (name.length < 2) {
      return NextResponse.json({ code: 'short_name', error: 'Please enter your full name.' }, { status: 400 })
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ code: 'invalid_email', error: 'Please enter a valid email address.' }, { status: 400 })
    }
    if (password.length < 8) {
      return NextResponse.json({ code: 'short_password', error: 'Password must be at least 8 characters.' }, { status: 400 })
    }
    if (await findUserByEmail(email)) {
      return NextResponse.json({ code: 'email_exists', error: 'An account with this email already exists.' }, { status: 409 })
    }

    const user = await createUser({ name, email, password, role: 'student' })
    await setSessionCookie(user, { secure: requestIsHttps(req) })
    return NextResponse.json({ ok: true, user })
  } catch {
    return NextResponse.json({ code: 'generic', error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
