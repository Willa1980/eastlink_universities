import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import ForgotPasswordContent from './forgot-password-content'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Auth' })
  return {
    title: t('forgotTitle'),
    robots: { index: false, follow: false },
  }
}

export default function ForgotPasswordPage() {
  return <ForgotPasswordContent />
}
