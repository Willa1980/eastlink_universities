import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import ResetPasswordContent from './reset-password-content'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Auth' })
  return {
    title: t('resetTitle'),
    robots: { index: false, follow: false },
  }
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token } = await searchParams
  return <ResetPasswordContent token={token} />
}
