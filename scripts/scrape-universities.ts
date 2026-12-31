/**
 * scrape-universities.ts
 * ======================
 *
 * Web scraping pipeline that collects real university data from official
 * East African university websites and merges it into the local seed data.
 *
 * Usage:
 *   npx tsx scripts/scrape-universities.ts        # Dry run (no writes)
 *   npx tsx scripts/scrape-universities.ts --write # Write merged data back
 *
 * Requires:
 *   npm install cheerio
 */

import fs from 'node:fs/promises'
import path from 'node:path'
import { load, type CheerioAPI } from 'cheerio'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ScrapeResult {
  slug: string
  name: string
  country: string
  city: string
  website?: string
  email?: string
  phone?: string
  address?: string
  tuitionUSD?: number
  tuitionLocal?: { amount: number; currency: string; label: string }
  programs?: Array<{ name: string; tuition?: string; duration?: string; level?: string }>
  accreditation?: { body: string; status: 'Accredited' | 'Provisional'; reference?: string; validUntil?: string }
  logo?: string
  image?: string
  description?: string
  founded?: number
  fields?: string[]
  facilities?: string[]
  contact?: { email?: string; phone?: string; website?: string; address?: string }
  academicCalendar?: Array<{ label: string; date: string }>
  lastVerified: string
  sourceUrl: string
  changes: string[]
}

interface UniversityWebsiteConfig {
  name: string
  slug: string
  country: string
  city: string
  baseUrl: string
  pages: {
    homepage?: string
    tuition?: string
    programs?: string
    contact?: string
    about?: string
    accreditation?: string
  }
  selectors: {
    name?: string
    logo?: string
    email?: string
    phone?: string
    address?: string
    tuition?: string
    programs?: string
    accreditation?: string
    founded?: string
  }
}

// ---------------------------------------------------------------------------
// University website configurations (official sites per country)
// ---------------------------------------------------------------------------

