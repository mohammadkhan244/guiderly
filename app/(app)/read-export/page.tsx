'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatSlashDate } from '@/lib/utils/dates'
import type { DailyEntry } from '@/types'

export default function ReadExportPage() {
  const supabase = createClient()
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [entries, setEntries] = useState<DailyEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [fetched, setFetched] = useState(false)

  async function fetchEntries() {
    if (!startDate || !endDate) return
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('daily_entries')
      .select('*')
      .eq('user_id', user.id)
      .gte('entry_date', startDate)
      .lte('entry_date', endDate)
      .order('entry_date', { ascending: false })

    setEntries(data ?? [])
    setFetched(true)
    setLoading(false)
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-[#5A4228] mb-2">Read, Reflect, Export</h1>

      <div className="bg-white/70 rounded-xl border border-[#7B5E3A]/10 p-5 mb-8 text-sm text-[#7B5E3A]/80 leading-relaxed space-y-1">
        <p>View all of your writing entries by choosing a start date and an end date.</p>
        <p>
          To print or save your writing, press <kbd className="bg-[#7B5E3A]/10 rounded px-1.5 py-0.5 font-mono text-xs">Cmd+P</kbd> to open the print dialog.
          From there you can save as PDF and continue editing in your favorite text editor.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-end gap-4 mb-8 no-print">
        <div>
          <label className="block text-sm font-medium text-[#7B5E3A] mb-1">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
            className="rounded-lg border border-[#7B5E3A]/20 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#7B5E3A] mb-1">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
            className="rounded-lg border border-[#7B5E3A]/20 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30"
          />
        </div>
        <button
          onClick={fetchEntries}
          disabled={!startDate || !endDate || loading}
          className="bg-[#7B5E3A] text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#5A4228] transition-colors disabled:opacity-50 text-sm"
        >
          {loading ? 'Loading...' : 'Bring Up My Writing'}
        </button>
      </div>

      {/* Results */}
      {fetched && entries.length === 0 && (
        <div className="text-center py-12 text-[#7B5E3A]/60">
          No entries found for this date range.
        </div>
      )}

      {entries.map(entry => (
        <div key={entry.id} className="print-entry mb-10 bg-white rounded-2xl border border-[#7B5E3A]/10 shadow-sm p-6">
          <h2 className="font-bold text-[#5A4228] text-lg mb-4 border-b border-[#7B5E3A]/10 pb-3">
            {formatSlashDate(entry.entry_date)}
          </h2>

          {entry.daily_prompt_text && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-1">Daily Prompt</p>
              <p className="font-serif italic text-[#7B5E3A] leading-relaxed">{entry.daily_prompt_text}</p>
            </div>
          )}

          {entry.response_1 && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-1">Response</p>
              <p className="text-[#5A4228] leading-relaxed whitespace-pre-wrap">{entry.response_1}</p>
            </div>
          )}

          {entry.muse_question_1 && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-1">Muse Question 1</p>
              <p className="font-serif italic text-[#7B5E3A] border-l-4 border-[#8B7340] pl-3">{entry.muse_question_1}</p>
            </div>
          )}

          {entry.response_2 && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-1">Response 2</p>
              <p className="text-[#5A4228] leading-relaxed whitespace-pre-wrap">{entry.response_2}</p>
            </div>
          )}

          {entry.muse_question_2 && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-1">Muse Question 2</p>
              <p className="font-serif italic text-[#7B5E3A] border-l-4 border-[#8B7340] pl-3">{entry.muse_question_2}</p>
            </div>
          )}

          {entry.response_3 && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-[#8B7340] uppercase tracking-wider mb-1">Response 3</p>
              <p className="text-[#5A4228] leading-relaxed whitespace-pre-wrap">{entry.response_3}</p>
            </div>
          )}

          {entry.daily_1_percent && (
            <div className="mt-4 pt-3 border-t border-[#7B5E3A]/10">
              <p className="text-xs font-semibold text-[#E8600A] uppercase tracking-wider mb-1">🔥 Daily 1%</p>
              <p className="text-sm text-[#5A4228]">{entry.daily_1_percent}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
