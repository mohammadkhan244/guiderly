import { parseISO, differenceInCalendarDays } from 'date-fns'
import { getMountainToday } from './dates'

/**
 * Calculate the current writing streak given a sorted (desc) list of entry dates (YYYY-MM-DD).
 * A streak is consecutive calendar days with at least one entry, in Mountain Time.
 * The streak continues if the user has written today OR yesterday.
 */
export function calculateStreak(entryDates: string[]): number {
  if (!entryDates.length) return 0

  const today = getMountainToday()
  const sortedDates = [...new Set(entryDates)].sort().reverse()

  const mostRecent = sortedDates[0]
  const daysSinceMostRecent = differenceInCalendarDays(
    parseISO(today),
    parseISO(mostRecent)
  )

  // Streak is broken if last entry was more than 1 day ago
  if (daysSinceMostRecent > 1) return 0

  let streak = 0
  let expectedDate = mostRecent

  for (const date of sortedDates) {
    if (date === expectedDate) {
      streak++
      // Move expected date back one day
      const d = parseISO(expectedDate)
      d.setDate(d.getDate() - 1)
      expectedDate = d.toISOString().split('T')[0]
    } else if (date < expectedDate) {
      // Gap found — streak ends
      break
    }
  }

  return streak
}

/**
 * Calculate how many days in the current month have entries.
 */
export function getMonthEntryCount(entryDates: string[], year: number, month: number): number {
  const prefix = `${year}-${String(month).padStart(2, '0')}`
  return entryDates.filter(d => d.startsWith(prefix)).length
}
