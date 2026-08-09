import { Link } from '@/i18n/navigation'
import type { Metadata } from 'next'
import Layout from '@/components/Layout'
import CountryFlag from '@/components/CountryFlag'
import AdmissionForm from '@/components/AdmissionForm'

export const metadata: Metadata = {
  title: 'Admissions & Applications | EastLink University Finder',
  description: 'Step-by-step admissions guidance, application checklists and key dates for universities across East Africa.',
}

const checklist = [
  { label: 'Submit Online Application', status: 'complete' as const },
  { label: 'Upload Documents', status: 'complete' as const },
  { label: 'Pay Application Fee', status: 'pending' as const },
  { label: 'Attend Interview', status: 'pending' as const },
]

const keyDates = [
  { date: 'August 1', event: 'Applications Open' },
  { date: 'December 15', event: 'Early Decision Deadline' },
  { date: 'March 31', event: 'Regular Decision Deadline' },
  { date: 'May 1', event: 'Financial Aid Deadline' },
  { date: 'July 15', event: 'Final Document Submission' },
]

const entranceExams: { country: string; exam: string }[] = [
  { country: 'Uganda', exam: 'UACE / UCE' },
  { country: 'Kenya', exam: 'KCSE' },
  { country: 'Tanzania', exam: 'ACSEE / CSEE' },
  { country: 'Rwanda', exam: 'REB National Exam' },
  { country: 'Burundi', exam: 'Burundi National Exam' },
  { country: 'South Sudan', exam: 'SSNBE' },
  { country: 'DR Congo', exam: "Examen d'État" },
  { country: 'Ethiopia', exam: 'EGSECE / University Entrance' },
  { country: 'Somalia', exam: 'Somali National Exam' },
]