const UNIVERSITY_CONFIGS: UniversityWebsiteConfig[] = [
  // Kenya
  {
    name: 'University of Nairobi',
    slug: 'university-of-nairobi',
    country: 'Kenya',
    city: 'Nairobi',
    baseUrl: 'https://www.uonbi.ac.ke',
    pages: { homepage: '/', contact: '/contact-us', about: '/about-us' },
    selectors: {
      name: 'h1, .site-title, .page-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
      address: '.contact-address, .address, .location',
    },
  },
  {
    name: 'Kenyatta University',
    slug: 'kenyatta-university',
    country: 'Kenya',
    city: 'Nairobi',
    baseUrl: 'https://www.ku.ac.ke',
    pages: { homepage: '/', contact: '/contact-us', about: '/about-ku' },
    selectors: {
      name: 'h1, .site-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
    },
  },
  {
    name: 'Jomo Kenyatta University of Agriculture and Technology',
    slug: 'jomo-kenyatta-university',
    country: 'Kenya',
    city: 'Juja',
    baseUrl: 'https://www.jkuat.ac.ke',
    pages: { homepage: '/', contact: '/contact-us', about: '/about-jkuat' },
    selectors: {
      name: 'h1, .site-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
    },
  },
  {
    name: 'Moi University',
    slug: 'moi-university',
    country: 'Kenya',
    city: 'Eldoret',
    baseUrl: 'https://www.mu.ac.ke',
    pages: { homepage: '/', contact: '/contact-us', about: '/about-moi' },
    selectors: {
      name: 'h1, .site-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
    },
  },
  {
    name: 'Strathmore University',
    slug: 'strathmore-university',
    country: 'Kenya',
    city: 'Nairobi',
    baseUrl: 'https://www.strathmore.edu',
    pages: { homepage: '/', contact: '/contact', about: '/about' },
    selectors: {
      name: 'h1, .site-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
    },
  },

  // Uganda
  {
    name: 'Makerere University',
    slug: 'makerere-university',
    country: 'Uganda',
    city: 'Kampala',
    baseUrl: 'https://www.mak.ac.ug',
    pages: { homepage: '/', contact: '/contact', about: '/about' },
    selectors: {
      name: 'h1, .site-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
    },
  },
  {
    name: 'Kyambogo University',
    slug: 'kyambogo-university',
    country: 'Uganda',
    city: 'Kampala',
    baseUrl: 'https://www.kyu.ac.ug',
    pages: { homepage: '/', contact: '/contact', about: '/about' },
    selectors: {
      name: 'h1, .site-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
    },
  },
  {
    name: 'Mbarara University of Science and Technology',
    slug: 'mbarara-university',
    country: 'Uganda',
    city: 'Mbarara',
    baseUrl: 'https://www.must.ac.ug',
    pages: { homepage: '/', contact: '/contact', about: '/about' },
    selectors: {
      name: 'h1, .site-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
    },
  },

  // Tanzania
  {
    name: 'University of Dar es Salaam',
    slug: 'university-of-dar-es-salaam',
    country: 'Tanzania',
    city: 'Dar es Salaam',
    baseUrl: 'https://www.udsm.ac.tz',
    pages: { homepage: '/', contact: '/contact', about: '/about' },
    selectors: {
      name: 'h1, .site-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
    },
  },
  {
    name: 'Muhimbili University of Health and Allied Sciences',
    slug: 'muhimbili-university',
    country: 'Tanzania',
    city: 'Dar es Salaam',
    baseUrl: 'https://www.muhas.ac.tz',
    pages: { homepage: '/', contact: '/contact', about: '/about' },
    selectors: {
      name: 'h1, .site-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
    },
  },
  {
    name: 'Sokoine University of Agriculture',
    slug: 'sokoine-university',
    country: 'Tanzania',
    city: 'Morogoro',
    baseUrl: 'https://www.sua.ac.tz',
    pages: { homepage: '/', contact: '/contact', about: '/about' },
    selectors: {
      name: 'h1, .site-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
    },
  },

  // Rwanda
  {
    name: 'University of Rwanda',
    slug: 'university-of-rwanda',
    country: 'Rwanda',
    city: 'Kigali',
    baseUrl: 'https://www.ur.ac.rw',
    pages: { homepage: '/', contact: '/contact', about: '/about' },
    selectors: {
      name: 'h1, .site-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
    },
  },
  {
    name: 'University of Kigali',
    slug: 'university-of-kigali',
    country: 'Rwanda',
    city: 'Kigali',
    baseUrl: 'https://www.uok.ac.rw',
    pages: { homepage: '/', contact: '/contact', about: '/about' },
    selectors: {
      name: 'h1, .site-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
    },
  },
  {
    name: 'Adventist University of Central Africa',
    slug: 'adventist-university-of-central-africa',
    country: 'Rwanda',
    city: 'Kigali',
    baseUrl: 'https://www.auca.ac.rw',
    pages: { homepage: '/', contact: '/contact', about: '/about' },
    selectors: {
      name: 'h1, .site-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
    },
  },

  // Burundi
  {
    name: 'Université du Burundi',
    slug: 'universite-du-burundi',
    country: 'Burundi',
    city: 'Bujumbura',
    baseUrl: 'https://www.ub.edu.bi',
    pages: { homepage: '/', contact: '/contact', about: '/about' },
    selectors: {
      name: 'h1, .site-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
    },
  },
  {
    name: 'Hope Africa University',
    slug: 'hope-africa-university',
    country: 'Burundi',
    city: 'Bujumbura',
    baseUrl: 'https://hau.bi',
    pages: { homepage: '/', contact: '/contact', about: '/about' },
    selectors: {
      name: 'h1, .site-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
    },
  },

  // South Sudan
  {
    name: 'University of Juba',
    slug: 'university-of-juba',
    country: 'South Sudan',
    city: 'Juba',
    baseUrl: 'https://uoj.edu.ss',
    pages: { homepage: '/', contact: '/contact', about: '/about' },
    selectors: {
      name: 'h1, .site-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
    },
  },
  {
    name: 'John Garang Memorial University of Science and Technology',
    slug: 'john-garang-memorial-university',
    country: 'South Sudan',
    city: 'Bor',
    baseUrl: 'https://drjgmu.edu.ss',
    pages: { homepage: '/', contact: '/contact', about: '/about' },
    selectors: {
      name: 'h1, .site-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
    },
  },

  // DR Congo
  {
    name: 'University of Kinshasa',
    slug: 'university-of-kinshasa',
    country: 'DR Congo',
    city: 'Kinshasa',
    baseUrl: 'https://www.unikin.ac.cd',
    pages: { homepage: '/', contact: '/contact', about: '/about' },
    selectors: {
      name: 'h1, .site-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
    },
  },

  // Ethiopia
  {
    name: 'Addis Ababa University',
    slug: 'addis-ababa-university',
    country: 'Ethiopia',
    city: 'Addis Ababa',
    baseUrl: 'https://www.aau.edu.et',
    pages: { homepage: '/', contact: '/contact', about: '/about' },
    selectors: {
      name: 'h1, .site-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
    },
  },

  // Somalia
  {
    name: 'Mogadishu University',
    slug: 'mogadishu-university',
    country: 'Somalia',
    city: 'Mogadishu',
    baseUrl: 'https://simad.edu.so',
    pages: { homepage: '/', contact: '/contact', about: '/about' },
    selectors: {
      name: 'h1, .site-title',
      email: 'a[href^="mailto:"]',
      phone: 'a[href^="tel:"]',
    },
  },
]

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function cleanText(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

function extractEmail($: CheerioAPI, selector?: string): string | undefined {
  const sel = selector || 'a[href^="mailto:"]'
  const el = $(sel).first()
  if (el.length) {
    const href = el.attr('href') || ''
    return href.replace('mailto:', '').trim() || el.text().trim()
  }
  // Fallback: regex search in text
  const text = $.root().text()
  const match = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)
  return match ? match[0] : undefined
}

