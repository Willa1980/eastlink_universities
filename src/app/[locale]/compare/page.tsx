'use client'

import { Suspense, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Link } from '@/i18n/navigation'
import Image from 'next/image'
import Layout from '@/components/Layout'
import CountryFlag from '@/components/CountryFlag'
import { universities } from '@/data/universities'

const DEFAULT_SLUGS = ['makerere-university', 'university-of-nairobi', 'strathmore-university']
const MAX = 3

const rows = [
  { label: 'Country', get: (u: (typeof universities)[number]) => u.location.country },
  { label: 'Type', get: (u: (typeof universities)[number]) => u.type },
  { label: 'Founded', get: (u: (typeof universities)[number]) => String(u.founded) },
  { label: 'Rating', get: (u: (typeof universities)[number]) => `★ ${u.rating} · ${u.reviewCount.toLocaleString()} reviews` },
  { label: 'Accreditation', get: () => 'Fully Accredited' },
  { label: 'Tuition (USD)', get: (u: (typeof universities)[number]) => `$${u.tuitionUSD.toLocaleString()}/yr` },
  { label: 'Tuition (Local)', get: (u: (typeof universities)[number]) => u.tuitionLocal.label },
  {
    label: 'Scholarships',
    get: (u: (typeof universities)[number]) => {
      const hasBadge = u.badge
      return hasBadge
        ? '<span class="material-symbols-outlined text-[#22c55e] text-[18px]">check_circle</span> Available'
        : '<span class="material-symbols-outlined text-[#ef4444] text-[18px]">cancel</span> Limited'
    },
  },
  { label: 'Distance', get: (u: (typeof universities)[number]) => u.distance },
]

export default function ComparePage() {
  return (
    <Suspense fallback={<Layout activeNav="compare"><section className="gradient-hero px-container-margin py-stack-lg text-center"><h1 className="font-headline-lg text-headline-lg text-white">Compare Universities</h1></section></Layout>}>
      <CompareContent />
    </Suspense>
  )
}

