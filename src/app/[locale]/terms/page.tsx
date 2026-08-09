import { Link } from '@/i18n/navigation'
import type { Metadata } from 'next'
import Layout from '@/components/Layout'

export const metadata: Metadata = {
  title: 'Terms of Service | EastLink University Finder',
  description: 'The terms governing your use of the EastLink University Finder platform.',
}

const sections = [
  {
    title: '1. Acceptance of Terms',
    body: 'By accessing or using EastLink, you agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree with any part of these terms, please discontinue use of the platform.',
  },
  {
    title: '2. Use of the Platform',
    body: 'EastLink provides a free university discovery and comparison service. You agree to use the platform for lawful, personal, non-commercial purposes only and not to attempt to gain unauthorised access to any part of the service.',
  },
  {
    title: '3. Accuracy of Information',
    body: 'While we work hard to keep university listings, tuition figures, and programme details accurate and up to date, information is provided on an "as is" basis. Always confirm critical details directly with the relevant university admissions office.',
  },
  {
    title: '4. Applications & Admissions',
    body: 'EastLink connects students with universities and provides guidance, but applications, admission decisions, and scholarships are ultimately determined by each university or funding body. We are not a party to those decisions.',
  },
  {
    title: '5. Intellectual Property',
    body: 'All content on the platform — including text, design, and branding — belongs to EastLink or its licensors. University names, logos, and images remain the property of their respective owners and are used for informational purposes.',
  },
  {
    title: '6. Limitation of Liability',
    body: 'To the fullest extent permitted by law, EastLink shall not be liable for any direct, indirect, incidental, or consequential damages arising from your use of, or inability to use, the platform.',
  },
  {
    title: '7. Changes to These Terms',
    body: 'We may update these terms from time to time. Continued use of the platform after changes are posted constitutes acceptance of the revised terms.',
  },
]

export default function TermsPage() {
  return (
    <Layout activeNav="home">
      <section className="gradient-hero relative overflow-hidden px-container-margin py-stack-lg text-center text-white animate-fade-in">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10">
          <span className="material-symbols-outlined text-[40px] text-[#D4A853] mb-3">description</span>
          <h1 className="font-headline-lg text-headline-lg text-balance">Terms of Service</h1>
          <p className="text-white/80 font-body-md mt-2 max-w-xl mx-auto">Last updated: July 2026</p>
        </div>
      </section>

      <section className="px-container-margin py-stack-md pb-8">
        <div className="max-w-2xl mx-auto flex flex-col gap-5">
          <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
            These Terms of Service govern your use of the EastLink platform. Please read them carefully.
          </p>
          {sections.map((s, i) => (
            <div key={s.title} className="animate-fade-in-up" style={{ animationDelay: `${i * 60}ms` }}>
              <h2 className="font-headline-sm text-headline-sm text-primary mb-2">{s.title}</h2>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">{s.body}</p>
            </div>
          ))}
          <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed pt-2">
            If you have questions about these terms, please{' '}
            <Link href="/contact" className="text-[#D4A853] font-semibold hover:underline">contact us</Link>.
          </p>
        </div>
      </section>
    </Layout>
  )
}
