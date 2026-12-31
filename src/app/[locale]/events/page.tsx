'use client'

import { useState } from 'react'
import { Link } from '@/i18n/navigation'
import Image from 'next/image'
import Layout from '@/components/Layout'
import { useTranslations } from 'next-intl'
import { events } from '@/data/events'
import { useDataTr } from '@/components/DataI18nProvider'

const featured = events.find((e) => e.featured)

export default function EventsPage() {
  const t = useTranslations('Events')
  const td = useDataTr()
  const categories = [
    { label: t('catAll'), match: () => true },
    { label: t('catOpenDays'), match: (ty: string) => ty === 'Open Day' || ty === 'Virtual Open Day' },
    { label: t('catVirtualTours'), match: (ty: string) => ty === 'Virtual Tour' },
    { label: t('catWebinars'), match: (ty: string) => ty === 'Webinar' },
    { label: t('catCareerFairs'), match: (ty: string) => ty === 'Career Fair' },
  ]
  const [activeCat, setActiveCat] = useState('All')
  const active = categories.find((c) => c.label === activeCat) ?? categories[0]
  const filtered = activeCat === 'All' ? events : events.filter((e) => active.match(e.type))
  return (
    <Layout>
      <section className="gradient-hero px-container-margin py-stack-lg text-center animate-fade-in">
        <h1 className="font-headline-lg text-headline-lg text-white text-balance">{t('title')}</h1>
        <p className="text-white/80 font-body-md mt-2 max-w-xl mx-auto">{t('subtitle')}</p>
      </section>

      {featured && (
        <section className="px-container-margin -mt-4 mb-6 animate-scale-in delay-100">
          <div className="relative rounded-2xl overflow-hidden h-56 md:h-72 shadow-2xl">
            <Image src={featured.image} alt={td(featured.title)} fill sizes="100vw" className="object-cover" priority />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(10,22,40,0.85) 0%, rgba(10,22,40,0.2) 60%, transparent 100%)' }} />
            <div className="absolute top-4 left-4 bg-white/10 backdrop-blur-md rounded-xl px-4 py-2 text-center shadow-lg">
              <p className="font-label-caps text-label-caps text-[#D4A853] leading-tight">{featured.date.split(' ')[0]}</p>
              <p className="font-headline-md text-headline-md text-white leading-tight">{featured.date.split(' ')[1]?.replace(',', '')}</p>
            </div>
            <span className="absolute top-4 right-4 bg-[#D4A853]/20 backdrop-blur-sm text-[#D4A853] px-3 py-1 rounded-full text-[11px] font-label-caps border border-[#D4A853]/30">{td(featured.type)}</span>
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <h2 className="font-headline-sm text-headline-sm text-white mb-1">{td(featured.title)}</h2>
              <div className="flex items-center gap-2 text-white/70 mb-2">
                <span className="material-symbols-outlined text-[16px]">schedule</span>
                <span className="text-label-caps text-label-caps">{featured.date} &middot; {td(featured.time)}</span>
              </div>
              <p className="text-body-md text-white/80 line-clamp-2 mb-3">{td(featured.description)}</p>
              <Link href={`/events/${featured.id}`} className="inline-block px-6 py-2.5 rounded-xl bg-[#D4A853] text-[#0a1628] font-label-caps text-label-caps tracking-wider hover:shadow-lg hover:shadow-[#D4A853]/30 transition-all duration-300">
                {t('viewDetails')}
              </Link>
            </div>
          </div>
        </section>
      )}

      <div className="flex gap-2 px-container-margin overflow-x-auto hide-scrollbar mb-6 animate-fade-in-up delay-100">
        {categories.map((cat) => (
          <button
            key={cat.label}
            onClick={() => setActiveCat(cat.label)}
            className={`px-5 py-2 rounded-full font-body-md whitespace-nowrap transition-all duration-300 ${
              cat.label === activeCat
                ? 'bg-[#D4A853] text-[#0a1628] shadow-lg shadow-[#D4A853]/25'
                : 'bg-surface/50 border border-outline-variant/30 text-on-surface-variant hover:border-[#D4A853]/30'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="px-container-margin pb-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((event, i) => (
          <article
            key={event.id}
            className="card-hover bg-surface/60 backdrop-blur-sm rounded-2xl border border-outline-variant/20 overflow-hidden animate-fade-in-up"
            style={{ animationDelay: `${150 + i * 100}ms` }}
          >
            <div className="h-44 relative">
              <Image src={event.image} alt={td(event.title)} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(10,22,40,0.4) 0%, transparent 50%)' }} />
              <div className="absolute top-3 left-3 bg-white/10 backdrop-blur-md rounded-xl px-3 py-1.5 text-center shadow-lg">
                <p className="font-label-caps text-label-caps text-[#D4A853] leading-tight">{event.date.split(' ')[0]}</p>
                <p className="font-headline-md text-headline-md text-white leading-tight">{event.date.split(' ')[1]?.replace(',', '')}</p>
              </div>
              <span className="absolute top-3 right-3 bg-[#D4A853]/20 backdrop-blur-sm text-[#D4A853] px-3 py-1 rounded-full text-[11px] font-label-caps border border-[#D4A853]/30">{td(event.type)}</span>
            </div>
            <div className="p-5">
              <h3 className="font-headline-sm text-headline-sm text-primary mb-1">{td(event.title)}</h3>
              <p className="text-body-md text-on-surface-variant/70 mb-2">{td(event.university)}</p>
              <div className="flex items-center gap-1 text-on-surface-variant mb-3">
                <span className="material-symbols-outlined text-[16px]">schedule</span>
                <span className="text-label-caps text-label-caps">{event.date} &middot; {td(event.time)}</span>
              </div>
              <p className="text-body-md text-on-surface-variant mb-5 line-clamp-2">{td(event.description)}</p>
              <Link href={`/events/${event.id}`} className="inline-block w-full py-3 rounded-xl bg-[#D4A853]/10 text-[#D4A853] text-center font-headline-sm text-[14px] border border-[#D4A853]/20 hover:bg-[#D4A853]/20 transition-all duration-300">
                {t('viewDetails')}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </Layout>
  )
}