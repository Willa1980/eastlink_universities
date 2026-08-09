export const countryFlags: Record<string, string> = {
  Uganda: '🇺🇬',
  Kenya: '🇰🇪',
  Tanzania: '🇹🇿',
  Rwanda: '🇷🇼',
  Burundi: '🇧🇮',
  'South Sudan': '🇸🇸',
  'S. Sudan': '🇸🇸',
  'DR Congo': '🇨🇩',
  'DRC': '🇨🇩',
  'Democratic Republic of the Congo': '🇨🇩',
  Ethiopia: '🇪🇹',
  Somalia: '🇸🇴',
  Multiple: '🌍',
}

export function flagForCountry(country: string): string {
  return countryFlags[country] ?? '🌍'
}
