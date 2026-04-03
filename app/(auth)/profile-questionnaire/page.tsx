'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const questions = [
  'Why do you want to develop a daily writing practice?',
  'What themes or topics do you want to write about?',
  'When do you feel most creative and truly yourself?',
  'What challenges have you faced in starting a daily writing practice or keeping it going?',
  'What would success look like for your writing journey?',
  'What values or principles guide your life?',
  'What feelings or experiences do you want to explore through writing?',
  'Given your experience and what you\'ve learned, what unique gifts could you offer, however small, to make things a little better?',
  'How do you want to grow as a person through this practice?',
  'What will make you want to keep writing?',
]

export default function ProfileQuestionnairePage() {
  const router = useRouter()
  const [step, setStep] = useState(-1) // -1 = intro
  const [answers, setAnswers] = useState<string[]>(Array(10).fill(''))
  const [saving, setSaving] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      setUserId(user.id)

      const { data } = await supabase
        .from('muse_profiles')
        .select('q1,q2,q3,q4,q5,q6,q7,q8,q9,q10')
        .eq('user_id', user.id)
        .single()

      if (data) {
        setAnswers([
          data.q1 ?? '', data.q2 ?? '', data.q3 ?? '', data.q4 ?? '', data.q5 ?? '',
          data.q6 ?? '', data.q7 ?? '', data.q8 ?? '', data.q9 ?? '', data.q10 ?? '',
        ])
      }
    }
    load()
  }, [])

  async function saveAnswers() {
    if (!userId) return
    setSaving(true)

    const supabase = createClient()
    await supabase
      .from('muse_profiles')
      .upsert({
        user_id: userId,
        q1: answers[0], q2: answers[1], q3: answers[2], q4: answers[3], q5: answers[4],
        q6: answers[5], q7: answers[6], q8: answers[7], q9: answers[8], q10: answers[9],
      }, { onConflict: 'user_id' })

    setSaving(false)
  }

  async function handleSave() {
    await saveAnswers()
    // Stay on page
  }

  async function handleSaveAndContinue() {
    await saveAnswers()
    router.push('/daily-muse')
  }

  if (step === -1) {
    return (
      <main className="min-h-screen bg-[#F5F0E8] flex items-center justify-center px-6 py-16">
        <div className="max-w-lg w-full bg-white rounded-2xl shadow-lg border border-[#7B5E3A]/10 p-8">
          <div className="w-10 h-10 bg-[#7B5E3A] rounded-xl flex items-center justify-center mb-4">
            <span className="text-white">✦</span>
          </div>
          <h1 className="text-2xl font-bold text-[#5A4228] mb-4">Your Muse Profile</h1>
          <p className="text-[#7B5E3A]/80 leading-relaxed mb-6">
            These questions and your answers help the Muse get to know you so that it can ask you questions that are relevant to who you are and what is important to you. The more you offer, the better Muse can assist and support you.
          </p>
          <p className="text-[#7B5E3A]/80 leading-relaxed mb-8 italic text-sm">
            You can always return to these questions. As your life changes — so might your answers.
          </p>
          <button
            onClick={() => setStep(0)}
            className="w-full bg-[#7B5E3A] text-white font-semibold py-3 rounded-xl hover:bg-[#5A4228] transition-colors"
          >
            Begin — 10 Questions
          </button>
          <button
            onClick={() => router.push('/daily-muse')}
            className="w-full mt-3 text-sm text-[#7B5E3A]/60 hover:text-[#7B5E3A]"
          >
            Skip for now
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#F5F0E8] flex items-center justify-center px-6 py-16">
      <div className="max-w-lg w-full">
        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex justify-between text-xs text-[#7B5E3A]/60 mb-1">
            <span>Step {step + 1} of 10</span>
            <span>{Math.round(((step + 1) / 10) * 100)}%</span>
          </div>
          <div className="h-1.5 bg-[#7B5E3A]/15 rounded-full">
            <div
              className="h-full bg-[#7B5E3A] rounded-full transition-all"
              style={{ width: `${((step + 1) / 10) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-[#7B5E3A]/10 p-8">
          <h2 className="text-lg font-bold text-[#5A4228] mb-5">
            {questions[step]}
          </h2>

          <textarea
            className="muse-textarea"
            rows={5}
            value={answers[step]}
            onChange={e => {
              const updated = [...answers]
              updated[step] = e.target.value
              setAnswers(updated)
            }}
            placeholder="Write your answer here... There's no right or wrong — just your honest voice."
          />

          <div className="flex gap-3 mt-6">
            {step > 0 && (
              <button
                onClick={() => setStep(s => s - 1)}
                className="px-4 py-2 rounded-xl border border-[#7B5E3A]/20 text-[#7B5E3A] text-sm hover:bg-[#7B5E3A]/10 transition-colors"
              >
                ← Back
              </button>
            )}

            <div className="flex gap-2 ml-auto">
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 rounded-xl border border-[#7B5E3A]/30 text-[#7B5E3A] font-medium text-sm hover:bg-[#7B5E3A]/10 transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>

              {step < 9 ? (
                <button
                  onClick={() => setStep(s => s + 1)}
                  className="px-4 py-2 bg-[#7B5E3A] text-white font-semibold rounded-xl text-sm hover:bg-[#5A4228] transition-colors"
                >
                  Next →
                </button>
              ) : (
                <button
                  onClick={handleSaveAndContinue}
                  disabled={saving}
                  className="px-5 py-2 bg-[#7B5E3A] text-white font-semibold rounded-xl text-sm hover:bg-[#5A4228] transition-colors disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save & Start Writing'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
