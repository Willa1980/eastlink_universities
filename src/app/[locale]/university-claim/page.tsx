import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { universities } from '@/data/universities'
import Layout from '@/components/Layout'

export default async function UniversityClaimPage({
  params,
}: {
  params: Promise<{ slug?: string; locale: string }>
}) {
  const { slug } = await params
  const t = await getTranslations('University')
  const uni = slug ? universities.find((u) => u.slug === slug) : null

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-brand">{t('claimTitle') || 'Claim Your University Listing'}</h1>
          <p className="text-muted mt-2">
            {t('claimSubtitle') || 'Verify your affiliation and manage your university’s profile on East African Universities.'}
          </p>
        </div>

        {!uni && (
          <div className="bg-red-50 border border-red-100 rounded-lg p-6 mb-8">
            <h2 className="text-red-900 font-semibold mb-2">University not found</h2>
            <p className="text-red-700">
              We couldn’t find a university with that identifier. Please check the URL or browse the
              <a href="/directory" className="underline">University Directory</a>.
            </p>
          </div>
        )}

        {uni && (
          <form
            action="/api/universities/claim"
            method="POST"
            className="space-y-6 bg-card p-8 rounded-xl border shadow-sm"
          >
            <input type="hidden" name="slug" value={uni.slug} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  {t('universityName') || 'University Name'}
                </label>
                <input
                  name="universityName"
                  type="text"
                  value={uni.name}
                  readOnly
                  className="w-full px-4 py-2 bg-muted border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  {t('yourEmail') || 'Your Email Address'}
                </label>
                <input
                  name="email"
                  type="email"
                  placeholder="you@university.ac.ke"
                  required
                  className="w-full px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-brand"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  {t('yourName') || 'Your Full Name'}
                </label>
                <input
                  name="contactName"
                  type="text"
                  placeholder="Jane Adhiambo"
                  required
                  className="w-full px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-brand"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  {t('yourPosition') || 'Your Position / Title'}
                </label>
                <input
                  name="position"
                  type="text"
                  placeholder="Admissions Officer"
                  className="w-full px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-brand"
                />
              </div>
              <div md:colSpan={2}>
                <label className="block text-sm font-medium text-foreground mb-2">
                  {t('yourPhone') || 'Phone Number (optional)'}
                </label>
                <input
                  name="contactPhone"
                  type="tel"
                  placeholder="+254 700 000 000"
                  className="w-full px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-brand"
                />
              </div>
            </div>

            <div className="pt-6 border-t">
              <p className="text-xs text-muted mb-4">
                By submitting this claim, you agree to represent {uni.name} and keep its
                listing information accurate. An administrator will verify your request within
                2–5 business days.
              </p>
              <button
                type="submit"
                className="w-full md:w-auto px-8 py-3 bg-brand text-white rounded-lg font-medium hover:bg-brand-dark transition"
              >
                {t('submitClaim') || 'Submit Claim'}
              </button>
            </div>
          </form>
        )}
      </div>
    </Layout>
  )
}
