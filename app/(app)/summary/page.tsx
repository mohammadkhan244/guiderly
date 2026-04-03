export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { SummaryPageClient } from '@/components/writing/SummaryPageClient'
import { getMountainToday, getWeekStart, getWeekEnd } from '@/lib/utils/dates'
import Link from 'next/link'

export default async function SummaryPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const params = await searchParams
  const today = getMountainToday()
  const selectedWeekStart = params.week ?? getWeekStart(today)
  const selectedWeekEnd = getWeekEnd(selectedWeekStart)

  // Load all available week starts (weeks that have at least one entry)
  const { data: allEntries } = await supabase
    .from('daily_entries')
    .select('entry_date')
    .eq('user_id', user.id)
    .order('entry_date', { ascending: false })

  // Collect unique week starts
  const weekStarts = new Set<string>()
  weekStarts.add(getWeekStart(today)) // always include current week
  for (const e of allEntries ?? []) {
    weekStarts.add(getWeekStart(e.entry_date))
  }
  const sortedWeeks = Array.from(weekStarts).sort().reverse()

  // Load entries for selected week
  const { data: weekEntries } = await supabase
    .from('daily_entries')
    .select('*')
    .eq('user_id', user.id)
    .gte('entry_date', selectedWeekStart)
    .lte('entry_date', selectedWeekEnd)
    .order('entry_date', { ascending: true })

  // Load themes for this week
  const { data: themes } = await supabase
    .from('weekly_themes')
    .select('*')
    .eq('user_id', user.id)
    .eq('week_start_date', selectedWeekStart)
    .maybeSingle()

  // Load prompts for the week
  const { data: prompts } = await supabase
    .from('daily_prompts')
    .select('prompt_date, prompt_text')
    .gte('prompt_date', selectedWeekStart)
    .lte('prompt_date', selectedWeekEnd)

  const promptMap = Object.fromEntries(
    (prompts ?? []).map(p => [p.prompt_date, p.prompt_text])
  )

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#5A4228]">The Summary Page</h1>
        <Link href="/daily-muse" className="text-sm text-[#7B5E3A] hover:underline">
          ← Back to Daily Muse
        </Link>
      </div>

      <p className="text-sm text-[#7B5E3A]/70 mb-6">
        View entries and see a summary of the top ten themes you've written about.
      </p>

      <SummaryPageClient
        userId={user.id}
        selectedWeekStart={selectedWeekStart}
        selectedWeekEnd={selectedWeekEnd}
        availableWeeks={sortedWeeks}
        weekEntries={weekEntries ?? []}
        themes={themes}
        promptMap={promptMap}
        today={today}
      />
    </div>
  )
}
