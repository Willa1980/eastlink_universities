import { NextRequest, NextResponse } from 'next/server'
import { getApiUser, canManageUniversity } from '@/lib/apiAuth'
import { universities } from '@/data/universities'

export async function GET() {
  const user = await getApiUser()
  if (!user || (user.role !== 'admin' && user.role !== 'university_admin')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let list = universities
  if (user.role === 'university_admin') {
    const uid = (user as any).universityId
    if (uid) list = universities.filter((u) => u.id === uid)
  }
  return NextResponse.json({ universities: list.map((u) => ({ id: u.id, slug: u.slug, name: u.name, programs: u.programs || [] })) })
}

export async function PATCH(req: NextRequest) {
  const user = await getApiUser()
  if (!user || (user.role !== 'admin' && user.role !== 'university_admin')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const universityId = typeof body.universityId === 'string' ? body.universityId : null
  if (!universityId) return NextResponse.json({ error: 'Missing universityId' }, { status: 400 })
  if (!canManageUniversity(user, universityId)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const uniIndex = universities.findIndex((u) => u.id === universityId)
  if (uniIndex === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const program = body.program
  if (!program?.name) return NextResponse.json({ error: 'Missing program name' }, { status: 400 })

  const programs = Array.isArray((universities[uniIndex] as any).programs) ? [...(universities[uniIndex] as any).programs] : []
  const idx = programs.findIndex((p: any) => p.name === program.name)
  const normalized = {
    name: program.name,
    tuition: program.tuition || '',
    duration: program.duration || '',
    level: program.level || 'Undergraduate',
    intake: Array.isArray(program.intake) ? program.intake : [],
    deadline: program.deadline || '',
    applicationFee: program.applicationFee || '',
    requiredDocuments: Array.isArray(program.requiredDocuments) ? program.requiredDocuments : [],
    description: program.description || '',
  }
  if (idx >= 0) programs[idx] = normalized
  else programs.push(normalized)

  ;(universities[uniIndex] as any).programs = programs
  return NextResponse.json({ ok: true, programs })
}

export async function DELETE(req: NextRequest) {
  const user = await getApiUser()
  if (!user || (user.role !== 'admin' && user.role !== 'university_admin')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const universityId = searchParams.get('universityId')
  const name = searchParams.get('name')
  if (!universityId || !name) return NextResponse.json({ error: 'Missing params' }, { status: 400 })
  if (!canManageUniversity(user, universityId)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const uniIndex = universities.findIndex((u) => u.id === universityId)
  if (uniIndex === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const programs = Array.isArray((universities[uniIndex] as any).programs) ? (universities[uniIndex] as any).programs.filter((p: any) => p.name !== name) : []
  ;(universities[uniIndex] as any).programs = programs
  return NextResponse.json({ ok: true, programs })
}
