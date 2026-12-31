import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/apiAuth'
import { deleteContactMessage } from '@/lib/leads'
import { enforceRateLimit, RATE_LIMITS } from '@/lib/apiSecurity'
import { logger } from '@/lib/logger'

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin()
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const blocked = enforceRateLimit(req, RATE_LIMITS.general)
  if (blocked) return blocked
  try {
    const id =
      req.nextUrl.searchParams.get('id') ||
      String((await req.json().catch(() => ({}))).id || '').trim()
    if (!id) {
      return NextResponse.json({ error: 'A message id is required.' }, { status: 400 })
    }
    const removed = await deleteContactMessage(id)
    if (!removed) {
      return NextResponse.json({ error: 'Message not found.' }, { status: 404 })
    }
    logger.info('admin_contact_deleted', { by: admin.id, id })
    return NextResponse.json({ ok: true, id })
  } catch (error) {
    logger.error('admin_contact_delete_error', { error: String(error) })
    return NextResponse.json({ error: 'Could not delete the message.' }, { status: 500 })
  }
}
