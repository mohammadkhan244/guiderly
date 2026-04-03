export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AppHeader } from '@/components/layout/AppHeader'
import { getMountainToday } from '@/lib/utils/dates'
import { getDaysInMonth } from '@/lib/utils/dates'
import { calculateStreak } from '@/lib/utils/streak'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Load profile
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single()

  // Redirect expired/cancelled members
  if (profile && (profile.membership_status === 'cancelled' || profile.membership_status === 'expired')) {
    redirect('/pricing?reason=expired')
  }

  // First login? Send to onboarding
  if (profile && !profile.has_completed_onboarding) {
    redirect('/welcome')
  }

  // Calculate month progress
  const today = getMountainToday()
  const [year, month] = today.split('-').map(Number)
  const daysInMonth = getDaysInMonth(year, month)
  const monthPrefix = `${year}-${String(month).padStart(2, '0')}`

  const { data: entries } = await supabase
    .from('daily_entries')
    .select('entry_date')
    .eq('user_id', user.id)
    .gte('entry_date', `${monthPrefix}-01`)
    .lte('entry_date', `${monthPrefix}-31`)

  const entryDates = entries?.map(e => e.entry_date) ?? []
  const monthCount = entryDates.length

  // Streak
  const { data: allEntries } = await supabase
    .from('daily_entries')
    .select('entry_date')
    .eq('user_id', user.id)
    .order('entry_date', { ascending: false })
    .limit(366)

  const streak = calculateStreak(allEntries?.map(e => e.entry_date) ?? [])

  // Total entries
  const { count: totalEntries } = await supabase
    .from('daily_entries')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader
        profile={profile}
        monthProgress={{ written: monthCount, total: daysInMonth }}
        totalEntries={totalEntries ?? 0}
        streak={streak}
      />
      <main className="flex-1">
        {children}
      </main>
    </div>
  )
}
