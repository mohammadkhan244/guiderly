import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { stripe, TIER_PRICES } from '@/lib/stripe/client'

export async function POST(request: NextRequest) {
  const { firstName, lastName, email, password, tier, discountCode } = await request.json()

  if (!firstName || !email || !password || !tier) {
    return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 })
  }

  if (!TIER_PRICES[tier]) {
    return NextResponse.json({ error: 'Invalid membership tier.' }, { status: 400 })
  }

  const admin = createAdminClient()

  // Create Supabase auth user
  const { data: authData, error: authError } = await admin.auth.admin.createUser({
    email,
    password,
    user_metadata: { first_name: firstName, last_name: lastName },
    email_confirm: true,
  })

  if (authError) {
    if (authError.message.includes('already registered')) {
      return NextResponse.json({ error: 'An account with this email already exists. Please log in.' }, { status: 409 })
    }
    return NextResponse.json({ error: authError.message }, { status: 500 })
  }

  const userId = authData.user.id

  // Create Stripe customer
  const customer = await stripe.customers.create({
    email,
    name: `${firstName} ${lastName}`.trim(),
    metadata: { supabase_user_id: userId },
  })

  // Update profile with Stripe customer ID
  await admin
    .from('user_profiles')
    .update({ stripe_customer_id: customer.id, membership_tier: tier as any })
    .eq('user_id', userId)

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

  let checkoutUrl: string

  if (tier === 'lifetime') {
    // One-time payment — Stripe Checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customer.id,
      mode: 'payment',
      line_items: [{ price: TIER_PRICES.lifetime, quantity: 1 }],
      success_url: `${appUrl}/welcome?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/pricing`,
      discounts: discountCode ? [{ coupon: discountCode }] : undefined,
      metadata: { supabase_user_id: userId },
    })
    checkoutUrl = session.url!
  } else {
    // Subscription with trial
    const session = await stripe.checkout.sessions.create({
      customer: customer.id,
      mode: 'subscription',
      line_items: [{ price: TIER_PRICES[tier], quantity: 1 }],
      subscription_data: { trial_period_days: 7 },
      success_url: `${appUrl}/welcome?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/pricing`,
      discounts: discountCode ? [{ coupon: discountCode }] : undefined,
      metadata: { supabase_user_id: userId },
    })
    checkoutUrl = session.url!
  }

  return NextResponse.json({ checkoutUrl })
}
