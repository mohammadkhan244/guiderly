import { createClient } from '@supabase/supabase-js'

// Service-role client — bypasses RLS. ONLY use in server-side API routes.
// Never import this in components or client-side code.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  )
}

// Verify that the requester is an authenticated admin.
// Call this at the top of every admin API route.
export async function requireAdmin(request: Request) {
  const { createClient: createServerClient } = await import('./server')
  const supabase = await createServerClient()

  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    throw new Response('Unauthorized', { status: 401 })
  }

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('is_admin')
    .eq('user_id', user.id)
    .single()

  if (!profile?.is_admin) {
    throw new Response('Forbidden', { status: 403 })
  }

  return user
}
