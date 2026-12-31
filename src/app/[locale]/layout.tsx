import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import { NextIntlClientProvider, hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { SessionProvider } from 'next-auth/react'
import { routing } from '@/i18n/routing'
import { dataDict } from '@/lib/dataI18n'
import { DataI18nProvider } from '@/components/DataI18nProvider'
import SettingsApplier from '@/components/SettingsApplier'
import SessionSync from '@/components/SessionSync'
import '../globals.css'

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#003366',
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Metadata' })

  return {
    title: t('title'),
    description: t('description'),
    applicationName: 'East African Universities',
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
    openGraph: {
      title: t('title'),
      description: t('description'),
      siteName: 'East African Universities',
      locale: locale === 'ar' ? 'ar_EG' : locale === 'fr' ? 'fr_FR' : locale === 'sw' ? 'sw_KE' : 'en_US',
      type: 'website',
      images: [
        {
          url: '/og-image.png',
          width: 1200,
          height: 630,
          alt: 'East African Universities',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('title'),
      description: t('description'),
      images: ['/og-image.png'],
    },
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(
        routing.locales.map((l) => [l, `/${l}`]),
      ),
    },
    appleWebApp: {
      capable: true,
      title: 'EAU',
      statusBarStyle: 'default',
    },
    icons: {
      icon: [
        { url: '/icon.svg', type: 'image/svg+xml' },
        { url: '/icon.png', type: 'image/png', sizes: '192x192' },
      ],
      shortcut: '/favicon.ico',
      apple: [{ url: '/icon.png', type: 'image/png' }],
    },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode
  params: Promise<{ locale: string }>
}>) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()

  setRequestLocale(locale)

  const dict = dataDict(locale)

  return (
    <SessionProvider>
      <NextIntlClientProvider>
        <DataI18nProvider dict={dict}>
          {children}
          <SettingsApplier />
          <SessionSync />
        </DataI18nProvider>
      </NextIntlClientProvider>
    </SessionProvider>
  )
}
