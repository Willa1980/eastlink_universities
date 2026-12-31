import type { Metadata } from 'next'
import Layout from '@/components/Layout'
import DeadlineList from '@/components/DeadlineList'
import { deadlines } from '@/data/deadlines'
import { Link } from '@/i18n/navigation'
import { getTranslations } from 'next-intl/server'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Deadlines' })
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  }
}

export default async function DeadlinesPage() {
  const t = await getTranslations('Deadlines')
  const upcoming = deadlines.filter((d) => !d.ongoing).length
  return (
    <Layout>
      <section className="gradient-hero relative overflow-hidden px-container-margin py-stack-lg text-center text-white animate-fade-in">
        <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10">
          <span className="material-symbols-outlined text-[40px] text-[#D4A853] mb-3">event_available</span>
          <h1 className="font-headline-lg text-headline-lg text-balance">{t('title')}</h1>
          <p className="text-white/80 font-body-md mt-2 max-w-xl mx-auto">{t('subtitle')}</p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-white/80 backdrop-blur-sm">
              <span className="material-symbols-outlined text-[16px] text-[#D4A853]">event</span>
              {t('datedDeadlines', { count: upcoming })}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-white/80 backdrop-blur-sm">
              <span className="material-symbols-outlined text-[16px] text-[#D4A853]">workspace_premium</span>
              {t('scholarships', { count: deadlines.filter((d) => d.category === 'Scholarship').length })}
            </span>
          </div>
        </div>
      </section>

      <section className="px-container-margin py-8 animate-fade-in-up delay-100">
        <DeadlineList />
      </section>

      <section className="px-container-margin pb-8 animate-fade-in-up delay-200">
        <div className="flex items-start gap-2 rounded-xl border border-outline-variant bg-surface-variant/50 p-4">
          <span className="material-symbols-outlined text-primary">verified</span>
          <p className="font-body-md text-body-md text-on-surface-variant">
            {t('reminderStart')}{' '}
            <Link href="/chat" className="font-semibold text-primary underline underline-offset-2">{t('advisorChat')}</Link>{' '}
            {t('reminderEnd')}
          </p>
        </div>
      </section>
    </Layout>
  )
}