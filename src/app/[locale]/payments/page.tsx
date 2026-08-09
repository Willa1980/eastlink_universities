import { Suspense } from 'react'
import type { Metadata } from 'next'
import Layout from '@/components/Layout'
import PaymentsContent from './payments-content'

export const metadata: Metadata = {
  title: 'Payments | EastLink',
  description: 'Pay application fees, visa processing and accommodation deposits for your study journey in East Africa.',
}

export default function PaymentsPage() {
  return (
    <Layout activeNav="profile">
      <Suspense fallback={null}>
        <PaymentsContent />
      </Suspense>
    </Layout>
  )
}
