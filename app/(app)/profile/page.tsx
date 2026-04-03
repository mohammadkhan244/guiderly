export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ProfilePageClient } from '@/components/writing/ProfilePageClient'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: profile }, { data: museProfile }] = await Promise.all([
    supabase.from('user_profiles').select('*').eq('user_id', user.id).single(),
    supabase.from('muse_profiles').select('*').eq('user_id', user.id).single(),
  ])

  // Pull 3 random quotes for display
  const { data: quotes } = await supabase
    .from('daily_prompts')
    .select('quote_text, quote_author')
    .not('quote_text', 'eq', '')
    .limit(100)

  const randomQuotes = (quotes ?? [])
    .sort(() => Math.random() - 0.5)
    .slice(0, 3)

  return (
    <ProfilePageClient
      userId={user.id}
      email={user.email ?? ''}
      profile={profile}
      museProfile={museProfile}
      quotes={randomQuotes}
    />
  )
}
