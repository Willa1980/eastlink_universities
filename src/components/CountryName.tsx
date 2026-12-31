'use client'

import { useTranslations } from 'next-intl'
import { countryKey } from '@/i18n/countries'

interface CountryNameProps {
  country: string
}

export default function CountryName({ country }: CountryNameProps) {
  const t = useTranslations('Countries')
  const key = countryKey(country)
  return <>{key ? t(key) : country}</>
}
