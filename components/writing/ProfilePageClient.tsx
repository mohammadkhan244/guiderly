'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const SACRED_QUESTIONS = [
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

interface Props {
  userId: string
  email: string
  profile: any
  museProfile: any
  quotes: { quote_text: string; quote_author: string }[]
}

export function ProfilePageClient({ userId, email, profile, museProfile, quotes }: Props) {
  const supabase = createClient()
  const [firstName, setFirstName] = useState(profile?.first_name ?? '')
  const [lastName, setLastName] = useState(profile?.last_name ?? '')
  const [displayName, setDisplayName] = useState(profile?.display_name ?? '')
  const [profileSaved, setProfileSaved] = useState(false)

  const [answers, setAnswers] = useState<string[]>(
    Array.from({ length: 10 }, (_, i) => museProfile?.[`q${i + 1}`] ?? '')
  )
  const [museSaved, setMuseSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  async function saveProfile() {
    setSaving(true)
    await supabase
      .from('user_profiles')
      .update({ first_name: firstName, last_name: lastName, display_name: displayName })
      .eq('user_id', userId)
    setSaving(false)
    setProfileSaved(true)
    setTimeout(() => setProfileSaved(false), 3000)
  }

  async function saveMuseProfile() {
    setSaving(true)
    await supabase
      .from('muse_profiles')
      .upsert({
        user_id: userId,
        q1: answers[0], q2: answers[1], q3: answers[2], q4: answers[3], q5: answers[4],
        q6: answers[5], q7: answers[6], q8: answers[7], q9: answers[8], q10: answers[9],
      }, { onConflict: 'user_id' })
    setSaving(false)
    setMuseSaved(true)
    setTimeout(() => setMuseSaved(false), 3000)
  }

  const inputClass = "w-full rounded-lg border border-[#7B5E3A]/20 bg-white px-4 py-2.5 text-sm text-[#3B2F1E] focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30"

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-[#5A4228] mb-8">Your Profile</h1>

      {/* Account section */}
      <section className="bg-white rounded-2xl border border-[#7B5E3A]/10 shadow-sm p-6 mb-8">
        <h2 className="font-bold text-[#5A4228] text-lg mb-5">Account Information</h2>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-[#7B5E3A] mb-1">First Name</label>
            <input className={inputClass} value={firstName} onChange={e => setFirstName(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#7B5E3A] mb-1">Last Name</label>
            <input className={inputClass} value={lastName} onChange={e => setLastName(e.target.value)} />
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-[#7B5E3A] mb-1">Display Name</label>
          <input className={inputClass} value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="How the app addresses you" />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-[#7B5E3A] mb-1">Email Address</label>
          <input className={`${inputClass} opacity-60`} value={email} disabled />
          <p className="text-xs text-[#7B5E3A]/50 mt-1">Contact admin@dailymuse.co to change your email address.</p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={saveProfile}
            disabled={saving}
            className="bg-[#7B5E3A] text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#5A4228] transition-colors disabled:opacity-50 text-sm"
          >
            {profileSaved ? '✓ Updated' : 'Update Profile'}
          </button>
        </div>
      </section>

      {/* Muse Profile section */}
      <section className="bg-white rounded-2xl border border-[#7B5E3A]/10 shadow-sm p-6">
        <h2 className="font-bold text-[#5A4228] text-lg mb-2">Your Muse Profile</h2>
        <p className="text-sm text-[#7B5E3A]/60 mb-2">Sacred Questions</p>

        {/* Rotating quotes */}
        {quotes.length > 0 && (
          <div className="bg-[#F5F0E8] rounded-xl p-4 mb-6 space-y-3">
            {quotes.map((q, i) => (
              <p key={i} className="font-serif italic text-sm text-[#7B5E3A]">
                "{q.quote_text}" <span className="not-italic text-xs text-[#8B7340]">— {q.quote_author}</span>
              </p>
            ))}
          </div>
        )}

        <p className="text-sm text-[#7B5E3A]/70 leading-relaxed mb-6">
          These questions and your answers help the Muse get to know you so that it can ask you questions that are relevant to who you are and what is important to you. You can always return here — as your life changes, so might your answers.
        </p>

        <div className="space-y-5">
          {SACRED_QUESTIONS.map((q, i) => (
            <div key={i}>
              <label className="block text-sm font-medium text-[#5A4228] mb-2">
                {i + 1}. {q}
              </label>
              <textarea
                className="muse-textarea"
                rows={3}
                value={answers[i]}
                onChange={e => {
                  const updated = [...answers]
                  updated[i] = e.target.value
                  setAnswers(updated)
                }}
                placeholder="Your answer..."
              />
            </div>
          ))}
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={saveMuseProfile}
            disabled={saving}
            className="border border-[#7B5E3A]/30 text-[#7B5E3A] font-medium px-5 py-2.5 rounded-xl hover:bg-[#7B5E3A]/10 transition-colors text-sm"
          >
            {museSaved ? '✓ Saved' : 'Save'}
          </button>
          <button
            onClick={async () => { await saveMuseProfile(); window.location.href = '/daily-muse' }}
            disabled={saving}
            className="bg-[#7B5E3A] text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#5A4228] transition-colors disabled:opacity-50 text-sm"
          >
            Save & Continue Writing
          </button>
        </div>
      </section>
    </div>
  )
}
