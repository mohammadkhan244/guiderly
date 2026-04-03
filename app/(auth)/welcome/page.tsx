'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const slides = [
  {
    title: 'Welcome to Your Daily Muse',
    body: 'A sacred space for daily writing practice. Each day brings a new prompt to explore the landscape of your inner life.',
    icon: '✦',
  },
  {
    title: 'Write & Reflect',
    body: 'Respond to thoughtful prompts with your own words. There\'s no right or wrong — just your authentic voice.',
    icon: '📝',
  },
  {
    title: 'Ask the Muse',
    body: 'When you\'re ready, ask for a question. The Muse will help you explore your thoughts more deeply — with one precise, thoughtful question.',
    icon: '🌿',
  },
  {
    title: 'Build Your Practice',
    body: 'Navigate through your writing journey. Track your streaks, review past entries, and watch your insights grow over time.',
    icon: '📈',
  },
  {
    title: 'Discover Patterns',
    body: 'See themes emerge across your writing. The Muse learns from your writing and helps you see connections you might miss. Your Summary page will show you your top ten themes.',
    icon: '🔍',
    isFinal: true,
  },
]

export default function WelcomePage() {
  const [current, setCurrent] = useState(0)
  const router = useRouter()
  const supabase = createClient()

  async function markOnboardingComplete() {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      await supabase
        .from('user_profiles')
        .update({ has_completed_onboarding: true })
        .eq('user_id', user.id)
    }
  }

  async function goToProfile() {
    await markOnboardingComplete()
    router.push('/profile-questionnaire')
  }

  async function goToWriting() {
    await markOnboardingComplete()
    router.push('/daily-muse')
  }

  function next() {
    if (current < slides.length - 1) setCurrent(c => c + 1)
  }

  function prev() {
    if (current > 0) setCurrent(c => c - 1)
  }

  const slide = slides[current]

  return (
    <main className="min-h-screen bg-[#F5F0E8] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-[#7B5E3A] rounded-xl flex items-center justify-center mx-auto mb-2">
            <span className="text-white text-xl">✦</span>
          </div>
          <p className="text-sm text-[#7B5E3A]/60">THE DAILY MUSE™</p>
        </div>

        {/* Slide card */}
        <div className="bg-white rounded-2xl shadow-lg border border-[#7B5E3A]/10 p-8 mb-6 min-h-64 flex flex-col justify-center">
          <div className="text-4xl text-center mb-4">{slide.icon}</div>
          <h1 className="text-2xl font-bold text-[#5A4228] text-center mb-4">{slide.title}</h1>
          <p className="text-[#7B5E3A]/80 text-center leading-relaxed">{slide.body}</p>

          {slide.isFinal && (
            <div className="mt-8 space-y-3">
              <button
                onClick={goToProfile}
                className="w-full bg-[#7B5E3A] text-white font-semibold py-3 rounded-xl hover:bg-[#5A4228] transition-colors"
              >
                Go to Personal Profile
              </button>
              <button
                onClick={goToWriting}
                className="w-full border-2 border-[#7B5E3A]/30 text-[#7B5E3A] font-semibold py-3 rounded-xl hover:bg-[#7B5E3A]/10 transition-colors"
              >
                Skip and Start Writing
              </button>
              <p className="text-xs text-center text-[#7B5E3A]/50 mt-2">
                The personal profile is a brief series of questions to help Muse get to know you. You can return to this by clicking on your Profile page.
              </p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={prev}
            disabled={current === 0}
            className="w-10 h-10 rounded-full border border-[#7B5E3A]/20 text-[#7B5E3A] hover:bg-[#7B5E3A]/10 disabled:opacity-30 flex items-center justify-center transition-colors"
          >
            ‹
          </button>

          <div className="flex items-center gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`w-2 h-2 rounded-full transition-colors ${i === current ? 'bg-[#7B5E3A]' : 'bg-[#7B5E3A]/25'}`}
              />
            ))}
            <span className="ml-3 text-sm text-[#7B5E3A]/50">{current + 1} of {slides.length}</span>
          </div>

          {!slide.isFinal && (
            <button
              onClick={next}
              className="w-10 h-10 rounded-full border border-[#7B5E3A]/20 text-[#7B5E3A] hover:bg-[#7B5E3A]/10 flex items-center justify-center transition-colors"
            >
              ›
            </button>
          )}
          {slide.isFinal && <div className="w-10" />}
        </div>
      </div>
    </main>
  )
}
