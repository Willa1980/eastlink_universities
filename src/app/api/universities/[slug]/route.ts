import { NextRequest, NextResponse } from 'next/server'
import { getApiUser, isAdminUser, isUniversityAdminUser, canManageUniversity } from '@/lib/apiAuth'
import { enforceRateLimit, RATE_LIMITS } from '@/lib/apiSecurity'
import {
  universityClaimStore,
  universityUpdateStore,
  findClaimBySlug,
  type UniversityClaim,
  type UniversityUpdate,
} from '@/lib/universityStore'
import { universities } from '@/data/universities'
import { logger } from '@/lib/logger'

/**
 * GET /api/universities/[slug]
 * Returns the university's public data plus any pending claim status.
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params
  const uni = universities.find((u) => u.slug === slug)
  if (!uni) {
    return NextResponse.json({ error: 'University not found' }, { status: 404 })
  }

  const claim = await findClaimBySlug(slug)
  return NextResponse.json({
    university: {
      id: uni.id,
      slug: uni.slug,
      name: uni.name,
      location: uni.location,
      type: uni.type,
      tuitionUSD: uni.tuitionUSD,
      tuitionLocal: uni.tuitionLocal,
      rating: uni.rating,
      reviewCount: uni.reviewCount,
      contact: uni.contact,
      programs: uni.programs,
      faculties: uni.faculties,
      accreditation: uni.accreditation,
      verified: uni.verified,
      badge: uni.badge,
    },
    claim: claim
      ? { id: claim.id, status: claim.status, createdAt: claim.createdAt }
      : null,
  })
}

/**
 * PUT /api/universities/[slug]
 * Allows a verified university admin to submit updates to their listing.
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const user = await getApiUser()
  if (!user || !isUniversityAdminUser(user)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { slug } = await params
  const universityId = (user as any).universityId
  if (!universityId) {
    return NextResponse.json({ error: 'No university linked to your account.' }, { status: 403 })
  }

  const blocked = enforceRateLimit(req, RATE_LIMITS.contact)
  if (blocked) return blocked

  try {
    const body = await req.json()
    const field = typeof body.field === 'string' ? body.field : ''
    const newValue = body.newValue

    if (!field) {
      return NextResponse.json({ error: 'Missing field' }, { status: 400 })
    }

    const uniIndex = universities.findIndex((u) => u.id === universityId)
    if (uniIndex === -1) {
      return NextResponse.json({ error: 'University not found' }, { status: 404 })
    }

    const oldValue = (universities[uniIndex] as any)[field]

    const update: UniversityUpdate = {
      id: `UU-${Date.now()}`,
      slug,
      field,
      oldValue,
      newValue,
      submittedBy: user.id,
      submittedAt: new Date().toISOString(),
      status: 'pending',
    }

    await universityUpdateStore.add(update)
    logger.info('university_update_submitted', { id: update.id, slug, field, submittedBy: user.id })

    return NextResponse.json({
      ok: true,
      updateId: update.id,
      message: 'Your update has been submitted for admin review.',
    })
  } catch (error) {
    logger.error('university_update_failed', { error: String(error), slug })
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 },
    )
  }
}
