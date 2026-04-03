'use client'

import { useState } from 'react'

interface Props {
  content: Record<string, string>
  sections: { section: string; keys: string[] }[]
  keyLabels: Record<string, string>
}

export function ContentEditorClient({ content, sections, keyLabels }: Props) {
  const [values, setValues] = useState<Record<string, string>>(content)
  const [savedKeys, setSavedKeys] = useState<Set<string>>(new Set())
  const [errors, setErrors] = useState<Record<string, string>>({})

  async function saveKey(key: string) {
    const res = await fetch('/api/admin/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value: values[key] }),
    })
    if (res.ok) {
      setSavedKeys(s => new Set([...s, key]))
      setTimeout(() => setSavedKeys(s => { const n = new Set(s); n.delete(key); return n }), 3000)
    } else {
      const d = await res.json()
      setErrors(e => ({ ...e, [key]: d.error || 'Save failed' }))
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#5A4228] mb-2">Page Content Editor</h1>
      <p className="text-sm text-[#7B5E3A]/60 mb-8">
        Edit the words on public-facing pages. Changes take effect immediately.
      </p>

      <div className="space-y-8">
        {sections.map(({ section, keys }) => (
          <section key={section} className="bg-white rounded-xl border border-[#7B5E3A]/10 shadow-sm p-5">
            <h2 className="font-bold text-[#5A4228] mb-4">{section}</h2>
            <div className="space-y-5">
              {keys.map(key => {
                const label = keyLabels[key] ?? key
                const isLong = (values[key]?.length ?? 0) > 80 || key.includes('body') || key.includes('policy') || key.includes('para')
                return (
                  <div key={key}>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-sm font-medium text-[#7B5E3A]">{label}</label>
                      <div className="flex items-center gap-2">
                        {savedKeys.has(key) && (
                          <span className="text-xs text-green-600">✓ Saved</span>
                        )}
                        {errors[key] && (
                          <span className="text-xs text-red-500">{errors[key]}</span>
                        )}
                        <button
                          onClick={() => saveKey(key)}
                          className="text-xs font-medium bg-[#7B5E3A] text-white px-3 py-1 rounded-lg hover:bg-[#5A4228] transition-colors"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                    {isLong ? (
                      <textarea
                        value={values[key] ?? ''}
                        onChange={e => setValues(v => ({ ...v, [key]: e.target.value }))}
                        rows={4}
                        className="w-full rounded-lg border border-[#7B5E3A]/20 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30 resize-y"
                      />
                    ) : (
                      <input
                        value={values[key] ?? ''}
                        onChange={e => setValues(v => ({ ...v, [key]: e.target.value }))}
                        className="w-full rounded-lg border border-[#7B5E3A]/20 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30"
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
