import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { visaCountries, getVisaCountry } from '@/data/visa'
import VisaCountryContent from './visa-country-content'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const visa = getVisaCountry(slug)
  if (!visa) return { title: 'Visa Guide Not Found' }
  return {
    title: `Student Visa Guide — ${visa.name} | EastLink`,
    description: `Student visa requirements, documents, fees, processing time, renewal and immigration contacts for ${visa.name}.`,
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
