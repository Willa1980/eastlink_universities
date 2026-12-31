import { NextRequest, NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { findUserById } from '@/lib/userStore'
import {
  addSubmittedReview,
  deleteSubmittedReview,
  listSubmittedReviews,
  setReviewModerated,
} from '@/lib/reviewStore'
import { logger } from '@/lib/logger'
import { enforceRateLimit, RATE_LIMITS } from '@/lib/apiSecurity'

function isAdmin(user: { role: string } | null): boolean {
  return user?.role === 'admin'
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const universityId = searchParams.get('universityId') ?? undefined
  const user = await getSessionUser(findUserById)

  if (universityId) {
    const rows = await listSubmittedReviews({ universityId, moderated: true })
    return NextResponse.json({ reviews: rows })
  }

  if (!isAdmin(user)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const rows = await listSubmittedReviews()
  return NextResponse.json({ reviews: rows })
}

export async function POST(req: NextRequest) {
  const blocked = enforceRateLimit(req, RATE_LIMITS.contact)
  if (blocked) return blocked
  try {
    const body = await req.json()
    const universityId = typeof body.universityId === 'string' ? body.universityId : ''
    const author = typeof body.author === 'string' ? body.author.trim().slice(0, 60) : ''
    const role = typeof body.role === 'string' ? body.role.trim().slice(0, 60) : ''
    const rating = Number(body.rating)
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 2000) : ''

    if (!universityId || !author || !text) {
      return NextResponse.json({ error: 'Author and review text are required.' }, { status: 400 })
    }
    if (!(rating >= 1 && rating <= 5)) {
      return NextResponse.json({ error: 'Rating must be between 1 and 5.' }, { status: 400 })
    }

    const record = {
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      universityId,
      author,
      role: role || 'Student',
      rating,
      text,
      date: new Date().toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }),
      moderated: false,
      createdAt: new Date().toISOString(),
    }
    await addSubmittedReview(record)
    logger.info('review_submitted', { id: record.id, universityId })
    return NextResponse.json({ ok: true, review: record })
  } catch (error) {
    logger.error('review_submit_failed', { error: String(error) })
    return NextResponse.json({ error: 'Could not submit review.' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser(findUserById)
  if (!isAdmin(user)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const id = typeof body.id === 'string' ? body.id : ''
    if (!id) return NextResponse.json({ error: 'Review id required.' }, { status: 400 })
    const ok = await setReviewModerated(id, body.action !== 'reject')
    return NextResponse.json({ ok })
  } catch {
    return NextResponse.json({ error: 'Could not moderate review.' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser(findUserById)
  if (!isAdmin(user)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id') ?? ''
    if (!id) return NextResponse.json({ error: 'Review id required.' }, { status: 400 })
    const ok = await deleteSubmittedReview(id)
    return NextResponse.json({ ok })
  } catch {
    return NextResponse.json({ error: 'Could not delete review.' }, { status: 500 })
  }
}
