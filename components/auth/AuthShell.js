'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { GoogleLogin } from '@react-oauth/google'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { Logo } from '@/components/shared/Logo'
import { api, setAuth, getToken, refreshSession } from '@/lib/api'

const GOOGLE_ENABLED = Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID)

function safeNext(v) {
  return v && v.startsWith('/dashboard') ? v : '/dashboard'
}

function AuthCard({ mode }) {
  const router = useRouter()
  const params = useSearchParams()
  const next = safeNext(params.get('next'))
  const isLogin = mode === 'login'

  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Older sessions only lived in localStorage. Exchange them for the new
  // session cookie so they aren't asked to log in again.
  useEffect(() => {
    if (!getToken()) return
    refreshSession().then((u) => { if (u) router.replace(next) })
  }, [router, next])

  function done(res, msg) {
    setAuth(res.token, res.user)
    toast.success(msg)
    router.replace(next)
    router.refresh()
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api(isLogin ? '/auth/login' : '/auth/register', {
        method: 'POST',
        body: isLogin ? { email: form.email, password: form.password } : form,
      })
      done(res, isLogin ? `Welcome back, ${res.user.name.split(' ')[0]}` : 'Account created')
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  async function google(cred) {
    setError('')
    setLoading(true)
    try {
      const res = await api('/auth/google', { method: 'POST', body: { credential: cred.credential } })
      done(res, `Welcome, ${res.user.name.split(' ')[0]}`)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  return (
    <div className="w-full max-w-[400px]">
      <Link href="/" className="mb-10 inline-block lg:hidden" aria-label="AgencyOS home"><Logo /></Link>
      <h1 className="font-display text-3xl font-semibold">{isLogin ? 'Log in to AgencyOS' : 'Create your account'}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {isLogin ? 'Pick up where you left off with your leads.' : 'Free for your first 25 leads. No card needed.'}
      </p>

      {GOOGLE_ENABLED && (
        <>
          <div className="mt-8 flex justify-center [&>div]:w-full">
            <GoogleLogin
              onSuccess={google}
              onError={() => setError('Google sign-in was cancelled or failed. Try again or use email.')}
              theme="filled_black"
              shape="pill"
              size="large"
              width="400"
              text={isLogin ? 'signin_with' : 'signup_with'}
            />
          </div>
          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />or with email<span className="h-px flex-1 bg-border" />
          </div>
        </>
      )}

      <form onSubmit={submit} className={`space-y-4 ${GOOGLE_ENABLED ? '' : 'mt-8'}`} noValidate={false}>
        {!isLogin && (
          <label className="block text-sm font-medium">
            Your name
            <input className="field mt-1.5 py-2.5" autoComplete="name" value={form.name} onChange={set('name')} required />
          </label>
        )}
        <label className="block text-sm font-medium">
          Email
          <input className="field mt-1.5 py-2.5" type="email" autoComplete="email" placeholder="you@studio.in" value={form.email} onChange={set('email')} required />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input
            className="field mt-1.5 py-2.5"
            type="password"
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            minLength={isLogin ? undefined : 6}
            value={form.password}
            onChange={set('password')}
            required
          />
          {!isLogin && <span className="mt-1 block text-xs font-normal text-muted-foreground">At least 6 characters.</span>}
        </label>

        {error && <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-red-200">{error}</p>}

        <button type="submit" disabled={loading} className="flex w-full items-center justify-center rounded-lg bg-primary py-2.5 font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : isLogin ? 'Log in' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        {isLogin ? 'New to AgencyOS? ' : 'Already have an account? '}
        <Link href={`${isLogin ? '/register' : '/login'}${next !== '/dashboard' ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-medium text-primary hover:underline">
          {isLogin ? 'Create an account' : 'Log in'}
        </Link>
      </p>
    </div>
  )
}

export default function AuthShell({ mode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r bg-card/50 p-10 lg:flex">
        <Link href="/" aria-label="AgencyOS home"><Logo /></Link>
        <div>
          <p className="max-w-md font-display text-[2.6rem] font-semibold leading-[1.02]">
            Your next ten clients are already on the map.
          </p>
          <p className="mt-5 max-w-sm text-sm text-muted-foreground">Search a city, see which businesses have no website, and send each one a demo site of its own.</p>
        </div>
        <ul className="grid grid-cols-3 gap-6 border-t pt-6 text-sm">
          <li><span className="block font-display text-2xl font-semibold text-primary">30</span><span className="text-muted-foreground">trade-specific demo designs</span></li>
          <li><span className="block font-display text-2xl font-semibold text-primary">8</span><span className="text-muted-foreground">languages for outreach</span></li>
          <li><span className="block font-display text-2xl font-semibold text-primary">1</span><span className="text-muted-foreground">pipeline for every deal</span></li>
        </ul>
      </aside>
      <main className="flex items-center justify-center px-5 py-12">
        <Suspense fallback={null}>
          <AuthCard mode={mode} />
        </Suspense>
      </main>
    </div>
  )
}
