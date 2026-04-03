import { createAdminClient } from '@/lib/supabase/admin'
import { SettingsClient } from '@/components/admin/SettingsClient'

export default async function AdminSettingsPage() {
  const admin = createAdminClient()
  const { data: content } = await admin
    .from('site_content')
    .select('key, value')
    .in('key', ['prompt_start_date', 'trial_days', 'founder_cap', 'app_name'])

  const settings = Object.fromEntries((content ?? []).map((r: any) => [r.key, r.value]))

  return <SettingsClient settings={settings} />
}
