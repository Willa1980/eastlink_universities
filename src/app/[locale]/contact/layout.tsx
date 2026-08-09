import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'Contact Us | EastLink University Finder',
  description: 'Reach the EastLink support team and partner university admissions offices across East Africa.',
}

export default function ContactLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
