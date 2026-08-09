import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'Discover Universities | EastLink University Finder',
  description: 'Browse and filter East African universities by country, programme, budget and duration.',
}

export default function DiscoverLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
