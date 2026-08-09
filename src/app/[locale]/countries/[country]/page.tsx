import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { countries, slugToCountry } from '@/data/universities'
import CountryContent from './country-content'

export async function generateMetadata({ params }: { params: Promise<{ country: string }> }): Promise<Metadata> {
  const { country } = await params
  const name = slugToCountry[country]
  if (!name) return { title: 'Country Not Found' }
  return {
    title: `Universities in ${name} | EastLink University Finder`,
    description: `Discover universities in ${name} — programs, tuition, ratings and application guidance across East Africa.`,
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
