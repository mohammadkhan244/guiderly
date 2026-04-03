import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { anthropic, MUSE_MODEL, THEMES_SYSTEM_PROMPT } from '@/lib/anthropic/client'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { userId, weekStartDate, entries, promptMap, regenerate } = await request.json()

  if (userId !== user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  if (!entries || entries.length === 0) return NextResponse.json({ error: 'No entries to analyze.' }, { status: 400 })

  // Build input text
  const inputText = entries.map((e: any) => {
    const parts = []
    if (e.daily_prompt_text) parts.push(`Prompt: ${e.daily_prompt_text}`)
    if (e.response_1) parts.push(`Response: ${e.response_1}`)
    if (e.muse_question_1) parts.push(`Muse asked: ${e.muse_question_1}`)
    if (e.response_2) parts.push(`Response: ${e.response_2}`)
    if (e.muse_question_2) parts.push(`Muse asked: ${e.muse_question_2}`)
    if (e.response_3) parts.push(`Response: ${e.response_3}`)
    return `--- ${e.entry_date} ---\n${parts.join('\n')}`
  }).join('\n\n')

  const message = await anthropic.messages.create({
    model: MUSE_MODEL,
    max_tokens: 600,
    system: THEMES_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: inputText }],
  })

  const themesHtml = (message.content[0] as any).text?.trim() ?? ''

  // Upsert into weekly_themes
  const now = new Date().toISOString()
  await supabase
    .from('weekly_themes')
    .upsert({
      user_id: user.id,
      week_start_date: weekStartDate,
      themes_html: themesHtml,
      generated_at: regenerate ? undefined : now,
      regenerated_at: regenerate ? now : undefined,
    }, { onConflict: 'user_id,week_start_date' })

  return NextResponse.json({ themes_html: themesHtml })
}
