export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getMountainToday } from '@/lib/utils/dates'
import { DailyMusePage } from '@/components/writing/DailyMusePage'

export default async function DailyMuse() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = getMountainToday()

  // Load today's prompt (check for override first)
  const { data: override } = await supabase
    .from('prompt_overrides')
    .select('*')
    .eq('override_date', today)
    .maybeSingle()

  let prompt = null
  if (!override) {
    const { data } = await supabase
      .from('daily_prompts')
      .select('*')
      .eq('prompt_date', today)
      .maybeSingle()
    prompt = data
  } else {
    prompt = {
      prompt_text: override.prompt_text,
      quote_text: override.quote_text,
      quote_author: override.quote_author,
    }
  }

  // Load today's entry (if it exists)
  const { data: entry } = await supabase
    .from('daily_entries')
    .select('*')
    .eq('user_id', user.id)
    .eq('entry_date', today)
    .maybeSingle()

  // Load user's profile + muse profile for context
  const [{ data: profile }, { data: museProfile }] = await Promise.all([
    supabase.from('user_profiles').select('first_name').eq('user_id', user.id).single(),
    supabase.from('muse_profiles').select('*').eq('user_id', user.id).single(),
  ])

  // Load most recent weekly themes
  const { data: recentThemes } = await supabase
    .from('weekly_themes')
    .select('themes_html')
    .eq('user_id', user.id)
    .not('themes_html', 'is', null)
    .order('week_start_date', { ascending: false })
    .limit(1)
    .maybeSingle()

  // Load current month's artwork
  const monthStart = today.substring(0, 7) + '-01'
  const { data: artwork } = await supabase
    .from('monthly_artwork')
    .select('image_url')
    .eq('month', monthStart)
    .maybeSingle()

  return (
    <DailyMusePage
      userId={user.id}
      date={today}
      prompt={prompt}
      entry={entry}
      firstName={profile?.first_name ?? null}
      museProfile={museProfile}
      recentThemesHtml={recentThemes?.themes_html ?? null}
      artworkUrl={artwork?.image_url ?? null}
    />
  )
}
