import { NextRequest, NextResponse } from 'next/server'
import { getApiUser, isAdminUser } from '@/lib/apiAuth'
import { universityUpdateStore } from '@/lib/universityStore'
import { logger } from '@/lib/logger'

/**
 * GET /api/admin/university-updates — list pending updates (admin only)
 * PUT /api/admin/university-updates — approve/reject an update (admin only)
 */
export async function GET() {
  const user = await getApiUser()
  if (!user || !isAdminUser(user)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const list = await universityUpdateStore.list()
  return NextResponse.json({ updates: list })
}

export async function PUT(req: NextRequest) {
  const user = await getApiUser()
  if (!user || !isAdminUser(user)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const updateId = typeof body.updateId === 'string' ? body.updateId : ''
    const status = body.status === 'applied' || body.status === 'rejected' ? body.status : null
    const adminNote = typeof body.adminNote === 'string' ? body.adminNote : ''

    if (!updateId || !status) {
      return NextResponse.json({ error: 'Missing updateId or status' }, { status: 400 })
    }

    const update = await universityUpdateStore.get(updateId)
    if (!update) {
      return NextResponse.json({ error: 'Update not found' }, { status: 404 })
    }

    await universityUpdateStore.update(updateId, {
      status,
      reviewedAt: new Date().toISOString(),
      reviewedBy: user.id,
      adminNote: adminNote || undefined,
    })

    logger.info('university_update_reviewed', {
      updateId,
      slug: update.slug,
      field: update.field,
      status,
      reviewedBy: user.id,
    })

    return NextResponse.json({ ok: true, message: `Update ${status}.` })
  } catch (error) {
    logger.error('university_update_review_failed', { error: String(error) })
    return NextResponse.json({ error: 'Failed to review update.' }, { status: 500 })
  }
}
