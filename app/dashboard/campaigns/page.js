'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { MessageCircle, ArrowRight } from 'lucide-react'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { SkeletonCard } from '@/components/shared/Skeletons'

const STATUS = {
  draft: 'bg-muted text-muted-foreground',
  scheduled: 'bg-sky-500/15 text-sky-300',
  running: 'bg-emerald-500/15 text-emerald-300',
  paused: 'bg-amber-500/15 text-amber-300',
  completed: 'bg-primary/15 text-primary',
}

export default function Campaigns() {
  const [rows, setRows] = useState(null)
  useEffect(() => { api('/campaigns').then((r) => setRows(r.campaigns || [])).catch(() => setRows([])) }, [])

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-title">Every campaign, one list</h1>
          <p className="mt-1 text-sm text-muted-foreground">Messages you’ve sent or drafted to groups of leads.</p>
        </div>
        <Link href="/dashboard/whatsapp"><Button><MessageCircle className="mr-1.5 h-4 w-4" />New WhatsApp campaign</Button></Link>
      </header>

      {rows === null && <SkeletonCard />}

      {rows?.length === 0 && (
        <div className="surface px-6 py-16 text-center">
          <h3 className="font-display text-xl">No campaigns yet</h3>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">Start one from the WhatsApp page — pick saved leads, write the message, and send.</p>
        </div>
      )}

      {rows?.length > 0 && (
        <div className="surface divide-y divide-border overflow-hidden">
          {rows.map((c) => (
            <div key={c.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:gap-6">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate font-medium">{c.name}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] capitalize ${STATUS[c.status] || STATUS.draft}`}>{c.status}</span>
                </div>
                <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{c.message || 'No message'}</p>
              </div>
              <div className="flex items-center gap-6 text-xs text-muted-foreground tabular-nums">
                <span><b className="text-foreground">{c.recipientCount || 0}</b> recipients</span>
                <span><b className="text-foreground">{c.replies || 0}</b> replies</span>
                <span>{new Date(c.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                <Link href="/dashboard/whatsapp" className="hidden sm:block"><ArrowRight className="h-4 w-4" /></Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
