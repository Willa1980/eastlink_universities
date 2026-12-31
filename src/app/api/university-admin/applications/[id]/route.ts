import { NextRequest, NextResponse } from 'next/server'
import { getApiUser, canManageUniversity } from '@/lib/apiAuth'
import { getApplication, updateApplication, addApplicationComment } from '@/lib/leads'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getApiUser()
  if (!user || (user.role !== 'admin' && user.role !== 'university_admin')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { id } = await params
  const app = await getApplication(id)
  if (!app) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (!canManageUniversity(user, app.universityId)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()

  if (body.comment?.message) {
    await addApplicationComment(id, {
      authorId: user.id,
      authorName: user.name,
      authorRole: user.role as any,
      message: String(body.comment.message).trim().slice(0, 2000),
    })
    const updated = await getApplication(id)
    return NextResponse.json({ ok: true, application: updated })
  }

  const allowed = ['submitted', 'under_review', 'shortlisted', 'interview_required', 'accepted', 'rejected', 'waitlisted', 'withdrawn']
  if (body.status && allowed.includes(body.status)) {
    await updateApplication(id, { status: body.status, reviewedBy: user.id, reviewedAt: new Date().toISOString() })
    const updated = await getApplication(id)
    return NextResponse.json({ ok: true, application: updated })
  }

  return NextResponse.json({ error: 'Nothing to update' }, { status: 400 })
}
