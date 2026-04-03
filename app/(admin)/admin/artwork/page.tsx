'use client'

import { useState, useEffect, useRef } from 'react'

export default function AdminArtworkPage() {
  const [artworks, setArtworks] = useState<any[]>([])
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().substring(0, 7))
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetch('/api/admin/artwork')
      .then(r => r.json())
      .then(d => setArtworks(d.artworks ?? []))
  }, [])

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  async function handleSave() {
    if (!file) return
    setSaving(true)
    const formData = new FormData()
    formData.append('image', file)
    formData.append('month', selectedMonth + '-01')
    const res = await fetch('/api/admin/artwork', { method: 'POST', body: formData })
    const data = await res.json()
    if (res.ok) {
      setResult(`✓ Artwork for ${selectedMonth} saved.`)
      setFile(null)
      setPreview(null)
      fetch('/api/admin/artwork').then(r => r.json()).then(d => setArtworks(d.artworks ?? []))
    } else {
      setResult(`Error: ${data.error}`)
    }
    setSaving(false)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#5A4228] mb-6">Monthly Artwork</h1>

      <section className="bg-white rounded-xl border border-[#7B5E3A]/10 shadow-sm p-5 mb-6">
        <h2 className="font-bold text-[#5A4228] mb-4">Upload Artwork</h2>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-[#7B5E3A] mb-1">Month</label>
            <input
              type="month"
              value={selectedMonth}
              onChange={e => setSelectedMonth(e.target.value)}
              className="rounded-lg border border-[#7B5E3A]/20 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30 w-full"
            />
          </div>
        </div>

        <div
          className="border-2 border-dashed border-[#7B5E3A]/25 rounded-xl p-8 text-center cursor-pointer hover:border-[#7B5E3A]/50 mb-4"
          onClick={() => fileRef.current?.click()}
        >
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />
          {preview ? (
            <img src={preview} alt="Preview" className="max-h-48 mx-auto rounded-lg object-cover" />
          ) : (
            <>
              <p className="text-sm text-[#7B5E3A]/60 mb-1">Click to browse for an image</p>
              <p className="text-xs text-[#7B5E3A]/40">JPG or PNG · Minimum 1200px wide recommended</p>
            </>
          )}
        </div>

        {result && <p className="text-sm mb-3 text-green-700">{result}</p>}

        <button
          onClick={handleSave}
          disabled={!file || saving}
          className="bg-[#7B5E3A] text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#5A4228] transition-colors disabled:opacity-50 text-sm"
        >
          {saving ? 'Saving...' : 'Save Artwork'}
        </button>
      </section>

      {/* History grid */}
      {artworks.length > 0 && (
        <section className="bg-white rounded-xl border border-[#7B5E3A]/10 shadow-sm p-5">
          <h2 className="font-bold text-[#5A4228] mb-4">Artwork History</h2>
          <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
            {artworks.map((a: any) => (
              <div key={a.id} className="text-center">
                <img src={a.image_url} alt={a.month} className="w-full h-20 object-cover rounded-lg mb-1" />
                <p className="text-xs text-[#7B5E3A]/60">{a.month.substring(0, 7)}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
