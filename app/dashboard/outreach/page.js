'use client'

import { useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { Search, Mail, MessageCircle, Globe, ArrowRight } from 'lucide-react'
import { api, getUser } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { SkeletonCard } from '@/components/shared/Skeletons'

const OutreachDialog = dynamic(() => import('@/components/outreach/OutreachDialog'), { ssr: false })

export default function Outreach() {
  const [leads, setLeads] = useState(null)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(null)
  const [user, setUser] = useState(null)

  useEffect(() => {
    setUser(getUser())
    api('/leads').then((r) => setLeads(r.leads || [])).catch(() => setLeads([]))
  }, [])

  const list = useMemo(() => (leads || []).filter((l) => {
    const b = l.business || {}
    return !q || `${b.name} ${b.city} ${b.category}`.toLowerCase().includes(q.toLowerCase())
  }), [leads, q])

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-title">Write to your leads</h1>
          <p className="mt-1 text-sm text-muted-foreground">Pick a saved lead to draft an email, WhatsApp message, call script and proposal for it.</p>
        </div>
        <label className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search saved leads" className="field pl-9" />
        </label>
      </header>

      {leads === null && <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"><SkeletonCard /><SkeletonCard /><SkeletonCard /></div>}

      {leads?.length === 0 && (
        <div className="surface flex flex-col items-center px-6 py-16 text-center">
          <h3 className="font-display text-xl">No saved leads yet</h3>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">Find businesses in Lead Finder and save the promising ones — they’ll show up here ready for outreach.</p>
          <Link href="/dashboard/leads" className="mt-5"><Button>Open Lead Finder <ArrowRight className="ml-1.5 h-4 w-4" /></Button></Link>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((l) => {
          const b = l.business || {}
          return (
            <button key={l.id} onClick={() => setActive(l)} className="surface group p-4 text-left transition hover:border-foreground/20">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate font-medium">{b.name}</h3>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{[b.category, b.city].filter(Boolean).join(' · ')}</p>
                </div>
                {l.score?.score != null && <span className="score-chip">{l.score.score}</span>}
              </div>
              <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
                <span className={`flex items-center gap-1 ${b.email ? '' : 'opacity-40'}`}><Mail className="h-3.5 w-3.5" />Email</span>
                <span className={`flex items-center gap-1 ${b.phone ? '' : 'opacity-40'}`}><MessageCircle className="h-3.5 w-3.5" />WhatsApp</span>
                <span className={`flex items-center gap-1 ${b.website ? '' : 'text-primary'}`}><Globe className="h-3.5 w-3.5" />{b.website ? 'Has site' : 'No site'}</span>
                <ArrowRight className="ml-auto h-4 w-4 opacity-0 transition group-hover:opacity-100" />
              </div>
            </button>
          )
        })}
      </div>

      {active && (
        <OutreachDialog
          open={Boolean(active)}
          onOpenChange={(o) => !o && setActive(null)}
          business={{ ...(active.business || {}), id: active.business?.id || active.id }}
          userName={user?.name}
        />
      )}
    </div>
  )
}
