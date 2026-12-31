import { Link } from '@/i18n/navigation'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Layout from '@/components/Layout'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Services')
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  }
}

const services = [
  { key: 'discovery', icon: 'explore', href: '/discover' },
  { key: 'compare', icon: 'compare_arrows', href: '/compare' },
  { key: 'tuitionFunding', icon: 'payments', href: '/scholarships' },
  { key: 'applicationGuidance', icon: 'assignment', href: '/admissions' },
  { key: 'requirementChecker', icon: 'rule', href: '/checker' },
  { key: 'paymentsDeposits', icon: 'payments', href: '/payments' },
  { key: 'eventsOpenDays', icon: 'calendar_month', href: '/events' },
  { key: 'accommodationFinder', icon: 'home_work', href: '/accommodations' },
  { key: 'advisorChat', icon: 'forum', href: '/messages' },
  { key: 'preDeparture', icon: 'luggage', href: '/prepare' },
  { key: 'safetyEmergency', icon: 'health_and_safety', href: '/safety' },
]

export default async function ServicesPage() {
  const t = await getTranslations('Services')
  return (
    <Layout>
      <section className="gradient-hero relative overflow-hidden px-container-margin py-stack-lg text-center text-white animate-fade-in">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10">
          <span className="material-symbols-outlined text-[40px] text-[#D4A853] mb-3">handshake</span>
          <h1 className="font-headline-lg text-headline-lg text-balance">{t('title')}</h1>
          <p className="text-white/80 font-body-md mt-2 max-w-xl mx-auto">{t('subtitle')}</p>
        </div>
      </section>

      <section className="px-container-margin pt-stack-md pb-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {services.map((s, i) => (
          <article
            key={s.key}
            className="card-hover bg-surface/60 backdrop-blur-sm rounded-2xl border border-outline-variant/20 overflow-hidden p-6 animate-fade-in-up"
            style={{ animationDelay: `${100 + i * 80}ms` }}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D4A853]/10 text-[#D4A853] mb-4">
              <span className="material-symbols-outlined text-[26px]">{s.icon}</span>
            </span>
            <h3 className="font-headline-sm text-headline-sm text-primary mb-2">{t(`services.${s.key}.title`)}</h3>
            <p className="font-body-md text-body-md text-on-surface-variant mb-5">{t(`services.${s.key}.description`)}</p>
            <Link
              href={s.href}
              className="inline-block w-full py-3 rounded-xl bg-[#D4A853]/10 text-[#D4A853] font-headline-sm text-[14px] border border-[#D4A853]/20 hover:bg-[#D4A853]/20 transition-all duration-300 text-center"
            >
              {t(`services.${s.key}.cta`)}
            </Link>
          </article>
        ))}
      </section>

      <section className="px-container-margin pb-8 animate-fade-in-up delay-300">
        <div className="rounded-2xl p-6 flex items-center justify-between shadow-xl relative overflow-hidden group"
             style={{ background: 'linear-gradient(135deg, #D4A853 0%, #b8913a 100%)' }}>
          <div className="relative z-10">
            <h4 className="font-headline-sm text-headline-sm text-[#0a1628] mb-1">{t('needSomethingElse')}</h4>
            <p className="font-body-md text-body-md text-[#0a1628]/70">{t('supportMessage')}</p>
          </div>
          <Link href="/contact" className="relative z-10 rounded-xl bg-[#0a1628] text-[#D4A853] px-5 py-3 font-headline-sm text-[14px] hover:opacity-90 transition-opacity">
            {t('contactUs')}
          </Link>
        </div>
      </section>
    </Layout>
  )
}
