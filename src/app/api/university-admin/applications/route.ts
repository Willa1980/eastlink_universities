import { NextRequest, NextResponse } from 'next/server'
import { getApiUser, canManageUniversity } from '@/lib/apiAuth'
import { getApplication, listApplications, updateApplication, addApplicationComment } from '@/lib/leads'

function scope(apps: any[], user: any) {
  if (user.role === 'admin') return apps
  if (user.role === 'university_admin' && user.universityId) {
    return apps.filter((a) => a.universityId === user.universityId)
  }
  return []
}

export async function GET(req: NextRequest) {
  const user = await getApiUser()
  if (!user || (user.role !== 'admin' && user.role !== 'university_admin')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const all = await listApplications()
  return NextResponse.json({ applications: scope(all, user) })
}

export async function PATCH(req: NextRequest) {
  const user = await getApiUser()
  if (!user || (user.role !== 'admin' && user.role !== 'university_admin')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const body = await req.json()
  const id = typeof body.id === 'string' ? body.id : null
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  const app = await getApplication(id)
  if (!app) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (!canManageUniversity(user, app.universityId)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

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
