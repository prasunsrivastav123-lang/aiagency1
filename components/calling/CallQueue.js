'use client'

// Call queue — the saved CRM leads you can call, newest first.
// Converts saved leads into the lead shape the calling page uses.

import { useMemo, useState } from 'react'
import { Phone, Search, Globe } from 'lucide-react'

export function toCallingLead(saved) {
  const b = saved.business || {}
  return {
    leadId: saved.id,
    business: b.name || 'Unnamed business',
    owner: b.owner || '',
    phone: b.phone || b.phones?.[0] || '',
    website: b.website || '',
    category: b.category || '',
    address: b.address || '',
    rating: b.rating || 0,
    score: saved.score?.score ?? 0,
    raw: b,
  }
}

export default function CallQueue({ savedLeads = [], calls = [], selectedLead, onSelectLead }) {
  const [q, setQ] = useState('')
  const items = useMemo(() => {
    const called = new Set(calls.map((c) => c.leadId).filter(Boolean))
    return savedLeads
      .map(toCallingLead)
      .filter((l) => !q || `${l.business} ${l.category} ${l.address}`.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => Number(called.has(a.leadId)) - Number(called.has(b.leadId)) || (b.score || 0) - (a.score || 0))
      .map((l) => ({ ...l, called: called.has(l.leadId) }))
  }, [savedLeads, calls, q])

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex flex-col max-h-[560px]">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-white">Call queue</h3>
        <span className="text-xs text-slate-400">{items.length} leads</span>
      </div>
      <label className="relative mb-3 block">
        <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Filter leads…"
          className="w-full rounded-xl border border-white/10 bg-black/20 py-2 pl-8 pr-3 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-white/20"
        />
      </label>
      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {items.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-500">Save leads from Lead Finder to build your call queue.</p>
        )}
        {items.map((l) => {
          const active = selectedLead?.leadId === l.leadId
          return (
            <button
              key={l.leadId}
              onClick={() => onSelectLead?.(l)}
              className={`w-full text-left rounded-xl border p-3 transition ${active ? 'border-white/30 bg-white/[0.08]' : 'border-white/10 hover:bg-white/[0.05]'}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-medium text-white">{l.business}</span>
                {l.score > 0 && <span className="shrink-0 text-[11px] tabular-nums text-slate-300">{l.score}</span>}
              </div>
              <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-400">
                <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{l.phone || 'No phone'}</span>
                {!l.website && <span className="flex items-center gap-1"><Globe className="h-3 w-3" />No site</span>}
                {l.called && <span className="ml-auto text-emerald-400">Called</span>}
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
