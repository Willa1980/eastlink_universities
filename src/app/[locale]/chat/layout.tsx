import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'Live Chat | EastLink University Finder',
  description: 'Chat with the AI assistant, university support teams and current students across East Africa.',
}

export default function ChatLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
