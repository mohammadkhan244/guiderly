import Link from 'next/link'
import { PublicHeader } from '@/components/layout/PublicHeader'
import { PublicFooter } from '@/components/layout/PublicFooter'

const tiers = [
  {
    id: 'free',
    name: 'The Free Daily Muse',
    price: 'Free',
    priceDetail: 'No credit card required',
    cta: 'Select',
    ctaHref: '/free-signup',
    highlighted: false,
    features: [
      'Daily prompt by email every morning',
      'Daily invitation to reflect',
      'Early notice of workshops and events',
      'No account required',
    ],
    note: null,
  },
  {
    id: 'monthly',
    name: 'A Month of Writing and Reflection',
    price: '$0 now',
    priceDetail: 'then $24/month after 7-day trial',
    cta: 'Select',
    ctaHref: '/checkout?tier=monthly',
    highlighted: false,
    features: [
      'Private writing space inside the platform',
      'Daily prompts and reflective follow-up questions',
      'Muse AI — reads your writing, asks one precise question',
      'Searchable writing archive',
      'Workshop replays',
      'Weekly theme analysis',
    ],
    note: null,
  },
  {
    id: 'annual',
    name: 'Best Offer: The Annual Daily Muse',
    price: '$0 now',
    priceDetail: 'then $199/year after 7-day trial',
    cta: 'Select',
    ctaHref: '/checkout?tier=annual',
    highlighted: true,
    features: [
      'Everything in Monthly',
      '30% savings vs. monthly billing',
      'Full year of uninterrupted practice',
      'Support for long-term vision and growth',
    ],
    note: 'Best for writers who are committed to the practice.',
  },
  {
    id: 'lifetime',
    name: 'Founder — Lifetime Membership',
    price: '$333',
    priceDetail: 'One-time payment — limited to first 50',
    cta: 'Select',
    ctaHref: '/checkout?tier=lifetime',
    highlighted: false,
    features: [
      'Lifetime access to all features',
      'All workshops and live events',
      'Early access to new offerings',
      'Patronage, not a deal',
      'Limited availability',
    ],
    note: 'After 50 Founder memberships, this tier closes at $500.',
  },
]

export default function PricingPage() {
  return (
    <>
      <PublicHeader logoOnly />
      <main className="min-h-screen py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <Link href="/" className="text-sm text-[#7B5E3A] hover:underline mb-8 inline-block">
            ← Return to Home
          </Link>

          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-[#5A4228] mb-4">
              Choose Your Way Into the Practice
            </h1>
            <p className="text-lg text-[#7B5E3A]/80 max-w-2xl mx-auto leading-relaxed">
              Daily Muse is a daily writing practice for people who want to examine their lives, develop intuition, and learn from their own experience. Choose the level that matches how ready you are to practice.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {tiers.map((tier) => (
              <div
                key={tier.id}
                className={`
                  bg-white rounded-2xl p-6 flex flex-col shadow-sm
                  ${tier.highlighted
                    ? 'border-2 border-[#4A5C2A] shadow-md relative'
                    : 'border border-[#7B5E3A]/15'
                  }
                `}
              >
                {tier.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-[#4A5C2A] text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                      Best Offer
                    </span>
                  </div>
                )}

                <div className="mb-4">
                  <h2 className="font-bold text-[#5A4228] text-sm leading-snug mb-3">{tier.name}</h2>
                  <div className="text-2xl font-bold text-[#7B5E3A]">{tier.price}</div>
                  <div className="text-xs text-[#7B5E3A]/60 mt-1">{tier.priceDetail}</div>
                </div>

                <ul className="space-y-2 mb-6 flex-1">
                  {tier.features.map((f) => (
                    <li key={f} className="flex gap-2 text-sm text-[#5A4228]/80">
                      <span className="text-[#8B7340] shrink-0">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>

                {tier.note && (
                  <p className="text-xs text-[#7B5E3A]/60 italic mb-4">{tier.note}</p>
                )}

                <Link
                  href={tier.ctaHref}
                  className={`
                    w-full text-center font-semibold py-2.5 rounded-xl text-sm transition-colors
                    ${tier.highlighted
                      ? 'bg-[#4A5C2A] text-white hover:bg-[#3A4C1A]'
                      : 'bg-[#7B5E3A] text-white hover:bg-[#5A4228]'
                    }
                  `}
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>

          <div className="max-w-xl mx-auto text-center bg-[#F5F0E8] rounded-2xl p-8 border border-[#7B5E3A]/10">
            <h3 className="font-bold text-[#5A4228] mb-3">A Note on Commitment</h3>
            <p className="text-[#7B5E3A]/80 text-sm leading-relaxed">
              The Daily Muse works when it is used. If you're not ready to show up consistently, that's okay. The free tier will still be here when you are.
            </p>
          </div>
        </div>
      </main>
      <PublicFooter />
    </>
  )
}
