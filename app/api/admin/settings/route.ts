import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, createAdminClient } from '@/lib/supabase/admin'

export async function POST(request: NextRequest) {
  try { await requireAdmin(request) } catch (res) { return res as Response }

  const settings = await request.json()
  const admin = createAdminClient()

  const entries = Object.entries(settings).map(([key, value]) => ({ key, value: String(value) }))
  await admin.from('site_content').upsert(entries, { onConflict: 'key' })

  return NextResponse.json({ ok: true })
}
