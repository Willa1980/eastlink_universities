import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { getSessionUser } from '@/lib/auth'
import { findUserById } from '@/lib/userStore'
import UniversityAdminContent from './university-admin-content'

export const metadata: Metadata = {
  title: 'University Admin | East African Universities',
  description: 'Manage applications, programs and deadlines for your institution.',
}

export default async function UniversityAdminPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login?next=/university-admin')
  const user = await getSessionUser(findUserById)
  if (!user) redirect('/login?next=/university-admin')
  if (user.role !== 'university_admin' && user.role !== 'admin') redirect('/dashboard')
  if (user.role === 'university_admin' && !(user as { universityId?: string }).universityId) redirect('/dashboard')
  return <UniversityAdminContent />
}
