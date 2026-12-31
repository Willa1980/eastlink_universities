import { NextRequest, NextResponse } from 'next/server'
import { getApiUser, isAdminUser } from '@/lib/apiAuth'
import { universityClaimStore } from '@/lib/universityStore'
import { logger } from '@/lib/logger'

/**
 * GET /api/admin/university-claims — list all claims (admin only)
 * PATCH /api/admin/university-claims — approve/reject a claim (admin only)
 */
export async function GET() {
  const user = await getApiUser()
  if (!user || !isAdminUser(user)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const claims = await universityClaimStore.list()
  return NextResponse.json({ claims })
}

export async function PATCH(req: NextRequest) {
  const user = await getApiUser()
  if (!user || !isAdminUser(user)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const claimId = typeof body.claimId === 'string' ? body.claimId : ''
    const status = body.status === 'verified' || body.status === 'rejected' ? body.status : null

    if (!claimId || !status) {
      return NextResponse.json({ error: 'Missing claimId or status' }, { status: 400 })
    }

    const claim = await universityClaimStore.get(claimId)
    if (!claim) {
      return NextResponse.json({ error: 'Claim not found' }, { status: 404 })
    }

    await universityClaimStore.update(claimId, {
      status,
      verifiedAt: new Date().toISOString(),
      verifiedBy: user.id,
      updatedAt: new Date().toISOString(),
    })

    logger.info('university_claim_reviewed', {
      claimId,
      slug: claim.slug,
      status,
      reviewedBy: user.id,
    })

    return NextResponse.json({ ok: true, message: `Claim ${status}.` })
  } catch (error) {
    logger.error('university_claim_review_failed', { error: String(error) })
    return NextResponse.json({ error: 'Failed to review claim.' }, { status: 500 })
  }
}
