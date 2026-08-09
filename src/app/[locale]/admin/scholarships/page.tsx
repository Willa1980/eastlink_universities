import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getSessionUser } from '@/lib/auth'
import { ensureAdmin, findUserById } from '@/lib/userStore'
import Layout from '@/components/Layout'
import ScholarshipsContent from './scholarships-content'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Manage Scholarships | EastLink Admin',
  description: 'Create, edit and remove scholarships on the EastLink platform.',
  robots: { index: false, follow: false },
}

export default async function AdminScholarshipsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  await ensureAdmin()
  const user = await getSessionUser(findUserById)
  if (!user || user.role !== 'admin') {
    redirect(`/${locale}/login?next=/${locale}/admin/scholarships`)
  }
  return (
    <Layout activeNav="explore">
      <ScholarshipsContent />
    </Layout>
  )
}
