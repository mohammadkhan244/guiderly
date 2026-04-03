import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, createAdminClient } from '@/lib/supabase/admin'

export async function POST(request: NextRequest) {
  try { await requireAdmin(request) } catch (res) { return res as Response }

  const { date, prompt_text, quote_text, quote_author } = await request.json()
  const admin = createAdminClient()

  await admin
    .from('prompt_overrides')
    .upsert({ override_date: date, prompt_text, quote_text, quote_author }, { onConflict: 'override_date' })

  return NextResponse.json({ ok: true })
}

export async function DELETE(request: NextRequest) {
  try { await requireAdmin(request) } catch (res) { return res as Response }

  const { searchParams } = new URL(request.url)
  const date = searchParams.get('date')
  if (!date) return NextResponse.json({ error: 'date required' }, { status: 400 })

  const admin = createAdminClient()
  await admin.from('prompt_overrides').delete().eq('override_date', date)

  return NextResponse.json({ ok: true })
}
