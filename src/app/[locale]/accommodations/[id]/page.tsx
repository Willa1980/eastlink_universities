import { Link } from '@/i18n/navigation'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Layout from '@/components/Layout'
import { accommodations, getAccommodationById, photoSceneMeta, type AccommodationType } from '@/data/accommodations'
import CountryFlag from '@/components/CountryFlag'
import { getTranslations } from 'next-intl/server'

export async function generateMetadata({ params }: { params: Promise<{ id: string; locale: string }> }): Promise<Metadata> {
  const { id, locale } = await params
  const t = await getTranslations({ locale, namespace: 'AccommodationDetail' })
  const acc = getAccommodationById(id)
  if (!acc) return { title: t('notFound') }
  return {
    title: t('metaTitle', { name: acc.name }),
    description: `${acc.name} — ${acc.type} near ${acc.universityName}. ${acc.rentLocal} · ${acc.distanceLabel}.`,
  }
}

export function generateStaticParams() {
  return accommodations.map((a) => ({ id: a.id }))
}

const typeTone: Record<AccommodationType, string> = {
  Hostel: 'bg-accent/15 text-primary',
  Apartment: 'bg-primary/10 text-primary',
  'University Residence': 'bg-secondary-container text-on-secondary-fixed',
}

const typeIcon: Record<AccommodationType, string> = {
  Hostel: 'hotel',
  Apartment: 'apartment',
  'University Residence': 'school',
}

