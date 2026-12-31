import { Link } from '@/i18n/navigation'
import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import Layout from '@/components/Layout'
import { events } from '@/data/events'
import { getTranslations } from 'next-intl/server'

export async function generateMetadata({ params }: { params: Promise<{ id: string; locale: string }> }): Promise<Metadata> {
  const { id, locale } = await params
  const t = await getTranslations({ locale, namespace: 'EventDetail' })
  const event = events.find((e) => e.id === id)
  if (!event) return { title: t('notFound') }
  return {
    title: t('metaTitle', { name: event.title }),
    description: `${event.title} — ${event.type} at ${event.university} on ${event.date}, ${event.time}. ${event.description}`,
  }
}

export default async function EventDetail({ params }: { params: Promise<{ id: string; locale: string }> }) {
  const { id, locale } = await params
  const t = await getTranslations({ locale, namespace: 'EventDetail' })
  const event = events.find((e) => e.id === id)
  if (!event) notFound()

  return (
    <Layout>
      {/* Hero */}
      <div className="relative h-56 w-full overflow-hidden md:h-72">
        <Image src={event.image} alt={event.title} fill sizes="100vw" className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <Link
          href="/events"
          className="glass absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-on-surface transition-all duration-300 hover:scale-110 hover:shadow-xl active:scale-90"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <div className="absolute bottom-4 left-4 right-4">
          <span className="mb-2 inline-block rounded-full bg-accent/20 px-3 py-1 text-xs font-medium text-accent backdrop-blur-sm">
            {event.type}
          </span>
          <h1 className="text-balance text-2xl font-bold text-white drop-shadow-lg md:text-3xl">{event.title}</h1>
          <p className="flex items-center gap-1 text-sm text-white/80">
            <span className="material-symbols-outlined text-[18px]">school</span>
            {event.university}
          </p>
        </div>
      </div>

      {/* Details card */}
      <div className="relative -mt-8 z-10 mx-4 rounded-2xl bg-surface-container-lowest p-5 shadow-xl ring-1 ring-outline-variant/20 animate-fade-in-up">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div className="animate-scale-in delay-100">
            <span className="material-symbols-outlined text-accent">calendar_today</span>
            <div className="text-lg font-bold text-primary">{event.date}</div>
            <div className="text-xs text-on-surface-variant">{t('dateLabel')}</div>
          </div>
          <div className="animate-scale-in delay-200">
            <span className="material-symbols-outlined text-accent">schedule</span>
            <div className="text-lg font-bold text-primary">{event.time}</div>
            <div className="text-xs text-on-surface-variant">{t('timeLabel')}</div>
          </div>
        </div>
      </div>

      {/* Description */}
      <section className="animate-fade-in-up delay-100 px-4 pt-6">
        <h2 className="mb-3 text-lg font-bold text-primary">{t('aboutTitle')}</h2>
        <p className="text-base leading-relaxed text-on-surface-variant">{event.description}</p>
      </section>

      {/* CTA */}
      <section className="animate-fade-in-up delay-200 px-4 pb-24 pt-6">
        <div className="gradient-hero rounded-2xl p-6 text-center text-white shadow-xl">
          <h3 className="text-lg font-bold">{t('ctaTitle')}</h3>
          <p className="mt-1 text-sm text-white/70">{t('ctaSubtitle')}</p>
          <Link
            href="/admissions"
            className="mt-4 inline-block rounded-xl bg-accent px-8 py-3 text-sm font-bold text-primary shadow-lg transition-all duration-300 hover:shadow-xl hover:brightness-110 active:scale-[0.98]"
          >
            {t('ctaRegister')}
          </Link>
        </div>
      </section>
    </Layout>
  )
}