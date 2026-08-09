import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getSessionUser } from '@/lib/auth'
import { ensureAdmin, findUserById, listUsers } from '@/lib/userStore'
import { listApplications, listContactMessages } from '@/lib/leads'
import AdminContent from './admin-content'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Admin | EastLink University Finder',
  description: 'EastLink back-office — applications, contact messages and users.',
  robots: { index: false, follow: false },
}

export default async function AdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  await ensureAdmin()
  const user = await getSessionUser(findUserById)
  if (!user || user.role !== 'admin') {
    redirect(`/${locale}/login?next=/${locale}/admin`)
  }
  const [applications, messages, users] = await Promise.all([
    listApplications(),
    listContactMessages(),
    listUsers(),
  ])
  return <AdminContent user={user} applications={applications} messages={messages} users={users} />
}
