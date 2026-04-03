import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { resend, FROM_EMAIL } from '@/lib/resend/client'
import { getMountainToday, formatDisplayDate } from '@/lib/utils/dates'

export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const admin = createAdminClient()
  const today = getMountainToday()
  const todayDisplay = formatDisplayDate(today)

  // Get today's prompt (check override first)
  let prompt: any = null
  const { data: override } = await admin
    .from('prompt_overrides')
    .select('*')
    .eq('override_date', today)
    .maybeSingle()

  if (override) {
    prompt = override
  } else {
    const { data } = await admin
      .from('daily_prompts')
      .select('*')
      .eq('prompt_date', today)
      .maybeSingle()
    prompt = data
  }

  if (!prompt) {
    console.error(`No prompt found for ${today}`)
    return NextResponse.json({ error: 'No prompt for today' }, { status: 500 })
  }

  // Load email template
  const { data: template } = await admin
    .from('email_templates')
    .select('*')
    .eq('name', 'daily_prompt')
    .single()

  const promptText = prompt.prompt_text

  // Send to paid members
  const { data: paidMembers } = await admin
    .from('user_profiles')
    .select('user_id, first_name')
    .in('membership_status', ['active', 'trial'])
    .in('membership_tier', ['monthly', 'annual', 'lifetime'])

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://dailymuse.co'

  let sentPaid = 0
  for (const member of paidMembers ?? []) {
    try {
      const { data: authUser } = await admin.auth.admin.getUserById(member.user_id)
      const email = authUser?.user?.email
      if (!email) continue

      const firstName = member.first_name ?? 'Friend'
      const subject = (template?.subject ?? 'Your Daily Muse Prompt — {{date}}')
        .replace('{{date}}', todayDisplay)
        .replace('{{first_name}}', firstName)

      const greeting = (template?.greeting_line ?? 'Good Morning {{first_name}},').replace('{{first_name}}', firstName)

      const body = buildEmailHtml({
        greeting,
        promptText,
        bodyHtml: template?.body_html ?? '',
        ctaHref: `${appUrl}/daily-muse`,
        ctaText: 'Write in Your Daily Muse',
        isPaid: true,
      })

      await resend.emails.send({ from: FROM_EMAIL, to: email, subject, html: body })
      sentPaid++
    } catch (err) {
      console.error(`Failed to send to paid member ${member.user_id}:`, err)
    }
  }

  // Send to free email subscribers
  const { data: freeSubscribers } = await admin
    .from('free_email_subscribers')
    .select('email')
    .eq('status', 'active')

  let sentFree = 0
  for (const sub of freeSubscribers ?? []) {
    try {
      const subject = (template?.subject ?? 'Your Daily Muse Prompt — {{date}}')
        .replace('{{date}}', todayDisplay)
        .replace('{{first_name}}', 'Friend')

      const body = buildEmailHtml({
        greeting: 'Good Morning,',
        promptText,
        bodyHtml: template?.body_html ?? '',
        ctaHref: `${appUrl}/pricing`,
        ctaText: 'Create a New Membership with the Daily Muse',
        isPaid: false,
      })

      await resend.emails.send({ from: FROM_EMAIL, to: sub.email, subject, html: body })
      sentFree++
    } catch (err) {
      console.error(`Failed to send to free subscriber ${sub.email}:`, err)
    }
  }

  return NextResponse.json({ ok: true, sentPaid, sentFree, date: today })
}

function buildEmailHtml({ greeting, promptText, bodyHtml, ctaHref, ctaText, isPaid }: {
  greeting: string
  promptText: string
  bodyHtml: string
  ctaHref: string
  ctaText: string
  isPaid: boolean
}) {
  // Replace template variables
  const processedBody = bodyHtml
    .replace(/{{daily_muse_prompt}}/g, promptText)
    .replace(/{{first_name}}/g, 'Friend')

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="background:#F5F0E8;font-family:Georgia,serif;margin:0;padding:20px;">
  <div style="max-width:600px;margin:0 auto;background:white;border-radius:12px;overflow:hidden;">
    <div style="background:#7B5E3A;padding:24px;text-align:center;">
      <p style="color:white;font-size:20px;font-weight:bold;margin:0;">THE DAILY MUSE™</p>
    </div>
    <div style="padding:32px;">
      <p style="color:#3B2F1E;margin-bottom:24px;">${greeting}</p>
      <p style="color:#5A4228;font-weight:bold;margin-bottom:8px;">Your Muse Prompt of the Day:</p>
      <blockquote style="border-left:4px solid #8B7340;margin:0 0 24px;padding:16px;background:#F5F0E8;border-radius:4px;color:#5A4228;font-style:italic;font-size:18px;line-height:1.6;">
        "${promptText}"
      </blockquote>
      <div style="text-align:center;margin:24px 0;">
        <a href="${ctaHref}" style="display:inline-block;background:#7B5E3A;color:white;text-decoration:none;padding:14px 28px;border-radius:8px;font-weight:bold;font-size:14px;">
          ${ctaText}
        </a>
      </div>
      <div style="color:#5A4228;font-size:14px;line-height:1.7;">
        ${processedBody}
      </div>
    </div>
    <div style="background:#F5F0E8;padding:16px;text-align:center;">
      <p style="color:#7B5E3A;font-size:11px;margin:0;">
        © 2026 MarkoMedia LLC · The Daily Muse™ · 318 Paseo Del Pueblo Norte #3051, Taos, NM 87571
      </p>
    </div>
  </div>
</body>
</html>`
}
