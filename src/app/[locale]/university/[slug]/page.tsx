import { Link } from '@/i18n/navigation'
import type { Metadata } from 'next'
import Layout from '@/components/Layout'

/**
 * Wraps external university image URLs through the image proxy so they
 * render reliably even when the source site has self-signed/invalid SSL
 * certificates. Same-origin URLs are passed through unchanged.
 */
function imageSrc(src?: string): string | undefined {
  if (!src) return undefined
  // Data URIs and relative paths pass through unchanged
  if (src.startsWith('data:') || src.startsWith('/') || src.startsWith('blob:')) {
    return src
  }
  // External HTTPS URLs go through the proxy to avoid TLS errors
  try {
    const u = new URL(src)
    if (u.protocol === 'https:') {
      return `/api/image-proxy?url=${encodeURIComponent(src)}`
    }
    return src
  } catch {
    return src
  }
}
import SaveButton from '@/components/SaveButton'
import CampusGallery from '@/components/CampusGallery'
import UniversityReviews from '@/components/UniversityReviews'
import ProgramRequirements from '@/components/ProgramRequirements'
import FeesDownload from '@/components/FeesDownload'
import FacultyExplorer from '@/components/FacultyExplorer'
import UniversityMap from '@/components/UniversityMap'
import { getUniversityBySlug, universities } from '@/data/universities'
import { getAccreditation } from '@/lib/directory'
import { getReviewsByUniversity } from '@/data/reviews'
import { getLanguageRequirement } from '@/data/languageRequirements'
import { getCareerOutcome } from '@/data/careerOutcomes'
import { countryKey } from '@/i18n/countries'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'

