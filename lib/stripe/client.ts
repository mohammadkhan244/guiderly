import Stripe from 'stripe'

// Lazy singleton — avoids build-time failure when env vars are not set
let _stripe: Stripe | null = null
function getStripe(): Stripe {
  if (!_stripe) _stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2025-03-31.basil' })
  return _stripe
}

export const stripe = new Proxy({} as Stripe, {
  get(_target, prop) {
    return (getStripe() as any)[prop]
  },
})

export const TIER_PRICES: Record<string, string> = {
  monthly: process.env.STRIPE_MONTHLY_PRICE_ID!,
  annual: process.env.STRIPE_ANNUAL_PRICE_ID!,
  lifetime: process.env.STRIPE_LIFETIME_PRICE_ID!,
}

export const TIER_DISPLAY: Record<string, { name: string; amount: string; interval: string }> = {
  monthly: { name: 'Monthly Membership', amount: '$24', interval: 'month' },
  annual: { name: 'Annual Membership', amount: '$199', interval: 'year' },
  lifetime: { name: 'Lifetime Membership', amount: '$333', interval: 'one-time' },
}
