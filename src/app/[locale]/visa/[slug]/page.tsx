import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { visaCountries, getVisaCountry } from '@/data/visa'
import VisaCountryContent from './visa-country-content'
import { getTranslations } from 'next-intl/server'

export async function generateMetadata({ params }: { params: Promise<{ slug: string; locale: string }> }): Promise<Metadata> {
  const { slug, locale } = await params
  const t = await getTranslations({ locale, namespace: 'VisaCountry' })
  const visa = getVisaCountry(slug)
  if (!visa) return { title: t('meta.notFound') }
  return {
    title: t('meta.title', { name: visa.name }),
    description: t('meta.description', { name: visa.name }),
  }
}

export function generateStaticParams() {
  return visaCountries.map((c) => ({ slug: c.slug }))
}

export default async function VisaCountryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const visa = getVisaCountry(slug)
  if (!visa) notFound()
  return <VisaCountryContent slug={slug} />
}
