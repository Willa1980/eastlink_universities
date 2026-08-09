import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'Messages | EastLink University Finder',
  description: 'Chat with university admissions teams and EastLink advisors across East Africa.',
}

export default function MessagesLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
