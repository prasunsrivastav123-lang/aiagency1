'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Search, Check, ArrowRight } from 'lucide-react'
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { api, getUser } from '@/lib/api'
import { Button } from '@/components/ui/button'

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

export default function Overview() {
  const [stats, setStats] = useState(null)
  const [name, setName] = useState('')

  useEffect(() => {
    setName((getUser()?.name || '').split(' ')[0])
    api('/stats').then(setStats).catch(() => setStats({ leadsSaved: 0, demos: 0, deployments: 0, hotLeads: 0, won: 0, trend: [] }))
  }, [])

  const s = stats || { leadsSaved: 0, demos: 0, deployments: 0, hotLeads: 0, won: 0, trend: [] }
  const hasActivity = s.trend?.some((d) => d.leads || d.messages)

  const steps = [
    { label: 'Search a city for businesses', hint: 'Lead Finder', href: '/dashboard/leads', done: s.leadsSaved > 0 },
    { label: 'Build a demo site for your best lead', hint: 'From any lead card', href: '/dashboard/leads', done: s.demos > 0 },
    { label: 'Publish the demo and send the link', hint: 'Demo sites', href: '/dashboard/deployments', done: s.deployments > 0 },
    { label: 'Move a deal to Won', hint: 'Pipeline', href: '/dashboard/crm', done: s.won > 0 },
  ]
  const nextStep = steps.find((x) => !x.done)

  const tiles = [
    { label: 'Saved leads', value: s.leadsSaved, href: '/dashboard/crm' },
    { label: 'Hot leads (score 70+)', value: s.hotLeads, href: '/dashboard/crm' },
    { label: 'Demo sites built', value: s.demos, href: '/dashboard/deployments' },
    { label: 'Deals won', value: s.won ?? 0, href: '/dashboard/crm' },
  ]

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-title">{greeting()}{name ? `, ${name}` : ''}.</h1>
          <p className="mt-1.5 text-muted-foreground">
            {nextStep ? <>Next up: <span className="text-foreground">{nextStep.label.toLowerCase()}</span>.</> : 'Everything’s moving. Keep the pipeline full.'}
          </p>
        </div>
        <Link href="/dashboard/leads"><Button size="lg"><Search className="mr-2 h-4 w-4" />Find businesses</Button></Link>
      </header>

      <section className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius)] border bg-border lg:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className="bg-card p-5 transition-colors hover:bg-muted/40">
            <p className="font-display text-4xl font-semibold tabular-nums">{stats ? t.value : '–'}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t.label}</p>
          </Link>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="surface p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold">Last 14 days</h2>
            <div className="flex gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" />Leads saved</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#2BB3A3]" />Calls logged</span>
            </div>
          </div>
          <div className="mt-4 h-56">
            {hasActivity ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={s.trend} margin={{ left: -24, right: 4, top: 4 }}>
                  <CartesianGrid stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                  <YAxis allowDecimals={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 10, fontSize: 12 }} />
                  <Area type="monotone" name="Leads saved" dataKey="leads" stroke="#F2A93B" fill="#F2A93B" fillOpacity={0.12} strokeWidth={2} />
                  <Area type="monotone" name="Calls logged" dataKey="messages" stroke="#2BB3A3" fill="#2BB3A3" fillOpacity={0.08} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="grid h-full place-items-center rounded-lg border border-dashed text-center">
                <div className="px-6">
                  <p className="font-medium">Nothing here yet</p>
                  <p className="mt-1 text-sm text-muted-foreground">Save a lead or log a call and your activity shows up here.</p>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="surface p-5">
          <h2 className="text-lg font-semibold">Your first client</h2>
          <p className="mt-1 text-sm text-muted-foreground">{steps.filter((x) => x.done).length} of {steps.length} done</p>
          <ol className="mt-5 space-y-1">
            {steps.map((step, i) => (
              <li key={step.label}>
                <Link href={step.href} className="group flex items-start gap-3 rounded-lg p-2 -mx-2 hover:bg-muted/50">
                  <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-semibold ${step.done ? 'bg-[#2BB3A3] text-[#06201D]' : step === nextStep ? 'bg-primary text-primary-foreground' : 'border text-muted-foreground'}`}>
                    {step.done ? <Check className="h-3.5 w-3.5" /> : i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-sm ${step.done ? 'text-muted-foreground line-through decoration-muted-foreground/40' : ''}`}>{step.label}</span>
                    <span className="block text-xs text-muted-foreground">{step.hint}</span>
                  </span>
                  {!step.done && <ArrowRight className="mt-1 h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100" />}
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  )
}
