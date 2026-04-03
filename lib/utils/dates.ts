import { format, parseISO, startOfWeek, endOfWeek, eachDayOfInterval, addDays, subDays, differenceInCalendarDays } from 'date-fns'
import { toZonedTime, fromZonedTime, formatInTimeZone } from 'date-fns-tz'

const MOUNTAIN_TZ = 'America/Denver'

/**
 * Get today's date string in Mountain Time (YYYY-MM-DD).
 * Use this everywhere "today" is needed — never use new Date() directly.
 */
export function getMountainToday(): string {
  return formatInTimeZone(new Date(), MOUNTAIN_TZ, 'yyyy-MM-dd')
}

/**
 * Convert a UTC Date to Mountain Time and return a YYYY-MM-DD string.
 */
export function toMountainDate(date: Date): string {
  return formatInTimeZone(date, MOUNTAIN_TZ, 'yyyy-MM-dd')
}

/**
 * Get the current Mountain Time as a full Date object.
 */
export function getMountainNow(): Date {
  return toZonedTime(new Date(), MOUNTAIN_TZ)
}

/**
 * Format a date string (YYYY-MM-DD) for display.
 * e.g. "Wednesday, April 2, 2026"
 */
export function formatDisplayDate(dateStr: string): string {
  const date = parseISO(dateStr)
  return format(date, 'EEEE, MMMM d, yyyy')
}

/**
 * Format a date string for short display.
 * e.g. "Apr 2, 2026"
 */
export function formatShortDate(dateStr: string): string {
  return format(parseISO(dateStr), 'MMM d, yyyy')
}

/**
 * Format a date string as M/D/YYYY.
 */
export function formatSlashDate(dateStr: string): string {
  return format(parseISO(dateStr), 'M/d/yyyy')
}

/**
 * Get the Sunday start of the week containing the given date.
 */
export function getWeekStart(dateStr: string): string {
  const date = parseISO(dateStr)
  const sunday = startOfWeek(date, { weekStartsOn: 0 })
  return format(sunday, 'yyyy-MM-dd')
}

/**
 * Get the Saturday end of the week containing the given date.
 */
export function getWeekEnd(dateStr: string): string {
  const date = parseISO(dateStr)
  const saturday = endOfWeek(date, { weekStartsOn: 0 })
  return format(saturday, 'yyyy-MM-dd')
}

/**
 * Get all dates in a week (Sun–Sat) as YYYY-MM-DD strings.
 */
export function getWeekDates(weekStartDate: string): string[] {
  const start = parseISO(weekStartDate)
  const end = addDays(start, 6)
  return eachDayOfInterval({ start, end }).map(d => format(d, 'yyyy-MM-dd'))
}

/**
 * Get previous day date string.
 */
export function getPreviousDate(dateStr: string): string {
  return format(subDays(parseISO(dateStr), 1), 'yyyy-MM-dd')
}

/**
 * Get next day date string.
 */
export function getNextDate(dateStr: string): string {
  return format(addDays(parseISO(dateStr), 1), 'yyyy-MM-dd')
}

/**
 * Check if a date string is today (Mountain Time).
 */
export function isToday(dateStr: string): boolean {
  return dateStr === getMountainToday()
}

/**
 * Check if a date string is in the future relative to today (Mountain Time).
 */
export function isFutureDate(dateStr: string): boolean {
  return dateStr > getMountainToday()
}

/**
 * Get number of days in a given month/year.
 */
export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

/**
 * Format a date for the trial end display.
 * e.g. "April 9, 2026"
 */
export function getTrialEndDate(trialDays: number = 7): string {
  const now = getMountainNow()
  const trialEnd = addDays(now, trialDays)
  return format(trialEnd, 'MMMM d, yyyy')
}
