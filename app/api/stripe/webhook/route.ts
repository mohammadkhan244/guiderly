import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe/client'
import { createAdminClient } from '@/lib/supabase/admin'
import { resend, FROM_EMAIL } from '@/lib/resend/client'

// Do NOT use NextResponse.json for webhook — Stripe needs the raw body
export async function POST(request: NextRequest) {
  const rawBody = await request.text()
  const signature = request.headers.get('stripe-signature')

  if (!signature) {
    return new Response('Missing stripe-signature header', { status: 400 })
  }

  let event
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err: any) {
    console.error('Stripe webhook signature verification failed:', err.message)
    return new Response(`Webhook error: ${err.message}`, { status: 400 })
  }

  const admin = createAdminClient()

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as any
      const userId = session.metadata?.supabase_user_id
      if (!userId) break

      if (session.mode === 'payment') {
        // Lifetime payment
        await admin
          .from('user_profiles')
          .update({ membership_tier: 'lifetime', membership_status: 'active' })
          .eq('user_id', userId)
      } else if (session.mode === 'subscription') {
        // Trial started
        await admin
          .from('user_profiles')
          .update({ membership_status: 'trial' })
          .eq('user_id', userId)
      }

      // Send welcome email
      await sendWelcomeEmail(admin, userId)
      break
    }

    case 'customer.subscription.updated': {
      const sub = event.data.object as any
      const userId = await getUserIdFromCustomer(admin, sub.customer)
      if (!userId) break

      if (sub.status === 'active') {
        await admin
          .from('user_profiles')
          .update({ membership_status: 'active' })
          .eq('user_id', userId)
      } else if (sub.status === 'trialing') {
        await admin
          .from('user_profiles')
          .update({ membership_status: 'trial' })
          .eq('user_id', userId)
      }
      break
    }

    case 'customer.subscription.deleted': {
      const sub = event.data.object as any
      const userId = await getUserIdFromCustomer(admin, sub.customer)
      if (!userId) break

      await admin
        .from('user_profiles')
        .update({ membership_status: 'cancelled' })
        .eq('user_id', userId)
      break
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as any
      const userId = await getUserIdFromCustomer(admin, invoice.customer)
      if (!userId) break

      await admin
        .from('user_profiles')
        .update({ membership_status: 'expired' })
        .eq('user_id', userId)
      break
    }

    case 'invoice.payment_succeeded': {
      const invoice = event.data.object as any
      if (invoice.billing_reason === 'subscription_create') break // already handled
      const userId = await getUserIdFromCustomer(admin, invoice.customer)
      if (!userId) break

      await admin
        .from('user_profiles')
        .update({ membership_status: 'active' })
        .eq('user_id', userId)
      break
    }
  }

  return new Response('OK', { status: 200 })
}

async function getUserIdFromCustomer(admin: any, customerId: string): Promise<string | null> {
  const { data } = await admin
    .from('user_profiles')
    .select('user_id')
    .eq('stripe_customer_id', customerId)
    .single()
  return data?.user_id ?? null
}

async function sendWelcomeEmail(admin: any, userId: string) {
  try {
    const { data: profile } = await admin
      .from('user_profiles')
      .select('first_name')
      .eq('user_id', userId)
      .single()

    const { data: authUser } = await admin.auth.admin.getUserById(userId)
    const email = authUser?.user?.email
    if (!email) return

    const { data: template } = await admin
      .from('email_templates')
      .select('subject, body_html, greeting_line')
      .eq('name', 'welcome')
      .single()

    const firstName = profile?.first_name ?? 'Friend'
    const subject = (template?.subject ?? 'Welcome to The Daily Muse')
      .replace('{{first_name}}', firstName)

    const body = `
      <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; color: #3B2F1E;">
        <p>${(template?.greeting_line ?? 'Welcome, {{first_name}},').replace('{{first_name}}', firstName)}</p>
        ${template?.body_html ?? ''}
        <p style="margin-top: 2rem; color: #8B7340; font-style: italic;">The Daily Muse Team</p>
      </div>
    `

    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject,
      html: body,
    })
  } catch (err) {
    console.error('Failed to send welcome email:', err)
  }
}
