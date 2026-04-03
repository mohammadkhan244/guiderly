import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, createAdminClient } from '@/lib/supabase/admin'

export async function POST(request: NextRequest) {
  try { await requireAdmin(request) } catch (res) { return res as Response }

  const { name, subject, preheader, greeting_line, body_html } = await request.json()
  const admin = createAdminClient()

  await admin
    .from('email_templates')
    .upsert({ name, subject, preheader, greeting_line, body_html }, { onConflict: 'name' })

  return NextResponse.json({ ok: true })
}
