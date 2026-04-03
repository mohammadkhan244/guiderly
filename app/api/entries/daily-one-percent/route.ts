import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { userId, date, daily_1_percent } = await request.json()
  if (userId !== user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  await supabase
    .from('daily_entries')
    .upsert(
      { user_id: user.id, entry_date: date, daily_prompt_text: '', daily_1_percent },
      { onConflict: 'user_id,entry_date' }
    )

  return NextResponse.json({ ok: true })
}
