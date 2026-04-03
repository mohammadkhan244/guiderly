'use client'

import { useState } from 'react'
import Link from 'next/link'
import { PublicHeader } from '@/components/layout/PublicHeader'
import { PublicFooter } from '@/components/layout/PublicFooter'

export default function FreeSignupPage() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/free-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Something went wrong')
      setSubmitted(true)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <PublicHeader />
      <main className="min-h-screen py-16 px-6 flex items-center justify-center">
        <div className="max-w-md w-full">
          {!submitted ? (
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-[#7B5E3A]/10">
              <h1 className="text-2xl font-bold text-[#5A4228] mb-6">
                Start Your Daily Writing Practice — Free
              </h1>

              <p className="text-[#7B5E3A]/80 text-sm leading-relaxed mb-4">
                Each morning, you'll receive The Daily Muse prompt of the day — a single thoughtful question to guide your writing and reflection.
              </p>
              <p className="text-[#7B5E3A]/80 text-sm leading-relaxed mb-4">
                No account. No commitment. Just a daily invitation to show up for yourself.
              </p>
              <p className="text-[#7B5E3A]/80 text-sm leading-relaxed mb-6">
                You'll also receive occasional notes about the full Daily Muse practice and how to go deeper when you're ready.
              </p>

              <form onSubmit={handleSubmit}>
                <label className="block text-sm font-medium text-[#7B5E3A] mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-[#7B5E3A]/20 bg-white px-4 py-2.5 text-[#3B2F1E] placeholder:text-[#7B5E3A]/40 focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30 mb-4"
                />

                {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#7B5E3A] text-white font-semibold py-3 rounded-xl hover:bg-[#5A4228] transition-colors disabled:opacity-50"
                >
                  {loading ? 'Sending...' : 'Send Me the Daily Prompt'}
                </button>
              </form>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-[#7B5E3A]/10 text-center">
              <div className="text-4xl mb-4">✦</div>
              <h2 className="text-xl font-bold text-[#5A4228] mb-4">
                You're in.
              </h2>
              <p className="text-[#7B5E3A]/80 text-sm leading-relaxed mb-6">
                Your first Daily Muse prompt will arrive tomorrow morning. We're glad you're here.
              </p>

              <div className="pt-6 border-t border-[#7B5E3A]/10">
                <p className="text-sm text-[#7B5E3A]/70 mb-4">
                  Ready to go deeper? Create a full membership to access your private writing space, the Muse AI, and your personal archive.
                </p>
                <Link
                  href="/pricing"
                  className="inline-block bg-[#7B5E3A] text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-[#5A4228] transition-colors text-sm"
                >
                  View Membership Options
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
      <PublicFooter />
    </>
  )
}
