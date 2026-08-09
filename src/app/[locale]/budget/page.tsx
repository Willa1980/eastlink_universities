import type { Metadata } from 'next'
import Layout from '@/components/Layout'
import BudgetEstimator from '@/components/BudgetEstimator'
import CurrencyConverter from '@/components/CurrencyConverter'
import CountryFlag from '@/components/CountryFlag'
import { livingCosts } from '@/data/livingCosts'

export const metadata: Metadata = {
  title: 'Cost & Budget Estimator | EastLink University Finder',
  description: 'Estimate the total cost of studying in East Africa — tuition, accommodation and living costs per year, plus an interactive currency converter.',
}

export default function BudgetPage() {
  return (
    <Layout activeNav="explore">
      <section className="gradient-hero relative overflow-hidden px-container-margin py-stack-lg text-center text-white animate-fade-in">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10">
          <span className="material-symbols-outlined text-[40px] text-[#D4A853] mb-3">savings</span>
          <h1 className="font-headline-lg text-headline-lg text-balance">Cost & Budget Estimator</h1>
          <p className="text-white/80 font-body-md mt-2 max-w-xl mx-auto">
            Plan your finances before you apply — combine tuition, accommodation and living costs into one annual budget.
          </p>
        </div>
      </section>

      <section className="px-container-margin pt-stack-md pb-10 animate-fade-in-up delay-100">
        <BudgetEstimator />
      </section>

      <section className="px-container-margin pb-10 animate-fade-in-up delay-200">
        <h3 className="font-headline-sm text-headline-sm text-primary mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#D4A853] text-[22px]">currency_exchange</span>
          Currency Converter
        </h3>
        <CurrencyConverter />
      </section>

      <section className="px-container-margin pb-10 animate-fade-in-up delay-200">
        <h3 className="font-headline-sm text-headline-sm text-primary mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#D4A853] text-[22px]">domain</span>
          Typical Monthly Costs by City
        </h3>
        <div className="overflow-x-auto rounded-2xl border border-outline-variant/20 shadow-lg">
          <table className="w-full min-w-[520px]">
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, rgba(212,168,83,0.1) 0%, transparent 100%)' }}>
                <th className="px-5 py-4 font-label-caps text-label-caps text-[#D4A853] text-left">City</th>
                <th className="px-5 py-4 font-label-caps text-label-caps text-[#D4A853] text-left">Living (excl. rent)</th>
                <th className="px-5 py-4 font-label-caps text-label-caps text-[#D4A853] text-left">Rent range / month</th>
              </tr>
            </thead>
            <tbody>
              {livingCosts.map((c, i) => (
                <tr key={c.city} className={`${i % 2 === 0 ? 'bg-surface/30' : 'bg-surface-container-low/20'} border-t border-outline-variant/10`}>
                  <td className="px-5 py-3.5 font-body-md text-body-md text-on-surface">
                    <span className="inline-flex items-center gap-2">
                      <CountryFlag country={c.country} className="h-3.5 w-[21px]" />
                      {c.city}
                      <span className="text-xs text-on-surface-variant">({c.country})</span>
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-body-md text-body-md text-on-surface">≈ ${c.monthlyLiving}/mo</td>
                  <td className="px-5 py-3.5 font-body-md text-body-md text-[#D4A853]">${c.monthlyRentMin} – ${c.monthlyRentMax}/mo</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-xs text-on-surface-variant">
          <span className="material-symbols-outlined text-[16px] text-primary-container">info</span>
          Costs are indicative planning estimates based on typical student spending and may vary by lifestyle, year and currency movements.
        </p>
      </section>

      <section className="px-container-margin pb-8 animate-fade-in-up delay-300">
        <div className="flex items-start gap-2 rounded-xl border border-outline-variant bg-surface-variant/50 p-4">
          <span className="material-symbols-outlined text-primary">verified</span>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Remember to budget for visa fees, flights, health insurance and a personal contingency fund. Use the
            Scholarship Finder to offset these costs.
          </p>
        </div>
      </section>
    </Layout>
  )
}
