'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Modal } from '@/components/ui/Modal'
import { getMountainToday, isFutureDate } from '@/lib/utils/dates'
import { createClient } from '@/lib/supabase/client'
import { format, startOfMonth, endOfMonth, startOfWeek, eachDayOfInterval, addMonths, subMonths } from 'date-fns'

interface Props {
  open: boolean
  onClose: () => void
  userId: string
  currentDate: string
}

export function CalendarModal({ open, onClose, userId, currentDate }: Props) {
  const router = useRouter()
  const today = getMountainToday()
  const [viewDate, setViewDate] = useState(() => new Date(currentDate + 'T12:00:00'))
  const [entryDates, setEntryDates] = useState<Set<string>>(new Set())
  const supabase = createClient()

  useEffect(() => {
    if (!open) return
    async function loadEntries() {
      const monthStart = format(startOfMonth(viewDate), 'yyyy-MM-dd')
      const monthEnd = format(endOfMonth(viewDate), 'yyyy-MM-dd')
      const { data } = await supabase
        .from('daily_entries')
        .select('entry_date')
        .eq('user_id', userId)
        .gte('entry_date', monthStart)
        .lte('entry_date', monthEnd)
      setEntryDates(new Set((data ?? []).map((e: any) => e.entry_date)))
    }
    loadEntries()
  }, [open, viewDate, userId])

  function handleDayClick(dateStr: string) {
    if (isFutureDate(dateStr)) return
    onClose()
    if (dateStr === today) {
      router.push('/daily-muse')
    } else {
      router.push(`/daily-muse/${dateStr}`)
    }
  }

  const monthStart = startOfMonth(viewDate)
  const monthEnd = endOfMonth(viewDate)
  const calStart = startOfWeek(monthStart, { weekStartsOn: 0 })
  const days = eachDayOfInterval({ start: calStart, end: monthEnd })
  // Pad to 42 cells
  while (days.length < 42) days.push(new Date(days[days.length - 1].getTime() + 86400000))

  return (
    <Modal open={open} onClose={onClose} title="Select a Date" size="sm">
      <div className="select-none">
        {/* Month navigation */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setViewDate(d => subMonths(d, 1))}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#7B5E3A]/10 text-[#7B5E3A] text-lg"
          >‹</button>
          <span className="font-bold text-[#5A4228] text-sm">
            {format(viewDate, 'MMMM yyyy')}
          </span>
          <button
            onClick={() => setViewDate(d => addMonths(d, 1))}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#7B5E3A]/10 text-[#7B5E3A] text-lg"
          >›</button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 mb-1">
          {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
            <div key={d} className="text-center text-xs font-medium text-[#7B5E3A]/50 py-1">{d}</div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-0.5">
          {days.map((day) => {
            const dateStr = format(day, 'yyyy-MM-dd')
            const isCurrentMonth = day.getMonth() === viewDate.getMonth()
            const hasEntry = entryDates.has(dateStr)
            const isSelected = dateStr === currentDate
            const isT = dateStr === today
            const future = isFutureDate(dateStr)

            return (
              <button
                key={dateStr}
                onClick={() => handleDayClick(dateStr)}
                disabled={future || !isCurrentMonth}
                className={`
                  h-8 w-full rounded-lg text-xs font-medium transition-colors
                  ${!isCurrentMonth ? 'opacity-20 cursor-default' : ''}
                  ${future && isCurrentMonth ? 'opacity-30 cursor-not-allowed text-[#7B5E3A]/50' : ''}
                  ${isSelected ? 'ring-2 ring-[#8B7340]' : ''}
                  ${isT && !isSelected ? 'ring-2 ring-[#7B5E3A]/40' : ''}
                  ${hasEntry && !future ? 'bg-[#7B5E3A] text-white hover:bg-[#5A4228]' : ''}
                  ${!hasEntry && !future && isCurrentMonth ? 'text-[#5A4228] hover:bg-[#7B5E3A]/10' : ''}
                `}
              >
                {format(day, 'd')}
              </button>
            )
          })}
        </div>

        <div className="mt-4 pt-3 border-t border-[#7B5E3A]/10 flex items-center justify-between">
          <p className="text-xs text-[#7B5E3A]/50">Filled = entry written</p>
          <button
            onClick={() => {
              onClose()
              router.push('/daily-muse')
            }}
            className="text-xs font-medium text-[#7B5E3A] hover:underline"
          >
            Go to Today
          </button>
        </div>
      </div>
    </Modal>
  )
}
