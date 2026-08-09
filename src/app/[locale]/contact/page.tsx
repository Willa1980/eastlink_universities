'use client'

import { useState } from 'react'
import Layout from '@/components/Layout'

const contactChannels = [
  { icon: 'mail', label: 'Email', value: 'hello@eastlink.education' },
  { icon: 'call', label: 'Phone', value: '+254 700 123 456' },
  { icon: 'location_on', label: 'Office', value: 'Westlands, Nairobi, Kenya' },
  { icon: 'schedule', label: 'Hours', value: 'Mon–Fri, 8:00 AM – 6:00 PM EAT' },
]

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('sending')
    setError('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) {
        setStatus('error')
        setError(data.error || 'Something went wrong. Please try again.')
        return
      }
      setStatus('sent')
    } catch {
      setStatus('error')
      setError('Network error. Please check your connection and try again.')
    }
  }

  return (
    <Layout activeNav="home">
      <section className="gradient-hero relative overflow-hidden px-container-margin py-stack-lg text-center text-white animate-fade-in">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10">
          <span className="material-symbols-outlined text-[40px] text-[#D4A853] mb-3">headset_mic</span>
          <h1 className="font-headline-lg text-headline-lg text-balance">Contact Us</h1>
          <p className="text-white/80 font-body-md mt-2 max-w-xl mx-auto">Questions about a university, an application, or the platform itself — we&apos;re here to help.</p>
        </div>
      </section>

      <section className="px-container-margin pt-stack-md grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in-up delay-100">
        {contactChannels.map((c) => (
          <div key={c.label} className="card-hover rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-4 shadow-sm text-center">
            <span className="material-symbols-outlined text-[#D4A853] text-[28px]">{c.icon}</span>
            <p className="font-label-caps text-label-caps text-on-surface-variant mt-2">{c.label}</p>
            <p className="font-body-md text-body-md text-primary font-semibold mt-0.5">{c.value}</p>
          </div>
        ))}
      </section>

      <section className="px-container-margin pt-stack-md pb-8 animate-fade-in-up delay-200">
        <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 backdrop-blur-sm p-6 shadow-lg">
          <h2 className="font-headline-sm text-headline-sm text-primary mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-[#D4A853] text-[22px]">edit_note</span>
            Send a Message
          </h2>

          {status === 'sent' ? (
            <div className="text-center py-10 animate-scale-in">
              <span className="material-symbols-outlined text-[48px] text-[#22c55e]">check_circle</span>
              <h3 className="font-headline-sm text-headline-sm text-primary mt-3">Message Sent!</h3>
              <p className="font-body-md text-body-md text-on-surface-variant mt-1">Thanks {form.name.split(' ')[0] || 'there'} — we&apos;ll get back to you within one business day.</p>
              <button
                onClick={() => { setStatus('idle'); setForm({ name: '', email: '', subject: '', message: '' }) }}
                className="mt-5 rounded-xl bg-[#D4A853] text-[#0a1628] px-6 py-2.5 font-headline-sm text-[14px] hover:opacity-90 transition-opacity"
              >
                Send Another
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label-caps text-label-caps text-on-surface-variant">Your Name</span>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Amara Okafor"
                    className="w-full px-4 py-3 bg-surface-container-lowest border border-outline-variant/50 rounded-xl font-body-md focus:border-[#D4A853]/60 focus:ring-2 focus:ring-[#D4A853]/20 outline-none transition-all"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label-caps text-label-caps text-on-surface-variant">Email</span>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 bg-surface-container-lowest border border-outline-variant/50 rounded-xl font-body-md focus:border-[#D4A853]/60 focus:ring-2 focus:ring-[#D4A853]/20 outline-none transition-all"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="font-label-caps text-label-caps text-on-surface-variant">Subject</span>
                <input
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="How can we help?"
                  className="w-full px-4 py-3 bg-surface-container-lowest border border-outline-variant/50 rounded-xl font-body-md focus:border-[#D4A853]/60 focus:ring-2 focus:ring-[#D4A853]/20 outline-none transition-all"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label-caps text-label-caps text-on-surface-variant">Message</span>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us a little more..."
                  className="w-full px-4 py-3 bg-surface-container-lowest border border-outline-variant/50 rounded-xl font-body-md focus:border-[#D4A853]/60 focus:ring-2 focus:ring-[#D4A853]/20 outline-none transition-all resize-none"
                />
              </label>
              {status === 'error' && (
                <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600 ring-1 ring-red-200">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={status === 'sending'}
                className="self-start rounded-xl px-8 py-3 font-headline-sm text-[14px] text-[#0a1628] bg-[#D4A853] hover:opacity-90 transition-opacity shadow-lg shadow-[#D4A853]/25 disabled:opacity-60"
              >
                {status === 'sending' ? 'Sending…' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </section>
    </Layout>
  )
}
