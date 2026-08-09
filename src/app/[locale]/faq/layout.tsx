import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'FAQ | EastLink University Finder',
  description: 'Frequently asked questions about applying to and funding universities across East Africa.',
}

export default function FaqLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
