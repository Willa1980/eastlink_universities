import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { getTranslations } from 'next-intl/server'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'ContactPage' })
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  }
}

export default function ContactLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}