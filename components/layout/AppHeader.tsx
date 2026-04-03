'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { UserProfile } from '@/types'

interface AppHeaderProps {
  profile: UserProfile | null
  monthProgress?: { written: number; total: number }
  totalEntries?: number
  streak?: number
}

export function AppHeader({ profile, monthProgress, totalEntries = 0, streak = 0 }: AppHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const pct = monthProgress
    ? Math.round((monthProgress.written / monthProgress.total) * 100)
    : 0

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <header className="bg-[#F5F0E8] border-b border-[#7B5E3A]/15 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
        {/* Logo */}
        <Link href="/daily-muse" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 bg-[#7B5E3A] rounded-lg flex items-center justify-center">
            <span className="text-white text-sm">✦</span>
          </div>
          <span className="font-bold text-[#5A4228] text-sm hidden sm:block">THE DAILY MUSE™</span>
        </Link>

        {/* Progress bar — center */}
        {monthProgress && (
          <div className="flex-1 max-w-sm mx-auto text-center">
            <div className="text-xs text-[#7B5E3A]/70 mb-1">
              This month: {monthProgress.written} / {monthProgress.total} days &nbsp;·&nbsp; {pct}% &nbsp;·&nbsp; Total: {totalEntries}
            </div>
            <div className="h-1.5 bg-[#7B5E3A]/15 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#7B5E3A] rounded-full transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}

        {/* Right — streak + nav menu */}
        <div className="flex items-center gap-3 ml-auto shrink-0">
          {streak > 0 && (
            <div className="flex items-center gap-1 text-sm text-[#E8600A] font-semibold">
              <span>🔥</span>
              <span>{streak}</span>
            </div>
          )}

          {/* Nav dropdown trigger */}
          <div className="relative">
            <button
              onClick={() => setMenuOpen(v => !v)}
              className="w-9 h-9 rounded-lg bg-[#7B5E3A]/10 hover:bg-[#7B5E3A]/20 flex items-center justify-center transition-colors"
              aria-label="Navigation menu"
            >
              <svg className="w-5 h-5 text-[#7B5E3A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-xl border border-[#7B5E3A]/10 z-50 overflow-hidden">
                  <nav className="py-1">
                    <NavItem href="/daily-muse" onClick={() => setMenuOpen(false)}>Daily Muse</NavItem>
                    <NavItem href="/projects" onClick={() => setMenuOpen(false)}>Projects</NavItem>
                    <NavItem href="/profile" onClick={() => setMenuOpen(false)}>Profile</NavItem>
                    <NavItem href="/read-export" onClick={() => setMenuOpen(false)}>Read & Export</NavItem>
                    <div className="border-t border-[#7B5E3A]/10 my-1" />
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      Log Out
                    </button>
                  </nav>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

function NavItem({ href, onClick, children }: { href: string; onClick?: () => void; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="block px-4 py-2.5 text-sm text-[#5A4228] hover:bg-[#F5F0E8] transition-colors"
    >
      {children}
    </Link>
  )
}
