export const dynamic = 'force-dynamic'
import { createClient } from '@/lib/supabase/server'
import { getMountainToday } from '@/lib/utils/dates'
import { getPromptScheduleStatus } from '@/lib/utils/prompt-resolver'

export default async function AdminDashboard() {
  const supabase = await createClient()
  const today = getMountainToday()

  const [
    { count: totalMembers },
    { data: tierCounts },
    { count: totalEntries },
    { count: todayEntries },
    { data: todayPrompt },
    { data: artwork },
    schedule,
  ] = await Promise.all([
    supabase.from('user_profiles').select('*', { count: 'exact', head: true }),
    supabase.from('user_profiles').select('membership_tier'),
    supabase.from('daily_entries').select('*', { count: 'exact', head: true }),
    supabase.from('daily_entries').select('*', { count: 'exact', head: true }).eq('entry_date', today),
    supabase.from('daily_prompts').select('prompt_text,quote_text,quote_author').eq('prompt_date', today).maybeSingle(),
    supabase.from('monthly_artwork').select('image_url').eq('month', today.substring(0, 7) + '-01').maybeSingle(),
    getPromptScheduleStatus(),
  ])

  const tiers = { free_email: 0, monthly: 0, annual: 0, lifetime: 0 }
  for (const row of tierCounts ?? []) {
    const t = (row as any).membership_tier as keyof typeof tiers
    if (t in tiers) tiers[t]++
  }

  const lowPrompts = schedule.remaining < schedule.warningThreshold

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#5A4228] mb-8">Dashboard</h1>

      {lowPrompts && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 text-sm text-red-700">
          ⚠️ <strong>Low prompt supply:</strong> Only {schedule.remaining} days of prompts remain
          {schedule.runsOutOn && ` (runs out ${schedule.runsOutOn})`}. Upload a new CSV soon.
        </div>
      )}

      {/* Metrics grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Members', value: totalMembers ?? 0 },
          { label: 'Entries Today', value: todayEntries ?? 0 },
          { label: 'Total Entries', value: totalEntries ?? 0 },
          { label: 'Prompts Remaining', value: schedule.remaining },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-xl border border-[#7B5E3A]/10 shadow-sm p-4">
            <div className="text-2xl font-bold text-[#5A4228]">{value}</div>
            <div className="text-xs text-[#7B5E3A]/60 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Tier breakdown */}
      <div className="bg-white rounded-xl border border-[#7B5E3A]/10 shadow-sm p-5 mb-6">
        <h2 className="font-bold text-[#5A4228] mb-4">Members by Tier</h2>
        <div className="grid grid-cols-4 gap-3">
          {Object.entries(tiers).map(([tier, count]) => (
            <div key={tier} className="text-center p-3 bg-[#F5F0E8] rounded-lg">
              <div className="text-xl font-bold text-[#7B5E3A]">{count}</div>
              <div className="text-xs text-[#5A4228]/70 capitalize">{tier.replace('_', ' ')}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Today's prompt preview */}
      <div className="bg-white rounded-xl border border-[#7B5E3A]/10 shadow-sm p-5 mb-6">
        <h2 className="font-bold text-[#5A4228] mb-3">Today's Prompt</h2>
        {todayPrompt ? (
          <>
            <p className="font-serif italic text-[#7B5E3A] mb-2">"{todayPrompt.prompt_text}"</p>
            {todayPrompt.quote_text && (
              <p className="text-sm text-[#8B7340]">"{todayPrompt.quote_text}" — {todayPrompt.quote_author}</p>
            )}
          </>
        ) : (
          <p className="text-sm text-red-600">⚠️ No prompt found for today ({today}). Upload a CSV or set an override.</p>
        )}
      </div>

      {/* Current artwork */}
      <div className="bg-white rounded-xl border border-[#7B5E3A]/10 shadow-sm p-5">
        <h2 className="font-bold text-[#5A4228] mb-3">Current Monthly Artwork</h2>
        {artwork?.image_url ? (
          <img src={artwork.image_url} alt="Monthly artwork" className="max-h-32 rounded-lg object-cover" />
        ) : (
          <p className="text-sm text-[#7B5E3A]/60">No artwork uploaded for this month.</p>
        )}
      </div>
    </div>
  )
}
