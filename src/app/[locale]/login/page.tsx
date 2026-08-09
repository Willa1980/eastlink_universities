import type { Metadata } from 'next'
import LoginContent from './login-content'

export const metadata: Metadata = {
  title: 'Log in | EastLink University Finder',
  description: 'Log in to your EastLink account to manage applications, documents and more.',
  robots: { index: false, follow: true },
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const { next } = await searchParams
  return <LoginContent next={next} />
}
