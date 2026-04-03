import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, createAdminClient } from '@/lib/supabase/admin'

export async function POST(request: NextRequest) {
  try { await requireAdmin(request) } catch (res) { return res as Response }

  const { key, value } = await request.json()
  if (!key) return NextResponse.json({ error: 'key required' }, { status: 400 })

  const admin = createAdminClient()
  await admin.from('site_content').upsert({ key, value }, { onConflict: 'key' })

  return NextResponse.json({ ok: true })
}
