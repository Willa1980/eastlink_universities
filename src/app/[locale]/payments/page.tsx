import { Suspense } from 'react'
import type { Metadata } from 'next'
import Layout from '@/components/Layout'
import PaymentsContent from './payments-content'
import { getTranslations } from 'next-intl/server'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Payments' })
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  }
}

export default function PaymentsPage() {
  return (
    <Layout>
      <Suspense fallback={null}>
        <PaymentsContent />
      </Suspense>
    </Layout>
  )
}