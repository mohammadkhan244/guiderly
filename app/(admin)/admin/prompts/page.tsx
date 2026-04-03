export const dynamic = 'force-dynamic'
import { createClient } from '@/lib/supabase/server'
import { getMountainToday } from '@/lib/utils/dates'
import { PromptsAdminClient } from '@/components/admin/PromptsAdminClient'

export default async function AdminPromptsPage() {
  const supabase = await createClient()
  const today = getMountainToday()

  // Today's prompt + override
  const [{ data: todayPrompt }, { data: override }, { data: upcomingPrompts }] = await Promise.all([
    supabase.from('daily_prompts').select('*').eq('prompt_date', today).maybeSingle(),
    supabase.from('prompt_overrides').select('*').eq('override_date', today).maybeSingle(),
    supabase
      .from('daily_prompts')
      .select('prompt_date,prompt_number,prompt_text,quote_text,quote_author')
      .gte('prompt_date', today)
      .order('prompt_date', { ascending: true })
      .limit(90),
  ])

  const remaining = upcomingPrompts?.length ?? 0
  const runsOutOn = upcomingPrompts?.[upcomingPrompts.length - 1]?.prompt_date ?? null

  return (
    <PromptsAdminClient
      today={today}
      todayPrompt={todayPrompt}
      todayOverride={override}
      upcomingPrompts={upcomingPrompts ?? []}
      remaining={remaining}
      runsOutOn={runsOutOn}
    />
  )
}
