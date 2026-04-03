import { PublicHeader } from '@/components/layout/PublicHeader'
import { PublicFooter } from '@/components/layout/PublicFooter'

export default function PrivacyPolicyPage() {
  return (
    <>
      <PublicHeader />
      <main className="min-h-screen py-16 px-6">
        <div className="max-w-2xl mx-auto prose prose-sm text-[#5A4228]">
          <h1 className="text-3xl font-bold text-[#5A4228] mb-8">Privacy Policy</h1>
          <p className="text-[#7B5E3A]/60 text-sm mb-8">Last updated: April 1, 2026</p>

          <div className="space-y-8 text-sm text-[#5A4228]/80 leading-relaxed">
            <section>
              <h2 className="text-lg font-bold text-[#5A4228] mb-3">1. Who We Are</h2>
              <p>The Daily Muse is operated by MarkoMedia LLC, 318 Paseo Del Pueblo Norte #3051, Taos, NM 87571. Contact: admin@dailymuse.co</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-[#5A4228] mb-3">2. What Information We Collect</h2>
              <p>We collect the following information:</p>
              <ul className="list-disc pl-5 space-y-1 mt-2">
                <li>Account information: name, email address, password (hashed, never stored in plaintext)</li>
                <li>Membership and billing information (processed by Stripe — we never store card numbers)</li>
                <li>Your writing entries and profile questionnaire answers</li>
                <li>Usage data: dates of login, entries written, streaks</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-bold text-[#5A4228] mb-3">3. How We Use Your Information</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>To provide and operate The Daily Muse service</li>
                <li>To send daily prompt emails and transactional messages</li>
                <li>To process payments and manage your membership</li>
                <li>To generate AI-powered writing questions using the Anthropic API (your writing is sent to Anthropic's API but is not used to train their models per their API terms)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-bold text-[#5A4228] mb-3">4. Your Writing is Private</h2>
              <p>Your writing entries are private and visible only to you. They are never shared with other users, never used to train AI models, never sold, and never disclosed except as required by law.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-[#5A4228] mb-3">5. Data Retention</h2>
              <p>We retain your data as long as your account is active. If you cancel, your data is retained for 90 days before deletion, giving you time to export it. You may request immediate deletion by emailing admin@dailymuse.co.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-[#5A4228] mb-3">6. Your Rights (GDPR / CCPA)</h2>
              <p>You have the right to access, correct, export, or delete your personal data at any time. To exercise these rights, email admin@dailymuse.co. We will respond within 30 days.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-[#5A4228] mb-3">7. Cookies</h2>
              <p>We use only essential session cookies required for authentication. We do not use tracking cookies or third-party advertising cookies.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-[#5A4228] mb-3">8. Third-Party Services</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Supabase</strong> — Database and authentication hosting</li>
                <li><strong>Stripe</strong> — Payment processing</li>
                <li><strong>Anthropic</strong> — AI API (writing is sent to generate questions; not stored by Anthropic per API terms)</li>
                <li><strong>Resend</strong> — Email delivery</li>
                <li><strong>Vercel</strong> — Application hosting</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-bold text-[#5A4228] mb-3">9. Contact</h2>
              <p>Questions about this policy? Email admin@dailymuse.co</p>
            </section>
          </div>
        </div>
      </main>
      <PublicFooter />
    </>
  )
}
