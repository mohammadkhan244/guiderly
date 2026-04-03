import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, createAdminClient } from '@/lib/supabase/admin'
import { resend, FROM_EMAIL } from '@/lib/resend/client'
import { getMountainToday, formatDisplayDate } from '@/lib/utils/dates'

export async function POST(request: NextRequest) {
  let adminUser: any
  try { adminUser = await requireAdmin(request) } catch (res) { return res as Response }

  const { name } = await request.json()
  const admin = createAdminClient()

  const { data: template } = await admin
    .from('email_templates')
    .select('*')
    .eq('name', name)
    .single()

  if (!template) return NextResponse.json({ error: 'Template not found' }, { status: 404 })

  const { data: authUser } = await admin.auth.admin.getUserById(adminUser.id)
  const email = authUser?.user?.email
  if (!email) return NextResponse.json({ error: 'Admin email not found' }, { status: 500 })

  const today = getMountainToday()
  const samplePrompt = 'What is one thing you have been putting off that you know is important?'
  const subject = (template.subject ?? 'Test: Daily Muse Email')
    .replace('{{date}}', formatDisplayDate(today))
    .replace('{{first_name}}', 'Admin')

  const body = `
    <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;color:#3B2F1E;padding:20px;">
      <p style="color:#E8600A;font-weight:bold;">[TEST EMAIL]</p>
      <p>${(template.greeting_line ?? 'Hello,').replace('{{first_name}}', 'Admin')}</p>
      <blockquote style="border-left:4px solid #8B7340;padding:12px;background:#F5F0E8;font-style:italic;">
        "${samplePrompt}"
      </blockquote>
      ${template.body_html
        .replace(/{{daily_muse_prompt}}/g, samplePrompt)
        .replace(/{{first_name}}/g, 'Admin')}
    </div>
  `

  await resend.emails.send({ from: FROM_EMAIL, to: email, subject: `[TEST] ${subject}`, html: body })

  return NextResponse.json({ ok: true })
}
