'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import { Mail, Check, Loader2 } from 'lucide-react'
import { api, getUser, setAuth, refreshSession, logout } from '@/lib/api'
import { Button } from '@/components/ui/button'

function SettingsInner() {
  const params = useSearchParams()
  const [user, setUser] = useState(null)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const cached = getUser(); if (cached) { setUser(cached); setName(cached.name) }
    refreshSession().then((u) => { if (u) { setUser(u); setName(u.name) } })
    const g = params.get('gmail')
    if (g === 'connected') toast.success('Gmail connected — you can now send outreach emails.')
    if (g === 'error') toast.error('Gmail could not be connected. Check GOOGLE_CLIENT_SECRET and the redirect URL in Google Cloud.')
  }, [params])

  async function saveName(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const r = await api('/auth/profile', { method: 'PATCH', body: { name } })
      setUser(r.user); setAuth(null, r.user)
      toast.success('Name updated')
    } catch (err) { toast.error(err.message) } finally { setSaving(false) }
  }

  async function disconnectGmail() {
    try {
      await api('/google/disconnect', { method: 'POST' })
      const u = await refreshSession(); if (u) setUser(u)
      toast.success('Gmail disconnected')
    } catch (err) { toast.error(err.message) }
  }

  if (!user) return null

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="page-title">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Your profile and the accounts AgencyOS sends from.</p>
      </div>

      <form onSubmit={saveName} className="surface space-y-4 p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Profile</h2>
        <label className="block text-sm font-medium">Name
          <input className="field mt-1.5" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="block text-sm font-medium">Email
          <input className="field mt-1.5 opacity-60" value={user.email} disabled />
        </label>
        <div className="flex justify-end">
          <Button type="submit" disabled={saving || name === user.name}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save name'}</Button>
        </div>
      </form>

      <section className="surface p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-muted"><Mail className="h-5 w-5" /></span>
            <div>
              <h2 className="font-semibold">Gmail</h2>
              <p className="text-sm text-muted-foreground">
                {user.gmailConnected ? 'Connected. Outreach emails are sent from your Gmail.' : 'Connect to send outreach emails from your own address.'}
              </p>
            </div>
          </div>
          {user.gmailConnected ? (
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-sm text-[#2BB3A3]"><Check className="h-4 w-4" />Connected</span>
              <Button variant="outline" size="sm" onClick={disconnectGmail}>Disconnect</Button>
            </div>
          ) : (
            <Button onClick={() => { window.location.href = '/api/google/connect' }}>Connect Gmail</Button>
          )}
        </div>
      </section>

      <section className="surface flex items-center justify-between p-5 sm:p-6">
        <div>
          <h2 className="font-semibold">Log out</h2>
          <p className="text-sm text-muted-foreground">Ends your session on this device.</p>
        </div>
        <Button variant="outline" onClick={logout}>Log out</Button>
      </section>
    </div>
  )
}

export default function Settings() {
  return <Suspense fallback={null}><SettingsInner /></Suspense>
}
