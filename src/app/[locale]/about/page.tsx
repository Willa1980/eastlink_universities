import { Link } from '@/i18n/navigation'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Layout from '@/components/Layout'
import { countries, universities } from '@/data/universities'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'About' })
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  }
}

const values = [
  { icon: 'school', titleKey: 'valueEducationTitle', descKey: 'valueEducationDesc' },
  { icon: 'language', titleKey: 'valuePanAfricanTitle', descKey: 'valuePanAfricanDesc' },
  { icon: 'verified', titleKey: 'valueTrustTitle', descKey: 'valueTrustDesc' },
  { icon: 'diversity_3', titleKey: 'valueCommunityTitle', descKey: 'valueCommunityDesc' },
]

const milestones = [
  { year: '2021', eventKey: 'milestone2021' },
  { year: '2023', eventKey: 'milestone2023' },
  { year: '2025', eventKey: 'milestone2025' },
  { year: '2026', eventKey: 'milestone2026' },
]

export default async function AboutPage() {
  const t = await getTranslations('About')
  return (
    <Layout>
      <section className="gradient-hero relative overflow-hidden px-container-margin py-stack-lg text-center text-white animate-fade-in">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10">
          <span className="material-symbols-outlined text-[40px] text-[#D4A853] mb-3">school</span>
          <h1 className="font-headline-lg text-headline-lg text-balance">{t('title')}</h1>
          <p className="text-white/80 font-body-md mt-2 max-w-xl mx-auto">{t('heroSubtitle')}</p>
        </div>
      </section>

      <section className="px-container-margin pt-stack-md animate-fade-in-up delay-100">
        <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 backdrop-blur-sm p-6 shadow-lg">
          <h2 className="font-headline-sm text-headline-sm text-primary mb-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-[#D4A853] text-[22px]">flag</span>
            {t('ourStory')}
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
            {t('storyBody')}
          </p>
          <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed mt-4">
            {t('todayCatalogue', { univCount: universities.length, countryCount: countries.length })}
          </p>
        </div>
      </section>

      <section className="px-container-margin pt-stack-md animate-fade-in-up delay-200">
        <h2 className="font-headline-sm text-headline-sm text-primary mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#D4A853] text-[22px]">favorite</span>
          {t('whatWeValue')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {values.map((v) => (
            <div key={v.titleKey} className="card-hover rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-5 shadow-sm">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D4A853]/10 text-[#D4A853]">
                <span className="material-symbols-outlined text-[24px]">{v.icon}</span>
              </span>
              <h3 className="font-headline-sm text-headline-sm text-primary mt-3 mb-1">{t(v.titleKey)}</h3>
              <p className="font-body-md text-body-md text-on-surface-variant">{t(v.descKey)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-container-margin pt-stack-md animate-fade-in-up delay-300">
        <h2 className="font-headline-sm text-headline-sm text-primary mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#D4A853] text-[22px]">timeline</span>
          {t('ourJourney')}
        </h2>
        <div className="relative pl-8">
          <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-[#D4A853]/40 to-[#D4A853]/10 rounded-full" />
          {milestones.map((m) => (
            <div key={m.year} className="relative pb-7 last:pb-0 animate-fade-in" style={{ animationDelay: `${350 + m.year.split('').length * 30}ms` }}>
              <div className="absolute -left-[19px] top-1.5 w-[26px] h-[26px] rounded-full bg-surface border-2 border-[#D4A853] flex items-center justify-center shadow-lg shadow-[#D4A853]/20">
                <div className="w-2 h-2 rounded-full bg-[#D4A853]" />
              </div>
              <p className="font-label-caps text-label-caps text-[#D4A853] mb-0.5">{m.year}</p>
              <p className="font-body-md text-body-md text-on-surface">{t(m.eventKey)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-container-margin pb-8 pt-stack-md animate-fade-in-up delay-400">
        <Link href="/services">
          <div className="rounded-2xl p-6 flex items-center justify-between shadow-xl relative overflow-hidden group cursor-pointer"
               style={{ background: 'linear-gradient(135deg, #D4A853 0%, #b8913a 100%)' }}>
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                 style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 100%)' }} />
            <div className="relative z-10">
              <h4 className="font-headline-sm text-headline-sm text-[#0a1628] mb-1">{t('seeHowWeHelp')}</h4>
              <p className="font-body-md text-body-md text-[#0a1628]/70">{t('seeHowWeHelpSub')}</p>
            </div>
            <span className="material-symbols-outlined text-[#0a1628] relative z-10 text-[28px]">arrow_forward</span>
          </div>
        </Link>
      </section>
    </Layout>
  )
}
