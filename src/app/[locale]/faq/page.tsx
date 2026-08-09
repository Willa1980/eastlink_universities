'use client'

import { useState } from 'react'
import { Link } from '@/i18n/navigation'
import Layout from '@/components/Layout'

const faqs = [
  {
    q: 'How do I search for universities?',
    a: 'Use the search bar on the home page, or visit the Discover page to filter universities by country, programme, budget, and duration.',
  },
  {
    q: 'Are the tuition fees accurate?',
    a: 'Tuition is shown in both USD and local currency and represents average annual undergraduate fees. Always confirm exact figures with the university admissions office before applying.',
  },
  {
    q: 'Can I compare universities side-by-side?',
    a: 'Yes! Open the Compare page to evaluate up to three universities on country, type, tuition, scholarships, and distance.',
  },
  {
    q: 'How do I apply to a university?',
    a: 'Visit the university&apos;s detail page and tap Apply Now, or follow the step-by-step Admissions Guide which covers requirements, key dates, and entrance exams for every country.',
  },
  {
    q: 'What scholarships are available?',
    a: 'The Scholarships page lists government loans and bursaries, merit-based awards, and region-wide programmes like the Mastercard Foundation Scholars Program.',
  },
  {
    q: 'Can I talk to a real person?',
    a: 'Absolutely. Use the Messages page to chat with university admissions teams, or reach our support team via the Contact page.',
  },
  {
    q: 'Does EastLink cover all East African countries?',
    a: 'We currently catalogue universities in Uganda, Kenya, Tanzania, Rwanda, Burundi, South Sudan, DR Congo, Ethiopia, and Somalia.',
  },
  {
    q: 'Is the platform free to use?',
    a: 'Yes — EastLink is completely free for students. We are supported by our partner universities and regional education bodies.',
  },
]

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <Layout activeNav="home">
      <section className="gradient-hero relative overflow-hidden px-container-margin py-stack-lg text-center text-white animate-fade-in">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10">
          <span className="material-symbols-outlined text-[40px] text-[#D4A853] mb-3">help</span>
          <h1 className="font-headline-lg text-headline-lg text-balance">Frequently Asked Questions</h1>
          <p className="text-white/80 font-body-md mt-2 max-w-xl mx-auto">Quick answers to the questions students ask us most.</p>
        </div>
      </section>

      <section className="px-container-margin pt-stack-md pb-8">
        <div className="max-w-2xl mx-auto flex flex-col gap-3">
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i
            return (
              <div
                key={i}
                className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                  isOpen ? 'border-[#D4A853]/40 bg-surface-container-lowest shadow-lg' : 'border-outline-variant/20 bg-surface/60'
                } animate-fade-in-up`}
                style={{ animationDelay: `${80 + i * 50}ms` }}
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left"
                >
                  <span className="font-headline-sm text-headline-sm text-primary">{faq.q}</span>
                  <span className={`material-symbols-outlined text-[#D4A853] transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
                    expand_more
                  </span>
                </button>
                <div
                  className="grid transition-all duration-300"
                  style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 font-body-md text-body-md text-on-surface-variant leading-relaxed">{faq.a}</p>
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
          <h4 className="font-headline-sm text-headline-sm text-[#0a1628] mb-1">Still have questions?</h4>
          <p className="font-body-md text-body-md text-[#0a1628]/70 mb-4">Our team is ready to help.</p>
          <Link href="/contact" className="inline-block rounded-xl bg-[#0a1628] text-[#D4A853] px-6 py-3 font-headline-sm text-[14px] hover:opacity-90 transition-opacity">
            Contact Us
          </Link>
        </div>
      </section>
    </Layout>
  )
}
