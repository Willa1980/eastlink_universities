import Layout from '@/components/Layout'
import type { Metadata } from 'next'
import Image from 'next/image'
import { getUniversityBySlug } from '@/data/universities'
import { Link } from '@/i18n/navigation'
import { notFound } from 'next/navigation'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const uni = getUniversityBySlug(slug)
  if (!uni) return { title: 'University Not Found' }
  return {
    title: `${uni.name} Scholarships | EastLink University Finder`,
    description: `Scholarships and funding opportunities for ${uni.name} in ${uni.location.city}, ${uni.location.country}.`,
  }
}

const sampleScholarships = [
  {
    name: 'Merit-Based Excellence Scholarship',
    amount: '50% Tuition Waiver',
    description: 'Awarded to students with outstanding academic performance (GPA 3.8+) in their previous studies.',
    deadline: 'Rolling',
  },
  {
    name: 'East Africa Community Scholarship',
    amount: 'Full Tuition',
    description: 'Open to students from any East African country demonstrating financial need and academic potential.',
    deadline: 'Dec 15, 2026',
  },
  {
    name: 'Women in STEM Grant',
    amount: 'Up to $5,000/yr',
    description: 'Supporting female students pursuing degrees in science, technology, engineering, or mathematics.',
    deadline: 'Jan 31, 2027',
  },
]

export default async function UniversityScholarships({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const uni = getUniversityBySlug(slug)
  if (!uni) notFound()

  return (
    <Layout activeNav="explore">
      {/* Hero image section */}
      <div className="relative h-48 w-full">
        {uni.image ? (
          <Image src={uni.image} alt={uni.name} fill sizes="100vw" className="object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-a via-brand-b to-brand-c">
            <span className="text-4xl font-bold tracking-tight text-white/80">
              {uni.name.split(' ').filter((w) => w.length > 2).slice(0, 2).map((w) => w[0]).join('')}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <Link href={`/university/${slug}`} className="absolute top-4 left-4 w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
          <span className="material-symbols-outlined text-white">arrow_back</span>
        </Link>
        <div className="absolute bottom-4 left-4 text-white">
          <h1 className="font-headline-lg text-headline-lg font-bold">{uni.name}</h1>
          <div className="flex items-center gap-1 mt-1">
            <span className="material-symbols-outlined text-[18px]">location_on</span>
            <span>{uni.location.city}, {uni.location.country}</span>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="flex justify-around px-container-margin py-4 bg-surface-container-lowest mx-4 -mt-6 relative z-10 rounded-xl shadow-sm border border-outline-variant">
        <div className="text-center"><div className="font-headline-md text-headline-md text-primary">{uni.rating}</div><div className="text-label-caps text-label-caps text-on-surface-variant">Avg Rating</div></div>
        <div className="text-center"><div className="font-headline-md text-headline-md text-primary">{uni.reviewCount.toLocaleString()}</div><div className="text-label-caps text-label-caps text-on-surface-variant">Reviews</div></div>
        <div className="text-center"><div className="font-headline-md text-headline-md text-primary">{uni.type}</div><div className="text-label-caps text-label-caps text-on-surface-variant">Type</div></div>
      </div>

      {/* Overview */}
      <section className="px-container-margin pt-stack-md">
        <h2 className="font-headline-sm text-headline-sm text-primary mb-2">Overview</h2>
        <p className="font-body-md text-body-md text-on-surface-variant">{uni.description}</p>
      </section>

      {/* Pricing */}
      <section className="px-container-margin pt-stack-md">
        <h2 className="font-headline-sm text-headline-sm text-primary mb-3">Tuition Fees</h2>
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="material-symbols-outlined text-primary">payments</span>
            <span className="font-headline-sm text-[16px]">From ${uni.tuitionUSD.toLocaleString()}/yr · {uni.tuitionLocal.label}</span>
          </div>
          {uni.feeSchedule && (
            <div className="mt-3 pt-3 border-t border-outline-variant grid grid-cols-2 gap-4">
              <div><div className="text-label-caps text-label-caps text-on-surface-variant">Undergraduate (Avg)</div><div className="font-body-md">{uni.feeSchedule.undergraduate}</div></div>
              <div><div className="text-label-caps text-label-caps text-on-surface-variant">Postgraduate (Avg)</div><div className="font-body-md">{uni.feeSchedule.postgraduate}</div></div>
            </div>
          )}
          <p className="mt-3 flex items-center gap-1.5 text-xs text-on-surface-variant">
            <span className="material-symbols-outlined text-[16px]">info</span>
            Figures are from official/researched fee schedules; approximate entries are marked ~ and rates may vary by year or intake.
          </p>
        </div>
      </section>

      {/* Programs */}
      {uni.programs && (
        <section className="px-container-margin pt-stack-md">
          <h2 className="font-headline-sm text-headline-sm text-primary mb-3">Programs Offered</h2>
          <div className="space-y-2">
            {uni.programs.map((p, i) => (
              <div key={i} className="flex justify-between items-center bg-surface-container-lowest rounded-xl border border-outline-variant p-4">
                <span className="font-body-md">{p.name}</span>
                <span className="text-label-caps text-label-caps text-secondary">{p.tuition}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Facilities */}
      {uni.facilities && (
        <section className="px-container-margin pt-stack-md">
          <h2 className="font-headline-sm text-headline-sm text-primary mb-3">Campus Facilities</h2>
          <div className="grid grid-cols-2 gap-3">
            {uni.facilities.map((f, i) => (
              <div key={i} className="flex items-center gap-2 p-3 bg-surface-container rounded-xl">
                <span className="material-symbols-outlined text-primary text-[20px]">check_circle</span>
                <span className="font-body-md">{f}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Available Scholarships */}
      <section className="px-container-margin pt-stack-md pb-24">
        <h2 className="font-headline-sm text-headline-sm text-primary mb-3">Available Scholarships</h2>
        <div className="space-y-3">
          {sampleScholarships.map((s, i) => (
            <div key={i} className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-headline-sm text-on-surface font-semibold">{s.name}</h3>
                <span className="text-label-caps text-label-caps text-secondary whitespace-nowrap ml-2">{s.amount}</span>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant mb-2">{s.description}</p>
              <div className="flex items-center gap-1 text-label-caps text-label-caps text-on-surface-variant">
                <span className="material-symbols-outlined text-[16px]">calendar_today</span>
                Deadline: {s.deadline}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Action bar */}
      <div className="fixed bottom-0 left-0 w-full z-40 bg-surface border-t border-outline-variant px-4 py-3 flex gap-3">
        <Link href="/compare" className="flex-1 py-3 rounded-lg border border-primary text-primary text-center font-headline-sm text-[14px]">Compare</Link>
        <Link href="/admissions" className="flex-1 py-3 rounded-lg bg-primary text-on-primary text-center font-headline-sm text-[14px] shadow-lg">Apply Now</Link>
      </div>
    </Layout>
  )
}