function CompareContent() {
  const searchParams = useSearchParams()
  const [slugs, setSlugs] = useState<string[]>(() => {
    const u = searchParams.getAll('u').map((x) => x.trim()).filter(Boolean)
    return u.length ? u.slice(0, MAX) : DEFAULT_SLUGS
  })

  const compare = useMemo(
    () => slugs.map((s) => universities.find((u) => u.slug === s)).filter(Boolean) as (typeof universities)[number][],
    [slugs]
  )

  const addable = universities.filter((u) => !compare.some((c) => c.id === u.id))

  const add = (slug: string) => {
    if (!slug) return
    setSlugs((prev) => (prev.includes(slug) ? prev : [...prev, slug].slice(0, MAX)))
  }

  const remove = (slug: string) => {
    setSlugs((prev) => prev.filter((s) => s !== slug))
  }

  return (
    <Layout activeNav="compare">
      <section className="gradient-hero px-container-margin py-stack-lg text-center animate-fade-in">
        <h1 className="font-headline-lg text-headline-lg text-white text-balance">Compare Universities</h1>
        <p className="text-white/80 font-body-md mt-2 max-w-xl mx-auto">Side-by-side comparison of East African universities to help you make the right choice.</p>
      </section>

      <div className="px-container-margin overflow-x-auto -mt-2 pb-6">
        <table className="w-full min-w-[700px] border-separate border-spacing-0 animate-fade-in-up delay-200">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 bg-surface text-left font-label-caps text-label-caps text-on-surface-variant px-5 py-4 min-w-[140px] rounded-tl-xl"></th>
              {compare.map((u, i) => (
                <th key={u.id} className={`px-5 py-4 text-center min-w-[200px] ${i === compare.length - 1 ? 'rounded-tr-xl' : ''}`}
                    style={{ background: 'linear-gradient(180deg, rgba(212,168,83,0.08) 0%, transparent 100%)' }}>
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-16 h-16 rounded-full overflow-hidden ring-2 ring-[#D4A853]/30 ring-offset-2 ring-offset-surface shadow-lg">
                      {u.logo ? (
                        <Image src={u.logo} alt={`${u.name} logo`} width={64} height={64} className="w-full h-full object-contain bg-white" />
                      ) : u.image ? (
                        <Image src={u.image} alt={u.name} width={64} height={64} className="w-full h-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-a to-brand-b text-lg font-bold text-white">
                          {u.name.split(' ').filter((w) => w.length > 2).slice(0, 2).map((w) => w[0]).join('')}
                        </div>
                      )}
                    </div>
                    <div>
                      <Link href={`/university/${u.slug}`} className="font-headline-sm text-headline-sm text-primary block hover:underline">{u.name}</Link>
                      <span className="text-sm text-on-surface-variant/70">
                        <CountryFlag country={u.location.country} className="mr-1 h-3 w-[18px] align-[-2px]" />
                        {u.location.city}, {u.location.country}
                      </span>
                    </div>
                    <button
                      onClick={() => remove(u.slug)}
                      className="inline-flex items-center gap-1 rounded-full bg-surface-variant px-3 py-1 text-[11px] font-semibold text-on-surface-variant transition-all hover:bg-red-50 hover:text-red-600"
                    >
                      <span className="material-symbols-outlined text-[14px]">close</span>
                      Remove
                    </button>
                  </div>
                </th>
              ))}
              {compare.length < MAX && (
                <th className="px-5 py-4 text-center min-w-[200px] align-middle">
                  <div className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-outline-variant/50 bg-surface-container-low/40 px-4 py-6">
                    <span className="material-symbols-outlined text-3xl text-on-surface-variant/40">add_circle</span>
                    <span className="text-xs font-semibold text-on-surface-variant">Add a university</span>
                    <select
                      value=""
                      onChange={(e) => add(e.target.value)}
                      className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-xs text-on-surface outline-none focus:border-primary"
                    >
                      <option value="">Choose university…</option>
                      {addable.map((u) => (
                        <option key={u.id} value={u.slug}>{u.name} — {u.location.country}</option>
                      ))}
                    </select>
                  </div>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr key={row.label} className={`${idx % 2 === 0 ? 'bg-surface' : 'bg-surface-container-low/30'} ${idx === rows.length - 1 ? 'last-row' : ''}`}>
                <td className="sticky left-0 z-10 font-label-caps text-label-caps text-[#D4A853] px-5 py-4 border-b border-outline-variant/20"
                    style={{ background: idx % 2 === 0 ? 'var(--surface)' : 'var(--surface-container-low)' }}>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D4A853]" />
                    {row.label}
                  </div>
                </td>
                {compare.map((u) => (
                  <td key={u.id} className="px-5 py-4 border-b border-outline-variant/20 text-center text-on-surface font-body-md">
                    {row.label === 'Scholarships' ? (
                      <span dangerouslySetInnerHTML={{ __html: row.get(u) }} />
                    ) : row.label === 'Country' ? (
                      <span className="inline-flex items-center gap-1.5">
                        <CountryFlag country={row.get(u) as string} className="h-3.5 w-[21px]" />
                        {row.get(u)}
                      </span>
                    ) : (
                      row.get(u)
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="px-container-margin pb-6 animate-fade-in-up delay-300">
        <div className="glass rounded-xl p-5 flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-[#D4A853]/20 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[#D4A853] text-[20px]">lightbulb</span>
          </div>
          <div>
            <h4 className="font-headline-sm text-headline-sm text-primary mb-1">Tips</h4>
            <p className="text-body-md text-on-surface-variant text-balance">Add up to {MAX} universities from the &quot;Add a university&quot; column or by opening a university and tapping Compare. Tuition figures are from official/researched fee schedules (approximate entries marked ~) — confirm tuition and distance with the university before deciding.</p>
          </div>
        </div>
      </div>

      <div className="px-container-margin pb-8 flex flex-col gap-3 animate-fade-in-up delay-400">
        <Link
          href="/admissions"
          className="gold-glow w-full py-4 rounded-xl bg-[#D4A853] text-[#0a1628] text-center font-label-caps text-label-caps tracking-wider"
        >
          Apply Now
        </Link>
      </div>
    </Layout>
  )
}
