'use client'

import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'

interface Props {
  open: boolean
  onClose: () => void
  userId: string
  date: string
  entryId: string | null
  initialValue: string
}

export function DailyOnePercentModal({ open, onClose, userId, date, entryId, initialValue }: Props) {
  const [value, setValue] = useState(initialValue)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  async function handleSave() {
    setSaving(true)
    await fetch('/api/entries/daily-one-percent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, date, entryId, daily_1_percent: value }),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <Modal open={open} onClose={onClose} title="Your Daily 1%">
      <p className="text-sm text-[#7B5E3A]/70 mb-4 leading-relaxed">
        What's one small thing you did today toward growth? A single pushup, one page read, five minutes outside. Small steps compound.
      </p>
      <textarea
        className="muse-textarea"
        rows={3}
        placeholder="Today I..."
        value={value}
        onChange={e => setValue(e.target.value)}
      />
      <div className="flex justify-end mt-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-[#7B5E3A] text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#5A4228] transition-colors disabled:opacity-50 text-sm"
        >
          {saving ? 'Saving...' : saved ? '✓ Saved' : 'Save Your Daily 1%'}
        </button>
      </div>
    </Modal>
  )
}
