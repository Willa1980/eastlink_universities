import type { University, Faculty, Accreditation } from '@/data/universities'
import { universities, countries } from '@/data/universities'
import { searchUniversities } from '@/lib/universitySearch'

// ---------------------------------------------------------------------------
// Faculty & department model
// ---------------------------------------------------------------------------

interface FieldTemplate {
  code: string
  faculty: string
  departments: string[]
}

const FIELD_TEMPLATES: Record<string, FieldTemplate> = {
  cs: {
    code: 'cs',
    faculty: 'Faculty of Computing & Information Technology',
    departments: ['Computer Science', 'Software Engineering', 'Information Systems', 'Cyber Security', 'Data Science & Analytics'],
  },
  eng: {
    code: 'eng',
    faculty: 'Faculty of Engineering & Technology',
    departments: ['Civil Engineering', 'Mechanical Engineering', 'Electrical Engineering', 'Chemical Engineering', 'Computer Engineering'],
  },
  med: {
    code: 'med',
    faculty: 'Faculty of Medicine & Health Sciences',
    departments: ['Medicine & Surgery', 'Dental Surgery', 'Pharmacy', 'Public Health', 'Medical Laboratory Sciences'],
  },
  bus: {
    code: 'bus',
    faculty: 'Faculty of Business & Economics',
    departments: ['Business Administration', 'Accounting & Finance', 'Economics', 'Marketing', 'Human Resource Management'],
  },
  law: {
    code: 'law',
    faculty: 'Faculty of Law',
    departments: ['Jurisprudence', 'Public Law', 'Private Law', 'International Law'],
  },
  nur: {
    code: 'nur',
    faculty: 'School of Nursing',
    departments: ['Registered Nursing', 'Midwifery', 'Mental Health Nursing', 'Community Health Nursing'],
  },
  agri: {
    code: 'agri',
    faculty: 'Faculty of Agriculture & Veterinary Sciences',
    departments: ['Agriculture', 'Animal Science', 'Veterinary Medicine', 'Food Science & Technology', 'Agribusiness'],
  },
  edu: {
    code: 'edu',
    faculty: 'Faculty of Education',
    departments: ['Early Childhood Education', 'Primary Education', 'Secondary Education', 'Educational Psychology', 'Curriculum Studies'],
  },
}

export function fieldFaculty(code: string): FieldTemplate | undefined {
  return FIELD_TEMPLATES[code]
}

export function fieldCodes(): string[] {
  return Object.keys(FIELD_TEMPLATES)
}

/** Faculties for a university: explicit data when present, otherwise derived from specialization fields. */
export function getFaculties(u: University): Faculty[] {
  if (u.faculties && u.faculties.length > 0) return u.faculties
  const seen = new Set<string>()
  const out: Faculty[] = []
  for (const code of u.fields) {
    const tpl = FIELD_TEMPLATES[code]
    if (tpl && !seen.has(tpl.code)) {
      seen.add(tpl.code)
      out.push({ name: tpl.faculty, departments: tpl.departments })
    }
  }
  return out
}

export function countDepartments(u: University): number {
  return getFaculties(u).reduce((sum, f) => sum + f.departments.length, 0)
}

// ---------------------------------------------------------------------------
// Accreditation
// ---------------------------------------------------------------------------

const ACCREDITATION_BODIES: Record<string, string> = {
  Kenya: 'Commission for University Education (CUE)',
  Uganda: 'National Council for Higher Education (NCHE)',
  Tanzania: 'Tanzania Commission for Universities (TCU)',
  Rwanda: 'Higher Education Council (HEC)',
  Ethiopia: 'Ethiopian Universities Accreditation & Quality Assurance',
  Burundi: 'Ministry of Education & Scientific Research',
  'South Sudan': 'National Council for Higher Education (NCHE-SS)',
  'DR Congo': 'Ministry of Higher & University Education',
  Somalia: 'Federal Ministry of Education — Higher Education Directorate',
}

export function getAccreditation(u: University): Accreditation {
  if (u.accreditation) return u.accreditation
  const body = ACCREDITATION_BODIES[u.location.country] ?? 'National Ministry of Education'
  const status: Accreditation['status'] =
    /accredit/i.test(u.status) || u.verified || u.badge ? 'Accredited' : 'Provisional'
  return { body, status }
}

// ---------------------------------------------------------------------------
// Country / city indexes
// ---------------------------------------------------------------------------

export interface CityEntry {
  city: string
  count: number
}

export function getCities(country?: string): CityEntry[] {
  const pool = country ? universities.filter((u) => u.location.country === country) : universities
  const map = new Map<string, number>()
  for (const u of pool) map.set(u.location.city, (map.get(u.location.city) ?? 0) + 1)
  return [...map.entries()]
    .map(([city, count]) => ({ city, count }))
    .sort((a, b) => b.count - a.count || a.city.localeCompare(b.city))
}

export interface CountryEntry {
  slug: string
  name: string
  icon: string
  flag: string
  total: number
  publicCount: number
  privateCount: number
  cities: number
}

export function getCountryEntries(): CountryEntry[] {
  return countries.map((c) => {
    const pool = universities.filter((u) => u.location.country === c.name)
    return {
      slug: c.slug,
      name: c.name,
      icon: c.icon,
      flag: c.flag,
      total: pool.length,
      publicCount: pool.filter((u) => u.type === 'Public').length,
      privateCount: pool.filter((u) => u.type === 'Private').length,
      cities: new Set(pool.map((u) => u.location.city)).size,
    }
  })
}

// ---------------------------------------------------------------------------
// Unified filter used by /directory, /directory/[country] and /discover
// ---------------------------------------------------------------------------

export interface DirectoryFilters {
  country?: string
  city?: string
  ownership?: string
  accreditation?: string
  field?: string
  query?: string
}

export function filterUniversities(filters: DirectoryFilters): University[] {
  let pool = [...universities]

  if (filters.country) {
    const countryName = countries.find((c) => c.slug === filters.country)?.name ?? filters.country
    pool = pool.filter((u) => u.location.country === countryName)
  }
  if (filters.city) {
    pool = pool.filter((u) => u.location.city === filters.city)
  }
  if (filters.ownership === 'Public' || filters.ownership === 'Private') {
    pool = pool.filter((u) => u.type === filters.ownership)
  }
  if (filters.accreditation === 'Accredited' || filters.accreditation === 'Provisional') {
    pool = pool.filter((u) => getAccreditation(u).status === filters.accreditation)
  }
  if (filters.field) {
    const field = filters.field
    pool = pool.filter((u) => u.fields.includes(field))
  }
  if (filters.query && filters.query.trim()) {
    const ids = new Set(searchUniversities(filters.query, { pool }).map((r) => r.university.id))
    pool = pool.filter((u) => ids.has(u.id))
  }
  return pool
}

export function hasActiveFilters(filters: DirectoryFilters): boolean {
  return Boolean(
    filters.country || filters.city || filters.ownership || filters.accreditation || filters.field ||
      (filters.query && filters.query.trim()),
  )
}
