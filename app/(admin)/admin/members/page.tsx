export const dynamic = 'force-dynamic'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { MembersClient } from '@/components/admin/MembersClient'
import { formatShortDate } from '@/lib/utils/dates'

export default async function AdminMembersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tier?: string; page?: string }>
}) {
  const params = await searchParams
  const PAGE_SIZE = 25
  const page = parseInt(params.page ?? '1', 10)
  const offset = (page - 1) * PAGE_SIZE

  const adminClient = createAdminClient()

  let query = adminClient
    .from('user_profiles')
    .select('*, user:user_id(email)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + PAGE_SIZE - 1)

  if (params.tier && params.tier !== 'all') {
    query = query.eq('membership_tier', params.tier)
  }
  if (params.q) {
    query = query.or(`first_name.ilike.%${params.q}%,last_name.ilike.%${params.q}%,display_name.ilike.%${params.q}%`)
  }

  const { data: members, count } = await query

  return (
    <MembersClient
      members={members ?? []}
      total={count ?? 0}
      page={page}
      pageSize={PAGE_SIZE}
      searchQuery={params.q ?? ''}
      tierFilter={params.tier ?? 'all'}
    />
  )
}
