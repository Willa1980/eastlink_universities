import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Layout from '@/components/Layout'
import ChatWindow from '@/components/ChatWindow'
import { chatMessages, conversations } from '@/data/messages'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const conv = conversations.find((c) => c.id === id)
  if (!conv) return { title: 'Conversation Not Found' }
  return {
    title: `${conv.from} | EastLink University Finder`,
    description: `Chat with ${conv.from} about admissions, tuition and studying in East Africa.`,
  }
}

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const conv = conversations.find((c) => c.id === id)
  if (!conv) notFound()

  return (
    <Layout activeNav="saved">
      <div className="sticky top-0 z-10 bg-surface/80 backdrop-blur-md border-b border-outline-variant/20 px-container-margin py-3 flex items-center gap-3">
        <Link href="/messages" className="flex items-center justify-center w-10 h-10 -ml-2 rounded-xl hover:bg-[#D4A853]/10 transition-all duration-300">
          <span className="material-symbols-outlined text-[#D4A853]">arrow_back</span>
        </Link>
        <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-lg"
             style={{ background: 'linear-gradient(135deg, rgba(212,168,83,0.2) 0%, rgba(212,168,83,0.05) 100%)' }}>
          <span className="font-headline-sm text-headline-sm text-[#D4A853]">{conv?.fromInitials ?? '?'}</span>
        </div>
        <div>
          <h3 className="font-headline-sm text-headline-sm text-primary">{conv?.from ?? 'Chat'}</h3>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#22c55e] animate-pulse" />
            <span className="text-label-caps text-label-caps text-[#22c55e]">Online</span>
          </div>
        </div>
      </div>

      <ChatWindow
        initialMessages={chatMessages}
        conv={{ from: conv.from, fromInitials: conv.fromInitials }}
      />
    </Layout>
  )
}
