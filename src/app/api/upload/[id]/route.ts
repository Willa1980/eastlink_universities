import { NextRequest, NextResponse } from 'next/server'
import { getUploadBuffer } from '@/lib/uploadStore'
import { getApiUser } from '@/lib/apiAuth'
import { listApplications } from '@/lib/leads'

export const runtime = 'nodejs'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getApiUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const result = await getUploadBuffer(id)
  if (!result) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Allow admin/university admin, or student who owns an application containing this document
  if (user.role === 'admin' || (user as any).role === 'university_admin') {
    // ok
  } else {
    const apps = await listApplications()
    const owns = apps.some((a) => a.email?.toLowerCase() === user.email.toLowerCase() && Array.isArray(a.documents) && a.documents.includes(id))
    if (!owns) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { meta, buffer } = result
  const buf = buffer
  return new NextResponse(buf as any, {
    status: 200,
    headers: {
      'Content-Type': meta.mimeType,
      'Content-Disposition': `inline; filename="${encodeURIComponent(meta.originalName)}"`,
      'Content-Length': String(buffer.length),
    },
  })
}
