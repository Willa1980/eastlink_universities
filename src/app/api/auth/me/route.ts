import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { findUserById } from '@/lib/userStore'

export async function GET() {
  const user = await getSessionUser(findUserById)
  return NextResponse.json({ user })
}
