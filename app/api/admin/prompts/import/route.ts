import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, createAdminClient } from '@/lib/supabase/admin'
import Papa from 'papaparse'
import { addDays, format, parseISO } from 'date-fns'

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request)
  } catch (res) {
    return res as Response
  }

  const formData = await request.formData()
  const csvFile = formData.get('csv') as File | null
  const startDate = formData.get('startDate') as string | null

  if (!csvFile || !startDate) {
    return NextResponse.json({ error: 'CSV file and start date are required.' }, { status: 400 })
  }

  const text = await csvFile.text()
  const parsed = Papa.parse(text, { header: true, skipEmptyLines: true })

  if (parsed.errors.length > 0) {
    return NextResponse.json({ error: `CSV parse error: ${parsed.errors[0].message}` }, { status: 400 })
  }

  const rows = parsed.data as any[]
  const admin = createAdminClient()

  const start = parseISO(startDate)
  const records = rows.map((row, index) => {
    const promptDate = format(addDays(start, index), 'yyyy-MM-dd')
    return {
      prompt_number: parseInt(row.Number ?? row.number ?? (index + 1), 10),
      prompt_date: promptDate,
      prompt_text: (row.Prompt ?? row.prompt ?? '').trim(),
      quote_text: (row.Quote ?? row.quote ?? '').trim(),
      quote_author: (row.Author ?? row.author ?? '').trim(),
    }
  }).filter(r => r.prompt_text)

  if (records.length === 0) {
    return NextResponse.json({ error: 'No valid prompts found in CSV.' }, { status: 400 })
  }

  const { error } = await admin
    .from('daily_prompts')
    .upsert(records, { onConflict: 'prompt_date' })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const lastDate = records[records.length - 1].prompt_date

  return NextResponse.json({ imported: records.length, lastDate })
}
