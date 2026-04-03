import Link from 'next/link'
import Image from 'next/image'

interface PublicHeaderProps {
  logoOnly?: boolean
}

export function PublicHeader({ logoOnly = false }: PublicHeaderProps) {
  return (
    <header className="bg-[#F5F0E8] border-b border-[#7B5E3A]/10 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          {/* Placeholder until real PNG assets are placed in /public/assets/ */}
          <div className="w-10 h-10 bg-[#7B5E3A] rounded-xl flex items-center justify-center">
            <span className="text-white text-lg">✦</span>
          </div>
          <div>
            <div className="font-bold text-[#5A4228] text-lg leading-none">THE DAILY MUSE™</div>
            <div className="text-[#8B7340] text-xs">A Writing Companion</div>
          </div>
        </Link>

        {!logoOnly && (
          <nav className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-[#7B5E3A] hover:text-[#5A4228] border border-[#7B5E3A] rounded-lg px-4 py-2 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/pricing"
              className="text-sm font-semibold bg-[#7B5E3A] text-white rounded-lg px-4 py-2 hover:bg-[#5A4228] transition-colors"
            >
              Create an Account »
            </Link>
          </nav>
        )}
      </div>
    </header>
  )
}
