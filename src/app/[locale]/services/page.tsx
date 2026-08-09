import { Link } from '@/i18n/navigation'
import type { Metadata } from 'next'
import Layout from '@/components/Layout'

export const metadata: Metadata = {
  title: 'Services | EastLink University Finder',
  description: 'University discovery, comparisons, tuition tools, application guidance, events and advisor chat across East Africa.',
}

const services = [
  {
    icon: 'explore',
    title: 'University Discovery',
    description: 'Browse and filter universities across 9 East African countries by country, programme, budget, and duration.',
    href: '/discover',
    cta: 'Start Exploring',
  },
  {
    icon: 'compare_arrows',
    title: 'Compare Universities',
    description: 'Evaluate up to three institutions side-by-side on tuition, location, type, and scholarships.',
    href: '/compare',
    cta: 'Compare Now',
  },
  {
    icon: 'payments',
    title: 'Tuition & Funding Tools',
    description: 'Transparent fees in USD and local currency, plus a curated directory of scholarships and government loans.',
    href: '/scholarships',
    cta: 'Find Funding',
  },
  {
    icon: 'assignment',
    title: 'Application Guidance',
    description: 'Step-by-step admissions checklists, key dates, and entrance exam requirements for every country.',
    href: '/admissions',
    cta: 'View Guide',
  },
  {
    icon: 'rule',
    title: 'Admission Requirement Checker',
    description: 'Choose a country, university and course to see the required grades, subjects, language and certificates you need to get in.',
    href: '/checker',
    cta: 'Check Requirements',
  },
  {
    icon: 'payments',
    title: 'Payments & Deposits',
    description: 'Securely pay application fees and tuition deposits in USD, KES or UGX, with instant receipts and a full history.',
    href: '/payments',
    cta: 'Make a Payment',
  },
  {
    icon: 'calendar_month',
    title: 'Events & Open Days',
    description: 'Stay up to date with campus tours, webinars, and career fairs hosted by partner universities.',
    href: '/events',
    cta: 'See Events',
  },
  {
    icon: 'home_work',
    title: 'Accommodation Finder',
    description: 'Search hostels, apartments and university residences with photos, monthly rent, facilities and direct contact.',
    href: '/accommodations',
    cta: 'Find Housing',
  },
  {
    icon: 'forum',
    title: 'Advisor Chat & Support',
    description: 'Chat directly with university admissions teams and our student support for personalised answers.',
    href: '/messages',
    cta: 'Get Support',
  },
  {
    icon: 'luggage',
    title: 'Pre-departure & Arrival Guide',
    description: 'An interactive checklist covering documents, finances, health, flights and your first week on campus.',
    href: '/prepare',
    cta: 'Start Preparing',
  },
  {
    icon: 'health_and_safety',
    title: 'Safety & Emergency Contacts',
    description: 'Local police, ambulance, fire and student helplines for every destination, plus stay-safe tips.',
    href: '/safety',
    cta: 'View Safety Hub',
  },
]

export default function ServicesPage() {
  return (
    <Layout activeNav="home">
      <section className="gradient-hero relative overflow-hidden px-container-margin py-stack-lg text-center text-white animate-fade-in">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10">
          <span className="material-symbols-outlined text-[40px] text-[#D4A853] mb-3">handshake</span>
          <h1 className="font-headline-lg text-headline-lg text-balance">Our Services</h1>
          <p className="text-white/80 font-body-md mt-2 max-w-xl mx-auto">Everything you need to discover, compare, and apply to the right university.</p>
        </div>
      </section>

      <section className="px-container-margin pt-stack-md pb-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {services.map((s, i) => (
          <article
            key={s.title}
            className="card-hover bg-surface/60 backdrop-blur-sm rounded-2xl border border-outline-variant/20 overflow-hidden p-6 animate-fade-in-up"
            style={{ animationDelay: `${100 + i * 80}ms` }}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D4A853]/10 text-[#D4A853] mb-4">
              <span className="material-symbols-outlined text-[26px]">{s.icon}</span>
            </span>
            <h3 className="font-headline-sm text-headline-sm text-primary mb-2">{s.title}</h3>
            <p className="font-body-md text-body-md text-on-surface-variant mb-5">{s.description}</p>
            <Link
              href={s.href}
              className="inline-block w-full py-3 rounded-xl bg-[#D4A853]/10 text-[#D4A853] font-headline-sm text-[14px] border border-[#D4A853]/20 hover:bg-[#D4A853]/20 transition-all duration-300 text-center"
            >
              {s.cta}
            </Link>
          </article>
        ))}
      </section>

      <section className="px-container-margin pb-8 animate-fade-in-up delay-300">
        <div className="rounded-2xl p-6 flex items-center justify-between shadow-xl relative overflow-hidden group"
             style={{ background: 'linear-gradient(135deg, #D4A853 0%, #b8913a 100%)' }}>
          <div className="relative z-10">
            <h4 className="font-headline-sm text-headline-sm text-[#0a1628] mb-1">Need something else?</h4>
            <p className="font-body-md text-body-md text-[#0a1628]/70">Our support team is one message away.</p>
          </div>
          <Link href="/contact" className="relative z-10 rounded-xl bg-[#0a1628] text-[#D4A853] px-5 py-3 font-headline-sm text-[14px] hover:opacity-90 transition-opacity">
            Contact Us
          </Link>
        </div>
      </section>
    </Layout>
  )
}
