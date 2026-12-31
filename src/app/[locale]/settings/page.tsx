import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Layout from '@/components/Layout'
import SettingsContent from './settings-content'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Settings' })
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  }
}

export default function SettingsPage() {
  return (
    <Layout>
      <SettingsContent />
    </Layout>
  )
}