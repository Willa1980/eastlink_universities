import { NextResponse } from 'next/server'
import { getApiUser, isAdminUser } from '@/lib/apiAuth'
import path from 'node:path'
import fs from 'node:fs/promises'
import { universities } from '@/data/universities'

/**
 * GET /api/admin/validate — Compare stored university data with scraped data
 * and flag discrepancies (admin only).
 */
export async function GET() {
  const user = await getApiUser()
  if (!user || !isAdminUser(user)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    // Load scraped data
    const scrapedPath = path.join(process.cwd(), 'storage/scraped-universities.json')
    let scraped: any[] = []
    try {
      const raw = await fs.readFile(scrapedPath, 'utf8')
      scraped = JSON.parse(raw)
    } catch {
      return NextResponse.json(
        { error: 'No scraped data available. Run the scraper first.' },
        { status: 404 },
      )
    }
    const scrapedBySlug = new Map(scraped.map((s) => [s.slug, s]))

    const discrepancies: any[] = []

    for (const uni of universities) {
      const scrapedData = scrapedBySlug.get(uni.slug)
      if (!scrapedData) continue

      const issues: string[] = []

      // Compare name
      if (scrapedData.name && scrapedData.name !== uni.name) {
        issues.push(`name: ${uni.name} → ${scrapedData.name}`)
      }

      // Compare email
      const storedEmail = uni.contact?.email
      const scrapedEmail = scrapedData.email
      if (scrapedEmail && storedEmail !== scrapedEmail) {
        issues.push(`contact.email: ${storedEmail} → ${scrapedEmail}`)
      }

      // Compare phone
      const storedPhone = uni.contact?.phone
      const scrapedPhone = scrapedData.phone
      if (scrapedPhone && storedPhone !== scrapedPhone) {
        issues.push(`contact.phone: ${storedPhone} → ${scrapedPhone}`)
      }

      // Compare tuition
      if (scrapedData.tuitionUSD && scrapedData.tuitionUSD !== uni.tuitionUSD) {
        issues.push(`tuitionUSD: ${uni.tuitionUSD} → ${scrapedData.tuitionUSD}`)
      }

      // Compare website
      const storedWebsite = uni.contact?.website
      const scrapedWebsite = scrapedData.sourceUrl
      if (scrapedWebsite && storedWebsite !== scrapedWebsite) {
        issues.push(`contact.website: ${storedWebsite} → ${scrapedWebsite}`)
      }

      if (issues.length > 0) {
        discrepancies.push({
          slug: uni.slug,
          name: uni.name,
          country: uni.location.country,
          city: uni.location.city,
          lastVerified: scrapedData.lastVerified,
          issues,
        })
      }
    }

    return NextResponse.json({
      totalUniversities: universities.length,
      scrapedCount: scraped.length,
      discrepancies,
      discrepancyCount: discrepancies.length,
      generatedAt: new Date().toISOString(),
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Validation failed' },
      { status: 500 },
    )
  }
}
