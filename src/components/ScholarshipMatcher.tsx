'use client'

import { useMemo, useState } from 'react'
import { Link } from '@/i18n/navigation'
import { scholarships } from '@/data/scholarships'
import { scholarshipFields, FIELD_LABELS, type FieldId } from '@/data/scholarshipFields'
import { countries } from '@/data/universities'
import { useApplications } from '@/lib/useApplications'
import CountryFlag from '@/components/CountryFlag'
import ScholarshipSaveButton from '@/components/ScholarshipSaveButton'

const EAC = ['Kenya', 'Uganda', 'Tanzania', 'Rwanda', 'Burundi', 'DR Congo', 'S. Sudan']

const fieldOptions: { value: FieldId; label: string }[] = (Object.keys(FIELD_LABELS) as FieldId[]).map((id) => ({
  value: id,
  label: FIELD_LABELS[id],
}))

const degreeOptions = ['Bachelor', 'Master', 'PhD', 'Diploma']

const countryOptions = [
  ...countries.map((c) => c.name),
  'S. Sudan',
  'Somalia',
  'Djibouti',
  'Eritrea',
  'Other',
]

interface Match {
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

function fitLabel(score: number) {
  if (score >= 75) return { label: 'Excellent fit', color: 'text-[#22c55e] bg-[#22c55e]/10' }
  if (score >= 60) return { label: 'Strong fit', color: 'text-[#0e7a52] bg-[#0e7a52]/10' }
  return { label: 'Good match', color: 'text-primary bg-primary/10' }
}

function computeMatches(homeCountry: string, field: string, degree: string, gpa: number): Match[] {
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

export default function ScholarshipMatcher() {
  const { state: profileState } = useApplications()
  const profile = profileState.profile

  const [homeCountry, setHomeCountry] = useState('')
  const [field, setField] = useState<FieldId | ''>('')
  const [degree, setDegree] = useState('')
  const [gpa, setGpa] = useState('3.0')
  const [ran, setRan] = useState(false)

  const gpaNum = parseFloat(gpa) || 0
  const ready = homeCountry !== '' && degree !== '' && gpaNum > 0

  const matches = useMemo(() => {
    if (!ran || !ready) return []
    return computeMatches(homeCountry, field, degree, gpaNum)
  }, [ran, ready, homeCountry, field, degree, gpaNum])

  const loadProfile = () => {
    if (!profile) return
    setHomeCountry(profile.country)
    setDegree('Bachelor')
    const target = profile.field.toLowerCase()
    const f = target === 'economics'
      ? ('bus' as FieldId)
      : (Object.keys(FIELD_LABELS) as FieldId[]).find((id) =>
          FIELD_LABELS[id].toLowerCase().includes(target) || target.includes(FIELD_LABELS[id].split(' ')[0].toLowerCase()),
        )
    if (f) setField(f)
    setRan(true)
  }

  return (
    <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 shadow-lg backdrop-blur-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary-container">
            <span className="material-symbols-outlined text-[22px]">auto_awesome</span>
          </span>
          <div>
            <h3 className="font-headline-sm text-headline-sm text-primary">Match My Profile</h3>
            <p className="text-xs text-on-surface-variant">Answer 3 questions and see the scholarships most likely to fit you.</p>
          </div>
        </div>
        {profile && (
          <button
            onClick={loadProfile}
            className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition-all hover:bg-primary/20 active:scale-95"
          >
            <span className="material-symbols-outlined text-[14px]">person</span>
            Use my profile
          </button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">Home country</label>
          <select
            value={homeCountry}
            onChange={(e) => setHomeCountry(e.target.value)}
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-sm font-semibold text-on-surface outline-none focus:border-primary"
          >
            <option value="">Select country</option>
            {countryOptions.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">Field of study</label>
          <select
            value={field}
            onChange={(e) => setField(e.target.value as FieldId)}
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-sm font-semibold text-on-surface outline-none focus:border-primary"
          >
            <option value="">Any field</option>
            {fieldOptions.map((f) => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">Degree level</label>
          <select
            value={degree}
            onChange={(e) => setDegree(e.target.value)}
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-sm font-semibold text-on-surface outline-none focus:border-primary"
          >
            <option value="">Select degree</option>
            {degreeOptions.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">GPA (0–4)</label>
          <input
            type="number"
            min={0}
            max={4}
            step={0.1}
            value={gpa}
            onChange={(e) => setGpa(e.target.value)}
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-sm font-semibold text-on-surface outline-none focus:border-primary"
          />
        </div>
      </div>

      <button
        onClick={() => setRan(true)}
        disabled={!ready}
        className="mt-4 w-full rounded-xl bg-gradient-to-r from-brand-a to-brand-b px-4 py-3 text-sm font-bold text-white shadow-lg transition-all hover:shadow-xl hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className="material-symbols-outlined align-middle text-[18px]">bolt</span> Find my matches
      </button>

      {ran && ready && (
        <div className="mt-5">
          {matches.length > 0 ? (
            <>
              <p className="mb-3 text-sm text-on-surface-variant">
                {matches.length} scholarship{matches.length === 1 ? '' : 's'} ranked for you by fit.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {matches.slice(0, 8).map((m) => (
                  <div key={m.id} className="card-hover rounded-xl border border-outline-variant/20 bg-surface p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-primary-container">{m.provider}</p>
                        <Link href={`/scholarships/${m.id}`} className="text-sm font-bold leading-snug text-on-surface hover:text-primary">
                          {m.name}
                        </Link>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        {m.urgent && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-error-container px-2 py-0.5 text-[9px] font-bold text-on-error-container">
                            <span className="material-symbols-outlined text-[11px]">alarm</span>
                            Apply soon
                          </span>
                        )}
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-[#D4A853]/15 px-2.5 py-1 text-xs font-bold text-[#D4A853]">
                          <span className="material-symbols-outlined text-[14px]">bolt</span>
                          {m.score}%
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-variant">
                      <div className="h-full rounded-full bg-gradient-to-r from-accent to-primary" style={{ width: `${m.score}%` }} />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${fitLabel(m.score).color}`}>
                        <span className="material-symbols-outlined text-[12px]">verified</span>
                        {m.label}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-surface-variant px-2 py-0.5 text-[10px] font-medium text-on-surface-variant">
                        <CountryFlag country={m.country} className="h-2.5 w-[15px]" />
                        {m.country}
                      </span>
                      {m.matched.slice(0, 3).map((tag) => (
                        <span key={tag} className="rounded-full bg-[#22c55e]/10 px-2 py-0.5 text-[10px] font-medium text-[#22c55e]">
                          {tag} ✓
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-outline-variant/10 pt-2">
                      <span className="truncate text-xs font-semibold text-primary">{m.amount}</span>
                      <ScholarshipSaveButton id={m.id} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant transition-all hover:border-primary hover:text-primary active:scale-90" />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-on-surface-variant">
                <span className="material-symbols-outlined text-[14px] text-primary-container">info</span>
                Match scores are indicative guidance only — always read the full eligibility criteria before applying.
              </p>
            </>
          ) : (
            <p className="rounded-xl bg-surface-variant/50 p-4 text-center text-sm text-on-surface-variant">
              No strong matches found. Try &quot;Any field&quot;, a different country, or lower your GPA threshold.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
