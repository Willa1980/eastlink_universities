import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { findUserById, getStoredUserById } from '@/lib/userStore'

export async function GET() {
  const user = await getSessionUser(findUserById)
  if (!user) return NextResponse.json({ user: null })
  const stored = await getStoredUserById(user.id)
  return NextResponse.json({ user: { ...user, hasPassword: Boolean(stored?.passwordHash) } })
}
