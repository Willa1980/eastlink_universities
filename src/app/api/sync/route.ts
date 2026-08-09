import { NextRequest, NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { findUserById } from '@/lib/userStore'
import { loadUserData, saveUserData } from '@/lib/userData'
import type { SyncData } from '@/lib/userData'

const MAX_PAYLOAD = 512_000

function sanitize(body: unknown): SyncData {
  const out: SyncData = {}
  if (!body || typeof body !== 'object') return out
  const b = body as Record<string, unknown>
  if (b.applications && typeof b.applications === 'object') out.applications = b.applications
  if (Array.isArray(b.savedUniversities)) out.savedUniversities = b.savedUniversities.filter((x) => typeof x === 'string')
  if (Array.isArray(b.savedScholarships)) out.savedScholarships = b.savedScholarships.filter((x) => typeof x === 'string')
  if (b.studentId && typeof b.studentId === 'object') out.studentId = b.studentId
  return out
}

export async function GET() {
  const user = await getSessionUser(findUserById)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  return NextResponse.json(await loadUserData(user.id))
}

export async function PUT(req: NextRequest) {
  const user = await getSessionUser(findUserById)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const body = await req.json()
    if (JSON.stringify(body).length > MAX_PAYLOAD) {
      return NextResponse.json({ error: 'Payload too large' }, { status: 413 })
    }
    await saveUserData(user.id, sanitize(body))
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
  }
}
