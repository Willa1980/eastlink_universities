import { NextRequest, NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { findUserById } from '@/lib/userStore'
import {
  addCustomScholarship,
  deleteCustomScholarship,
  listCustomScholarships,
  updateCustomScholarship,
} from '@/lib/scholarshipStore'
import { logger } from '@/lib/logger'
import type { Degree, ScholarshipSource } from '@/data/scholarships'

async function isAdmin(): Promise<boolean> {
  const user = await getSessionUser(findUserById)
  return user?.role === 'admin'
}

function toNumber(value: unknown, fallback: number): number {
  const n = Number(value)
  return isNaN(n) ? fallback : n
}

export async function GET() {
  const rows = await listCustomScholarships()
  return NextResponse.json({ scholarships: rows })
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const body = await req.json()
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const provider = typeof body.provider === 'string' ? body.provider.trim() : ''
    const amount = typeof body.amount === 'string' ? body.amount.trim() : ''
    const country = typeof body.country === 'string' ? body.country.trim() : ''
    const deadline = typeof body.deadline === 'string' ? body.deadline.trim() : ''
    const description = typeof body.description === 'string' ? body.description.trim() : ''
    const eligibility = typeof body.eligibility === 'string' ? body.eligibility.trim() : ''
    const applyLink = typeof body.applyLink === 'string' ? body.applyLink.trim() : '#'
    const gpaMin = typeof body.gpaMin === 'string' ? body.gpaMin.trim() : '3.0'
    const degree = Array.isArray(body.degree)
      ? body.degree.filter((d: unknown): d is Degree => typeof d === 'string' && ['Bachelor', 'Master', 'PhD', 'Diploma', 'Professional'].includes(d))
      : (['Bachelor'] as Degree[])
    const funding = body.funding === 'Fully-funded' ? 'Fully-funded' : 'Partial'
    const source = body.source === 'Government' || body.source === 'University' || body.source === 'NGO' ? body.source : 'International'
    const deadlineDate = typeof body.deadlineDate === 'string' ? body.deadlineDate : `${new Date().getFullYear() + 1}-12-31`

    if (!name || !provider || !amount) {
      return NextResponse.json({ error: 'Name, provider and amount are required.' }, { status: 400 })
    }

    const record: StoredScholarshipInput = {
      id: `sch-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      provider,
      amount,
      amountUSD: toNumber(body.amountUSD, 0),
      funding,
      source,
      country,
      degree,
      gpaMin,
      deadline,
      deadlineDate,
      description,
      eligibility: eligibility || 'See provider for full eligibility details.',
      applyLink,
      custom: true,
    }
    await addCustomScholarship(record)
    logger.info('scholarship_created', { id: record.id, name })
    return NextResponse.json({ ok: true, scholarship: record })
  } catch (error) {
    logger.error('scholarship_create_failed', { error: String(error) })
    return NextResponse.json({ error: 'Could not create scholarship.' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const body = await req.json()
    const id = typeof body.id === 'string' ? body.id : ''
    if (!id) return NextResponse.json({ error: 'Scholarship id required.' }, { status: 400 })
    const ok = await updateCustomScholarship(id, body.patch ?? {})
    return NextResponse.json({ ok })
  } catch {
    return NextResponse.json({ error: 'Could not update scholarship.' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id') ?? ''
    if (!id) return NextResponse.json({ error: 'Scholarship id required.' }, { status: 400 })
    const ok = await deleteCustomScholarship(id)
    return NextResponse.json({ ok })
  } catch {
    return NextResponse.json({ error: 'Could not delete scholarship.' }, { status: 500 })
  }
}

interface StoredScholarshipInput {
  id: string
  name: string
  provider: string
  amount: string
  amountUSD: number
  funding: 'Fully-funded' | 'Partial'
  source: ScholarshipSource
  country: string
  degree: Degree[]
  gpaMin: string
  deadline: string
  deadlineDate: string
  description: string
  eligibility: string
  applyLink: string
  custom: true
}
