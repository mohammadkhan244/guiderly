'use client'

import { useState } from 'react'

interface Props {
  templates: Record<string, any>
}

const TEMPLATE_NAMES = [
  { key: 'daily_prompt', label: 'Daily Prompt Email' },
  { key: 'welcome', label: 'Welcome Email' },
]

export function EmailTemplateEditorClient({ templates }: Props) {
  const [selected, setSelected] = useState('daily_prompt')
  const [form, setForm] = useState<Record<string, any>>(
    Object.fromEntries(TEMPLATE_NAMES.map(t => [t.key, templates[t.key] ?? {}]))
  )
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [testSent, setTestSent] = useState(false)

  const current = form[selected] ?? {}

  function update(field: string, val: string) {
    setForm(f => ({ ...f, [selected]: { ...f[selected], [field]: val } }))
  }

  async function handleSave() {
    setSaving(true)
    const res = await fetch('/api/admin/email-templates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: selected, ...form[selected] }),
    })
    setSaving(false)
    if (res.ok) { setSaved(true); setTimeout(() => setSaved(false), 3000) }
  }

  async function sendTest() {
    setTestSent(false)
    await fetch('/api/admin/email-templates/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: selected }),
    })
    setTestSent(true)
    setTimeout(() => setTestSent(false), 4000)
  }

  const inputClass = "w-full rounded-lg border border-[#7B5E3A]/20 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30"

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#5A4228] mb-6">Email Templates</h1>

      {/* Tab selector */}
      <div className="flex gap-2 mb-6">
        {TEMPLATE_NAMES.map(t => (
          <button
            key={t.key}
            onClick={() => setSelected(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selected === t.key ? 'bg-[#7B5E3A] text-white' : 'border border-[#7B5E3A]/20 text-[#7B5E3A] hover:bg-[#7B5E3A]/10'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-[#7B5E3A]/10 shadow-sm p-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-[#7B5E3A] mb-1">Subject Line</label>
          <input className={inputClass} value={current.subject ?? ''} onChange={e => update('subject', e.target.value)}
            placeholder="Use {{date}}, {{first_name}}, {{daily_muse_prompt}} as variables" />
          <p className="text-xs text-[#7B5E3A]/50 mt-1">Variables: {'{{first_name}}'}, {'{{date}}'}, {'{{daily_muse_prompt}}'}</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#7B5E3A] mb-1">Pre-header Text</label>
          <input className={inputClass} value={current.preheader ?? ''} onChange={e => update('preheader', e.target.value)}
            placeholder="Preview text shown in inbox before opening" />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#7B5E3A] mb-1">Greeting Line</label>
          <input className={inputClass} value={current.greeting_line ?? ''} onChange={e => update('greeting_line', e.target.value)}
            placeholder="Good Morning {{first_name}}," />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#7B5E3A] mb-1">Body HTML</label>
          <textarea
            rows={12}
            className={`${inputClass} resize-y font-mono text-xs`}
            value={current.body_html ?? ''}
            onChange={e => update('body_html', e.target.value)}
            placeholder="HTML body content..."
          />
          <p className="text-xs text-[#7B5E3A]/50 mt-1">
            Use {'{{daily_muse_prompt}}'} to insert today's prompt. Use HTML for formatting.
          </p>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-[#7B5E3A] text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#5A4228] transition-colors disabled:opacity-50 text-sm"
          >
            {saved ? '✓ Saved' : saving ? 'Saving...' : 'Save Template'}
          </button>
          <button
            onClick={sendTest}
            className="border border-[#7B5E3A]/20 text-[#7B5E3A] px-4 py-2.5 rounded-xl hover:bg-[#7B5E3A]/10 transition-colors text-sm"
          >
            {testSent ? '✓ Test Sent' : 'Send Test Email to Myself'}
          </button>
        </div>
      </div>
    </div>
  )
}
