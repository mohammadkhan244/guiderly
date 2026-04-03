'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { PublicHeader } from '@/components/layout/PublicHeader'
import { CheckoutForm } from '@/components/checkout/CheckoutForm'

const TIER_INFO: Record<string, {
  name: string
  description: string
  price: string
  features: string[]
  mode: 'subscription' | 'payment'
}> = {
  monthly: {
    name: 'Monthly Membership',
    description: 'Full access to The Daily Muse writing platform.',
    price: '$24/month after your 7-day free trial',
    features: ['Private writing space', 'Daily prompts', 'Muse AI (2 calls/day)', 'Writing archive', 'Weekly themes'],
    mode: 'subscription',
  },
  annual: {
    name: 'Annual Membership',
    description: 'A full year of uninterrupted daily practice.',
    price: '$199/year after your 7-day free trial',
    features: ['Everything in Monthly', '30% savings', 'Full year access', 'All workshops'],
    mode: 'subscription',
  },
  lifetime: {
    name: 'Lifetime Membership',
    description: 'Patron access — limited to the first 50 members.',
    price: '$333 one-time payment',
    features: ['Lifetime access', 'All features forever', 'All workshops and events', 'Early access to new offerings'],
    mode: 'payment',
  },
}

function CheckoutContent() {
  const params = useSearchParams()
  const tierKey = params.get('tier') ?? 'monthly'
  const tier = TIER_INFO[tierKey] ?? TIER_INFO.monthly

  return (
    <div className="max-w-2xl mx-auto">
      <Link href="/pricing" className="text-sm text-[#7B5E3A] hover:underline mb-6 inline-block">
        ← Back to Pricing
      </Link>

      <div className="bg-white rounded-2xl shadow-lg border border-[#7B5E3A]/10 overflow-hidden">
        {/* Membership info */}
        <div className="bg-[#F5F0E8] px-8 py-6 border-b border-[#7B5E3A]/10">
          <p className="text-sm text-[#7B5E3A]/70 mb-1">You have selected:</p>
          <h1 className="text-xl font-bold text-[#5A4228] mb-2">
            {tier.name}
          </h1>
          <p className="text-[#7B5E3A]/80 text-sm mb-4">{tier.description}</p>

          <ul className="space-y-1.5 mb-4">
            {tier.features.map(f => (
              <li key={f} className="flex gap-2 text-sm text-[#5A4228]/80">
                <span className="text-[#8B7340]">✓</span>
                {f}
              </li>
            ))}
          </ul>

          <div className="bg-white/70 rounded-lg px-4 py-3 border border-[#7B5E3A]/10">
            <span className="text-sm font-semibold text-[#5A4228]">{tier.price}</span>
          </div>
        </div>

        {/* Account + payment form */}
        <div className="px-8 py-6">
          <CheckoutForm tier={tierKey} tierInfo={tier} />
        </div>
      </div>
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <>
      <PublicHeader logoOnly />
      <main className="min-h-screen py-12 px-6">
        <Suspense fallback={<div className="text-center text-[#7B5E3A]">Loading...</div>}>
          <CheckoutContent />
        </Suspense>
      </main>
    </>
  )
}
