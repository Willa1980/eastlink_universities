import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'Scholarships & Funding | EastLink University Finder',
  description: 'Scholarships, grants and government loans available to students across East Africa.',
}

export default function ScholarshipsLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
