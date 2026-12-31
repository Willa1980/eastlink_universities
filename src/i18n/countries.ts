import { countries } from '@/data/universities'

export const COUNTRY_KEYS: Record<string, string> = Object.fromEntries(
  countries.map((c) => [c.name, c.slug]),
) as Record<string, string>

export function countryKey(name: string): string | undefined {
  return COUNTRY_KEYS[name]
}
