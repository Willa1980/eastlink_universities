import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/apiAuth'
import { listUsers, setUserRole, deleteUser } from '@/lib/userStore'
import { enforceRateLimit, RATE_LIMITS } from '@/lib/apiSecurity'
import { logger } from '@/lib/logger'

export async function GET() {
  const admin = await requireAdmin()
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const users = await listUsers()
  return NextResponse.json({ users })
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin()
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const blocked = enforceRateLimit(req, RATE_LIMITS.general)
  if (blocked) return blocked
  try {
    const body = await req.json()
    const id = String(body.id || '').trim()
    const role = body.role === 'admin' ? 'admin' : body.role === 'university_admin' ? 'university_admin' : body.role === 'student' ? 'student' : null
    if (!id || !role) {
      return NextResponse.json({ error: 'A user id and a valid role are required.' }, { status: 400 })
    }
    if (id === admin.id && role !== 'admin') {
      return NextResponse.json({ error: 'You cannot remove your own admin role.' }, { status: 400 })
    }
    const universityId = typeof body.universityId === 'string' ? body.universityId.trim() || undefined : undefined
    if (role === 'university_admin' && !universityId) {
      return NextResponse.json({ error: 'University is required for university admin.' }, { status: 400 })
    }
    const updated = await setUserRole(id, role, universityId)
    if (!updated) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 })
    }
    logger.info('admin_user_role_changed', { by: admin.id, id, role })
    return NextResponse.json({ ok: true, id, role, universityId })
  } catch (error) {
    logger.error('admin_user_role_error', { error: String(error) })
    return NextResponse.json({ error: 'Could not update the user.' }, { status: 500 })
  }
}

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
      return NextResponse.json({ error: 'A user id is required.' }, { status: 400 })
    }
    if (id === admin.id) {
      return NextResponse.json({ error: 'You cannot delete your own account.' }, { status: 400 })
    }
    const removed = await deleteUser(id)
    if (!removed) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 })
    }
    logger.info('admin_user_deleted', { by: admin.id, id })
    return NextResponse.json({ ok: true, id })
  } catch (error) {
    logger.error('admin_user_delete_error', { error: String(error) })
    return NextResponse.json({ error: 'Could not delete the user.' }, { status: 500 })
  }
}
