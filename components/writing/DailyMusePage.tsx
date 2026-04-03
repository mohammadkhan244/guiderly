'use client'

import { useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { formatDisplayDate, getPreviousDate, getNextDate, getMountainToday, isFutureDate } from '@/lib/utils/dates'
import { CalendarModal } from './CalendarModal'
import { DailyOnePercentModal } from './DailyOnePercentModal'
import type { DailyEntry, MuseProfile } from '@/types'

interface Props {
  userId: string
  date: string
  prompt: { prompt_text: string; quote_text: string; quote_author: string } | null
  entry: DailyEntry | null
  firstName: string | null
  museProfile: MuseProfile | null
  recentThemesHtml: string | null
  artworkUrl: string | null
}

export function DailyMusePage({
  userId, date, prompt, entry, firstName, museProfile, recentThemesHtml, artworkUrl,
}: Props) {
  const router = useRouter()
  const today = getMountainToday()
  const isToday = date === today

  // Writing state
  const [response1, setResponse1] = useState(entry?.response_1 ?? '')
  const [response2, setResponse2] = useState(entry?.response_2 ?? '')
  const [response3, setResponse3] = useState(entry?.response_3 ?? '')
  const [museQ1, setMuseQ1] = useState(entry?.muse_question_1 ?? '')
  const [museQ2, setMuseQ2] = useState(entry?.muse_question_2 ?? '')
  const [museCallCount, setMuseCallCount] = useState(entry?.muse_call_count ?? 0)

  const [savingState, setSavingState] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [museLoading, setMuseLoading] = useState(false)
  const [museError, setMuseError] = useState('')
  const [showCalendar, setShowCalendar] = useState(false)
  const [showDailyOne, setShowDailyOne] = useState(false)
  const [entryId, setEntryId] = useState(entry?.id ?? null)

  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  async function saveEntry(overrides: Partial<{
    response_1: string; muse_question_1: string; response_2: string
    muse_question_2: string; response_3: string; muse_call_count: number
  }> = {}) {
    setSavingState('saving')

    const payload = {
      user_id: userId,
      entry_date: date,
      daily_prompt_text: prompt?.prompt_text ?? '',
      response_1: overrides.response_1 ?? response1,
      muse_question_1: overrides.muse_question_1 ?? museQ1,
      response_2: overrides.response_2 ?? response2,
      muse_question_2: overrides.muse_question_2 ?? museQ2,
      response_3: overrides.response_3 ?? response3,
      muse_call_count: overrides.muse_call_count ?? museCallCount,
    }

    const res = await fetch('/api/entries/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    const data = await res.json()
    if (data.id) setEntryId(data.id)

    setSavingState('saved')
    setTimeout(() => setSavingState('idle'), 2500)
  }

  function scheduleSave() {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)
    saveTimeoutRef.current = setTimeout(() => saveEntry(), 2000)
  }

  async function callMuse(callNumber: 1 | 2) {
    if (museCallCount >= 2) return
    setMuseLoading(true)
    setMuseError('')

    // Build profile answers
    const profileAnswers: Record<string, string | null> = {}
    if (museProfile) {
      for (let i = 1; i <= 10; i++) {
        const key = `q${i}` as keyof MuseProfile
        profileAnswers[`Question ${i}`] = museProfile[key] as string | null
      }
    }

    const writingBlocks = callNumber === 1
      ? [response1]
      : [response1, response2]

    try {
      const res = await fetch('/api/muse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entryId,
          userId,
          date,
          profileAnswers,
          todayPrompt: prompt?.prompt_text ?? '',
          writingBlocks,
          previousThemesHtml: recentThemesHtml,
          callNumber,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Muse call failed')

      const newCount = museCallCount + 1

      if (callNumber === 1) {
        setMuseQ1(data.question)
        setMuseCallCount(newCount)
        await saveEntry({ muse_question_1: data.question, muse_call_count: newCount })
      } else {
        setMuseQ2(data.question)
        setMuseCallCount(newCount)
        await saveEntry({ muse_question_2: data.question, muse_call_count: newCount })
      }
    } catch (err: any) {
      setMuseError(err.message)
    } finally {
      setMuseLoading(false)
    }
  }

  const prev = getPreviousDate(date)
  const next = getNextDate(date)
  const canGoNext = !isFutureDate(next)

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Date navigation */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <button
          onClick={() => setShowCalendar(true)}
          className="font-medium text-[#7B5E3A] bg-white rounded-full px-4 py-1.5 border border-[#7B5E3A]/20 shadow-sm hover:bg-[#F5F0E8] transition-colors text-sm"
        >
          {formatDisplayDate(date)}
        </button>

        <div className="flex items-center gap-2">
          <Link
            href={`/daily-muse/${prev}`}
            className="px-3 py-1.5 rounded-lg border border-[#7B5E3A]/20 text-[#7B5E3A] text-sm hover:bg-[#7B5E3A]/10 transition-colors"
          >
            « Previous
          </Link>
          {!isToday && (
            <Link
              href="/daily-muse"
              className="px-3 py-1.5 rounded-lg bg-[#7B5E3A]/10 text-[#7B5E3A] text-sm hover:bg-[#7B5E3A]/20 transition-colors"
            >
              Today
            </Link>
          )}
          {canGoNext && (
            <Link
              href={`/daily-muse/${next}`}
              className="px-3 py-1.5 rounded-lg border border-[#7B5E3A]/20 text-[#7B5E3A] text-sm hover:bg-[#7B5E3A]/10 transition-colors"
            >
              Next »
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/summary"
            className="px-3 py-1.5 rounded-lg bg-[#8B7340]/10 text-[#8B7340] text-sm hover:bg-[#8B7340]/20 transition-colors font-medium"
          >
            Weekly Summary
          </Link>
          <button
            onClick={() => setShowDailyOne(true)}
            className="px-3 py-1.5 rounded-lg bg-[#E8600A]/10 text-[#E8600A] text-sm hover:bg-[#E8600A]/20 transition-colors font-medium"
          >
            🔥 Your Daily 1%
          </button>
        </div>
      </div>

      {/* Greeting */}
      <h1 className="text-2xl font-bold text-[#5A4228] text-center mb-8">
        {isToday
          ? `Welcome to your Daily Muse${firstName ? `, ${firstName}` : ''}`
          : `Your entry for ${formatDisplayDate(date)}`
        }
      </h1>

      {/* Today's Prompt */}
      {prompt ? (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-[#5A4228] mb-3">Today's Prompt</h2>
          <p className="font-serif italic text-[#7B5E3A] text-lg leading-relaxed">
            {prompt.prompt_text}
          </p>
          <p className="text-xs text-[#7B5E3A]/50 mt-3 font-serif italic">
            Instead of the Daily Muse prompt you can also just write about whatever you want. You can still ask Muse to read your writing and ask you questions to learn more.
          </p>
        </div>
      ) : (
        <div className="mb-8 bg-white/60 rounded-xl p-6 border border-[#7B5E3A]/10 text-center">
          <p className="text-[#7B5E3A]/60 text-sm">No prompt scheduled for this date. Write whatever you'd like.</p>
        </div>
      )}

      {/* Writing Block 1 */}
      <div className="mb-6">
        <textarea
          className="muse-textarea"
          rows={8}
          placeholder="Begin writing here..."
          value={response1}
          onChange={e => {
            setResponse1(e.target.value)
            scheduleSave()
          }}
        />

        {museCallCount < 1 && (
          <div className="mt-3 flex justify-end">
            <button
              onClick={() => callMuse(1)}
              disabled={museLoading || !response1.trim()}
              className="bg-[#7B5E3A] text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#5A4228] transition-colors disabled:opacity-40 flex items-center gap-2 text-sm"
            >
              {museLoading ? (
                <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> The Muse is reading...</>
              ) : '✦ Call MuseAI'}
            </button>
          </div>
        )}
      </div>

      {/* Muse Q1 + Writing Block 2 */}
      {museQ1 && (
        <div className="mb-6">
          <div className="muse-question">{museQ1}</div>
          <textarea
            className="muse-textarea"
            rows={6}
            placeholder="Respond to the Muse's question..."
            value={response2}
            onChange={e => {
              setResponse2(e.target.value)
              scheduleSave()
            }}
          />

          {museCallCount < 2 && (
            <div className="mt-3 flex justify-end">
              <button
                onClick={() => callMuse(2)}
                disabled={museLoading || !response2.trim()}
                className="bg-[#7B5E3A] text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#5A4228] transition-colors disabled:opacity-40 flex items-center gap-2 text-sm"
              >
                {museLoading ? (
                  <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> The Muse is reading...</>
                ) : '✦ Call MuseAI'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Muse Q2 + Writing Block 3 */}
      {museQ2 && (
        <div className="mb-6">
          <div className="muse-question">{museQ2}</div>
          <textarea
            className="muse-textarea"
            rows={6}
            placeholder="Continue writing..."
            value={response3}
            onChange={e => {
              setResponse3(e.target.value)
              scheduleSave()
            }}
          />
          <p className="text-xs text-[#7B5E3A]/50 mt-2 text-right">
            (Maximum 2 Muse calls per entry reached)
          </p>
        </div>
      )}

      {/* Error */}
      {museError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4 text-sm text-red-700">
          {museError}
        </div>
      )}

      {/* Save button */}
      <div className="flex items-center justify-between mb-10">
        <button
          onClick={() => saveEntry()}
          disabled={savingState === 'saving'}
          className="bg-[#7B5E3A] text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-[#5A4228] transition-colors disabled:opacity-50 text-sm"
        >
          {savingState === 'saving' ? 'Saving...' : savingState === 'saved' ? '✓ Saved' : 'Save Entry'}
        </button>

        {savingState === 'saved' && (
          <p className="text-sm text-[#7B5E3A]/60">
            Your entry has been saved. You may continue writing, or leave this page.
          </p>
        )}
      </div>

      {/* Quote + Artwork */}
      <div className="border-t border-[#7B5E3A]/15 pt-10 mt-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Artwork */}
          {artworkUrl && (
            <div className="rounded-2xl overflow-hidden shadow-md">
              <img
                src={artworkUrl}
                alt="Monthly artwork"
                className="w-full h-48 object-cover"
              />
            </div>
          )}
          {!artworkUrl && (
            <div className="rounded-2xl bg-gradient-to-br from-[#7B5E3A]/10 to-[#8B7340]/20 h-48 flex items-center justify-center">
              <span className="text-[#7B5E3A]/40 text-sm">Monthly artwork coming soon</span>
            </div>
          )}

          {/* Quote */}
          {prompt?.quote_text && (
            <div className="text-center">
              <p className="daily-quote text-lg leading-relaxed">
                "{prompt.quote_text}"
              </p>
              <p className="text-sm text-[#8B7340] mt-3">— {prompt.quote_author}</p>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <CalendarModal
        open={showCalendar}
        onClose={() => setShowCalendar(false)}
        userId={userId}
        currentDate={date}
      />

      <DailyOnePercentModal
        open={showDailyOne}
        onClose={() => setShowDailyOne(false)}
        userId={userId}
        date={date}
        entryId={entryId}
        initialValue={entry?.daily_1_percent ?? ''}
      />
    </div>
  )
}
