import Link from 'next/link'
import { PublicHeader } from '@/components/layout/PublicHeader'
import { PublicFooter } from '@/components/layout/PublicFooter'
import { getTodayPrompt } from '@/lib/utils/prompt-resolver'
import { formatDisplayDate } from '@/lib/utils/dates'
import { getMountainToday } from '@/lib/utils/dates'

export const revalidate = 3600 // Re-generate at most once per hour

export default async function HomePage() {
  const todayPrompt = await getTodayPrompt()
  const todayStr = getMountainToday()
  const todayDisplay = formatDisplayDate(todayStr)

  return (
    <>
      <PublicHeader />
      <main>
        {/* ==================== HERO ==================== */}
        <section className="bg-[#F5F0E8] py-16 md:py-24">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left column */}
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-[#5A4228] leading-tight mb-6">
                The Writing Companion for{' '}
                <span className="text-[#8B7340]">Self-Discovery</span>
              </h1>
              <p className="text-lg text-[#7B5E3A] leading-relaxed mb-5">
                The Daily Muse is for writers who are willing to show up every day and use writing as an awareness tool — developing clarity, insight, and self-trust through consistent practice.
              </p>
              <p className="text-base text-[#7B5E3A]/80 leading-relaxed mb-8">
                Through guided prompts and personalized inquiry, your writing is read by the Muse and used to generate questions that spark your intuition and guide you to greater depth of inner exploration.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 mb-8">
                <Link
                  href="/pricing"
                  className="bg-[#7B5E3A] text-white font-semibold px-6 py-3 rounded-xl hover:bg-[#5A4228] transition-colors text-center"
                >
                  Create an Account »
                </Link>
                <Link
                  href="/login"
                  className="border-2 border-[#7B5E3A] text-[#7B5E3A] font-semibold px-6 py-3 rounded-xl hover:bg-[#7B5E3A]/10 transition-colors text-center"
                >
                  Sign In
                </Link>
              </div>

              {/* Social proof */}
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {['🧑', '👩', '🧔', '👤', '🙋'].map((e, i) => (
                    <div key={i} className="w-8 h-8 rounded-full bg-[#7B5E3A]/20 border-2 border-[#F5F0E8] flex items-center justify-center text-sm">
                      {e}
                    </div>
                  ))}
                </div>
                <span className="text-sm text-[#7B5E3A]/70">1,000+ people reflecting daily</span>
              </div>
            </div>

            {/* Right column — Today's Prompt card + video */}
            <div className="space-y-6">
              {/* Today's Prompt Card */}
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-[#7B5E3A]/10">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-[#7B5E3A] rounded-lg flex items-center justify-center">
                    <span className="text-white text-sm">📖</span>
                  </div>
                  <span className="font-bold text-[#8B7340] text-sm uppercase tracking-wider">Today's Prompt</span>
                </div>
                <p className="text-sm text-[#7B5E3A]/60 mb-3">{todayDisplay}</p>
                {todayPrompt ? (
                  <>
                    <p className="font-serif italic text-[#5A4228] text-lg leading-relaxed">
                      "{todayPrompt.prompt_text}"
                    </p>
                    <div className="mt-4 pt-4 border-t border-[#7B5E3A]/10">
                      <p className="font-serif italic text-sm text-[#8B7340]">"{todayPrompt.quote_text}"</p>
                      <p className="text-xs text-[#7B5E3A]/60 mt-1">— {todayPrompt.quote_author}</p>
                    </div>
                  </>
                ) : (
                  <p className="font-serif italic text-[#5A4228] text-lg">
                    "What is one thing you've been avoiding, and what would it mean to face it today?"
                  </p>
                )}
              </div>

              {/* YouTube embed placeholder */}
              <div className="bg-[#7B5E3A]/10 rounded-2xl aspect-video flex items-center justify-center border border-[#7B5E3A]/20">
                <div className="text-center text-[#7B5E3A]/60">
                  <div className="text-4xl mb-2">▶</div>
                  <p className="text-sm">A Day in the Life of The Daily Muse</p>
                  <p className="text-xs mt-1">(YouTube embed — add your video URL)</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== HOW IT WORKS ==================== */}
        <section className="py-16 bg-white/50">
          <div className="max-w-5xl mx-auto px-6">
            <h2 className="text-3xl font-bold text-[#5A4228] text-center mb-12">How It Works</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {[
                { step: '1', title: 'Receive Your Daily Invitation', desc: 'Each morning, a thoughtful writing prompt arrives — an invitation to turn inward and reflect.' },
                { step: '2', title: 'Write in Sacred Space', desc: 'Your private writing space is waiting. No audience, no performance. Just you and the page.' },
                { step: '3', title: 'Go Deeper with AI Guidance', desc: 'When you\'re ready, the Muse reads what you\'ve written and asks one precise question to take you further.' },
                { step: '4', title: 'Build Your Wisdom Archive', desc: 'Every entry is saved. Over time, your writing reveals patterns, themes, and the growth you can\'t always see day to day.' },
              ].map(({ step, title, desc }) => (
                <div key={step} className="text-center">
                  <div className="w-12 h-12 bg-[#7B5E3A] text-white rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-4">
                    {step}
                  </div>
                  <h3 className="font-bold text-[#5A4228] mb-2">{title}</h3>
                  <p className="text-sm text-[#7B5E3A]/80 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== FEATURES GRID ==================== */}
        <section className="py-16 bg-[#F5F0E8]">
          <div className="max-w-5xl mx-auto px-6">
            <h2 className="text-3xl font-bold text-[#5A4228] text-center mb-12">What You Get</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { icon: '📝', title: 'Daily Reflections', desc: 'A new, carefully chosen prompt every day to guide your writing and reflection.' },
                { icon: '📈', title: 'Growth Insights', desc: 'Weekly AI analysis of your writing reveals recurring themes and patterns.' },
                { icon: '🔒', title: 'Private & Secure', desc: 'Your writing is yours alone. Never shared, never used for training, always encrypted.' },
                { icon: '✦', title: 'AI-Powered Muse', desc: 'The Muse reads your writing and asks questions calibrated to your specific words and voice.' },
              ].map(({ icon, title, desc }) => (
                <div key={title} className="bg-white/70 rounded-xl p-5 border border-[#7B5E3A]/10 shadow-sm">
                  <div className="text-3xl mb-3">{icon}</div>
                  <h3 className="font-bold text-[#5A4228] mb-2">{title}</h3>
                  <p className="text-sm text-[#7B5E3A]/80 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== BENEFITS ==================== */}
        <section className="py-16 bg-white/60">
          <div className="max-w-5xl mx-auto px-6">
            <h2 className="text-3xl font-bold text-[#5A4228] text-center mb-4">
              What Changes When You Write with Guidance
            </h2>
            <p className="text-center text-[#7B5E3A]/70 mb-12 max-w-xl mx-auto">
              The practice is simple. The results accumulate over time.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { title: 'Daily Clarity', desc: 'Writing about what matters most clears the mental noise that clouds decision-making.' },
                { title: 'Authentic Voice', desc: 'The Muse helps you find what you actually think — not what you think you should think.' },
                { title: 'Access Inner Wisdom', desc: 'The right question at the right moment unlocks what you already know but haven\'t articulated.' },
                { title: 'Creative Breakthrough', desc: 'Daily writing practice opens channels that occasional writing never can.' },
              ].map(({ title, desc }) => (
                <div key={title} className="flex gap-4 p-5 bg-[#F5F0E8] rounded-xl border border-[#7B5E3A]/10">
                  <div className="w-2 h-2 rounded-full bg-[#8B7340] mt-2 shrink-0" />
                  <div>
                    <h3 className="font-bold text-[#5A4228] mb-1">{title}</h3>
                    <p className="text-sm text-[#7B5E3A]/80 leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== PRICING PREVIEW ==================== */}
        <section className="py-16 bg-[#F5F0E8]">
          <div className="max-w-5xl mx-auto px-6 text-center">
            <h2 className="text-3xl font-bold text-[#5A4228] mb-4">Choose Your Practice</h2>
            <p className="text-[#7B5E3A]/70 mb-10">Start free or commit to the full practice.</p>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              {[
                { name: 'Free', price: 'Free', detail: 'Daily prompt by email' },
                { name: 'Monthly', price: '$24/mo', detail: '7-day free trial' },
                { name: 'Annual', price: '$199/yr', detail: '7-day free trial — save 30%', highlight: true },
                { name: 'Lifetime', price: '$333', detail: 'One-time — first 50 only' },
              ].map(({ name, price, detail, highlight }) => (
                <div
                  key={name}
                  className={`bg-white rounded-xl p-5 border-2 ${highlight ? 'border-[#4A5C2A] shadow-md' : 'border-transparent'} shadow-sm`}
                >
                  {highlight && (
                    <div className="text-xs font-bold text-[#4A5C2A] uppercase tracking-wider mb-2">Best Offer</div>
                  )}
                  <div className="font-bold text-[#5A4228] text-lg">{name}</div>
                  <div className="text-2xl font-bold text-[#7B5E3A] my-2">{price}</div>
                  <div className="text-xs text-[#7B5E3A]/60">{detail}</div>
                </div>
              ))}
            </div>
            <Link
              href="/pricing"
              className="inline-block bg-[#7B5E3A] text-white font-semibold px-8 py-3 rounded-xl hover:bg-[#5A4228] transition-colors"
            >
              View Full Pricing »
            </Link>
          </div>
        </section>

        {/* ==================== TESTIMONIALS ==================== */}
        <section className="py-16 bg-white/60">
          <div className="max-w-4xl mx-auto px-6">
            <h2 className="text-3xl font-bold text-[#5A4228] text-center mb-12">What Members Say</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { quote: 'The Daily Muse has completely changed my mornings. I used to journal sporadically. Now I show up every day.', name: 'Sarah K.' },
                { quote: 'The Muse asks questions I would never think to ask myself. It\'s like having a wise friend on call.', name: 'Marcus T.' },
                { quote: 'I\'ve been writing for six months and the weekly themes feature shows me patterns in my thinking I couldn\'t see before.', name: 'Diane R.' },
              ].map(({ quote, name }) => (
                <div key={name} className="bg-[#F5F0E8] rounded-xl p-6 border border-[#7B5E3A]/10">
                  <p className="font-serif italic text-[#5A4228] leading-relaxed mb-4">"{quote}"</p>
                  <p className="text-sm font-semibold text-[#8B7340]">— {name}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== FINAL CTA ==================== */}
        <section className="py-20 bg-[#7B5E3A]">
          <div className="max-w-xl mx-auto px-6 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">Ready to Start Your Journey?</h2>
            <p className="text-white/75 mb-8">
              This isn't for everyone — and that's intentional. If you're ready to show up for yourself every day, The Daily Muse is waiting.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/pricing"
                className="bg-[#F5F0E8] text-[#5A4228] font-bold px-8 py-3 rounded-xl hover:bg-white transition-colors"
              >
                Start Your Journey »
              </Link>
              <Link
                href="/login"
                className="border-2 border-white/50 text-white font-semibold px-8 py-3 rounded-xl hover:bg-white/10 transition-colors"
              >
                Already Have an Account?
              </Link>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </>
  )
}
