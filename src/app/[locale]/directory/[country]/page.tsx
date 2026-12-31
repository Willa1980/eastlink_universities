import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { slugToCountry, getUniversitiesByCountry } from '@/data/universities'
import { countryKey } from '@/i18n/countries'
import CountryDirectoryContent from './country-content'

export async function generateMetadata({ params }: { params: Promise<{ locale: string; country: string }> }): Promise<Metadata> {
  const { locale, country } = await params
  const t = await getTranslations({ locale, namespace: 'Directory' })
  const name = slugToCountry[country]
  if (!name) return { title: t('metaTitle') }
  const key = countryKey(name)
  const localized = key ? (await getTranslations({ locale, namespace: 'Countries' }))(key) : name
  const count = getUniversitiesByCountry(name).length
  return {
    title: t('countryMetaTitle', { country: localized, count }),
    description: t('countryMetaDescription', { country: localized }),
    alternates: { canonical: `/directory/${country}` },
  }
}

export default async function CountryDirectoryPage({ params }: { params: Promise<{ locale: string; country: string }> }) {
  const { country } = await params
  const name = slugToCountry[country]
  if (!name) notFound()
  return <CountryDirectoryContent country={name} />
}
