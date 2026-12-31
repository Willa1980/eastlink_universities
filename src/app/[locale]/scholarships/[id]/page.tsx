import { Link } from '@/i18n/navigation'
import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import Layout from '@/components/Layout'
import CountryFlag from '@/components/CountryFlag'
import DeadlineReminderButton from '@/components/DeadlineReminderButton'
import { getScholarshipById, scholarships } from '@/data/scholarships'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const scholarship = getScholarshipById(id)
  const t = await getTranslations('ScholarshipDetail')
  if (!scholarship) return { title: t('notFoundTitle') }
  return {
    title: t('metaTitle', { name: scholarship.name }),
    description: t('metaDescription', {
      name: scholarship.name,
      amount: scholarship.amount,
      provider: scholarship.provider,
      description: scholarship.description,
    }),
  }
}

export function generateStaticParams() {
  return scholarships.map((s) => ({ id: s.id }))
}

export default async function ScholarshipDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const t = await getTranslations('ScholarshipDetail')
  const scholarship = getScholarshipById(id)
  if (!scholarship) notFound()

  const related = scholarships.filter(
    (s) => s.id !== scholarship.id && s.source === scholarship.source
  ).slice(0, 4)

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero relative overflow-hidden px-6 pb-14 pt-10 text-white">
        {scholarship.image && (
          <Image src={scholarship.image} alt="" fill sizes="100vw" priority className="object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a1628]/80 via-[#0a1628]/70 to-[#0a1628]/95" />
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-4">
          <Link
            href="/scholarships"
            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur-sm transition-all hover:bg-white/20"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            {t('allScholarships')}
          </Link>
          <div>
            <div className="mb-2 flex flex-wrap gap-2">
              <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
                scholarship.funding === 'Fully-funded'
                  ? 'bg-secondary-fixed text-on-secondary-fixed'
                  : 'bg-accent/20 text-accent'
              }`}>
                <span className="material-symbols-outlined text-[14px]">{scholarship.funding === 'Fully-funded' ? 'workspace_premium' : 'tune'}</span>
                {scholarship.funding}
              </span>
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white/85 backdrop-blur-sm">{scholarship.source}</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white/85 backdrop-blur-sm">
                <CountryFlag country={scholarship.country} className="h-3.5 w-[21px]" />
                {scholarship.country}
              </span>
            </div>
            <h1 className="text-balance text-2xl font-bold tracking-tight md:text-3xl">{scholarship.name}</h1>
            <p className="mt-1 text-sm text-white/70">{scholarship.provider}</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-5 backdrop-blur-md">
            <div className="text-xs text-white/60">{t('awardValue')}</div>
            <div className="text-2xl font-bold text-accent">{scholarship.amount}</div>
          </div>
        </div>
      </section>

      {/* Key facts */}
      <section className="px-4 pt-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="animate-scale-in delay-100 rounded-2xl bg-surface-container-lowest p-4 shadow-sm ring-1 ring-outline-variant/20">
            <span className="material-symbols-outlined text-accent">calendar_today</span>
            <div className="mt-1 text-lg font-bold text-primary">{t('deadline')}</div>
            <div className="text-sm text-on-surface-variant">{scholarship.deadline}</div>
          </div>
          <div className="animate-scale-in delay-200 rounded-2xl bg-surface-container-lowest p-4 shadow-sm ring-1 ring-outline-variant/20">
            <span className="material-symbols-outlined text-accent">school</span>
            <div className="mt-1 text-lg font-bold text-primary">{t('degrees')}</div>
            <div className="text-sm text-on-surface-variant">{scholarship.degree.join(', ')}</div>
          </div>
          <div className="animate-scale-in delay-300 rounded-2xl bg-surface-container-lowest p-4 shadow-sm ring-1 ring-outline-variant/20">
            <span className="material-symbols-outlined text-accent">trending_up</span>
            <div className="mt-1 text-lg font-bold text-primary">{t('minGpa')}</div>
            <div className="text-sm text-on-surface-variant">{scholarship.gpaMin}+</div>
          </div>
          <div className="animate-scale-in delay-400 rounded-2xl bg-surface-container-lowest p-4 shadow-sm ring-1 ring-outline-variant/20">
            <span className="material-symbols-outlined text-accent">public</span>
            <div className="mt-1 text-lg font-bold text-primary">{t('country')}</div>
            <div className="flex items-center gap-1.5 text-sm text-on-surface-variant">
              <CountryFlag country={scholarship.country} className="h-3.5 w-[21px]" />
              {scholarship.country}
            </div>
          </div>
        </div>
      </section>

      {/* Description */}
      <section className="animate-fade-in-up delay-200 px-4 pt-6">
        <h2 className="mb-3 text-lg font-bold text-primary">{t('aboutTitle')}</h2>
        <p className="text-base leading-relaxed text-on-surface-variant">{scholarship.description}</p>
      </section>

      {/* Eligibility */}
      <section className="animate-fade-in-up delay-300 px-4 pt-6">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-primary">
          <span className="material-symbols-outlined text-accent">verified_user</span>
          {t('eligibility')}
        </h2>
        <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
          <p className="text-sm leading-relaxed text-on-surface-variant">{scholarship.eligibility}</p>
        </div>
      </section>

      {/* CTA */}
      <section className="animate-fade-in-up delay-300 px-4 pb-8 pt-6">
        <div className="gradient-hero rounded-2xl p-6 text-center text-white shadow-xl">
          <h3 className="text-lg font-bold">{t('ctaTitle')}</h3>
          <p className="mt-1 text-sm text-white/70">{t('ctaSubtitle')}</p>
          {scholarship.applyLink.startsWith('http') ? (
            <a
              href={scholarship.applyLink}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block rounded-xl bg-accent px-8 py-3 text-sm font-bold text-primary shadow-lg transition-all duration-300 hover:shadow-xl hover:brightness-110 active:scale-[0.98]"
            >
              {t('applyNow')}
            </a>
          ) : (
            <Link
              href={scholarship.applyLink}
              className="mt-4 inline-block rounded-xl bg-accent px-8 py-3 text-sm font-bold text-primary shadow-lg transition-all duration-300 hover:shadow-xl hover:brightness-110 active:scale-[0.98]"
            >
              {t('applyNow')}
            </Link>
          )}
          <div className="mt-4 flex justify-center">
            <DeadlineReminderButton
              id={scholarship.id}
              title={scholarship.name}
              deadline={scholarship.deadline}
            />
          </div>
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="animate-fade-in-up delay-300 px-4 pb-24">
          <h2 className="mb-3 text-lg font-bold text-primary">{t('similarTitle')}</h2>
          <div className="flex flex-col gap-3">
            {related.map((s) => (
              <Link
                key={s.id}
                href={`/scholarships/${s.id}`}
                className="card-hover flex items-center justify-between rounded-2xl bg-surface-container-lowest p-4 shadow-sm ring-1 ring-outline-variant/20"
              >
                <div>
                  <h4 className="text-sm font-bold text-on-surface">{s.name}</h4>
                  <p className="text-xs text-on-surface-variant">{s.provider} · {s.funding}</p>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </Layout>
  )
}
