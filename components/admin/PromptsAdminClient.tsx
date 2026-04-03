'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  today: string
  todayPrompt: any
  todayOverride: any
  upcomingPrompts: any[]
  remaining: number
  runsOutOn: string | null
}

export function PromptsAdminClient({ today, todayPrompt, todayOverride, upcomingPrompts, remaining, runsOutOn }: Props) {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const [startDate, setStartDate] = useState(today)
  const [csvFile, setCsvFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<any[]>([])
  const [uploading, setUploading] = useState(false)
  const [uploadResult, setUploadResult] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)

  // Override state
  const [overridePrompt, setOverridePrompt] = useState(todayOverride?.prompt_text ?? '')
  const [overrideQuote, setOverrideQuote] = useState(todayOverride?.quote_text ?? '')
  const [overrideAuthor, setOverrideAuthor] = useState(todayOverride?.quote_author ?? '')
  const [overrideSaved, setOverrideSaved] = useState(false)

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setCsvFile(file)

    // Preview first 10 rows
    const text = await file.text()
    const lines = text.trim().split('\n').slice(0, 11) // header + 10 rows
    setPreview(lines.map((l, i) => ({ row: i, line: l })))
  }

  async function handleUpload() {
    if (!csvFile) return
    setUploading(true)
    setUploadError(null)
    setUploadResult(null)

    const formData = new FormData()
    formData.append('csv', csvFile)
    formData.append('startDate', startDate)

    const res = await fetch('/api/admin/prompts/import', { method: 'POST', body: formData })
    const data = await res.json()

    if (!res.ok) {
      setUploadError(data.error || 'Upload failed')
    } else {
      setUploadResult(`✓ ${data.imported} prompts imported successfully. Schedule runs through ${data.lastDate}.`)
      router.refresh()
    }
    setUploading(false)
  }

  async function saveOverride() {
    if (!overridePrompt.trim()) return
    const res = await fetch('/api/admin/prompts/override', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: today,
        prompt_text: overridePrompt,
        quote_text: overrideQuote,
        quote_author: overrideAuthor,
      }),
    })
    if (res.ok) { setOverrideSaved(true); setTimeout(() => setOverrideSaved(false), 3000) }
  }

  async function clearOverride() {
    await fetch(`/api/admin/prompts/override?date=${today}`, { method: 'DELETE' })
    setOverridePrompt('')
    setOverrideQuote('')
    setOverrideAuthor('')
    router.refresh()
  }

  const inputClass = "w-full rounded-lg border border-[#7B5E3A]/20 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30"

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#5A4228] mb-6">Prompts & Quotes</h1>

      {/* Status banner */}
      {remaining < 30 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 text-sm text-red-700">
          ⚠️ Only <strong>{remaining} days</strong> of prompts remain{runsOutOn && ` (runs out ${runsOutOn})`}.
          Upload a new CSV soon.
        </div>
      )}

      {/* Today's prompt */}
      <section className="bg-white rounded-xl border border-[#7B5E3A]/10 shadow-sm p-5 mb-6">
        <h2 className="font-bold text-[#5A4228] mb-3">Today's Prompt ({today})</h2>
        {todayOverride && (
          <div className="text-xs bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2 mb-3 text-yellow-800">
            ⚡ Override is active today
          </div>
        )}
        {todayPrompt ? (
          <>
            <p className="font-serif italic text-[#7B5E3A] mb-2">"{todayPrompt.prompt_text}"</p>
            <p className="text-sm text-[#8B7340]">"{todayPrompt.quote_text}" — {todayPrompt.quote_author}</p>
          </>
        ) : (
          <p className="text-sm text-red-600">No prompt scheduled for today. Set an override below.</p>
        )}
        <p className="text-xs text-[#7B5E3A]/50 mt-2">{remaining} prompts remaining · runs through {runsOutOn}</p>
      </section>

      {/* CSV Upload */}
      <section className="bg-white rounded-xl border border-[#7B5E3A]/10 shadow-sm p-5 mb-6">
        <h2 className="font-bold text-[#5A4228] mb-1">Upload New Prompt CSV</h2>
        <p className="text-xs text-[#7B5E3A]/60 mb-4">
          CSV format: <code className="bg-[#F5F0E8] px-1 rounded">Number, Prompt, Quote, Author</code>
        </p>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-[#7B5E3A] mb-1">Start Date for Prompt #1</label>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className={inputClass} />
          </div>

          <div
            className="border-2 border-dashed border-[#7B5E3A]/25 rounded-xl p-8 text-center cursor-pointer hover:border-[#7B5E3A]/50 transition-colors"
            onClick={() => fileRef.current?.click()}
          >
            <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleFileChange} />
            <p className="text-sm text-[#7B5E3A]/60">
              {csvFile ? `📄 ${csvFile.name}` : 'Drag and drop your CSV here, or click to browse'}
            </p>
          </div>

          {preview.length > 0 && (
            <div className="bg-[#F5F0E8] rounded-lg p-3 text-xs font-mono overflow-x-auto max-h-40 overflow-y-auto">
              {preview.map(({ row, line }) => (
                <div key={row} className={`${row === 0 ? 'font-bold text-[#5A4228]' : 'text-[#7B5E3A]'}`}>
                  {line}
                </div>
              ))}
            </div>
          )}

          {uploadResult && (
            <p className="text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">{uploadResult}</p>
          )}
          {uploadError && (
            <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{uploadError}</p>
          )}

          <button
            onClick={handleUpload}
            disabled={!csvFile || uploading}
            className="bg-[#7B5E3A] text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#5A4228] transition-colors disabled:opacity-50 text-sm"
          >
            {uploading ? 'Uploading...' : 'Upload and Import'}
          </button>
        </div>
      </section>

      {/* Manual override */}
      <section className="bg-white rounded-xl border border-[#7B5E3A]/10 shadow-sm p-5 mb-6">
        <h2 className="font-bold text-[#5A4228] mb-1">Override Today's Prompt</h2>
        <p className="text-xs text-[#7B5E3A]/60 mb-4">Applies only for today. Tomorrow reverts to the scheduled prompt.</p>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-[#7B5E3A] mb-1">Prompt Text</label>
            <textarea className={`${inputClass} min-h-20`} value={overridePrompt} onChange={e => setOverridePrompt(e.target.value)} placeholder="Today's prompt question..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#7B5E3A] mb-1">Quote</label>
            <input className={inputClass} value={overrideQuote} onChange={e => setOverrideQuote(e.target.value)} placeholder="Quote text" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#7B5E3A] mb-1">Author</label>
            <input className={inputClass} value={overrideAuthor} onChange={e => setOverrideAuthor(e.target.value)} placeholder="Author name" />
          </div>
          <div className="flex gap-3">
            <button
              onClick={saveOverride}
              className="bg-[#7B5E3A] text-white font-semibold px-4 py-2 rounded-xl hover:bg-[#5A4228] transition-colors text-sm"
            >
              {overrideSaved ? '✓ Saved' : 'Set Today\'s Override'}
            </button>
            {todayOverride && (
              <button onClick={clearOverride} className="text-sm text-red-500 hover:underline">
                Clear Override
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Upcoming prompts */}
      <section className="bg-white rounded-xl border border-[#7B5E3A]/10 shadow-sm p-5">
        <h2 className="font-bold text-[#5A4228] mb-4">Upcoming Prompts (next 90 days)</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#F5F0E8]">
              <tr>
                <th className="text-left px-3 py-2 font-semibold text-[#5A4228]">Date</th>
                <th className="text-left px-3 py-2 font-semibold text-[#5A4228]">#</th>
                <th className="text-left px-3 py-2 font-semibold text-[#5A4228]">Prompt</th>
                <th className="text-left px-3 py-2 font-semibold text-[#5A4228]">Quote</th>
              </tr>
            </thead>
            <tbody>
              {upcomingPrompts.map((p: any) => (
                <tr key={p.prompt_date} className="border-t border-[#7B5E3A]/5">
                  <td className="px-3 py-2 text-[#7B5E3A] whitespace-nowrap">{p.prompt_date}</td>
                  <td className="px-3 py-2 text-[#7B5E3A]/60">{p.prompt_number}</td>
                  <td className="px-3 py-2 text-[#5A4228] max-w-xs truncate">{p.prompt_text}</td>
                  <td className="px-3 py-2 text-[#7B5E3A]/70 max-w-xs truncate">
                    {p.quote_text && `"${p.quote_text}" — ${p.quote_author}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
