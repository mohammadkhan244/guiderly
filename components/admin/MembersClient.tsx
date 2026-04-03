'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { formatShortDate } from '@/lib/utils/dates'

interface Props {
  members: any[]
  total: number
  page: number
  pageSize: number
  searchQuery: string
  tierFilter: string
}

export function MembersClient({ members, total, page, pageSize, searchQuery, tierFilter }: Props) {
  const router = useRouter()
  const [search, setSearch] = useState(searchQuery)
  const [tier, setTier] = useState(tierFilter)

  function applyFilters(newSearch?: string, newTier?: string) {
    const q = new URLSearchParams()
    if (newSearch ?? search) q.set('q', newSearch ?? search)
    if ((newTier ?? tier) !== 'all') q.set('tier', newTier ?? tier)
    router.push(`/admin/members?${q.toString()}`)
  }

  const totalPages = Math.ceil(total / pageSize)

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#5A4228] mb-6">Members</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="search"
          placeholder="Search by name..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && applyFilters()}
          className="rounded-lg border border-[#7B5E3A]/20 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30 w-48"
        />
        <select
          value={tier}
          onChange={e => { setTier(e.target.value); applyFilters(undefined, e.target.value) }}
          className="rounded-lg border border-[#7B5E3A]/20 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30"
        >
          <option value="all">All Tiers</option>
          <option value="free_email">Free Email</option>
          <option value="monthly">Monthly</option>
          <option value="annual">Annual</option>
          <option value="lifetime">Lifetime</option>
        </select>
        <button
          onClick={() => applyFilters()}
          className="bg-[#7B5E3A] text-white font-medium px-4 py-2 rounded-lg text-sm hover:bg-[#5A4228] transition-colors"
        >
          Search
        </button>
        <a
          href="/api/admin/members/export"
          className="ml-auto border border-[#7B5E3A]/20 text-[#7B5E3A] px-4 py-2 rounded-lg text-sm hover:bg-[#7B5E3A]/10 transition-colors"
        >
          Export CSV
        </a>
      </div>

      <p className="text-sm text-[#7B5E3A]/60 mb-4">{total} members found</p>

      {/* Table */}
      <div className="bg-white rounded-xl border border-[#7B5E3A]/10 shadow-sm overflow-hidden mb-4">
        <table className="w-full text-sm">
          <thead className="bg-[#F5F0E8] border-b border-[#7B5E3A]/10">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-[#5A4228]">Name</th>
              <th className="text-left px-4 py-3 font-semibold text-[#5A4228]">Email</th>
              <th className="text-left px-4 py-3 font-semibold text-[#5A4228]">Tier</th>
              <th className="text-left px-4 py-3 font-semibold text-[#5A4228]">Status</th>
              <th className="text-left px-4 py-3 font-semibold text-[#5A4228]">Joined</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m: any) => (
              <tr key={m.id} className="border-b border-[#7B5E3A]/5 hover:bg-[#F5F0E8]/50">
                <td className="px-4 py-3 text-[#5A4228] font-medium">
                  {[m.first_name, m.last_name].filter(Boolean).join(' ') || m.display_name || '—'}
                </td>
                <td className="px-4 py-3 text-[#7B5E3A]/80">{m.user?.email ?? '—'}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                    m.membership_tier === 'lifetime' ? 'bg-[#8B7340]/15 text-[#8B7340]' :
                    m.membership_tier === 'annual' ? 'bg-[#4A5C2A]/15 text-[#4A5C2A]' :
                    m.membership_tier === 'monthly' ? 'bg-[#7B5E3A]/15 text-[#7B5E3A]' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {m.membership_tier.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium ${
                    m.membership_status === 'active' ? 'text-green-600' :
                    m.membership_status === 'trial' ? 'text-blue-600' :
                    'text-red-500'
                  }`}>
                    {m.membership_status}
                  </span>
                </td>
                <td className="px-4 py-3 text-[#7B5E3A]/60 text-xs">
                  {formatShortDate(m.created_at.substring(0, 10))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <button
              key={p}
              onClick={() => router.push(`/admin/members?page=${p}&q=${search}&tier=${tier}`)}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                p === page
                  ? 'bg-[#7B5E3A] text-white'
                  : 'border border-[#7B5E3A]/20 text-[#7B5E3A] hover:bg-[#7B5E3A]/10'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
