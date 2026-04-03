import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { anthropic, MUSE_MODEL, MUSE_SYSTEM_PROMPT, INDIVIDUATION_MODULE, buildMuseUserMessage } from '@/lib/anthropic/client'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { entryId, userId, date, profileAnswers, todayPrompt, writingBlocks, previousThemesHtml, callNumber, context } = body

  // Verify user matches
  if (userId !== user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  // Enforce 2-call limit for daily entries
  if (context !== 'project' && entryId) {
    const { data: entry } = await supabase
      .from('daily_entries')
      .select('muse_call_count')
      .eq('id', entryId)
      .eq('user_id', user.id)
      .single()

    if (entry && entry.muse_call_count >= 2) {
      return NextResponse.json({ error: 'Maximum Muse calls reached for this entry.' }, { status: 429 })
    }
  }

  const userMessage = buildMuseUserMessage({
    profileAnswers: profileAnswers ?? {},
    todayPrompt: todayPrompt ?? '',
    writingBlocks: writingBlocks ?? [],
    previousThemes: previousThemesHtml ?? null,
  })

  const message = await anthropic.messages.create({
    model: MUSE_MODEL,
    max_tokens: 300,
    system: MUSE_SYSTEM_PROMPT + INDIVIDUATION_MODULE,
    messages: [{ role: 'user', content: userMessage }],
  })

  const question = (message.content[0] as any).text?.trim() ?? ''

  return NextResponse.json({ question })
}
