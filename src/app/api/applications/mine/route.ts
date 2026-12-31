import { NextResponse } from 'next/server'
import { getApiUser } from '@/lib/apiAuth'
import { listApplications } from '@/lib/leads'

export async function GET() {
  const user = await getApiUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const all = await listApplications()
  const mine = all.filter((a) => a.email?.toLowerCase() === user.email.toLowerCase())
  return NextResponse.json({ applications: mine })
}
