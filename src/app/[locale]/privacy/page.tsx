import { Link } from '@/i18n/navigation'
import type { Metadata } from 'next'
import Layout from '@/components/Layout'
import { getTranslations } from 'next-intl/server'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Privacy' })
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  }
}

const sectionKeys = [
  'informationWeCollect',
  'howWeUseYourInformation',
  'messagesCommunications',
  'cookiesAnalytics',
  'dataSecurity',
  'yourRights',
  'changesToThisPolicy',
]

export default async function PrivacyPage() {
  const t = await getTranslations('Privacy')
  return (
    <Layout>
      <section className="gradient-hero relative overflow-hidden px-container-margin py-stack-lg text-center text-white animate-fade-in">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10">
          <span className="material-symbols-outlined text-[40px] text-[#D4A853] mb-3">lock</span>
          <h1 className="font-headline-lg text-headline-lg text-balance">{t('title')}</h1>
          <p className="text-white/80 font-body-md mt-2 max-w-xl mx-auto">{t('lastUpdated')}</p>
        </div>
      </section>

      <section className="px-container-margin py-stack-md pb-8">
        <div className="max-w-2xl mx-auto flex flex-col gap-5">
          <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">{t('intro')}</p>
          {sectionKeys.map((key, i) => (
            <div key={key} className="animate-fade-in-up" style={{ animationDelay: `${i * 60}ms` }}>
              <h2 className="font-headline-sm text-headline-sm text-primary mb-2">{t(`sections.${key}.title`)}</h2>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">{t(`sections.${key}.body`)}</p>
            </div>
          ))}
          <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed pt-2">
            {t('questionsStart')}{' '}
            <Link href="/contact" className="text-[#D4A853] font-semibold hover:underline">{t('contactUs')}</Link>{t('questionsMiddle')}{' '}
            <Link href="/terms" className="text-[#D4A853] font-semibold hover:underline">{t('termsOfService')}</Link>.
          </p>
        </div>
      </section>
    </Layout>
  )
}