import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Refresh session if expired
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname

  // ============================================================
  // Protected app routes — require paid membership
  // ============================================================
  const appRoutes = [
    '/daily-muse',
    '/read-export',
    '/summary',
    '/projects',
    '/profile',
    '/profile-questionnaire',
    '/welcome',
  ]

  const isAppRoute = appRoutes.some(r => pathname.startsWith(r))

  if (isAppRoute && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('redirect', pathname)
    return NextResponse.redirect(url)
  }

  // ============================================================
  // Admin routes — require admin role
  // ============================================================
  if (pathname.startsWith('/admin')) {
    if (!user) {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      url.searchParams.set('redirect', pathname)
      return NextResponse.redirect(url)
    }

    // Check admin status
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('is_admin, membership_status')
      .eq('user_id', user.id)
      .single()

    if (!profile?.is_admin) {
      return NextResponse.redirect(new URL('/daily-muse', request.url))
    }
  }

  // ============================================================
  // Redirect logged-in users away from login/signup pages
  // ============================================================
  const authRedirectRoutes = ['/login']
  if (authRedirectRoutes.includes(pathname) && user) {
    return NextResponse.redirect(new URL('/daily-muse', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