export async function generateMetadata({ params }: { params: Promise<{ slug: string; locale: string }> }): Promise<Metadata> {
  const { slug, locale } = await params
  const t = await getTranslations({ locale, namespace: 'University' })
  const tc = await getTranslations({ locale, namespace: 'Countries' })
  const uni = getUniversityBySlug(slug)
  if (!uni) return { title: t('meta.notFound') }
  const countryName = countryKey(uni.location.country)
  return {
    title: t('meta.title', { name: uni.name }),
    description: t('meta.description', {
      name: uni.name,
      type: uni.type,
      city: uni.location.city,
      country: countryName ? tc(countryName) : uni.location.country,
      founded: uni.founded,
      tuition: uni.tuitionUSD.toLocaleString(),
    }),
    openGraph: {
      title: uni.name,
      description: `${uni.type} university in ${uni.location.city}, ${uni.location.country}. Tuition from $${uni.tuitionUSD.toLocaleString()}/yr.`,
      images: uni.image ? [{ url: uni.image, width: 1200, height: 630, alt: uni.name }] : [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: uni.name,
      description: `${uni.type} university in ${uni.location.city}, ${uni.location.country}.`,
      images: uni.image ? [uni.image] : [],
    },
    alternates: {
      canonical: `/university/${uni.slug}`,
    },
  }
}

export function generateStaticParams() {
  return universities.map((u) => ({ slug: u.slug }))
}

export default async function UniversityProfile({ params }: { params: Promise<{ slug: string; locale: string }> }) {
  const { slug, locale } = await params
  const t = await getTranslations('University')
  const tc = await getTranslations('Countries')
  const tDir = await getTranslations('Directory')
  const pdfT = locale === 'ar' ? await getTranslations({ locale: 'en', namespace: 'University' }) : t
  const uni = getUniversityBySlug(slug)
  if (!uni) notFound()
  const uniReviews = getReviewsByUniversity(uni.id)
  const language = getLanguageRequirement(uni.slug, uni.location.country)
  const career = getCareerOutcome(uni.slug, uni.location.country)
  const localizedCountry = countryKey(uni.location.country) ? tc(countryKey(uni.location.country)!) : uni.location.country

  return (
    <Layout>
      {/* Hero */}
      <div className="relative h-56 w-full overflow-hidden md:h-72">
        {uni.image ? (
          <div className="relative h-56 w-full overflow-hidden md:h-72 bg-surface-container-lowest">
            <img
              src={imageSrc(uni.image) ?? ''}
              alt={uni.name}
              className="absolute inset-0 w-full h-full object-cover"
              style={{ pointerEvents: 'none' }}
            />
          </div>
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-a via-brand-b to-brand-c">
            <span className="text-6xl font-bold tracking-tight text-white/80">
              {uni.name.split(' ').filter((w) => w.length > 2).slice(0, 2).map((w) => w[0]).join('')}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <Link
          href="/discover"
          className="glass absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-white transition-all duration-300 hover:scale-110 hover:shadow-xl active:scale-90"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <div className="absolute bottom-4 left-4 right-4">
          <div className="mb-2 flex items-center gap-2">
            {uni.logo && (
              <img
                src={imageSrc(uni.logo) ?? ''}
                alt={t('logoAlt', { name: uni.name })}
                width={44}
                height={44}
                className="h-11 w-11 rounded-xl bg-white object-contain p-1 shadow-lg ring-1 ring-white/40"
              />
            )}
            <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur-sm">
              {localizedCountry}
            </span>
          </div>
          <h1 className="text-balance text-2xl font-bold text-white drop-shadow-lg md:text-3xl">{uni.name}</h1>
          <p className="flex items-center gap-1 text-sm text-white/80">
            <span className="material-symbols-outlined text-[18px]">location_on</span>
            {uni.location.city}, {localizedCountry}
          </p>
        </div>
        <div className="absolute right-4 top-4 flex items-center gap-2">
          <SaveButton id={uni.id} variant="icon" className="glass flex h-10 w-10 items-center justify-center rounded-full text-white transition-all duration-300 hover:scale-110 hover:shadow-xl active:scale-90" />
        </div>
      </div>

      {/* Stats overlapping card */}
      <div className="relative -mt-8 z-10 mx-4 rounded-2xl bg-surface-container-lowest p-5 shadow-xl ring-1 ring-outline-variant/20 animate-fade-in-up">
        <div className="grid grid-cols-4 gap-2 text-center">
          <div className="animate-scale-in delay-100">
            <span className="material-symbols-outlined text-accent">star</span>
            <div className="text-xl font-bold text-primary">{uni.rating}</div>
            <div className="text-xs text-on-surface-variant">{t('statRating')}</div>
          </div>
          <div className="animate-scale-in delay-200">
            <span className="material-symbols-outlined text-accent">reviews</span>
            <div className="text-xl font-bold text-primary">{uni.reviewCount.toLocaleString()}</div>
            <div className="text-xs text-on-surface-variant">{t('statReviews')}</div>
          </div>
          <div className="animate-scale-in delay-300">
            <span className="material-symbols-outlined text-accent">{uni.type === 'Public' ? 'account_balance' : 'business'}</span>
            <div className="text-lg font-bold text-primary">{uni.type}</div>
            <div className="text-xs text-on-surface-variant">{t('statInstitutionType')}</div>
          </div>
          <div className="animate-scale-in delay-[400ms]">
            <span className="material-symbols-outlined text-accent">calendar_today</span>
            <div className="text-xl font-bold text-primary">{uni.founded}</div>
            <div className="text-xs text-on-surface-variant">{t('statEstablished')}</div>
          </div>
        </div>
      </div>

      {/* Overview + Tuition in a responsive 2-column layout on desktop */}
      <div className="flex flex-col gap-6 px-4 lg:flex-row">
        {/* Overview */}
        <section className="animate-fade-in-up delay-100 lg:w-1/2">
          <h2 className="mb-3 text-lg font-bold text-primary">{t('overview')}</h2>
          <p className="text-balance text-base leading-relaxed text-on-surface-variant">{uni.description}</p>
          <p className="mt-4 text-sm text-on-surface-variant">
            {t('overviewLeading', { name: uni.name, country: localizedCountry })}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-surface-variant/50 p-4 ring-1 ring-outline-variant/10">
            <div>
              <div className="text-xs text-on-surface-variant">{t('statEstablished')}</div>
              <div className="text-sm font-bold text-primary">{uni.founded}</div>
            </div>
            <div>
              <div className="text-xs text-on-surface-variant">{t('statType')}</div>
              <div className="text-sm font-bold text-primary">{uni.type}</div>
            </div>
            {uni.campuses && (
              <div>
                <div className="text-xs text-on-surface-variant">{t('statCampuses')}</div>
                <div className="text-sm font-bold text-primary">{uni.campuses}</div>
              </div>
            )}
            {uni.motto && (
              <div>
                <div className="text-xs text-on-surface-variant">{t('statMotto')}</div>
                <div className="text-sm font-medium text-primary">{uni.motto}</div>
              </div>
            )}
          </div>
        </section>

        {/* Tuition */}
        <section className="animate-fade-in-up delay-200 lg:w-1/2">
          <h2 className="mb-3 text-lg font-bold text-primary">{t('tuitionFees')}</h2>
          <div className="gradient-hero rounded-2xl p-5 text-white shadow-xl">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 text-2xl">
                <span className="material-symbols-outlined text-accent">payments</span>
              </span>
              <div>
                <div className="text-2xl font-bold">${uni.tuitionUSD.toLocaleString()}/yr</div>
                <div className="text-sm text-white/70">{uni.tuitionLocal.label}</div>
              </div>
            </div>
            {uni.feeSchedule && (
              <div className="mt-4 grid grid-cols-2 gap-4 border-t border-white/20 pt-4">
                <div>
                  <div className="text-xs text-white/60">{t('undergradAvg')}</div>
                  <div className="text-sm font-semibold">{uni.feeSchedule.undergraduate}</div>
                </div>
                <div>
                  <div className="text-xs text-white/60">{t('postgradAvg')}</div>
                  <div className="text-sm font-semibold">{uni.feeSchedule.postgraduate}</div>
                </div>
              </div>
            )}
            <p className="mt-3 flex items-center gap-1.5 text-xs text-white/70">
              <span className="material-symbols-outlined text-[16px]">info</span>
              {t('tuitionDisclaimer')}
            </p>
            {uni.feeNote && (
              <p className="mt-2 rounded-xl bg-white/10 p-3 text-xs leading-relaxed text-white/80">
                {uni.feeNote}
              </p>
            )}
          </div>
          <FeesDownload
            slug={uni.slug}
            city={uni.location.city}
            country={uni.location.country}
            type={uni.type}
            founded={uni.founded}
            tuitionUSD={uni.tuitionUSD}
            tuitionLocalLabel={uni.tuitionLocal.label}
            feeSchedule={uni.feeSchedule ?? null}
            feeNote={uni.feeNote ?? null}
            programs={((uni.programs ?? []) as any[]).map((p: any) => ({ name: p.name, tuition: String(p.tuition ?? '') })) as any}
            labels={{
              downloadFees: pdfT('downloadFees'),
              pdfTitle: pdfT('pdfTitle', { name: uni.name }),
              pdfSource: pdfT('pdfSource'),
              pdfTuitionUsd: pdfT('pdfTuitionUsd'),
              pdfTuitionLocal: pdfT('pdfTuitionLocal'),
              pdfFeeSchedule: pdfT('pdfFeeSchedule'),
              pdfUndergrad: pdfT('pdfUndergrad'),
              pdfPostgrad: pdfT('pdfPostgrad'),
              pdfPrograms: pdfT('pdfPrograms'),
              pdfProgram: pdfT('pdfProgram'),
              pdfTuition: pdfT('pdfTuition'),
              pdfFeeNote: pdfT('pdfFeeNote'),
              pdfDisclaimer: pdfT('pdfDisclaimer', { name: uni.name }),
              pdfContact: pdfT('pdfContact', { name: uni.name }),
            }}
          />
          <Link
            href={`/university/${uni.slug}/scholarships`}
            className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20 active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[18px]">school</span>
            {t('viewScholarships', { name: uni.name })}
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        </section>
      </div>

      {/* Accreditation */}
      {(() => {
        const acc = getAccreditation(uni)
        const isAccredited = acc.status === 'Accredited'
        return (
          <section className="animate-fade-in-up delay-200 px-4">
            <h2 className="mb-3 text-lg font-bold text-primary">{tDir('accTitle')}</h2>
            <div className="rounded-2xl bg-surface-container-low p-5 ring-1 ring-outline-variant/20">
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <span className="material-symbols-outlined text-[22px]">verified_user</span>
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-on-surface-variant">{tDir('accBodyLabel')}</div>
                  <div className="text-sm font-bold text-on-surface">{acc.body}</div>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                    isAccredited
                      ? 'bg-secondary-container/50 text-on-secondary-container'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                    {isAccredited ? 'task_verified' : 'hourglass_top'}
                  </span>
                  {isAccredited ? tDir('accredited') : tDir('provisional')}
                </span>
              </div>
              {(acc.reference || acc.validUntil) && (
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-outline-variant/20 pt-4">
                  {acc.reference && (
                    <div>
                      <div className="text-xs text-on-surface-variant">{tDir('accReference')}</div>
                      <div className="text-sm font-semibold text-primary">{acc.reference}</div>
                    </div>
                  )}
                  {acc.validUntil && (
                    <div>
                      <div className="text-xs text-on-surface-variant">{tDir('accValidUntil')}</div>
                      <div className="text-sm font-semibold text-primary">{acc.validUntil}</div>
                    </div>
                  )}
                </div>
              )}
              <p className="mt-3 flex items-start gap-1.5 text-xs text-on-surface-variant">
                <span className="material-symbols-outlined shrink-0 text-[14px] text-primary-container">info</span>
                {tDir('accNote')}
              </p>
            </div>
          </section>
        )
      })()}

      {/* Academic Calendar */}
      {uni.academicCalendar && uni.academicCalendar.length > 0 && (
        <section className="animate-fade-in-up delay-200 px-4">
          <h2 className="mb-3 text-lg font-bold text-primary">{t('academicCalendar')}</h2>
          <div className="divide-y divide-outline-variant/20 overflow-hidden rounded-xl bg-surface-container-low ring-1 ring-outline-variant/20">
            {uni.academicCalendar.map((d, i) => (
              <div key={i} className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="flex items-center gap-2 text-sm font-medium text-on-surface">
                  <span className="material-symbols-outlined text-[18px] text-accent">event</span>
                  {d.label}
                </span>
                <span className="whitespace-nowrap text-right text-sm font-semibold text-primary">{d.date}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-on-surface-variant">
            <span className="material-symbols-outlined text-[16px] text-primary-container">info</span>
            {t('calendarDisclaimer')}
          </p>
        </section>
      )}

      {/* Language Requirements */}
      <section className="animate-fade-in-up delay-200 px-4">
        <h2 className="mb-3 text-lg font-bold text-primary">{t('languageRequirements')}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-surface-container-low p-4 ring-1 ring-outline-variant/20">
            <div className="flex items-center gap-2 text-sm font-bold text-on-surface">
              <span className="material-symbols-outlined text-[18px] text-accent">translate</span>
              {t('englishProficiency')}
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">{language.english}</p>
          </div>
          {(language.alternative || language.note) && (
            <div className="rounded-xl bg-surface-container-low p-4 ring-1 ring-outline-variant/20">
              <div className="flex items-center gap-2 text-sm font-bold text-on-surface">
                <span className="material-symbols-outlined text-[18px] text-primary-container">info</span>
                {t('goodToKnow')}
              </div>
              {language.alternative && <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">{language.alternative}</p>}
              {language.note && <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">{language.note}</p>}
            </div>
          )}
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-on-surface-variant">
          <span className="material-symbols-outlined text-[16px] text-primary-container">info</span>
          {t('languageDisclaimer')}
        </p>
      </section>

      {/* Contact & Visit */}
      {uni.contact && (
        <section className="animate-fade-in-up delay-200 px-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-primary">{t('contactVisit')}</h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 ring-1 ring-emerald-200">
              <span className="material-symbols-outlined text-[13px]">verified</span>
              Official contacts
            </span>
          </div>
          <p className="mb-3 text-xs text-on-surface-variant">Contact the university directly using the official details below (sourced from the university&apos;s website/listing).</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {uni.contact.email && (
              <a
                href={`mailto:${uni.contact.email}`}
                className="card-hover flex items-center gap-3 rounded-xl bg-surface-container-low p-4 ring-1 ring-outline-variant/20"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-container">
                  <span className="material-symbols-outlined text-[20px]">mail</span>
                </span>
                <div className="min-w-0">
                  <div className="text-xs text-on-surface-variant">{t('contactEmail')}</div>
                  <div className="truncate text-sm font-semibold text-on-surface">{uni.contact.email}</div>
                </div>
              </a>
            )}
            {uni.contact.phone && (
              <a
                href={`tel:${uni.contact.phone.replace(/\s/g, '')}`}
                className="card-hover flex items-center gap-3 rounded-xl bg-surface-container-low p-4 ring-1 ring-outline-variant/20"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-container">
                  <span className="material-symbols-outlined text-[20px]">call</span>
                </span>
                <div className="min-w-0">
                  <div className="text-xs text-on-surface-variant">{t('contactPhone')}</div>
                  <div className="truncate text-sm font-semibold text-on-surface">{uni.contact.phone}</div>
                </div>
              </a>
            )}
            {uni.contact.website && (
              <a
                href={uni.contact.website.startsWith('http') ? uni.contact.website : `https://${uni.contact.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="card-hover flex items-center gap-3 rounded-xl bg-surface-container-low p-4 ring-1 ring-outline-variant/20"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-container">
                  <span className="material-symbols-outlined text-[20px]">language</span>
                </span>
                <div className="min-w-0">
                  <div className="text-xs text-on-surface-variant">{t('contactWebsite')}</div>
                  <div className="truncate text-sm font-semibold text-on-surface">{uni.contact.website.replace(/^https?:\/\//, '')}</div>
                </div>
              </a>
            )}
            {uni.contact.address && (
              <div className="card-hover flex items-center gap-3 rounded-xl bg-surface-container-low p-4 ring-1 ring-outline-variant/20">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-container">
                  <span className="material-symbols-outlined text-[20px]">location_on</span>
                </span>
                <div className="min-w-0">
                  <div className="text-xs text-on-surface-variant">{t('contactAddress')}</div>
                  <div className="text-sm font-semibold leading-snug text-on-surface">{uni.contact.address}</div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Campus map */}
      <section className="animate-fade-in-up delay-200 px-4">
        <UniversityMap
          city={uni.location.city}
          country={localizedCountry}
          name={uni.name}
          address={uni.contact?.address}
        />
      </section>

      {/* Fees */}
      {uni.feeSchedule && (
        <section className="animate-fade-in-up delay-200 px-4">
          <h2 className="mb-3 text-lg font-bold text-primary">Fees & Costs</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl bg-surface-container-low p-4 ring-1 ring-outline-variant/20">
              <div className="text-xs text-on-surface-variant">Undergraduate</div>
              <div className="mt-1 text-sm font-bold text-on-surface">{uni.feeSchedule.undergraduate}</div>
            </div>
            <div className="rounded-xl bg-surface-container-low p-4 ring-1 ring-outline-variant/20">
              <div className="text-xs text-on-surface-variant">Postgraduate</div>
              <div className="mt-1 text-sm font-bold text-on-surface">{uni.feeSchedule.postgraduate}</div>
            </div>
          </div>
          {uni.feeNote && <p className="mt-2 text-xs text-on-surface-variant">{uni.feeNote}</p>}
        </section>
      )}

      {/* History & Milestones */}
      <section className="animate-fade-in-up delay-200 px-4">
        <h2 className="mb-3 text-lg font-bold text-primary">{t('historyMilestones')}</h2>
        <p className="text-balance text-base leading-relaxed text-on-surface-variant">{uni.history}</p>
        {uni.milestones && uni.milestones.length > 0 && (
        <div className="mt-5 space-y-0">
          {uni.milestones.map((m, i) => (
            <div key={i} className="relative flex gap-4 pb-5 last:pb-0">
              <div className="flex flex-col items-center">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary-container ring-1 ring-primary/20">
                  {m.year.slice(0, 2)}
                </span>
                {i < uni.milestones.length - 1 && <span className="mt-1 w-px flex-1 bg-outline-variant/40" />}
              </div>
              <div className="pt-0.5">
                <div className="text-sm font-bold text-primary">{m.year}</div>
                <div className="text-sm text-on-surface-variant">{m.event}</div>
              </div>
            </div>
          ))}
        </div>
        )}
      </section>

      {/* Campus & Buildings */}
      {uni.campus && uni.campus.length > 0 && (
      <section className="animate-fade-in-up delay-200 px-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-primary">{t('campusBuildings')}</h2>
          <span className="text-xs font-medium text-on-surface-variant">{t('tapBuildingFullscreen')}</span>
        </div>
        <CampusGallery campus={uni.campus} fallbackImage={uni.image} universityName={uni.name} />
      </section>
      )}

      {/* Faculties & Departments */}
      <section className="animate-fade-in-up delay-300 px-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-primary">{tDir('facultiesTitle')}</h2>
          <span className="text-xs font-medium text-on-surface-variant">{tDir('tapFaculty')}</span>
        </div>
        <FacultyExplorer university={uni} />
      </section>

      {/* Programs */}
      {Array.isArray((uni as any).programs) && (uni as any).programs.length > 0 && (
        <section className="animate-fade-in-up delay-300 px-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold text-primary">{t('programsOffered')}</h2>
            <span className="text-xs font-medium text-on-surface-variant">{t('tapProgramRequirements')}</span>
          </div>
          <ProgramRequirements university={uni as any} programs={(((uni as any).programs || []) as any[]).map((p: any) => ({ name: p.name || '', tuition: String(p.tuition ?? '') })) as any} />
        </section>
      )}

      {/* Career & Employability */}
      <section className="animate-fade-in-up delay-300 px-4">
        <h2 className="mb-3 text-lg font-bold text-primary">{t('careerEmployability')}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-surface-container-low p-4 ring-1 ring-outline-variant/20">
            <div className="flex items-center gap-2 text-sm font-bold text-on-surface">
              <span className="material-symbols-outlined text-[18px] text-accent">work</span>
              {t('graduateOutcomes')}
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">{career.employmentRate}</p>
          </div>
          <div className="rounded-xl bg-surface-container-low p-4 ring-1 ring-outline-variant/20">
            <div className="flex items-center gap-2 text-sm font-bold text-on-surface">
              <span className="material-symbols-outlined text-[18px] text-primary-container">school</span>
              {t('internshipsPlacements')}
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">{career.internshipSupport}</p>
          </div>
        </div>
        <div className="mt-3 rounded-xl bg-surface-container-low p-4 ring-1 ring-outline-variant/20">
          <div className="mb-2 flex items-center gap-2 text-sm font-bold text-on-surface">
            <span className="material-symbols-outlined text-[18px] text-[#D4A853]">business_center</span>
            {t('commonEmployers')}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {career.topEmployers.map((e) => (
              <span key={e} className="rounded-full border border-outline-variant bg-surface px-3 py-1 text-xs font-medium text-on-surface-variant">
                {e}
              </span>
            ))}
          </div>
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-on-surface-variant">
          <span className="material-symbols-outlined text-[16px] text-primary-container">info</span>
          {t('outcomesDisclaimer')}
        </p>
      </section>

      {/* Facilities */}
      {uni.facilities && uni.facilities.length > 0 && (
        <section className="animate-fade-in-up delay-300 px-4">
          <h2 className="mb-3 text-lg font-bold text-primary">{t('campusFacilities')}</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {uni.facilities.map((f, i) => (
              <div
                key={i}
                className="card-hover flex items-center gap-2 rounded-xl bg-surface-variant/50 p-3 ring-1 ring-outline-variant/10"
              >
                <span className="material-symbols-outlined text-primary-container">check_circle</span>
                <span className="text-sm font-medium text-on-surface">{f}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Notable Alumni */}
      <section className="animate-fade-in-up delay-300 px-4">
        <h2 className="mb-3 text-lg font-bold text-primary">{t('notableAlumni')}</h2>
        {uni.notableAlumni && uni.notableAlumni.length > 0 ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {uni.notableAlumni.map((a, i) => (
              <div
                key={i}
                className="card-hover flex items-start gap-3 rounded-xl bg-surface-container-low p-4 ring-1 ring-outline-variant/20"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-a to-brand-b text-sm font-bold text-white">
                  {a.name.split(' ').slice(0, 2).map((w) => w[0]).join('')}
                </span>
                <div>
                  <div className="text-sm font-bold text-on-surface">{a.name}</div>
                  <div className="text-sm text-on-surface-variant">{a.role}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-surface-container-low p-4 text-sm text-on-surface-variant ring-1 ring-outline-variant/20">
            {t('noNotableAlumni', { name: uni.name })}
          </p>
        )}
      </section>

      {/* Rankings */}
      <section className="animate-fade-in-up delay-300 px-4">
        <h2 className="mb-3 text-lg font-bold text-primary">{t('rankings')}</h2>
        {uni.rankings && uni.rankings.length > 0 ? (
          <div className="divide-y divide-outline-variant/20 overflow-hidden rounded-xl bg-surface-container-low ring-1 ring-outline-variant/20">
            {uni.rankings.map((r, i) => (
              <div key={i} className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="flex items-center gap-2 text-sm font-medium text-on-surface">
                  <span className="material-symbols-outlined text-[18px] text-accent">trophy</span>
                  {r.org}
                </span>
                <span className="whitespace-nowrap text-right text-sm font-semibold text-primary">{r.rank}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-surface-container-low p-4 text-sm text-on-surface-variant ring-1 ring-outline-variant/20">
            {t('noRankings', { name: uni.name })}
          </p>
        )}
      </section>

      {/* Reviews */}
      <section className="animate-fade-in-up delay-300 px-4">
        <UniversityReviews universityId={uni.id} universityName={uni.name} staticReviews={uniReviews} />
      </section>

      {/* Data accuracy note */}
      <section className="px-4">
        <div className="flex items-start gap-2 rounded-xl bg-surface-variant/50 p-4 ring-1 ring-outline-variant/10">
          <span className="material-symbols-outlined text-primary-container">verified</span>
          <p className="text-xs leading-relaxed text-on-surface-variant">
            {t('accuracyNote', { name: uni.name })}
          </p>
        </div>
      </section>

      {/* Action Bar */}
      <div className="fixed bottom-[76px] left-0 right-0 z-40 md:hidden border-t border-outline-variant/50 bg-surface/90 px-4 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-lg gap-2">
          <Link
            href={`/compare?u=${uni.slug}`}
            className="flex-1 rounded-xl border-2 border-primary px-2 py-3 text-center text-sm font-bold text-primary transition-all duration-300 hover:bg-primary hover:text-on-primary active:scale-[0.98]"
          >
            {t('compare')}
          </Link>
          <Link
            href={`/university/${uni.slug}/scholarships`}
            className="flex-1 rounded-xl border-2 border-accent/60 px-2 py-3 text-center text-sm font-bold text-accent transition-all duration-300 hover:bg-accent hover:text-primary active:scale-[0.98]"
          >
            {t('scholarships')}
          </Link>
          <Link
            href="/admissions"
            className="flex-1 rounded-xl bg-gradient-to-r from-brand-a to-brand-b px-2 py-3 text-center text-sm font-bold text-white shadow-lg transition-all duration-300 hover:shadow-xl hover:brightness-110 active:scale-[0.98]"
          >
            {t('applyNow')}
          </Link>
        </div>
      </div>
    </Layout>
  )
}
