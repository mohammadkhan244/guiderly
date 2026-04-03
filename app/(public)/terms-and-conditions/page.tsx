import { PublicHeader } from '@/components/layout/PublicHeader'
import { PublicFooter } from '@/components/layout/PublicFooter'

export default function TermsPage() {
  return (
    <>
      <PublicHeader />
      <main className="min-h-screen py-16 px-6">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold text-[#5A4228] mb-8">Terms and Conditions</h1>
          <p className="text-[#7B5E3A]/60 text-sm mb-8">Last updated: April 1, 2026</p>

          <div className="space-y-8 text-sm text-[#5A4228]/80 leading-relaxed">
            <section>
              <h2 className="text-lg font-bold text-[#5A4228] mb-3">1. Agreement to Terms</h2>
              <p>By using The Daily Muse ("the Service"), operated by MarkoMedia LLC, you agree to these Terms and Conditions. If you do not agree, do not use the Service.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-[#5A4228] mb-3">2. Description of Service</h2>
              <p>The Daily Muse is a daily writing and self-reflection platform. It provides daily writing prompts, a private writing space, and AI-generated follow-up questions via the Anthropic Claude API.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-[#5A4228] mb-3">3. Memberships and Billing</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>Monthly and Annual memberships include a 7-day free trial. You will not be charged until the trial ends.</li>
                <li>You may cancel at any time. Cancellation takes effect at the end of the current billing period.</li>
                <li>Lifetime memberships are a one-time payment with no recurring charges.</li>
                <li>All payments are processed by Stripe. MarkoMedia LLC does not store payment card information.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-bold text-[#5A4228] mb-3">4. Refund Policy</h2>
              <p>If you join and decide within 30 days that the Service is not right for you, you may request a full refund by emailing admin@dailymuse.co. We reserve the right to decline refund requests made after 30 days.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-[#5A4228] mb-3">5. User Content</h2>
              <p>You retain full ownership of all writing you create on The Daily Muse. By using the Service, you grant MarkoMedia LLC a limited license to store and display your content solely for the purpose of providing the Service to you. Your content is never shared with other users or third parties except as required to operate the Service (e.g., sending to the Anthropic API to generate questions).</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-[#5A4228] mb-3">6. Acceptable Use</h2>
              <p>You agree not to use the Service for unlawful purposes, to harass or harm others, or to interfere with the Service's operation. MarkoMedia LLC reserves the right to terminate accounts for violations of these terms.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-[#5A4228] mb-3">7. Disclaimer</h2>
              <p>The Daily Muse and its AI companion ("The Muse") are not a substitute for professional mental health care, therapy, or medical advice. The Service is intended solely as a personal writing and reflection tool.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-[#5A4228] mb-3">8. Limitation of Liability</h2>
              <p>MarkoMedia LLC is not liable for any indirect, incidental, or consequential damages arising from your use of the Service. The Service is provided "as is" without warranties of any kind.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-[#5A4228] mb-3">9. Changes to Terms</h2>
              <p>We may update these terms at any time. Material changes will be communicated via email. Continued use of the Service after changes constitutes acceptance of the new terms.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-[#5A4228] mb-3">10. Contact</h2>
              <p>Questions: admin@dailymuse.co · MarkoMedia LLC · 318 Paseo Del Pueblo Norte #3051, Taos, NM 87571</p>
            </section>
          </div>
        </div>
      </main>
      <PublicFooter />
    </>
  )
}
