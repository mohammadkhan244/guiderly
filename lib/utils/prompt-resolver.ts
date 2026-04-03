import { createClient } from '@/lib/supabase/server'
import { getMountainToday } from './dates'
import type { DailyPrompt } from '@/types'

/**
 * Get the daily prompt for a given date (YYYY-MM-DD).
 * Falls back to today if no date is given.
 * Returns null if no prompt exists for that date.
 */
export async function getPromptForDate(date?: string): Promise<DailyPrompt | null> {
  const supabase = await createClient()
  const targetDate = date ?? getMountainToday()

  const { data, error } = await supabase
    .from('daily_prompts')
    .select('*')
    .eq('prompt_date', targetDate)
    .single()

  if (error || !data) return null
  return data as DailyPrompt
}

/**
 * Get today's prompt (Mountain Time).
 */
export async function getTodayPrompt(): Promise<DailyPrompt | null> {
  return getPromptForDate(getMountainToday())
}

/**
 * Check if prompts are running low (fewer than 30 days remaining from today).
 */
export async function getPromptScheduleStatus(): Promise<{
  remaining: number
  runsOutOn: string | null
  warningThreshold: number
}> {
  const supabase = await createClient()
  const today = getMountainToday()

  const { data } = await supabase
    .from('daily_prompts')
    .select('prompt_date')
    .gte('prompt_date', today)
    .order('prompt_date', { ascending: false })
    .limit(1)

  const { count } = await supabase
    .from('daily_prompts')
    .select('*', { count: 'exact', head: true })
    .gte('prompt_date', today)

  return {
    remaining: count ?? 0,
    runsOutOn: data?.[0]?.prompt_date ?? null,
    warningThreshold: 30,
  }
}
