import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import LoginContent from './login-content'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Auth' })
  return {
    title: t('loginMetaTitle'),
    description: t('loginMetaDescription'),
    robots: { index: false, follow: true },
  }
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const { next } = await searchParams
  const enabledProviders = [
    process.env.AUTH_GOOGLE_ID ? 'google' : null,
    process.env.AUTH_FACEBOOK_ID ? 'facebook' : null,
    process.env.AUTH_LINKEDIN_ID ? 'linkedin' : null,
  ].filter((p): p is string => Boolean(p))
  return <LoginContent next={next} providers={enabledProviders} />
}