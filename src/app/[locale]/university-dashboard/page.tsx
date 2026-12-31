import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import Layout from '@/components/Layout'
import { universities } from '@/data/universities'

export default function UniversityDashboardPage() {
  const { data: session } = useSession()
  const uniId = (session?.user as { universityId?: string } | undefined)?.universityId
  const uni = universities.find((u) => u.id === uniId)
  const [claims, setClaims] = useState<any[]>([])
  const [updates, setUpdates] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!session?.user) return
    loadData()
  }, [session])

  async function loadData() {
    try {
      const [claimsRes, updatesRes] = await Promise.all([
        fetch('/api/admin/university-claims', { cache: 'no-store' }),
        fetch('/api/admin/university-updates', { cache: 'no-store' }),
      ])
      const claimsData = await claimsRes.json()
      const updatesData = await updatesRes.json()
      setClaims(Array.isArray(claimsData.claims) ? claimsData.claims : [])
      setUpdates(Array.isArray(updatesData.updates) ? updatesData.updates : [])
    } catch {
      setClaims([])
      setUpdates([])
    } finally {
      setLoading(false)
    }
  }

  if (!session?.user) {
    return (
      <Layout>
        <div className="max-w-xl mx-auto px-6 py-12 text-center">
          <h1 className="text-2xl font-bold">University Dashboard</h1>
          <p className="mt-4">You need to be logged in as a university administrator to access this page.</p>
          <a href="/login" className="mt-6 inline-block px-6 py-2 bg-brand text-white rounded-lg">Log in</a>
        </div>
      </Layout>
    )
  }

  if (!uniId || !uni) {
    return (
      <Layout>
        <div className="max-w-xl mx-auto px-6 py-12 text-center">
          <h1 className="text-2xl font-bold">University Dashboard</h1>
          <p className="mt-4">
            Your account is not linked to a university. Please{' '}
            <a href={`/university-claim/${uniId || ''}`} className="underline">
              claim your university listing
            </a>
            first.
          </p>
        </div>
      </Layout>
    )
  }

  if (loading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-6 py-12">
          <h1 className="text-2xl font-bold">University Dashboard</h1>
          <p className="mt-4">Loading…</p>
        </div>
      </Layout>
    )
  }

  const myClaims = claims.filter((c) => c.slug === uni.slug)
  const myUpdates = updates.filter((u) => u.slug === uni.slug)

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">{uni.name} Dashboard</h1>
            <p className="text-muted">{uni.location.city}, {uni.location.country}</p>
          </div>
          <a
            href={`/university/${uni.slug}`}
            className="px-6 py-2 bg-brand text-white rounded-lg hover:bg-brand-dark transition"
          >
            View Public Listing
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-card p-6 rounded-xl border shadow-sm">
            <p className="text-sm text-muted">Listing Status</p>
            <p className="text-xl font-semibold mt-1">
              {myClaims.length > 0 ? myClaims[0].status.toUpperCase() : 'NOT CLAIMED'}
            </p>
          </div>
          <div className="bg-card p-6 rounded-xl border shadow-sm">
            <p className="text-sm text-muted">Pending Updates</p>
            <p className="text-xl font-semibold mt-1">{myUpdates.filter((u) => u.status === 'pending').length}</p>
          </div>
          <div className="bg-card p-6 rounded-xl border shadow-sm">
            <p className="text-sm text-muted">Applied Updates</p>
            <p className="text-xl font-semibold mt-1">{myUpdates.filter((u) => u.status === 'applied').length}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-card p-6 rounded-xl border shadow-sm">
            <h2 className="text-lg font-bold mb-4">Your Claim</h2>
            {myClaims.length === 0 ? (
              <p className="text-muted">
                You haven’t claimed this university yet.{" "}
                <a href={`/university-claim/${uni.slug}`} className="underline">
                  Claim now
                </a>
                .
              </p>
            ) : (
              <div className="space-y-3">
                <p><strong>Status:</strong> {myClaims[0].status}</p>
                <p><strong>Submitted:</strong> {new Date(myClaims[0].createdAt).toLocaleDateString()}</p>
                {myClaims[0].verifiedAt && (
                  <p><strong>Verified:</strong> {new Date(myClaims[0].verifiedAt).toLocaleDateString()}</p>
                )}
              </div>
            )}
          </div>

          <div className="bg-card p-6 rounded-xl border shadow-sm">
            <h2 className="text-lg font-bold mb-4">Submitted Updates</h2>
            {myUpdates.length === 0 ? (
              <p className="text-muted">No updates submitted yet.</p>
            ) : (
              <ul className="space-y-3">
                {myUpdates.map((u) => (
                  <li key={u.id} className="p-3 rounded-lg border bg-muted/50">
                    <p className="text-sm font-medium">{u.field}</p>
                    <p className="text-xs text-muted">Status: <span className="capitalize">{u.status}</span></p>
                    {u.adminNote && <p className="text-xs text-muted mt-1">Admin: {u.adminNote}</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="mt-10 bg-card p-6 rounded-xl border shadow-sm">
          <h2 className="text-lg font-bold mb-4">Submit a Listing Update</h2>
          <p className="text-muted mb-4">
            Request changes to your university’s public listing. An administrator will review each
            update before it goes live.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              const formData = new FormData(e.target as HTMLFormElement)
              const field = formData.get('field') as string
              const newValue = formData.get('newValue') as string
              await fetch(`/api/universities/${uni.slug}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ field, newValue }),
              })
              e.target.reset()
              loadData()
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-medium mb-2">Field to Update</label>
              <select name="field" className="w-full px-4 py-2 border rounded-lg">
                <option value="tuitionUSD">Tuition (USD/year)</option>
                <option value="description">Description</option>
                <option value="contact.email">Contact Email</option>
                <option value="contact.phone">Contact Phone</option>
                <option value="contact.address">Contact Address</option>
                <option value="contact.website">Website</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">New Value</label>
              <input
                name="newValue"
                type="text"
                required
                className="w-full px-4 py-2 border rounded-lg"
              />
            </div>
            <button type="submit" className="w-full px-6 py-3 bg-brand text-white rounded-lg font-medium hover:bg-brand-dark transition">
              Submit Update
            </button>
          </form>
        </div>
      </div>
    </Layout>
  )
}
