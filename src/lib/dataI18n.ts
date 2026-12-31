import ar from '@/data/i18n/ar.json'
import fr from '@/data/i18n/fr.json'
import sw from '@/data/i18n/sw.json'
import rw from '@/data/i18n/rw.json'
import lg from '@/data/i18n/lg.json'

export type DataDict = Record<string, string>

const DICTS: Record<string, DataDict> = {
  ar: ar as DataDict,
  fr: fr as DataDict,
  sw: sw as DataDict,
  rw: rw as DataDict,
  lg: lg as DataDict,
}

export function dataDict(locale: string): DataDict {
  return DICTS[locale] ?? {}
}

export function dataTr(locale: string): (s?: string | null) => string {
  const dict = dataDict(locale)
  return (s?: string | null) => (s == null ? '' : dict[s] ?? s)
}
