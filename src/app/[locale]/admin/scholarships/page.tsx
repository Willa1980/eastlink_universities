import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getSessionUser } from '@/lib/auth'
import { ensureAdmin, findUserById } from '@/lib/userStore'
import Layout from '@/components/Layout'
import ScholarshipsContent from './scholarships-content'
import { getTranslations } from 'next-intl/server'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'AdminScholarships' })
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    robots: { index: false, follow: false },
  }
}

export default async function AdminScholarshipsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  await ensureAdmin()
  const user = await getSessionUser(findUserById)
  if (!user || user.role !== 'admin') {
    redirect(`/${locale}/login?next=/${locale}/admin/scholarships`)
  }
  return (
    <Layout>
      <ScholarshipsContent />
    </Layout>
  )
}