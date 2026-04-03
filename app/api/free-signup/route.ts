import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { resend, FROM_EMAIL } from '@/lib/resend/client'

export async function POST(request: NextRequest) {
  const { email } = await request.json()

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 })
  }

  const admin = createAdminClient()

  const { error } = await admin
    .from('free_email_subscribers')
    .upsert({ email: email.toLowerCase().trim(), status: 'active' }, { onConflict: 'email' })

  if (error && !error.message.includes('duplicate')) {
    return NextResponse.json({ error: 'Could not subscribe. Please try again.' }, { status: 500 })
  }

  // Add to Resend audience if configured
  if (process.env.RESEND_FREE_AUDIENCE_ID) {
    try {
      await resend.contacts.create({
        email: email.toLowerCase().trim(),
        audienceId: process.env.RESEND_FREE_AUDIENCE_ID,
      })
    } catch {}
  }

  return NextResponse.json({ ok: true })
}
