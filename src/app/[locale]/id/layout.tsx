import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'Digital Student ID | EastLink University Finder',
  description: 'Your scannable EastLink student credential with QR code, profile and application reference.',
}

export default function StudentIdLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
