export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: '📊' },
  { href: '/admin/members', label: 'Members', icon: '👥' },
  { href: '/admin/prompts', label: 'Prompts & Quotes', icon: '📝' },
  { href: '/admin/artwork', label: 'Monthly Artwork', icon: '🖼️' },
  { href: '/admin/content', label: 'Page Content', icon: '✏️' },
  { href: '/admin/email', label: 'Email Templates', icon: '📧' },
  { href: '/admin/projects', label: 'Project Templates', icon: '📂' },
  { href: '/admin/settings', label: 'Settings', icon: '⚙️' },
]

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('is_admin, first_name')
    .eq('user_id', user.id)
    .single()

  if (!profile?.is_admin) redirect('/daily-muse')

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-56 bg-[#5A4228] text-white flex flex-col shrink-0">
        <div className="px-4 py-5 border-b border-white/10">
          <div className="font-bold text-sm">THE DAILY MUSE™</div>
          <div className="text-white/50 text-xs mt-0.5">Admin Panel</div>
        </div>
        <nav className="flex-1 py-2">
          {NAV_ITEMS.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-white/80 hover:bg-white/10 hover:text-white transition-colors"
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="px-4 py-4 border-t border-white/10">
          <p className="text-xs text-white/40">{profile.first_name ?? user.email}</p>
          <Link href="/daily-muse" className="text-xs text-white/60 hover:text-white mt-1 block">
            ← Back to App
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 bg-[#F5F0E8] overflow-auto">
        <div className="max-w-5xl mx-auto px-6 py-8">
          {children}
        </div>
      </main>
    </div>
  )
}
