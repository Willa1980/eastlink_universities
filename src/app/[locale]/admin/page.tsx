import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { getSessionUser } from '@/lib/auth'
import { ensureAdmin, findUserById, listUsers } from '@/lib/userStore'
import { listApplications, listContactMessages } from '@/lib/leads'
import { buildUniversityContacts } from '@/lib/leadsOutbox'
import AdminContent from './admin-content'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Admin' })
  return {
    title: t('title'),
    description: t('description'),
    robots: { index: false, follow: false },
  }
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
  const contacts = buildUniversityContacts(applications.map((a) => a.universityId))
  return <AdminContent user={user} applications={applications} messages={messages} users={users} contacts={contacts} />
}
