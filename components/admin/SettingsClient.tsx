'use client'

import { useState } from 'react'

interface Props {
  settings: Record<string, string>
}

export function SettingsClient({ settings }: Props) {
  const [values, setValues] = useState({
    app_name: settings.app_name ?? 'The Daily Muse',
    prompt_start_date: settings.prompt_start_date ?? '',
    trial_days: settings.trial_days ?? '7',
    founder_cap: settings.founder_cap ?? '50',
  })
  const [saved, setSaved] = useState(false)

  async function handleSave() {
    await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const inputClass = "w-full rounded-lg border border-[#7B5E3A]/20 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30"

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#5A4228] mb-6">Settings</h1>

      <div className="space-y-6">
        <section className="bg-white rounded-xl border border-[#7B5E3A]/10 shadow-sm p-5">
          <h2 className="font-bold text-[#5A4228] mb-4">General</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#7B5E3A] mb-1">App Name</label>
              <input className={inputClass} value={values.app_name} onChange={e => setValues(v => ({ ...v, app_name: e.target.value }))} />
            </div>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-[#7B5E3A]/10 shadow-sm p-5">
          <h2 className="font-bold text-[#5A4228] mb-4">Prompt Schedule</h2>
          <div>
            <label className="block text-sm font-medium text-[#7B5E3A] mb-1">Prompt #1 Start Date</label>
            <input
              type="date"
              className={inputClass}
              value={values.prompt_start_date}
              onChange={e => setValues(v => ({ ...v, prompt_start_date: e.target.value }))}
            />
            <p className="text-xs text-[#7B5E3A]/50 mt-1">
              This is the calendar date that corresponds to prompt #1 in the CSV. Changing this shifts the entire prompt calendar.
            </p>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-[#7B5E3A]/10 shadow-sm p-5">
          <h2 className="font-bold text-[#5A4228] mb-4">Trial & Membership</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#7B5E3A] mb-1">Trial Length (days)</label>
              <input
                type="number"
                className={inputClass}
                value={values.trial_days}
                onChange={e => setValues(v => ({ ...v, trial_days: e.target.value }))}
              />
              <p className="text-xs text-[#7B5E3A]/50 mt-1">⚠️ Changing this also requires updating Stripe product settings.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#7B5E3A] mb-1">Founder Membership Cap</label>
              <input
                type="number"
                className={inputClass}
                value={values.founder_cap}
                onChange={e => setValues(v => ({ ...v, founder_cap: e.target.value }))}
              />
              <p className="text-xs text-[#7B5E3A]/50 mt-1">Currently {values.founder_cap} total Founder spots.</p>
            </div>
          </div>
        </section>

        <button
          onClick={handleSave}
          className="bg-[#7B5E3A] text-white font-semibold px-6 py-3 rounded-xl hover:bg-[#5A4228] transition-colors text-sm"
        >
          {saved ? '✓ Settings Saved' : 'Save Settings'}
        </button>
      </div>
    </div>
  )
}
