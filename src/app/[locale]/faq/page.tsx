'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import Layout from '@/components/Layout'

const faqs = [
  { key: 'search' },
  { key: 'tuition' },
  { key: 'compare' },
  { key: 'apply' },
  { key: 'scholarships' },
  { key: 'contact' },
  { key: 'coverage' },
  { key: 'free' },
]

export default function FAQPage() {
  const t = useTranslations('Faq')
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <Layout>
      <section className="gradient-hero relative overflow-hidden px-container-margin py-stack-lg text-center text-white animate-fade-in">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10">
          <span className="material-symbols-outlined text-[40px] text-[#D4A853] mb-3">help</span>
          <h1 className="font-headline-lg text-headline-lg text-balance">{t('title')}</h1>
          <p className="text-white/80 font-body-md mt-2 max-w-xl mx-auto">{t('subtitle')}</p>
        </div>
      </section>

      <section className="px-container-margin pt-stack-md pb-8">
        <div className="max-w-2xl mx-auto flex flex-col gap-3">
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i
            return (
              <div
                key={faq.key}
                className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                  isOpen ? 'border-[#D4A853]/40 bg-surface-container-lowest shadow-lg' : 'border-outline-variant/20 bg-surface/60'
                } animate-fade-in-up`}
                style={{ animationDelay: `${80 + i * 50}ms` }}
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left"
                >
                  <span className="font-headline-sm text-headline-sm text-primary">{t(`faqs.${faq.key}.q`)}</span>
                  <span className={`material-symbols-outlined text-[#D4A853] transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
                    expand_more
                  </span>
                </button>
                <div
                  className="grid transition-all duration-300"
                  style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 font-body-md text-body-md text-on-surface-variant leading-relaxed">{t(`faqs.${faq.key}.a`)}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="px-container-margin pb-8 animate-fade-in-up delay-300">
        <div className="rounded-2xl p-6 text-center shadow-xl"
             style={{ background: 'linear-gradient(135deg, #D4A853 0%, #b8913a 100%)' }}>
          <h4 className="font-headline-sm text-headline-sm text-[#0a1628] mb-1">{t('contactTitle')}</h4>
          <p className="font-body-md text-body-md text-[#0a1628]/70 mb-4">{t('contactText')}</p>
          <Link href="/contact" className="inline-block rounded-xl bg-[#0a1628] text-[#D4A853] px-6 py-3 font-headline-sm text-[14px] hover:opacity-90 transition-opacity">
            {t('contactButton')}
          </Link>
        </div>
      </section>
    </Layout>
  )
}
