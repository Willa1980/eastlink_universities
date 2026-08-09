import { NextRequest, NextResponse } from 'next/server'
import { ensureAdmin, findUserByEmail } from '@/lib/userStore'
import { verifyPassword, setSessionCookie, requestIsHttps } from '@/lib/auth'
import { checkRateLimit, clientIp } from '@/lib/rateLimit'

export async function POST(req: NextRequest) {
  if (!checkRateLimit(`login:${clientIp(req)}`, 10, 60_000)) {
    return NextResponse.json({ code: 'rate_limited', error: 'Too many attempts. Please try again later.' }, { status: 429 })
  }
  try {
    await ensureAdmin()
    const body = await req.json()
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body.password === 'string' ? body.password : ''

    if (!email || !password) {
      return NextResponse.json({ code: 'required', error: 'Please fill in all fields.' }, { status: 400 })
    }

    const user = await findUserByEmail(email)
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return NextResponse.json({ code: 'invalid_credentials', error: 'Incorrect email or password.' }, { status: 401 })
    }

    await setSessionCookie({ id: user.id, name: user.name, email: user.email, role: user.role }, { secure: requestIsHttps(req) })
    return NextResponse.json({ ok: true, user: { id: user.id, name: user.name, email: user.email, role: user.role } })
  } catch {
    return NextResponse.json({ code: 'generic', error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
