export interface LivingCost {
  city: string
  country: string
  monthlyLiving: number
  monthlyRentMin: number
  monthlyRentMax: number
  note?: string
}

export const livingCosts: LivingCost[] = [
  { city: 'Nairobi', country: 'Kenya', monthlyLiving: 350, monthlyRentMin: 90, monthlyRentMax: 250, note: 'Covers food, transport, utilities and misc — excl. rent.' },
  { city: 'Mombasa', country: 'Kenya', monthlyLiving: 300, monthlyRentMin: 80, monthlyRentMax: 200 },
  { city: 'Kisumu', country: 'Kenya', monthlyLiving: 280, monthlyRentMin: 70, monthlyRentMax: 180 },
  { city: 'Eldoret', country: 'Kenya', monthlyLiving: 260, monthlyRentMin: 70, monthlyRentMax: 170 },
  { city: 'Kampala', country: 'Uganda', monthlyLiving: 280, monthlyRentMin: 80, monthlyRentMax: 200 },
  { city: 'Entebbe', country: 'Uganda', monthlyLiving: 270, monthlyRentMin: 90, monthlyRentMax: 220 },
  { city: 'Jinja', country: 'Uganda', monthlyLiving: 240, monthlyRentMin: 70, monthlyRentMax: 160 },
  { city: 'Mbarara', country: 'Uganda', monthlyLiving: 230, monthlyRentMin: 60, monthlyRentMax: 150 },
  { city: 'Gulu', country: 'Uganda', monthlyLiving: 220, monthlyRentMin: 60, monthlyRentMax: 140 },
  { city: 'Dar es Salaam', country: 'Tanzania', monthlyLiving: 300, monthlyRentMin: 90, monthlyRentMax: 250 },
  { city: 'Arusha', country: 'Tanzania', monthlyLiving: 260, monthlyRentMin: 80, monthlyRentMax: 200 },
  { city: 'Dodoma', country: 'Tanzania', monthlyLiving: 240, monthlyRentMin: 70, monthlyRentMax: 170 },
  { city: 'Mwanza', country: 'Tanzania', monthlyLiving: 250, monthlyRentMin: 70, monthlyRentMax: 180 },
  { city: 'Moshi', country: 'Tanzania', monthlyLiving: 230, monthlyRentMin: 60, monthlyRentMax: 160 },
  { city: 'Kigali', country: 'Rwanda', monthlyLiving: 300, monthlyRentMin: 100, monthlyRentMax: 300 },
  { city: 'Huye', country: 'Rwanda', monthlyLiving: 240, monthlyRentMin: 60, monthlyRentMax: 150 },
  { city: 'Musanze', country: 'Rwanda', monthlyLiving: 230, monthlyRentMin: 60, monthlyRentMax: 150 },
  { city: 'Bujumbura', country: 'Burundi', monthlyLiving: 260, monthlyRentMin: 80, monthlyRentMax: 220 },
  { city: 'Gitega', country: 'Burundi', monthlyLiving: 220, monthlyRentMin: 60, monthlyRentMax: 150 },
  { city: 'Kinshasa', country: 'DR Congo', monthlyLiving: 420, monthlyRentMin: 150, monthlyRentMax: 400 },
  { city: 'Lubumbashi', country: 'DR Congo', monthlyLiving: 380, monthlyRentMin: 120, monthlyRentMax: 300 },
  { city: 'Goma', country: 'DR Congo', monthlyLiving: 350, monthlyRentMin: 110, monthlyRentMax: 280 },
  { city: 'Addis Ababa', country: 'Ethiopia', monthlyLiving: 320, monthlyRentMin: 120, monthlyRentMax: 350 },
  { city: 'Mekelle', country: 'Ethiopia', monthlyLiving: 260, monthlyRentMin: 80, monthlyRentMax: 200 },
  { city: 'Hawassa', country: 'Ethiopia', monthlyLiving: 240, monthlyRentMin: 70, monthlyRentMax: 180 },
  { city: 'Dire Dawa', country: 'Ethiopia', monthlyLiving: 230, monthlyRentMin: 70, monthlyRentMax: 170 },
  { city: 'Bahir Dar', country: 'Ethiopia', monthlyLiving: 250, monthlyRentMin: 80, monthlyRentMax: 190 },
  { city: 'Juba', country: 'South Sudan', monthlyLiving: 500, monthlyRentMin: 200, monthlyRentMax: 450 },
  { city: 'Wau', country: 'South Sudan', monthlyLiving: 420, monthlyRentMin: 150, monthlyRentMax: 350 },
  { city: 'Mogadishu', country: 'Somalia', monthlyLiving: 450, monthlyRentMin: 150, monthlyRentMax: 350 },
  { city: 'Hargeisa', country: 'Somalia', monthlyLiving: 350, monthlyRentMin: 120, monthlyRentMax: 280 },
  { city: 'Djibouti City', country: 'Djibouti', monthlyLiving: 500, monthlyRentMin: 250, monthlyRentMax: 600 },
  { city: 'Bangui', country: 'Central African Republic', monthlyLiving: 420, monthlyRentMin: 150, monthlyRentMax: 350 },
]

const countryFallback: Record<string, number> = {
  Kenya: 300,
  Uganda: 260,
  Tanzania: 280,
  Rwanda: 280,
  Burundi: 240,
  'DR Congo': 400,
  'Dem. Rep. of the Congo': 400,
  Ethiopia: 300,
  Somalia: 400,
  'South Sudan': 460,
  Djibouti: 500,
  Eritrea: 350,
  'Central African Republic': 420,
}

export function getLivingCost(city: string, country: string): LivingCost | null {
  return livingCosts.find((c) => c.city === city) ?? null
}

export function getCountryLivingCost(country: string): number {
  return countryFallback[country] ?? 320
}

export function getAverageRentForCity(city: string): { min: number; max: number } | null {
  const c = livingCosts.find((x) => x.city === city)
  return c ? { min: c.monthlyRentMin, max: c.monthlyRentMax } : null
}