export default async function AccommodationDetail({ params }: { params: Promise<{ id: string; locale: string }> }) {
  const { id, locale } = await params
  const t = await getTranslations({ locale, namespace: 'AccommodationDetail' })
  const acc = getAccommodationById(id)
  if (!acc) notFound()

  const similar = accommodations
    .filter((a) => a.id !== acc.id && a.country === acc.country)
    .slice(0, 3)
  const others = similar.length > 0 ? similar : accommodations.filter((a) => a.id !== acc.id).slice(0, 3)

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero relative overflow-hidden px-6 pb-14 pt-10 text-white">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-4">
          <Link
            href="/accommodations"
            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur-sm transition-all hover:bg-white/20"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            {t('allAccommodation')}
          </Link>
          <div>
            <div className="mb-2 flex flex-wrap gap-2">
              <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${typeTone[acc.type]}`}>
                <span className="material-symbols-outlined text-[14px]">{typeIcon[acc.type]}</span>
                {acc.type}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white/85 backdrop-blur-sm">
                <CountryFlag country={acc.country} className="h-3.5 w-[21px]" />
                {acc.country}
              </span>
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white/85 backdrop-blur-sm">{acc.city}</span>
              {acc.verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary-fixed px-3 py-1 text-xs font-medium text-on-secondary-fixed">
                  <span className="material-symbols-outlined text-[14px]">verified</span>
                  {t('verified')}
                </span>
              )}
            </div>
            <h1 className="text-balance text-2xl font-bold tracking-tight md:text-3xl">{acc.name}</h1>
            <p className="mt-1 flex items-center gap-1 text-sm text-white/70">
              <span className="material-symbols-outlined text-[16px]">school</span>
              <Link href={`/university/${acc.universityId}`} className="hover:text-white">
                {acc.universityName}
              </Link>
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 p-5 backdrop-blur-md">
            <div className="text-xs text-white/60">{t('monthlyRent')}</div>
            <div className="text-2xl font-bold text-accent">{acc.rentLocal}</div>
            <div className="mt-0.5 text-xs text-white/60">{t('usdPerMonth', { value: acc.rentUSD })}</div>
          </div>
        </div>
      </section>

      {/* Photo gallery */}
      <section className="px-4 pt-6">
        <div className="grid grid-cols-2 gap-3">
          {acc.photos.map((photo, i) => {
            const meta = photoSceneMeta[photo] ?? photoSceneMeta.Exterior
            return (
              <div key={photo} className={`relative flex h-36 items-end overflow-hidden rounded-2xl bg-gradient-to-br sm:h-44 ${meta.gradient} ${i === 0 ? 'col-span-2 h-48 sm:h-60' : ''}`}>
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(255,255,255,0.25),transparent_60%)]" />
                <span className="material-symbols-outlined absolute right-3 top-3 text-2xl text-white/70">{meta.icon}</span>
                <div className="relative z-10 flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white">
                  <span className="material-symbols-outlined text-[15px]">photo_camera</span>
                  {photo}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Key facts */}
      <section className="px-4 pt-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="animate-scale-in delay-100 rounded-2xl bg-surface-container-lowest p-4 shadow-sm ring-1 ring-outline-variant/20">
            <span className="material-symbols-outlined text-accent">near_me</span>
            <div className="mt-1 text-lg font-bold text-primary">{t('distance')}</div>
            <div className="text-sm text-on-surface-variant">{acc.distanceLabel}</div>
          </div>
          <div className="animate-scale-in delay-200 rounded-2xl bg-surface-container-lowest p-4 shadow-sm ring-1 ring-outline-variant/20">
            <span className="material-symbols-outlined text-accent">payments</span>
            <div className="mt-1 text-lg font-bold text-primary">{t('monthlyRent')}</div>
            <div className="text-sm text-on-surface-variant">{acc.rentLocal}</div>
          </div>
          <div className="animate-scale-in delay-300 rounded-2xl bg-surface-container-lowest p-4 shadow-sm ring-1 ring-outline-variant/20">
            <span className="material-symbols-outlined text-accent">bed</span>
            <div className="mt-1 text-lg font-bold text-primary">{t('rooms')}</div>
            <div className="text-sm text-on-surface-variant">{acc.rooms}</div>
          </div>
          <div className="animate-scale-in delay-400 rounded-2xl bg-surface-container-lowest p-4 shadow-sm ring-1 ring-outline-variant/20">
            <span className="material-symbols-outlined text-accent">star</span>
            <div className="mt-1 text-lg font-bold text-primary">{acc.rating.toFixed(1)}</div>
            <div className="text-sm text-on-surface-variant">{t('studentRating')}</div>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="animate-fade-in-up delay-200 px-4 pt-6">
        <h2 className="mb-3 text-lg font-bold text-primary">{t('aboutTitle')}</h2>
        <p className="text-base leading-relaxed text-on-surface-variant">{acc.description}</p>
      </section>

      {/* Facilities */}
      <section className="animate-fade-in-up delay-300 px-4 pt-6">
        <h2 className="mb-3 text-lg font-bold text-primary">{t('facilities')}</h2>
        <div className="grid grid-cols-2 gap-3">
          {acc.facilities.map((f) => (
            <div key={f} className="flex items-center gap-3 rounded-xl bg-surface-container-lowest p-3.5 shadow-sm ring-1 ring-outline-variant/20">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary-container/40 text-secondary">
                <span className="material-symbols-outlined text-[20px]">check</span>
              </span>
              <span className="text-sm font-medium text-on-surface">{f}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="animate-fade-in-up delay-400 px-4 pt-6">
        <h2 className="mb-3 text-lg font-bold text-primary">{t('contactBooking')}</h2>
        <div className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-5 shadow-sm ring-1 ring-outline-variant/20">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-brand-a to-brand-b text-lg font-bold text-white">
              {acc.contact.name.split(' ').filter((w) => w.length > 1).slice(0, 2).map((w) => w[0]).join('')}
            </span>
            <div>
              <p className="text-sm font-bold text-on-surface">{acc.contact.name}</p>
              <p className="text-xs text-on-surface-variant">{t('propertyContact', { city: acc.city, country: acc.country })}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <a href={`tel:${acc.contact.phone.replace(/\s/g, '')}`} className="flex items-center gap-3 rounded-xl bg-primary/10 px-4 py-3 text-sm font-semibold text-primary transition-all hover:bg-primary/20">
              <span className="material-symbols-outlined text-[20px]">call</span>
              {acc.contact.phone}
            </a>
            <a href={`mailto:${acc.contact.email}`} className="flex items-center gap-3 rounded-xl bg-secondary-container/40 px-4 py-3 text-sm font-semibold text-on-secondary-fixed transition-all hover:bg-secondary-container">
              <span className="material-symbols-outlined text-[20px]">mail</span>
              {acc.contact.email}
            </a>
          </div>
          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-on-surface-variant">
            <span className="material-symbols-outlined text-[16px] text-primary">info</span>
            {t('contactHint')}
          </p>
        </div>
      </section>

      {/* Similar */}
      <section className="animate-fade-in-up px-4 pb-8 pt-6">
        <h2 className="mb-3 text-lg font-bold text-primary">{t('moreOptions')}</h2>
        <div className="flex gap-3 overflow-x-auto pb-2 hide-scrollbar">
          {others.map((o) => (
            <Link
              key={o.id}
              href={`/accommodations/${o.id}`}
              className="card-hover flex w-56 shrink-0 flex-col rounded-2xl border border-outline-variant/20 bg-surface/70 p-4"
            >
              <p className="text-sm font-bold text-on-surface">{o.name}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-on-surface-variant">
                <CountryFlag country={o.country} className="h-3 w-[18px]" />
                {o.universityName}
              </p>
              <p className="mt-2 text-xs font-semibold text-primary">{o.rentLocal}</p>
              <p className="flex items-center gap-1 text-[11px] text-on-surface-variant/70">
                <span className="material-symbols-outlined text-[13px]">near_me</span>
                {o.distanceLabel}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </Layout>
  )
}