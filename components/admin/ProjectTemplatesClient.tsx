'use client'

import { useState } from 'react'

interface Props {
  initialTemplates: any[]
}

const EMPTY_TEMPLATE = {
  id: null, template_name: '', description: '', is_active: true,
  questions: Array.from({ length: 10 }, (_, i) => ({ question_order: i + 1, question_text: '' })),
}

export function ProjectTemplatesClient({ initialTemplates }: Props) {
  const [templates, setTemplates] = useState(initialTemplates)
  const [editing, setEditing] = useState<any | null>(null)
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  function startEdit(t: any) {
    const qs = Array.from({ length: 10 }, (_, i) => {
      const existing = (t.questions ?? []).find((q: any) => q.question_order === i + 1)
      return existing ?? { question_order: i + 1, question_text: '' }
    })
    setEditing({ ...t, questions: qs })
    setResult(null)
  }

  function startNew() {
    setEditing({ ...EMPTY_TEMPLATE, questions: EMPTY_TEMPLATE.questions.map(q => ({ ...q })) })
    setResult(null)
  }

  async function handleSave() {
    if (!editing) return
    setSaving(true)
    const res = await fetch('/api/admin/project-templates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing),
    })
    const data = await res.json()
    setSaving(false)
    if (res.ok) {
      setResult('✓ Template saved successfully.')
      setEditing(null)
      // Refresh list
      fetch('/api/admin/project-templates').then(r => r.json()).then(d => setTemplates(d.templates ?? []))
    } else {
      setResult(`Error: ${data.error}`)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this template? This cannot be undone.')) return
    await fetch(`/api/admin/project-templates?id=${id}`, { method: 'DELETE' })
    setTemplates(ts => ts.filter((t: any) => t.id !== id))
  }

  if (editing) {
    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-[#5A4228]">
            {editing.id ? 'Edit Template' : 'New Template'}
          </h1>
          <button onClick={() => setEditing(null)} className="text-sm text-[#7B5E3A] hover:underline">
            ← Cancel
          </button>
        </div>

        <div className="bg-white rounded-xl border border-[#7B5E3A]/10 shadow-sm p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#7B5E3A] mb-1">Template Name</label>
            <input
              className="w-full rounded-lg border border-[#7B5E3A]/20 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30"
              value={editing.template_name}
              onChange={e => setEditing((t: any) => ({ ...t, template_name: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#7B5E3A] mb-1">Description (one sentence)</label>
            <input
              className="w-full rounded-lg border border-[#7B5E3A]/20 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30"
              value={editing.description}
              onChange={e => setEditing((t: any) => ({ ...t, description: e.target.value }))}
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-[#7B5E3A] cursor-pointer">
            <input
              type="checkbox"
              checked={editing.is_active}
              onChange={e => setEditing((t: any) => ({ ...t, is_active: e.target.checked }))}
            />
            Active (visible to members)
          </label>

          <div>
            <h3 className="font-bold text-[#5A4228] mb-3">10 Questions (in order)</h3>
            <div className="space-y-3">
              {editing.questions.map((q: any, i: number) => (
                <div key={i} className="flex gap-3 items-start">
                  <span className="w-6 shrink-0 text-sm text-[#7B5E3A]/50 mt-2.5">{i + 1}.</span>
                  <input
                    className="flex-1 rounded-lg border border-[#7B5E3A]/20 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30"
                    value={q.question_text}
                    onChange={e => {
                      const updated = [...editing.questions]
                      updated[i] = { ...q, question_text: e.target.value }
                      setEditing((t: any) => ({ ...t, questions: updated }))
                    }}
                    placeholder={`Question ${i + 1}`}
                  />
                </div>
              ))}
            </div>
          </div>

          {result && <p className="text-sm text-green-700">{result}</p>}

          <div className="flex gap-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-[#7B5E3A] text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#5A4228] transition-colors disabled:opacity-50 text-sm"
            >
              {saving ? 'Saving...' : 'Save Template'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#5A4228]">Project Templates</h1>
        <button
          onClick={startNew}
          className="bg-[#7B5E3A] text-white font-semibold px-4 py-2.5 rounded-xl hover:bg-[#5A4228] transition-colors text-sm"
        >
          + Create New Template
        </button>
      </div>

      {result && <p className="text-sm text-green-700 mb-4">{result}</p>}

      <div className="space-y-3">
        {templates.map((t: any) => (
          <div key={t.id} className="bg-white rounded-xl border border-[#7B5E3A]/10 shadow-sm p-4 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#5A4228]">{t.template_name}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${t.is_active ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {t.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <p className="text-sm text-[#7B5E3A]/70 mt-0.5">{t.description}</p>
              <p className="text-xs text-[#7B5E3A]/40 mt-0.5">{(t.questions ?? []).length} questions</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button onClick={() => startEdit(t)} className="text-sm text-[#7B5E3A] hover:underline">Edit</button>
              <button onClick={() => handleDelete(t.id)} className="text-sm text-red-500 hover:underline">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
