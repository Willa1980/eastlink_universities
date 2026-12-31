import type { Metadata } from 'next'
import Layout from '@/components/Layout'
import PrepareContent from './prepare-content'
import { getTranslations } from 'next-intl/server'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Prepare' })
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  }
}

export default function PreparePage() {
  return (
    <Layout>
      <PrepareContent />
    </Layout>
  )
}