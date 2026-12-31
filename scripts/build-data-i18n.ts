import fs from 'node:fs'
import path from 'node:path'
import * as universities from '../src/data/universities'
import * as scholarships from '../src/data/scholarships'
import * as news from '../src/data/news'
import * as events from '../src/data/events'
import * as reviews from '../src/data/reviews'
import * as visa from '../src/data/visa'
import * as visaEligibility from '../src/data/visaEligibility'
import * as accommodations from '../src/data/accommodations'
import * as deadlines from '../src/data/deadlines'
import * as admissionRequirements from '../src/data/admissionRequirements'
import * as prepare from '../src/data/prepare'
import * as passport from '../src/data/passport'
import * as livingCosts from '../src/data/livingCosts'
import * as careerOutcomes from '../src/data/careerOutcomes'
import * as languageRequirements from '../src/data/languageRequirements'
import * as emergencyContacts from '../src/data/emergencyContacts'
import * as notifications from '../src/data/notifications'
import * as chat from '../src/data/chat'
import * as scholarshipFields from '../src/data/scholarshipFields'

const LOCALES = ['ar', 'fr', 'sw', 'rw', 'lg'] as const
type Locale = (typeof LOCALES)[number]

const mods: Record<string, unknown> = {
  universities, scholarships, news, events, reviews, visa, visaEligibility,
  accommodations, deadlines, admissionRequirements, prepare, passport,
  livingCosts, careerOutcomes, languageRequirements, emergencyContacts,
  notifications, chat, scholarshipFields,
}

const URL_RE = /^(https?:\/\/|mailto:|www\.|\/|data:)/i
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^\+?[\d\s().-]{7,}$/
const NUM_RE = /^[\d.,%$€£\s-]+$/
const IMG_RE = /\.(png|jpe?g|svg|webp|gif|ico)$/i

function translatable(s: string): boolean {
  if (!s || s.length < 2) return false
  if (URL_RE.test(s) || EMAIL_RE.test(s) || PHONE_RE.test(s) || NUM_RE.test(s) || IMG_RE.test(s)) return false
  if (!/[A-Za-z]{2,}/.test(s)) return false
  if (!/\s/.test(s) && s === s.toLowerCase() && /^[a-z][a-z0-9_-]*$/.test(s)) return false
  if (/\b(ksh|usd|eur|kes|ugx|tzs|rwf|etb)\b/i.test(s) && s.length < 24) return false
  return true
}

const all = new Set<string>()
function walk(v: unknown): void {
  if (typeof v === 'string') { if (translatable(v)) all.add(v); return }
  if (Array.isArray(v)) { for (const x of v) walk(x); return }
  if (v && typeof v === 'object') { for (const x of Object.values(v as Record<string, unknown>)) walk(x) }
}
for (const m of Object.values(mods)) walk(m)
const MAX = Number(process.env.MAX || 0)
const strings = MAX > 0 ? [...all].slice(0, MAX) : [...all]

const cacheDir = path.join(process.cwd(), 'scripts', '.cache')
fs.mkdirSync(cacheDir, { recursive: true })
const cacheFile = path.join(cacheDir, 'data-i18n.json')
type Cache = Record<string, Record<string, string>>
const cache: Cache = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, 'utf8')) : {}

const ENDPOINT = 'https://clients5.google.com/translate_a/t?client=dict-chrome-ex'
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function translateBatch(locale: Locale, batch: string[], attempt = 0): Promise<string[]> {
  const body = new URLSearchParams()
  body.set('client', 'dict-chrome-ex')
  body.set('sl', 'en')
  body.set('tl', locale)
  for (const s of batch) body.append('q', s)
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'Mozilla/5.0' },
      body: body.toString(),
    })
    if (!res.ok) throw new Error('status ' + res.status)
    const data = (await res.json()) as unknown
    const out: string[] = Array.isArray(data)
      ? data.map((d) => (Array.isArray(d) ? d.join('') : String(d)))
      : []
    if (out.length !== batch.length) throw new Error(`length ${out.length} != ${batch.length}`)
    return out
  } catch (e) {
    if (attempt >= 5) throw e
    await sleep(800 * (attempt + 1))
    return translateBatch(locale, batch, attempt + 1)
  }
}

function makeBatches(items: string[]): string[][] {
  const batches: string[][] = []
  let cur: string[] = []
  let curLen = 0
  for (const s of items) {
    if (cur.length >= 25 || curLen + s.length > 1800) {
      if (cur.length) batches.push(cur)
      cur = []
      curLen = 0
    }
    cur.push(s)
    curLen += s.length
  }
  if (cur.length) batches.push(cur)
  return batches
}

async function main() {
  for (const locale of LOCALES) {
    const done = cache[locale] ?? (cache[locale] = {})
    const todo = strings.filter((s) => !(s in done))
    const batches = makeBatches(todo)
    process.stdout.write(`\n[${locale}] todo=${todo.length} batches=${batches.length}\n`)
    let i = 0
    for (const batch of batches) {
      const out = await translateBatch(locale, batch)
      batch.forEach((s, k) => { done[s] = out[k] })
      i++
      if (i % 20 === 0 || i === batches.length) {
        fs.writeFileSync(cacheFile, JSON.stringify(cache, null, 1))
        process.stdout.write(`  ${locale} ${i}/${batches.length}\n`)
      }
      await sleep(120)
    }
    fs.writeFileSync(cacheFile, JSON.stringify(cache, null, 1))
  }

  const outDir = path.join(process.cwd(), 'src', 'data', 'i18n')
  if (MAX > 0) {
    process.stdout.write('MAX set — skipping final output files\n')
    return
  }
  fs.mkdirSync(outDir, { recursive: true })
  for (const locale of LOCALES) {
    const map = cache[locale]
    const clean: Record<string, string> = {}
    for (const s of strings) if (map[s] && map[s] !== s) clean[s] = map[s]
    fs.writeFileSync(path.join(outDir, `${locale}.json`), JSON.stringify(clean, null, 0))
    process.stdout.write(`wrote src/data/i18n/${locale}.json (${Object.keys(clean).length})\n`)
  }
  process.stdout.write(`total unique strings: ${strings.length}\n`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
