'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { formatSlashDate, getWeekDates, formatDisplayDate } from '@/lib/utils/dates'
import type { DailyEntry, WeeklyTheme } from '@/types'

interface Props {
  userId: string
  selectedWeekStart: string
  selectedWeekEnd: string
  availableWeeks: string[]
  weekEntries: DailyEntry[]
  themes: WeeklyTheme | null
  promptMap: Record<string, string>
  today: string
}

export function SummaryPageClient({
  userId, selectedWeekStart, selectedWeekEnd, availableWeeks, weekEntries, themes, promptMap, today,
}: Props) {
  const router = useRouter()
  const [themesHtml, setThemesHtml] = useState(themes?.themes_html ?? null)
  const [generatingThemes, setGeneratingThemes] = useState(false)
  const [themesError, setThemesError] = useState('')

  const weekDates = getWeekDates(selectedWeekStart)
  const entryMap = Object.fromEntries(weekEntries.map(e => [e.entry_date, e]))

  function weekLabel(weekStart: string) {
    const isCurrentWeek = weekStart === selectedWeekStart
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekEnd.getDate() + 6)
    const hasEntry = weekEntries.some(e => e.entry_date >= weekStart)
    const isIncomplete = weekStart >= today.substring(0, 10)
    return `${formatSlashDate(weekStart)}${isIncomplete ? ' (Not Yet Completed)' : ' (Complete)'}`
  }

  async function generateThemes(regenerate = false) {
    setGeneratingThemes(true)
    setThemesError('')

    try {
      const res = await fetch('/api/weekly-themes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          weekStartDate: selectedWeekStart,
          entries: weekEntries,
          promptMap,
          regenerate,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Theme generation failed')
      setThemesHtml(data.themes_html)
    } catch (err: any) {
      setThemesError(err.message)
    } finally {
      setGeneratingThemes(false)
    }
  }

  return (
    <>
      {/* Week selector + print */}
      <div className="flex flex-wrap gap-3 items-center mb-8 no-print">
        <select
          value={selectedWeekStart}
          onChange={e => router.push(`/summary?week=${e.target.value}`)}
          className="rounded-lg border border-[#7B5E3A]/20 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30"
        >
          {availableWeeks.map(w => (
            <option key={w} value={w}>{weekLabel(w)}</option>
          ))}
        </select>
        <button
          onClick={() => window.print()}
          className="px-4 py-2 rounded-lg border border-[#7B5E3A]/20 text-[#7B5E3A] text-sm hover:bg-[#7B5E3A]/10 transition-colors"
        >
          Print / Export
        </button>
      </div>

      {/* Week heading */}
      <h2 className="text-xl font-bold text-[#5A4228] mb-6">
        Week of {formatSlashDate(selectedWeekStart)} to {formatSlashDate(selectedWeekEnd)}
      </h2>

      {/* Entries */}
      <div className="space-y-6 mb-10">
        {weekDates.map(date => {
          const entry = entryMap[date]
          const isNotCompleted = !entry

          return (
            <div key={date} className="print-entry">
              {isNotCompleted ? (
                <div className="text-sm text-[#7B5E3A]/50 italic py-2">
                  {formatSlashDate(date)} (Not Yet Completed)
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-[#7B5E3A]/10 shadow-sm p-5">
                  <h3 className="font-bold text-[#5A4228] mb-3 pb-2 border-b border-[#7B5E3A]/10">
                    {formatSlashDate(date)}
                  </h3>

                  {entry.daily_prompt_text && (
                    <div className="mb-3">
                      <p className="text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-1">Prompt</p>
                      <p className="font-serif italic text-sm text-[#7B5E3A] leading-relaxed">{entry.daily_prompt_text}</p>
                    </div>
                  )}
                  {entry.response_1 && (
                    <div className="mb-3">
                      <p className="text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-1">Response</p>
                      <p className="text-sm text-[#5A4228] leading-relaxed whitespace-pre-wrap">{entry.response_1}</p>
                    </div>
                  )}
                  {entry.muse_question_1 && (
                    <div className="mb-3">
                      <p className="text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-1">Muse Question</p>
                      <p className="font-serif italic text-sm text-[#7B5E3A] border-l-4 border-[#8B7340]/40 pl-3">{entry.muse_question_1}</p>
                    </div>
                  )}
                  {entry.response_2 && (
                    <div className="mb-3">
                      <p className="text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-1">Response 2</p>
                      <p className="text-sm text-[#5A4228] leading-relaxed whitespace-pre-wrap">{entry.response_2}</p>
                    </div>
                  )}
                  {entry.muse_question_2 && (
                    <div className="mb-3">
                      <p className="text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-1">Muse Question 2</p>
                      <p className="font-serif italic text-sm text-[#7B5E3A] border-l-4 border-[#8B7340]/40 pl-3">{entry.muse_question_2}</p>
                    </div>
                  )}
                  {entry.response_3 && (
                    <div>
                      <p className="text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-1">Response 3</p>
                      <p className="text-sm text-[#5A4228] leading-relaxed whitespace-pre-wrap">{entry.response_3}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Weekly Themes */}
      <div className="bg-white rounded-2xl border border-[#7B5E3A]/10 shadow-sm p-6">
        <h2 className="font-bold text-[#5A4228] text-lg mb-4">Weekly Themes</h2>

        {themesHtml ? (
          <>
            <div
              className="themes-list mb-5"
              dangerouslySetInnerHTML={{ __html: themesHtml }}
            />
            <button
              onClick={() => generateThemes(true)}
              disabled={generatingThemes || weekEntries.length === 0}
              className="border border-[#7B5E3A]/30 text-[#7B5E3A] font-medium px-4 py-2 rounded-xl text-sm hover:bg-[#7B5E3A]/10 transition-colors disabled:opacity-50"
            >
              {generatingThemes ? 'Re-examining...' : 'Re-examine Themes'}
            </button>
          </>
        ) : (
          <>
            {weekEntries.length === 0 ? (
              <p className="text-sm text-[#7B5E3A]/60 mb-4">No entries this week yet.</p>
            ) : (
              <p className="text-sm text-[#7B5E3A]/60 mb-4">
                Generate a theme analysis of your writing from this week.
              </p>
            )}
            <button
              onClick={() => generateThemes(false)}
              disabled={generatingThemes || weekEntries.length === 0}
              className="bg-[#7B5E3A] text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#5A4228] transition-colors disabled:opacity-50 text-sm"
            >
              {generatingThemes ? 'Examining...' : 'Examine Themes'}
            </button>
          </>
        )}

        {themesError && (
          <p className="text-sm text-red-600 mt-3">{themesError}</p>
        )}
      </div>
    </>
  )
}
