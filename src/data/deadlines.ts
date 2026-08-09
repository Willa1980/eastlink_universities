import { universities } from './universities'
import { scholarships } from './scholarships'

export type DeadlineCategory = 'University' | 'Scholarship' | 'General'

export interface DeadlineItem {
  id: string
  category: DeadlineCategory
  title: string
  universitySlug?: string
  universityName?: string
  country?: string
  date: string
  endDate?: string
  note?: string
  href?: string
  ongoing?: boolean
}

interface Seed {
  slug?: string
  title: string
  date: string
  endDate?: string
  country?: string
  note?: string
  href?: string
  ongoing?: boolean
}

const universitySeeds: Seed[] = [
  { slug: 'university-of-nairobi', title: 'Main intake application closes', date: '2026-08-28', note: 'September 2026 intake — self-sponsored applications close end of August.' },
  { slug: 'university-of-nairobi', title: 'KUCCPS 2027/28 application window', date: '2027-04-07', endDate: '2027-05-06', note: 'Kenya KUCCPS placement window for government-sponsored places.' },
  { slug: 'makerere-university', title: 'Private-sponsorship application window', date: '2027-04-01', endDate: '2027-05-15', note: 'Makerere private (self-sponsored) applications open April – May.' },
  { slug: 'makerere-university', title: 'Semester 1 orientation (2026/27)', date: '2026-08-03', note: 'New-student orientation before Semester 1 teaching begins.' },
  { slug: 'university-of-dar-es-salaam', title: 'Undergraduate admission window', date: '2026-09-15', endDate: '2026-10-15', note: 'Direct (self-sponsored) undergraduate applications window.' },
  { slug: 'university-of-rwanda', title: 'Undergraduate admission closes', date: '2026-09-10', note: 'Final date for undergraduate applications — confirm exact date with UR.' },
  { slug: 'university-of-kigali', title: 'Undergraduate admission window', date: '2026-09-15', endDate: '2026-12-15', note: 'Rolling intake for self-sponsored students.' },
  { slug: 'kampala-university', title: 'Admission application window', date: '2026-09-01', endDate: '2026-11-30', note: 'Private intake applications for the 2026/27 academic year.' },
  { slug: 'kabarak-university', title: 'January 2027 intake applications', date: '2026-10-15', endDate: '2026-12-20', note: 'Applications for the January 2027 intake.' },
  { slug: 'jkuat', title: 'January 2027 intake applications', date: '2026-11-01', endDate: '2026-12-31', note: 'JKUAT January intake — applications close end of December.' },
  { slug: 'addis-ababa-university', title: 'Undergraduate admission round', date: '2026-09-20', endDate: '2026-10-20', note: 'Confirm exact window with the admissions office.' },
  { slug: 'university-of-juba', title: 'Admission application window', date: '2026-09-01', endDate: '2026-11-30', note: 'Applications for the 2026/27 academic year.' },
]

const generalSeeds: Seed[] = [
  { title: 'Student visa application (recommended)', date: '2026-10-01', note: 'Apply for your study visa 2–3 months before your intake. See the Visa Guide for country requirements.', href: '/visa', ongoing: true },
  { title: 'Pre-departure preparations (recommended)', date: '2026-11-01', note: 'Book flights, arrange health insurance and complete your pre-departure checklist 6–8 weeks before travel.', href: '/prepare', ongoing: true },
  { title: 'Accommodation booking (recommended)', date: '2026-08-15', note: 'Book student housing early — prime locations fill up before the intake.', href: '/accommodations', ongoing: true },
]

function resolveUniversitySeeds(): DeadlineItem[] {
  return universitySeeds
    .map((s) => {
      const uni = universities.find((u) => u.slug === s.slug)
      return {
        id: `uni-${s.slug}-${s.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        category: 'University' as const,
        title: s.title,
        universitySlug: s.slug,
        universityName: uni?.name,
        country: uni?.location.country,
        date: s.date,
        endDate: s.endDate,
        note: s.note,
        href: s.slug ? `/university/${s.slug}` : undefined,
      }
    })
}

function resolveScholarshipSeeds(): DeadlineItem[] {
  return scholarships
    .filter((s) => !/ongoing/i.test(s.deadline))
    .map((s) => ({
      id: `sch-${s.id}`,
      category: 'Scholarship' as const,
      title: `${s.name} deadline`,
      universityName: s.provider,
      country: s.country,
      date: s.deadlineDate,
      note: s.eligibility,
      href: `/scholarships/${s.id}`,
    }))
}

export const deadlines: DeadlineItem[] = [
  ...resolveUniversitySeeds(),
  ...resolveScholarshipSeeds(),
  ...generalSeeds.map((s) => ({
    id: `gen-${s.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    category: 'General' as const,
    title: s.title,
    country: 'Multiple',
    date: s.date,
    note: s.note,
    href: s.href,
    ongoing: s.ongoing,
  })),
]
