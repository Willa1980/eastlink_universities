import { Link } from '@/i18n/navigation'
import type { Metadata } from 'next'
import Layout from '@/components/Layout'

export const metadata: Metadata = {
  title: 'Privacy Policy | EastLink University Finder',
  description: 'How EastLink University Finder collects, uses and protects your personal information.',
}

const sections = [
  {
    title: '1. Information We Collect',
    body: 'We collect information you provide directly, such as your name and email when you contact us, as well as limited usage data (such as pages visited) used to improve the platform.',
  },
  {
    title: '2. How We Use Your Information',
    body: 'Your information is used to respond to enquiries, personalise your experience, send you updates you have opted into, and improve our services. We never sell your personal data.',
  },
  {
    title: '3. Messages & Communications',
    body: 'When you chat with a university or our support team through the Messages feature, those communications are shared only with the relevant party to answer your enquiry.',
  },
  {
    title: '4. Cookies & Analytics',
    body: 'We use basic cookies and analytics to understand how the platform is used and to keep it fast and reliable. You can disable cookies in your browser at any time.',
  },
  {
    title: '5. Data Security',
    body: 'We apply reasonable technical and organisational measures to protect your data against unauthorised access, alteration, or loss.',
  },
  {
    title: '6. Your Rights',
    body: 'You may request access to, correction of, or deletion of your personal information at any time by contacting us. We will respond within 30 days.',
  },
  {
    title: '7. Changes to This Policy',
    body: 'We may update this Privacy Policy as our services evolve. Significant changes will be highlighted on this page and, where appropriate, notified to you.',
  },
]

export default function PrivacyPage() {
  return (
    <Layout activeNav="home">
      <section className="gradient-hero relative overflow-hidden px-container-margin py-stack-lg text-center text-white animate-fade-in">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10">
          <span className="material-symbols-outlined text-[40px] text-[#D4A853] mb-3">lock</span>
          <h1 className="font-headline-lg text-headline-lg text-balance">Privacy Policy</h1>
          <p className="text-white/80 font-body-md mt-2 max-w-xl mx-auto">Last updated: July 2026</p>
        </div>
      </section>

      <section className="px-container-margin py-stack-md pb-8">
        <div className="max-w-2xl mx-auto flex flex-col gap-5">
          <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
            Your privacy matters to us. This policy explains what we collect, why, and how we keep it safe.
          </p>
          {sections.map((s, i) => (
            <div key={s.title} className="animate-fade-in-up" style={{ animationDelay: `${i * 60}ms` }}>
              <h2 className="font-headline-sm text-headline-sm text-primary mb-2">{s.title}</h2>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">{s.body}</p>
            </div>
          ))}
          <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed pt-2">
            Questions about your data?{' '}
            <Link href="/contact" className="text-[#D4A853] font-semibold hover:underline">Contact us</Link> or read our{' '}
            <Link href="/terms" className="text-[#D4A853] font-semibold hover:underline">Terms of Service</Link>.
          </p>
        </div>
      </section>
    </Layout>
  )
}
