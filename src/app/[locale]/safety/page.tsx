import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Layout from '@/components/Layout'
import SafetyContent from './safety-content'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Safety')
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  }
}

export default function SafetyPage() {
  return (
    <Layout>
      <SafetyContent />
    </Layout>
  )
}
