import { NextRequest, NextResponse } from 'next/server'
import { enforceRateLimit, RATE_LIMITS } from '@/lib/apiSecurity'
import {
  universityClaimStore,
  findClaimBySlug,
  findClaimByEmail,
  type UniversityClaim,
} from '@/lib/universityStore'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  const blocked = enforceRateLimit(req, RATE_LIMITS.contact)
  if (blocked) return blocked

  try {
    const body = await req.json()
    const slug = typeof body.slug === 'string' ? body.slug.trim() : ''
    const universityName = typeof body.universityName === 'string' ? body.universityName.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const contactName = typeof body.contactName === 'string' ? body.contactName.trim() : ''
    const contactPhone = typeof body.contactPhone === 'string' ? body.contactPhone.trim() : ''
    const position = typeof body.position === 'string' ? body.position.trim() : ''

    if (!slug || !universityName || !email || !contactName) {
      return NextResponse.json(
        { error: 'Please complete all required fields.' },
        { status: 400 },
      )
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }

    // Prevent duplicate claims
    const existingBySlug = await findClaimBySlug(slug)
    if (existingBySlug) {
      return NextResponse.json(
        { error: 'This university has already been claimed.', claimId: existingBySlug.id },
        { status: 409 },
      )
    }
    const existingByEmail = await findClaimByEmail(email)
    if (existingByEmail) {
      return NextResponse.json(
        { error: 'An account with this email already has a claim.', claimId: existingByEmail.id },
        { status: 409 },
      )
    }

    const now = new Date().toISOString()
    const claim: UniversityClaim = {
      id: `UC-${Date.now()}`,
      slug,
      universityName,
      email,
      contactName,
      contactPhone: contactPhone || undefined,
      position: position || undefined,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    }

    await universityClaimStore.add(claim)
    logger.info('university_claim_submitted', { id: claim.id, slug, email })

    return NextResponse.json({
      ok: true,
      claimId: claim.id,
      message: 'Your claim has been submitted and is pending verification.',
    })
  } catch (error) {
    logger.error('university_claim_failed', { error: String(error) })
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 },
    )
  }
}

export async function GET() {
  try {
    const list = await universityClaimStore.list()
    return NextResponse.json({ claims: list })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to load claims.' },
      { status: 500 },
    )
  }
}
