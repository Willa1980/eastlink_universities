import { scholarships } from '@/data/scholarships'
import { scholarshipFields, FIELD_LABELS, type FieldId } from '@/data/scholarshipFields'

export const EAC = ['Kenya', 'Uganda', 'Tanzania', 'Rwanda', 'Burundi', 'DR Congo', 'S. Sudan']

export interface Match {
  id: string
  name: string
  provider: string
  amount: string
  amountUSD: number
  country: string
  degree: string[]
  deadline: string
  deadlineDate: string
  score: number
  matched: string[]
  label: string
  urgent: boolean
}

export function fitLabel(score: number) {
  if (score >= 75) return { label: 'Excellent fit', color: 'text-[#22c55e] bg-[#22c55e]/10' }
  if (score >= 60) return { label: 'Strong fit', color: 'text-[#0e7a52] bg-[#0e7a52]/10' }
  return { label: 'Good match', color: 'text-primary bg-primary/10' }
}

export const FIELD_OPTIONS: { value: FieldId; label: string }[] = (
  Object.keys(FIELD_LABELS) as FieldId[]
).map((id) => ({ value: id, label: FIELD_LABELS[id] }))

export const DEGREE_OPTIONS = ['Bachelor', 'Master', 'PhD', 'Diploma']

export function computeMatches(homeCountry: string, field: string, degree: string, gpa: number): Match[] {
  const results: Match[] = []
  const now = Date.now()
  for (const s of scholarships) {
    let score = 0
    const matched: string[] = []

    if (s.degree.includes(degree as never)) {
      score += 28
      matched.push('Degree level')
    } else if (degree === 'Bachelor' && s.degree.some((d) => d === 'Master' || d === 'PhD')) {
      score += 14
      matched.push('Future study path')
    }

    if (s.country === homeCountry) {
      score += 30
      matched.push('Your country')
    } else if (s.country === 'Multiple') {
      score += 24
      matched.push('Region-wide')
    } else if (EAC.includes(s.country) && EAC.includes(homeCountry)) {
      score += 18
      matched.push('EAC region')
    } else {
      score += 6
    }

    const fields = s.fields ?? scholarshipFields[s.id] ?? []
    if (fields.length === 0) {
      score += 12
    } else if (fields.includes(field as FieldId)) {
      score += 22
      matched.push('Field of study')
    }

    const req = parseFloat(s.gpaMin)
    if (isNaN(req)) {
      score += 12
    } else if (gpa >= req) {
      score += 20
      matched.push('GPA')
    } else {
      score += Math.max(0, Math.round((gpa / req) * 10))
    }

    results.push({
      id: s.id,
      name: s.name,
      provider: s.provider,
      amount: s.amount,
      amountUSD: s.amountUSD,
      country: s.country,
      degree: s.degree,
      deadline: s.deadline,
      deadlineDate: s.deadlineDate,
      score,
      matched,
      label: fitLabel(score).label,
      urgent: s.deadlineDate.toLowerCase().includes('ongoing')
        ? false
        : (new Date(s.deadlineDate).getTime() - now) <= 60 * 24 * 60 * 60 * 1000,
    })
  }
  return results
    .filter((m) => m.score >= 40)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      const da = new Date(a.deadlineDate).getTime()
      const db = new Date(b.deadlineDate).getTime()
      if (da !== db) return da - db
      return b.amountUSD - a.amountUSD
    })
}
