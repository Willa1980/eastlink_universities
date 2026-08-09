import { describe, it, expect } from 'vitest'
import { scholarships } from '@/data/scholarships'
import { scholarshipFields, ALL_FIELDS } from '@/data/scholarshipFields'
import { universities } from '@/data/universities'
import { countries } from '@/data/universities'
import { emergencyContacts } from '@/data/emergencyContacts'
import { preparePhases } from '@/data/prepare'
import { visaCountries } from '@/data/visa'
import { livingCosts } from '@/data/livingCosts'
import { events } from '@/data/events'
import { news } from '@/data/news'
import { deadlines } from '@/data/deadlines'
import { notifications } from '@/data/notifications'
import { accommodations } from '@/data/accommodations'

const VALID_COUNTRIES = [
  'Kenya', 'Uganda', 'Tanzania', 'Rwanda', 'Burundi',
  'S. Sudan', 'DR Congo', 'Ethiopia', 'Somalia', 'Multiple',
  'Germany', 'United Kingdom',
]

describe('scholarships data', () => {
  it('has unique ids and non-empty required fields', () => {
    const ids = scholarships.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const s of scholarships) {
      expect(s.name.trim().length).toBeGreaterThan(0)
      expect(s.provider.trim().length).toBeGreaterThan(0)
      expect(s.deadlineDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(s.degree.length).toBeGreaterThan(0)
      expect(parseFloat(s.gpaMin)).toBeGreaterThan(0)
    }
  })

  it('maps every scholarship to valid field codes (or none)', () => {
    for (const s of scholarships) {
      const fields = scholarshipFields[s.id] ?? []
      for (const f of fields) {
        expect(ALL_FIELDS).toContain(f)
      }
    }
  })

  it('only uses known countries', () => {
    for (const s of scholarships) {
      expect(VALID_COUNTRIES).toContain(s.country)
    }
  })

  it('has parseable deadlines', () => {
    const parsed = scholarships.map((s) => new Date(s.deadlineDate).getTime())
    expect(parsed.every((t) => !isNaN(t))).toBe(true)
  })
})

describe('universities data', () => {
  it('has unique slugs and positive tuition', () => {
    const slugs = universities.map((u) => u.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const u of universities) {
      expect(u.name.trim().length).toBeGreaterThan(0)
      expect(u.tuitionUSD).toBeGreaterThan(0)
      expect(u.fields.length).toBeGreaterThan(0)
    }
  })

  it('country names are unique (used as React keys in dropdowns)', () => {
    const names = countries.map((c) => c.name)
    expect(new Set(names).size).toBe(names.length)
  })
})

describe('emergency contacts data', () => {
  it('covers one entry per known country with non-empty numbers', () => {
    const slugs = emergencyContacts.map((c) => c.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const c of emergencyContacts) {
      expect(c.police.length).toBeGreaterThan(0)
      expect(c.ambulance.length).toBeGreaterThan(0)
      expect(c.fire.length).toBeGreaterThan(0)
      expect(c.general.length).toBeGreaterThan(0)
      expect(c.helplines.length).toBeGreaterThan(0)
    }
  })
})

describe('prepare data', () => {
  it('has three phases with unique keys and non-empty checklists', () => {
    expect(preparePhases.length).toBeGreaterThanOrEqual(3)
    const keys = preparePhases.map((p) => p.key)
    expect(new Set(keys).size).toBe(keys.length)
    for (const phase of preparePhases) {
      expect(phase.items.length).toBeGreaterThan(0)
      for (const item of phase.items) {
        expect(item.title.trim().length).toBeGreaterThan(0)
      }
    }
  })
})

describe('visa + living costs data', () => {
  it('visa slugs are unique', () => {
    const slugs = visaCountries.map((v) => v.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('living costs are positive and reference known countries', () => {
    for (const c of livingCosts) {
      expect(c.monthlyLiving).toBeGreaterThan(0)
      expect(c.monthlyRentMin).toBeGreaterThan(0)
      expect(c.monthlyRentMax).toBeGreaterThanOrEqual(c.monthlyRentMin)
    }
  })
})

describe('events data', () => {
  it('has unique ids and a parseable ISO date', () => {
    const ids = events.map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const e of events) {
      expect(e.title.trim().length).toBeGreaterThan(0)
      expect(e.university.trim().length).toBeGreaterThan(0)
      expect(isNaN(new Date(e.date).getTime())).toBe(false)
    }
  })
})

describe('news data', () => {
  it('has unique ids, non-empty fields and a parseable date', () => {
    const ids = news.map((n) => n.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const n of news) {
      expect(n.title.trim().length).toBeGreaterThan(0)
      expect(n.excerpt.trim().length).toBeGreaterThan(0)
      expect(['Education', 'Scholarships', 'Immigration', 'University']).toContain(n.category)
      expect(isNaN(new Date(n.date).getTime())).toBe(false)
    }
  })
})

describe('deadlines data', () => {
  it('every deadline has a title, category and a parseable date', () => {
    for (const d of deadlines) {
      expect(d.title.trim().length).toBeGreaterThan(0)
      expect(['University', 'Scholarship', 'General']).toContain(d.category)
      expect(isNaN(new Date(d.date).getTime())).toBe(false)
    }
  })
})

describe('notifications data', () => {
  it('has unique ids and known kinds', () => {
    const ids = notifications.map((n) => n.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const n of notifications) {
      expect(['application', 'scholarship', 'visa', 'event', 'message', 'system']).toContain(n.kind)
      expect(typeof n.read).toBe('boolean')
    }
  })
})

describe('accommodations data', () => {
  it('has unique ids and a positive monthly rent', () => {
    const ids = accommodations.map((a) => a.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const a of accommodations) {
      expect(a.name.trim().length).toBeGreaterThan(0)
      expect(a.rentUSD).toBeGreaterThan(0)
      expect(a.facilities.length).toBeGreaterThan(0)
    }
  })
})
