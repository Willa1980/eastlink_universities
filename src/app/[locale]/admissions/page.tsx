import { Link } from '@/i18n/navigation'
import type { Metadata } from 'next'
import Layout from '@/components/Layout'
import CountryFlag from '@/components/CountryFlag'
import AdmissionForm from '@/components/AdmissionForm'
import { getTranslations } from 'next-intl/server'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Admissions' })
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  }
}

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

export default async function AdmissionsPage() {
  const t = await getTranslations('Admissions')
  const checklist = [
    { label: t('checklistSubmitApplication'), status: 'complete' as const },
    { label: t('checklistUploadDocuments'), status: 'complete' as const },
    { label: t('checklistPayFee'), status: 'pending' as const },
    { label: t('checklistAttendInterview'), status: 'pending' as const },
  ]
  return (
    <Layout>
      <section className="gradient-hero px-container-margin py-stack-lg text-center animate-fade-in">
        <h1 className="font-headline-lg text-headline-lg text-white text-balance">{t('title')}</h1>
        <p className="text-white/80 font-body-md mt-2 max-w-xl mx-auto">{t('subtitle')}</p>
      </section>

      <section className="px-container-margin mt-6 mb-8 animate-fade-in-up delay-100">
        <h3 className="font-headline-sm text-headline-sm text-primary mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#D4A853] text-[22px]">checklist</span>
          {t('checklistTitle')}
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
                {item.status === 'complete' ? t('statusComplete') : t('statusPending')}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="px-container-margin mb-8 animate-fade-in-up delay-200">
        <h3 className="font-headline-sm text-headline-sm text-primary mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#D4A853] text-[22px]">calendar_month</span>
          {t('keyDatesTitle')}
        </h3>
        <div className="relative pl-8">
          <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-[#D4A853]/40 to-[#D4A853]/10 rounded-full" />
          {keyDates.map((item, i) => (
            <div key={item.date} className="relative pb-7 last:pb-0 animate-fade-in" style={{ animationDelay: `${250 + i * 100}ms` }}>
              <div className="absolute -left-[19px] top-1.5 w-[26px] h-[26px] rounded-full bg-surface border-2 border-[#D4A853] flex items-center justify-center shadow-lg shadow-[#D4A853]/20">
                <div className="w-2 h-2 rounded-full bg-[#D4A853]" />
              </div>
              <p className="font-label-caps text-label-caps text-[#D4A853] mb-0.5">{item.date}</p>
              <p className="font-body-md text-body-md text-on-surface">{t(`keyDates.${i}`)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-container-margin mb-8 animate-fade-in-up delay-300">
        <h3 className="font-headline-sm text-headline-sm text-primary mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#D4A853] text-[22px]">school</span>
          {t('examsTitle')}
        </h3>
        <div className="overflow-x-auto rounded-2xl border border-outline-variant/20 shadow-lg">
          <table className="w-full min-w-[400px]">
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, rgba(212,168,83,0.1) 0%, transparent 100%)' }}>
                <th className="px-5 py-4 font-label-caps text-label-caps text-[#D4A853] text-left">{t('examCountry')}</th>
                <th className="px-5 py-4 font-label-caps text-label-caps text-[#D4A853] text-left">{t('examName')}</th>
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
              {t('startApplicationTitle')}
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant mb-5">{t('startApplicationBody')}</p>
            <div className="flex items-start gap-2 rounded-xl border border-outline-variant bg-surface-variant/50 p-4">
              <span className="material-symbols-outlined text-primary">verified</span>
              <p className="font-body-md text-body-md text-on-surface-variant">{t('preliminaryNote')}</p>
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
          <p className="font-body-md text-body-md text-on-surface-variant">{t('indicativeNote')}</p>
        </div>
      </section>

      <section className="px-container-margin pb-8 animate-fade-in-up delay-400">
        <Link href="/messages">
          <div className="rounded-2xl p-6 flex items-center justify-between shadow-xl relative overflow-hidden group cursor-pointer"
               style={{ background: 'linear-gradient(135deg, #D4A853 0%, #b8913a 100%)' }}>
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                 style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 100%)' }} />
            <div className="relative z-10">
              <h4 className="font-headline-sm text-headline-sm text-[#0a1628] mb-1">{t('advisorCtaTitle')}</h4>
              <p className="font-body-md text-body-md text-[#0a1628]/70">{t('advisorCtaBody')}</p>
            </div>
            <span className="material-symbols-outlined text-[#0a1628] relative z-10 text-[28px]">chat</span>
          </div>
        </Link>
      </section>
    </Layout>
  )
}