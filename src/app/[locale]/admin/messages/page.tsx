import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { getSessionUser } from '@/lib/auth'
import { ensureAdmin, findUserById } from '@/lib/userStore'
import AdminMessagesContent from './AdminMessagesContent'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Admin' })
  return {
    title: `${t('title')} — Messages`,
    description: 'Staff inbox for student conversations',
    robots: { index: false, follow: false },
  }
}

export default async function AdminMessagesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  await ensureAdmin()
  const user = await getSessionUser(findUserById)
  if (!user || user.role !== 'admin') {
    redirect(`/${locale}/login?next=/${locale}/admin/messages`)
  }
  return <AdminMessagesContent adminUser={user} />
}
