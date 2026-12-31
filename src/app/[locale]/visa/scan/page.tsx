import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Layout from '@/components/Layout'
import VisaDocumentScanner from '@/components/VisaDocumentScanner'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'VisaScan' })
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  }
}

export default function VisaScanPage() {
  return (
    <Layout>
      <VisaDocumentScanner />
    </Layout>
  )
}