import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'Events & Open Days | EastLink University Finder',
  description: 'Campus tours, open days, webinars and career fairs at East African universities.',
}

export default function EventsLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
