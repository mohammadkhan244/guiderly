import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, createAdminClient } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  try { await requireAdmin(request) } catch (res) { return res as Response }

  const admin = createAdminClient()
  const { data: profiles } = await admin
    .from('user_profiles')
    .select('first_name, last_name, display_name, membership_tier, membership_status, stripe_customer_id, created_at, user_id')
    .order('created_at', { ascending: false })

  // Get emails from auth
  const rows: string[] = ['First Name,Last Name,Email,Tier,Status,Joined']
  for (const p of profiles ?? []) {
    const { data: auth } = await admin.auth.admin.getUserById(p.user_id)
    rows.push([
      p.first_name ?? '',
      p.last_name ?? '',
      auth?.user?.email ?? '',
      p.membership_tier,
      p.membership_status,
      p.created_at?.substring(0, 10),
    ].map(v => `"${v}"`).join(','))
  }

  const csv = rows.join('\n')
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="members.csv"',
    },
  })
}
