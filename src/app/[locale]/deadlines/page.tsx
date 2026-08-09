import type { Metadata } from 'next'
import Layout from '@/components/Layout'
import DeadlineList from '@/components/DeadlineList'
import { deadlines } from '@/data/deadlines'
import { Link } from '@/i18n/navigation'

export const metadata: Metadata = {
  title: 'Deadlines & Key Dates | EastLink University Finder',
  description: 'Track application deadlines, scholarship deadlines and key dates across East African universities with live countdowns.',
}

export default function DeadlinesPage() {
  const upcoming = deadlines.filter((d) => !d.ongoing).length
  return (
    <Layout activeNav="explore">
      <section className="gradient-hero relative overflow-hidden px-container-margin py-stack-lg text-center text-white animate-fade-in">
        <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10">
          <span className="material-symbols-outlined text-[40px] text-[#D4A853] mb-3">event_available</span>
          <h1 className="font-headline-lg text-headline-lg text-balance">Deadlines & Key Dates</h1>
          <p className="text-white/80 font-body-md mt-2 max-w-xl mx-auto">
            One place to track application windows, scholarship deadlines and key dates across East Africa — with live
            countdowns.
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-white/80 backdrop-blur-sm">
              <span className="material-symbols-outlined text-[16px] text-[#D4A853]">event</span>
              {upcoming} dated deadlines
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-white/80 backdrop-blur-sm">
              <span className="material-symbols-outlined text-[16px] text-[#D4A853]">workspace_premium</span>
              {deadlines.filter((d) => d.category === 'Scholarship').length} scholarships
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
            Missing a deadline is the most common reason international applications fail. Bookmark this page and check it
            before you apply — or{" "}
            <Link href="/chat" className="font-semibold text-primary underline underline-offset-2">ask the advisor chat</Link>{" "}
            for reminders tailored to your shortlist.
          </p>
        </div>
      </section>
    </Layout>
  )
}
