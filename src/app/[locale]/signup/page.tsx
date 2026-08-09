import type { Metadata } from 'next'
import SignupContent from './signup-content'

export const metadata: Metadata = {
  title: 'Create account | EastLink University Finder',
  description: 'Create a free EastLink account to track applications, save universities and manage documents.',
  robots: { index: false, follow: true },
}

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const { next } = await searchParams
  return <SignupContent next={next} />
}
