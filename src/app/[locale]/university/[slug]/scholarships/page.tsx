import Layout from '@/components/Layout'
import type { Metadata } from 'next'
import Image from 'next/image'
import { getUniversityBySlug } from '@/data/universities'
import { scholarships } from '@/data/scholarships'
import { listCustomScholarships } from '@/lib/scholarshipStore'
import { countryKey } from '@/i18n/countries'
import { Link } from '@/i18n/navigation'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'

export async function generateMetadata({ params }: { params: Promise<{ slug: string; locale: string }> }): Promise<Metadata> {
  const { slug, locale } = await params
  const t = await getTranslations({ locale, namespace: 'UniversityScholarships' })
  const tc = await getTranslations({ locale, namespace: 'Countries' })
  const uni = getUniversityBySlug(slug)
  if (!uni) return { title: t('meta.notFound') }
  const countryName = countryKey(uni.location.country)
  return {
    title: t('meta.title', { name: uni.name }),
    description: t('meta.description', { name: uni.name, city: uni.location.city, country: countryName ? tc(countryName) : uni.location.country }),
  }
}

export default async function UniversityScholarships({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const t = await getTranslations('UniversityScholarships')
  const tc = await getTranslations('Countries')
  const uni = getUniversityBySlug(slug)
  if (!uni) notFound()
  const localizedCountry = countryKey(uni.location.country) ? tc(countryKey(uni.location.country)!) : uni.location.country

  // Real scholarship data: prefer ones offered by this university or in its
  // country, then fall back to general regional/international awards.
  let customScholarships: Awaited<ReturnType<typeof listCustomScholarships>> = []
  try {
    customScholarships = await listCustomScholarships()
  } catch {
    customScholarships = []
  }
  const allScholarships = [...customScholarships, ...scholarships]
  const nameLower = uni.name.toLowerCase()
  const countryLower = uni.location.country.toLowerCase()
  const universityScholarships = allScholarships.filter((s) => {
    const provider = s.provider.toLowerCase()
    const country = s.country.toLowerCase()
    return provider.includes(nameLower) || country === countryLower
  })
  const displayed = (universityScholarships.length > 0
    ? universityScholarships
    : allScholarships.filter((s) => s.source === 'University' || s.country === 'Multiple')
  ).slice(0, 6)

  return (
    <Layout>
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
            <span>{uni.location.city}, {localizedCountry}</span>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="flex justify-around px-container-margin py-4 bg-surface-container-lowest mx-4 -mt-6 relative z-10 rounded-xl shadow-sm border border-outline-variant">
        <div className="text-center"><div className="font-headline-md text-headline-md text-primary">{uni.rating}</div><div className="text-label-caps text-label-caps text-on-surface-variant">{t('avgRating')}</div></div>
        <div className="text-center"><div className="font-headline-md text-headline-md text-primary">{uni.reviewCount.toLocaleString()}</div><div className="text-label-caps text-label-caps text-on-surface-variant">{t('reviews')}</div></div>
        <div className="text-center"><div className="font-headline-md text-headline-md text-primary">{uni.type}</div><div className="text-label-caps text-label-caps text-on-surface-variant">{t('type')}</div></div>
      </div>

      {/* Overview */}
      <section className="px-container-margin pt-stack-md">
        <h2 className="font-headline-sm text-headline-sm text-primary mb-2">{t('overview')}</h2>
        <p className="font-body-md text-body-md text-on-surface-variant">{uni.description}</p>
      </section>

      {/* Pricing */}
      <section className="px-container-margin pt-stack-md">
        <h2 className="font-headline-sm text-headline-sm text-primary mb-3">{t('tuitionFees')}</h2>
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="material-symbols-outlined text-primary">payments</span>
            <span className="font-headline-sm text-[16px]">{t('fromTuition', { tuition: uni.tuitionUSD.toLocaleString(), local: uni.tuitionLocal.label })}</span>
          </div>
          {uni.feeSchedule && (
            <div className="mt-3 pt-3 border-t border-outline-variant grid grid-cols-2 gap-4">
              <div><div className="text-label-caps text-label-caps text-on-surface-variant">{t('undergradAvg')}</div><div className="font-body-md">{uni.feeSchedule.undergraduate}</div></div>
              <div><div className="text-label-caps text-label-caps text-on-surface-variant">{t('postgradAvg')}</div><div className="font-body-md">{uni.feeSchedule.postgraduate}</div></div>
            </div>
          )}
          <p className="mt-3 flex items-center gap-1.5 text-xs text-on-surface-variant">
            <span className="material-symbols-outlined text-[16px]">info</span>
            {t('tuitionDisclaimer')}
          </p>
        </div>
      </section>

      {/* Programs */}
      {uni.programs && (
        <section className="px-container-margin pt-stack-md">
          <h2 className="font-headline-sm text-headline-sm text-primary mb-3">{t('programsOffered')}</h2>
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
          <h2 className="font-headline-sm text-headline-sm text-primary mb-3">{t('campusFacilities')}</h2>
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
        <h2 className="font-headline-sm text-headline-sm text-primary mb-3">{t('availableScholarships')}</h2>
        {displayed.length === 0 ? (
          <p className="rounded-xl border border-dashed border-outline-variant p-4 text-center font-body-md text-on-surface-variant">
            {t('noScholarships')}
          </p>
        ) : (
          <div className="space-y-3">
            {displayed.map((s) => (
              <div key={s.id} className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-headline-sm text-on-surface font-semibold">{s.name}</h3>
                  <span className="text-label-caps text-label-caps text-secondary whitespace-nowrap ml-2">{s.amount}</span>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant mb-2">{s.description}</p>
                <div className="flex items-center gap-1 text-label-caps text-label-caps text-on-surface-variant">
                  <span className="material-symbols-outlined text-[16px]">calendar_today</span>
                  {t('deadlineLabel', { deadline: s.deadline })}
                </div>
                <Link href={`/scholarships/${s.id}`} className="mt-3 inline-flex items-center gap-1 text-label-caps text-primary font-semibold">
                  {t('viewDetails')}
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Action bar */}
      <div className="fixed bottom-0 left-0 w-full z-40 md:hidden bg-surface border-t border-outline-variant px-4 py-3 flex gap-3">
        <Link href="/compare" className="flex-1 py-3 rounded-lg border border-primary text-primary text-center font-headline-sm text-[14px]">{t('compare')}</Link>
        <Link href="/admissions" className="flex-1 py-3 rounded-lg bg-primary text-on-primary text-center font-headline-sm text-[14px] shadow-lg">{t('applyNow')}</Link>
      </div>
    </Layout>
  )
}
