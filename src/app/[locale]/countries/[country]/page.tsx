import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { countries, slugToCountry } from '@/data/universities'
import CountryContent from './country-content'
import { getTranslations } from 'next-intl/server'

export async function generateMetadata({ params }: { params: Promise<{ country: string; locale: string }> }): Promise<Metadata> {
  const { country, locale } = await params
  const t = await getTranslations({ locale, namespace: 'Country' })
  const name = slugToCountry[country]
  if (!name) return { title: t('meta.notFound') }
  return {
    title: t('meta.title', { name }),
    description: t('meta.description', { name }),
  }
}

export function generateStaticParams() {
  return countries.map((c) => ({ country: c.slug }))
}

export default async function CountryPage({ params }: { params: Promise<{ country: string }> }) {
  const { country } = await params
  const match = countries.some((c) => c.slug === country)
  if (!match) notFound()
  return <CountryContent slug={country} />
}