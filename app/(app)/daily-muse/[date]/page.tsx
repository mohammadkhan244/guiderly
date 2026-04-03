export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getMountainToday, isFutureDate, formatDisplayDate } from '@/lib/utils/dates'
import { DailyMusePage } from '@/components/writing/DailyMusePage'

interface Props {
  params: Promise<{ date: string }>
}

export default async function DailyMuseDatePage({ params }: Props) {
  const { date } = await params

  // Validate date format
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    redirect('/daily-muse')
  }

  // Block future dates
  if (isFutureDate(date)) {
    redirect('/daily-muse')
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Load prompt for this date (check override first)
  const { data: override } = await supabase
    .from('prompt_overrides')
    .select('*')
    .eq('override_date', date)
    .maybeSingle()

  let prompt = null
  if (!override) {
    const { data } = await supabase
      .from('daily_prompts')
      .select('*')
      .eq('prompt_date', date)
      .maybeSingle()
    prompt = data
  } else {
    prompt = {
      prompt_text: override.prompt_text,
      quote_text: override.quote_text,
      quote_author: override.quote_author,
    }
  }

  const { data: entry } = await supabase
    .from('daily_entries')
    .select('*')
    .eq('user_id', user.id)
    .eq('entry_date', date)
    .maybeSingle()

  const [{ data: profile }, { data: museProfile }] = await Promise.all([
    supabase.from('user_profiles').select('first_name').eq('user_id', user.id).single(),
    supabase.from('muse_profiles').select('*').eq('user_id', user.id).single(),
  ])

  const { data: recentThemes } = await supabase
    .from('weekly_themes')
    .select('themes_html')
    .eq('user_id', user.id)
    .not('themes_html', 'is', null)
    .order('week_start_date', { ascending: false })
    .limit(1)
    .maybeSingle()

  const monthStart = date.substring(0, 7) + '-01'
  const { data: artwork } = await supabase
    .from('monthly_artwork')
    .select('image_url')
    .eq('month', monthStart)
    .maybeSingle()

  return (
    <DailyMusePage
      userId={user.id}
      date={date}
      prompt={prompt}
      entry={entry}
      firstName={profile?.first_name ?? null}
      museProfile={museProfile}
      recentThemesHtml={recentThemes?.themes_html ?? null}
      artworkUrl={artwork?.image_url ?? null}
    />
  )
}