export default function AdmissionsPage() {
  return (
    <Layout activeNav="saved">
      <section className="gradient-hero px-container-margin py-stack-lg text-center animate-fade-in">
        <h1 className="font-headline-lg text-headline-lg text-white text-balance">Admissions Guide</h1>
        <p className="text-white/80 font-body-md mt-2 max-w-xl mx-auto">Everything you need to apply to East African universities.</p>
      </section>

      <section className="px-container-margin mt-6 mb-8 animate-fade-in-up delay-100">
        <h3 className="font-headline-sm text-headline-sm text-primary mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#D4A853] text-[22px]">checklist</span>
          Application Checklist
        </h3>
        <div className="bg-surface/60 backdrop-blur-sm border border-outline-variant/20 rounded-2xl overflow-hidden shadow-lg">
          {checklist.map((item, i) => (
            <div key={item.label} className={`flex items-center gap-4 p-4 ${i < checklist.length - 1 ? 'border-b border-outline-variant/10' : ''}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                item.status === 'complete' ? 'bg-[#22c55e]/15' : 'bg-outline-variant/30'
              }`}>
                <span className={`material-symbols-outlined text-[18px] ${
                  item.status === 'complete' ? 'text-[#22c55e]' : 'text-on-surface-variant/50'
                }`}>
                  {item.status === 'complete' ? 'check_circle' : 'radio_button_unchecked'}
                </span>
              </div>
              <div className="flex-1">
                <span className={`font-body-md text-body-md ${item.status === 'complete' ? 'text-on-surface' : 'text-on-surface-variant/70'}`}>
                  {item.label}
                </span>
              </div>
              <span className={`text-[11px] font-label-caps px-3 py-1 rounded-full ${
                item.status === 'complete'
                  ? 'bg-[#22c55e]/10 text-[#22c55e]'
                  : 'bg-[#D4A853]/10 text-[#D4A853]'
              }`}>
                {item.status === 'complete' ? 'Complete' : 'Pending'}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="px-container-margin mb-8 animate-fade-in-up delay-200">
        <h3 className="font-headline-sm text-headline-sm text-primary mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#D4A853] text-[22px]">calendar_month</span>
          Key Dates
        </h3>
        <div className="relative pl-8">
          <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-[#D4A853]/40 to-[#D4A853]/10 rounded-full" />
          {keyDates.map((item, i) => (
            <div key={item.date} className="relative pb-7 last:pb-0 animate-fade-in" style={{ animationDelay: `${250 + i * 100}ms` }}>
              <div className="absolute -left-[19px] top-1.5 w-[26px] h-[26px] rounded-full bg-surface border-2 border-[#D4A853] flex items-center justify-center shadow-lg shadow-[#D4A853]/20">
                <div className="w-2 h-2 rounded-full bg-[#D4A853]" />
              </div>
              <p className="font-label-caps text-label-caps text-[#D4A853] mb-0.5">{item.date}</p>
              <p className="font-body-md text-body-md text-on-surface">{item.event}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-container-margin mb-8 animate-fade-in-up delay-300">
        <h3 className="font-headline-sm text-headline-sm text-primary mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#D4A853] text-[22px]">school</span>
          Entrance Exams by Country
        </h3>
        <div className="overflow-x-auto rounded-2xl border border-outline-variant/20 shadow-lg">
          <table className="w-full min-w-[400px]">
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, rgba(212,168,83,0.1) 0%, transparent 100%)' }}>
                <th className="px-5 py-4 font-label-caps text-label-caps text-[#D4A853] text-left">Country</th>
                <th className="px-5 py-4 font-label-caps text-label-caps text-[#D4A853] text-left">Exam</th>
              </tr>
            </thead>
            <tbody>
              {entranceExams.map((e, i) => (
                <tr key={e.country} className={`${i % 2 === 0 ? 'bg-surface/30' : 'bg-surface-container-low/20'} border-t border-outline-variant/10`}>
                  <td className="px-5 py-3.5 font-body-md text-body-md text-on-surface">
                    <span className="inline-flex items-center gap-2">
                      <CountryFlag country={e.country} className="h-3.5 w-[21px]" />
                      {e.country}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-body-md text-body-md text-[#D4A853]">{e.exam}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="px-container-margin mb-8 animate-fade-in-up delay-300">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="font-headline-sm text-headline-sm text-primary mb-2 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#D4A853] text-[22px]">edit_note</span>
              Start Your Application
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant mb-5">
              Select a country and university to draft your application. Our admissions team will follow up with the
              exact requirements, deadlines and document list.
            </p>
            <div className="flex items-start gap-2 rounded-xl border border-outline-variant bg-surface-variant/50 p-4">
              <span className="material-symbols-outlined text-primary">verified</span>
              <p className="font-body-md text-body-md text-on-surface-variant">
                This is a preliminary form. Official admission is always granted by the university&apos;s own
                admissions office.
              </p>
            </div>
          </div>
          <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 backdrop-blur-sm p-6 shadow-lg">
            <AdmissionForm />
          </div>
        </div>
      </section>

      <section className="px-container-margin pb-8 animate-fade-in-up delay-400">
        <div className="flex items-start gap-2 rounded-xl border border-outline-variant bg-surface-variant/50 p-4">
          <span className="material-symbols-outlined text-primary">verified</span>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Requirements, fees, and deadlines on this page are indicative and may change. Always confirm directly with
            the university&apos;s admissions office before applying.
          </p>
        </div>
      </section>

      <section className="px-container-margin pb-8 animate-fade-in-up delay-400">
        <Link href="/messages">
          <div className="rounded-2xl p-6 flex items-center justify-between shadow-xl relative overflow-hidden group cursor-pointer"
               style={{ background: 'linear-gradient(135deg, #D4A853 0%, #b8913a 100%)' }}>
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                 style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 100%)' }} />
            <div className="relative z-10">
              <h4 className="font-headline-sm text-headline-sm text-[#0a1628] mb-1">Chat with Advisor</h4>
              <p className="font-body-md text-body-md text-[#0a1628]/70">Get personalised application help</p>
            </div>
            <span className="material-symbols-outlined text-[#0a1628] relative z-10 text-[28px]">chat</span>
          </div>
        </Link>
      </section>
    </Layout>
  )
}
