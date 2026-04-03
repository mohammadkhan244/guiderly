import Link from 'next/link'

export function PublicFooter() {
  return (
    <footer className="bg-[#1A56DB] text-white">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Left — Address */}
          <div>
            <h3 className="font-bold text-white/90 mb-3 text-sm uppercase tracking-wider">Location</h3>
            <address className="not-italic text-white/75 text-sm leading-relaxed">
              318 Paseo Del Pueblo Norte #3051<br />
              Taos, NM 87571
            </address>
            <a href="mailto:admin@dailymuse.co" className="text-white/75 text-sm hover:text-white mt-2 block">
              admin@dailymuse.co
            </a>
            <p className="text-white/60 text-sm mt-3 leading-relaxed">
              We are based in Taos, New Mexico where there is a culture of wisdom practices, spirit, and consciousness.
            </p>
          </div>

          {/* Center — Links */}
          <div>
            <h3 className="font-bold text-white/90 mb-3 text-sm uppercase tracking-wider">Additional Resources</h3>
            <ul className="space-y-2">
              <li><Link href="/faq" className="text-white/75 text-sm hover:text-white">FAQ</Link></li>
              <li><Link href="/privacy-policy" className="text-white/75 text-sm hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/terms-and-conditions" className="text-white/75 text-sm hover:text-white">Terms and Conditions</Link></li>
            </ul>
          </div>

          {/* Right — Refund policy */}
          <div>
            <h3 className="font-bold text-white/90 mb-3 text-sm uppercase tracking-wider">Refund Policy</h3>
            <p className="text-white/75 text-sm leading-relaxed">
              The Daily Muse is here to support real practice — not reluctant participation. If you join The Daily Muse and discover within the first 30 days that it's not right for you, you're welcome to request a full refund. We trust people to know what's right for them.
            </p>
          </div>
        </div>

        <div className="border-t border-white/20 mt-10 pt-6 text-center text-white/50 text-sm">
          © 2026 MarkoMedia LLC · The Daily Muse™ Is A Trademark Of MarkoMedia LLC
        </div>
      </div>
    </footer>
  )
}
