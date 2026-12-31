import { NextRequest, NextResponse } from 'next/server'
import { universities } from '@/data/universities'

/**
 * GET /api/chat/universities
 *
 * Returns university admissions contacts for the chat page.
 * Query: ?q=search term, ?country=Kenya
 */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.toLowerCase() || ''
  const country = req.nextUrl.searchParams.get('country')?.toLowerCase() || ''

  let results = universities.filter((u) => u.contact?.email)

  if (q) {
    results = results.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.location.city.toLowerCase().includes(q) ||
        u.location.country.toLowerCase().includes(q) ||
        u.fields.some((f) => f.toLowerCase().includes(q)),
    )
  }

  if (country) {
    results = results.filter((u) => u.location.country.toLowerCase().includes(country))
  }

  const mapped = results.map((u) => ({
    id: u.id,
    slug: u.slug,
    name: u.name,
    city: u.location.city,
    country: u.location.country,
    type: u.type,
    logo: u.logo,
    tuitionUSD: u.tuitionUSD,
    rating: u.rating,
    programs: (u.programs || []).slice(0, 5).map((p) => p.name),
    fields: u.fields.slice(0, 5),
    contact: u.contact,
    registrationInfo: {
      deadlines: (u.academicCalendar || []).slice(0, 3),
      feeSchedule: u.feeSchedule,
      feeNote: u.feeNote,
      motto: u.motto,
    },
  }))

  return NextResponse.json({ universities: mapped })
}
