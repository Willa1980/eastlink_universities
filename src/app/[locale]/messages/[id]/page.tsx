import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import MessageThread from './thread'

export async function generateMetadata({ params }: { params: Promise<{ id: string; locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'MessageDetail' })
  return { title: t('chat') }
}

export default async function ConversationPage({ params }: { params: Promise<{ id: string; locale: string }> }) {
  const { id } = await params
  return <MessageThread id={id} />
}
