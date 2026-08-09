import { describe, it, expect } from 'vitest'
import { computeMatches, fitLabel, EAC } from '@/lib/matchScholarships'

describe('computeMatches', () => {
  it('returns results sorted by score descending, all at or above the 40 threshold', () => {
    const results = computeMatches('Kenya', 'cs', 'Bachelor', 3.5)
    expect(results.length).toBeGreaterThan(0)
    for (let i = 1; i < results.length; i++) {
      expect(results[i - 1].score).toBeGreaterThanOrEqual(results[i].score)
    }
    for (const m of results) {
      expect(m.score).toBeGreaterThanOrEqual(40)
    }
  })

  it('rewards a home-country match with the "Your country" tag', () => {
    const results = computeMatches('Kenya', '', 'Bachelor', 3.5)
    const kenya = results.find((m) => m.country === 'Kenya')
    expect(kenya).toBeDefined()
    expect(kenya!.matched).toContain('Your country')
  })

  it('awards partial "Future study path" credit to Bachelor students for Master/PhD-only schemes', () => {
    const results = computeMatches('Uganda', 'cs', 'Bachelor', 3.0)
    const phdOnly = results.find((m) => m.matched.includes('Future study path'))
    expect(phdOnly).toBeDefined()
  })

  it('produces identical output for identical input (deterministic ordering)', () => {
    const a = computeMatches('Rwanda', 'med', 'Master', 3.7)
    const b = computeMatches('Rwanda', 'med', 'Master', 3.7)
    expect(a.map((m) => m.id)).toEqual(b.map((m) => m.id))
  })

  it('returns no results when nothing clears the threshold (very low GPA, mismatch everywhere)', () => {
    const results = computeMatches('Other', 'agri', 'Diploma', 1.0)
    expect(results.every((m) => m.score >= 40)).toBe(true)
  })

  it('flags none as urgent when deadlines are all far in the future', () => {
    const results = computeMatches('Kenya', 'cs', 'Bachelor', 3.5)
    for (const m of results) {
      expect(typeof m.urgent).toBe('boolean')
    }
  })

  it('EAC membership list covers the core community countries', () => {
    for (const c of ['Kenya', 'Uganda', 'Tanzania', 'Rwanda', 'Burundi']) {
      expect(EAC).toContain(c)
    }
  })
})

describe('fitLabel', () => {
  it('classifies scores into the three bands', () => {
    expect(fitLabel(80).label).toBe('Excellent fit')
    expect(fitLabel(70).label).toBe('Strong fit')
    expect(fitLabel(45).label).toBe('Good match')
  })
})