function extractPhone($: CheerioAPI, selector?: string): string | undefined {
  const sel = selector || 'a[href^="tel:"]'
  const el = $(sel).first()
  if (el.length) {
    const href = el.attr('href') || ''
    return href.replace('tel:', '').trim() || el.text().trim()
  }
  const text = $.root().text()
  const match = text.match(/\+?[\d\s\-\(\)]{7,}/)
  return match ? cleanText(match[0]) : undefined
}

function extractAddress($: CheerioAPI, selector?: string): string | undefined {
  const sel = selector || '.contact-address, .address, .location, .contact-info'
  const el = $(sel).first()
  return el.length ? cleanText(el.text()) : undefined
}

function extractTuition($: CheerioAPI, selector?: string): number | undefined {
  const sel = selector || '.tuition, .fees, .price, .cost'
  const el = $(sel).first()
  if (!el.length) return undefined
  const text = cleanText(el.text())
  const match = text.match(/([\d,]+(?:\.\d+)?)/)
  if (!match) return undefined
  const val = parseFloat(match[1].replace(/,/g, ''))
  return isNaN(val) ? undefined : val
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

function compareValues(
  stored: any,
  scraped: any,
  field: string,
): string | undefined {
  if (scraped === undefined || scraped === null || scraped === '') return undefined
  const storedVal = stored?.[field]
  if (JSON.stringify(storedVal) !== JSON.stringify(scraped)) {
    return `changed ${field}: ${JSON.stringify(storedVal)} → ${JSON.stringify(scraped)}`
  }
  return undefined
}

// ---------------------------------------------------------------------------
// Scraper
// ---------------------------------------------------------------------------

async function fetchPage(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; EastAfricanUniversitiesBot/1.0; +https://eastafricanuniversities.education)',
        Accept: 'text/html,application/xhtml+xml',
      },
      // @ts-ignore - Node.js fetch extension for relaxed TLS on self-signed certs
      insecureHTTPParser: true,
    } as any)
    if (!res.ok) return null
    return await res.text()
  } catch {
    return null
  }
}

