import { PublicHeader } from '@/components/layout/PublicHeader'
import { PublicFooter } from '@/components/layout/PublicFooter'

const faqs = [
  {
    q: 'What is The Daily Muse?',
    a: 'The Daily Muse is a private daily writing platform designed to support self-discovery through consistent writing practice. Each day, you receive a thoughtful prompt and can engage with our AI companion — The Muse — to go deeper into your reflections.',
  },
  {
    q: 'What is the Muse AI?',
    a: 'The Muse is an AI writing companion powered by Claude (Anthropic). It reads what you\'ve written and asks one precise, thoughtful follow-up question designed to help you explore your thinking more deeply. It\'s not a coach, therapist, or teacher — it\'s a curious reader with depth.',
  },
  {
    q: 'Is my writing private?',
    a: 'Absolutely. Your writing is never shared, never visible to other users, and never used to train AI models. Your data is encrypted at rest and protected by row-level security in our database.',
  },
  {
    q: 'How does the 7-day free trial work?',
    a: 'When you sign up for a Monthly or Annual membership, your card is not charged for 7 days. You get full access immediately. If you cancel before the trial ends, you won\'t be charged anything.',
  },
  {
    q: 'Can I cancel at any time?',
    a: 'Yes. You can cancel your Monthly or Annual membership at any time from your account settings. Cancellation takes effect at the end of your current billing period.',
  },
  {
    q: 'What is the refund policy?',
    a: 'If you join and discover within the first 30 days that it\'s not right for you, you\'re welcome to request a full refund. Email admin@dailymuse.co and we\'ll take care of it.',
  },
  {
    q: 'What is the Lifetime / Founder membership?',
    a: 'The Founder membership is a one-time $333 payment that gives you lifetime access to all features, all workshops and events, and early access to future offerings. It\'s limited to the first 50 members — after that, the price increases to $500.',
  },
  {
    q: 'What is the Daily 1%?',
    a: 'The Daily 1% is a micro-habit note you can add to each day\'s entry. It\'s a small space to record one tiny thing you did toward growth — a single pushup, one page read, five minutes outside.',
  },
]

export default function FAQPage() {
  return (
    <>
      <PublicHeader />
      <main className="min-h-screen py-16 px-6">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold text-[#5A4228] mb-10">Frequently Asked Questions</h1>
          <div className="space-y-6">
            {faqs.map(({ q, a }) => (
              <div key={q} className="bg-white rounded-xl p-6 border border-[#7B5E3A]/10 shadow-sm">
                <h2 className="font-bold text-[#5A4228] mb-3">{q}</h2>
                <p className="text-sm text-[#7B5E3A]/80 leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <PublicFooter />
    </>
  )
}
