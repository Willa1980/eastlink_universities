export interface CurrencyInfo {
  code: string
  name: string
  symbol: string
  rateToUSD: number
}

export const currencies: Record<string, CurrencyInfo> = {
  USD: { code: 'USD', name: 'US Dollar', symbol: '$', rateToUSD: 1 },
  KES: { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh', rateToUSD: 130 },
  TZS: { code: 'TZS', name: 'Tanzanian Shilling', symbol: 'TSh', rateToUSD: 2650 },
  UGX: { code: 'UGX', name: 'Ugandan Shilling', symbol: 'UGX', rateToUSD: 3850 },
  RWF: { code: 'RWF', name: 'Rwandan Franc', symbol: 'FRW', rateToUSD: 1350 },
  BIF: { code: 'BIF', name: 'Burundian Franc', symbol: 'Fbu', rateToUSD: 2900 },
  ETB: { code: 'ETB', name: 'Ethiopian Birr', symbol: 'Br', rateToUSD: 130 },
  SOS: { code: 'SOS', name: 'Somali Shilling', symbol: 'S', rateToUSD: 570 },
  SSP: { code: 'SSP', name: 'South Sudanese Pound', symbol: 'SSP', rateToUSD: 1300 },
  CDF: { code: 'CDF', name: 'Congolese Franc', symbol: 'FC', rateToUSD: 2800 },
  DJF: { code: 'DJF', name: 'Djiboutian Franc', symbol: 'Fdj', rateToUSD: 178 },
  ERN: { code: 'ERN', name: 'Eritrean Nakfa', symbol: 'Nfk', rateToUSD: 15 },
  XAF: { code: 'XAF', name: 'Central African CFA Franc', symbol: 'FCFA', rateToUSD: 600 },
  EUR: { code: 'EUR', name: 'Euro', symbol: '€', rateToUSD: 0.92 },
  GBP: { code: 'GBP', name: 'British Pound', symbol: '£', rateToUSD: 0.78 },
}

export function currencyForCountry(country: string): string {
  const map: Record<string, string> = {
    Kenya: 'KES',
    Tanzania: 'TZS',
    Uganda: 'UGX',
    Rwanda: 'RWF',
    Burundi: 'BIF',
    Ethiopia: 'ETB',
    Somalia: 'SOS',
    'South Sudan': 'SSP',
    'DR Congo': 'CDF',
    'Dem. Rep. of the Congo': 'CDF',
    Djibouti: 'DJF',
    Eritrea: 'ERN',
    'Central African Republic': 'XAF',
  }
  return map[country] ?? 'USD'
}

export function convert(amount: number, from: string, to: string): number {
  const a = currencies[from]?.rateToUSD ?? 1
  const b = currencies[to]?.rateToUSD ?? 1
  return (amount / a) * b
}

export function formatMoney(amount: number, code: string, digits = 0): string {
  const info = currencies[code]
  const symbol = info?.symbol ?? ''
  const value = Math.round(amount * 100) / 100
  return `${symbol} ${value.toLocaleString(undefined, { maximumFractionDigits: digits })}`
}