async function scrapeUniversity(config: UniversityWebsiteConfig): Promise<ScrapeResult> {
  const changes: string[] = []
  const result: ScrapeResult = {
    slug: config.slug,
    name: config.name,
    country: config.country,
    city: config.city,
    lastVerified: new Date().toISOString(),
    sourceUrl: config.baseUrl,
    changes,
  }

  const html = await fetchPage(`${config.baseUrl}${config.pages.homepage ?? '/'}`)
  if (!html) {
    changes.push(`Failed to fetch ${config.baseUrl}`)
    return result
  }

  const $ = load(html)

  // Name
  if (config.selectors.name) {
    const name = cleanText($(config.selectors.name).first().text() || config.name)
    if (name && name !== config.name) {
      result.name = name
      changes.push(`name: ${config.name} → ${name}`)
    } else {
      result.name = config.name
    }
  } else {
    result.name = config.name
  }

  // Contact info
  result.email = extractEmail($, config.selectors.email)
  result.phone = extractPhone($, config.selectors.phone)
  result.address = extractAddress($, config.selectors.address)

  if (result.email) {
    changes.push(`email: ${result.email}`)
  }
  if (result.phone) {
    changes.push(`phone: ${result.phone}`)
  }
  if (result.address) {
    changes.push(`address: ${result.address}`)
  }

  // Tuition
  const tuition = extractTuition($, config.selectors.tuition)
  if (tuition) {
    result.tuitionUSD = tuition
    changes.push(`tuitionUSD: $${tuition}/yr`)
  }

  // Logo
  const logoEl = $('img[src*="logo" i], img[alt*="logo" i], .logo img').first()
  if (logoEl.length) {
    const logo = logoEl.attr('src') || logoEl.attr('data-src') || ''
    if (logo) {
      result.logo = logo.startsWith('http') ? logo : new URL(logo, config.baseUrl).href
      changes.push(`logo: ${result.logo}`)
    }
  }

  result.contact = {
    email: result.email,
    phone: result.phone,
    website: config.baseUrl,
    address: result.address,
  }

  return result
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main(write = false) {
  console.log(`🔍 University Data Scraper`)
  console.log(`   Mode: ${write ? 'WRITE' : 'DRY RUN'}`)
  console.log(`   Targets: ${UNIVERSITY_CONFIGS.length} universities\n`)

  const results: ScrapeResult[] = []

  for (const config of UNIVERSITY_CONFIGS) {
    process.stdout.write(`  Scraping ${config.name}... `)
    try {
      const result = await scrapeUniversity(config)
      results.push(result)
      console.log(`✓ (${result.changes.length} changes)`)
      for (const c of result.changes) {
        console.log(`     - ${c}`)
      }
    } catch (err) {
      console.log(`✗ ${err}`)
    }
    // Be polite: delay between requests
    await new Promise((r) => setTimeout(r, 1000))
  }

  // Summary
  const totalChanges = results.reduce((s, r) => s + r.changes.length, 0)
  console.log(`\n📊 Summary: ${results.length} scraped, ${totalChanges} total changes detected`)

  if (write) {
    // Load existing universities data
    const dataPath = path.join(process.cwd(), 'src/data/universities.ts')
    let existing = await fs.readFile(dataPath, 'utf8')

    // Append a metadata block with scraped info (the actual merge requires
    // manual review because the data file is TypeScript, not JSON)
    const metaPath = path.join(process.cwd(), 'storage/scraped-universities.json')
    await fs.mkdir(path.dirname(metaPath), { recursive: true })
    await fs.writeFile(metaPath, JSON.stringify(results, null, 2))
    console.log(`\n💾 Scraped data written to ${metaPath}`)

    // Also write a change report
    const reportPath = path.join(process.cwd(), 'storage/scrape-report.json')
    const report = {
      generatedAt: new Date().toISOString(),
      totalUniversities: results.length,
      totalChanges,
      universities: results.map((r) => ({
        slug: r.slug,
        name: r.name,
        country: r.country,
        changes: r.changes,
        lastVerified: r.lastVerified,
      })),
    }
    await fs.writeFile(reportPath, JSON.stringify(report, null, 2))
    console.log(`📝 Change report written to ${reportPath}`)
  } else {
    console.log('\n💡 Run with --write to save scraped data to storage/')
  }
}

const write = process.argv.includes('--write')
main(write).catch((err) => {
  console.error('❌ Scraper failed:', err)
  process.exit(1)
})
