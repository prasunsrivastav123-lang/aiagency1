'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, Search, Kanban, MessageSquare, MessageCircle, Megaphone,
  Phone, Globe, FileText, BarChart3, Settings, LogOut, Menu, Loader2,
} from 'lucide-react'
import { getUser, getToken, refreshSession, logout } from '@/lib/api'
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import NotificationCenter from '@/components/dashboard/NotificationCenter'
import { Logo } from '@/components/shared/Logo'

const GROUPS = [
  {
    label: 'Find',
    items: [
      { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
      { href: '/dashboard/leads', label: 'Lead Finder', icon: Search },
      { href: '/dashboard/crm', label: 'Pipeline', icon: Kanban },
    ],
  },
  {
    label: 'Reach out',
    items: [
      { href: '/dashboard/outreach', label: 'Outreach', icon: MessageSquare },
      { href: '/dashboard/whatsapp', label: 'WhatsApp', icon: MessageCircle },
      { href: '/dashboard/campaigns', label: 'Campaigns', icon: Megaphone },
      { href: '/dashboard/calling', label: 'Calling', icon: Phone },
    ],
  },
  {
    label: 'Deliver',
    items: [
      { href: '/dashboard/deployments', label: 'Demo sites', icon: Globe },
      { href: '/dashboard/proposals', label: 'Proposals', icon: FileText },
      { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
    ],
  },
]

const BOTTOM = [
  { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { href: '/dashboard/leads', label: 'Find', icon: Search },
  { href: '/dashboard/crm', label: 'Pipeline', icon: Kanban },
  { href: '/dashboard/whatsapp', label: 'WhatsApp', icon: MessageCircle },
]

function isActive(pathname, href) {
  return href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(href)
}

function Nav({ pathname, onNavigate }) {
  return (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
      {GROUPS.map((g) => (
        <div key={g.label}>
          <p className="px-3 pb-1.5 text-xs text-muted-foreground/70">{g.label}</p>
          <ul className="space-y-0.5">
            {g.items.map(({ href, label, icon: Icon }) => {
              const active = isActive(pathname, href)
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    className={`relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                      active ? 'bg-sidebar-accent text-foreground' : 'text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-foreground'
                    }`}
                  >
                    {active && <span className="absolute -left-3 top-1.5 bottom-1.5 w-1 rounded-r bg-primary" />}
                    <Icon className={`h-4 w-4 ${active ? 'text-primary' : ''}`} />
                    {label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

function UserRow({ user }) {
  const initials = (user.name || 'U').split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase()
  return (
    <div className="flex items-center gap-3 border-t px-4 py-4">
      {user.picture ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.picture} alt="" className="h-9 w-9 rounded-full" referrerPolicy="no-referrer" />
      ) : (
        <span className="grid h-9 w-9 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary">{initials}</span>
      )}
      <Link href="/dashboard/settings" className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{user.name}</p>
        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
      </Link>
      <button onClick={logout} aria-label="Log out" title="Log out" className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  )
}

export default function DashboardLayout({ children }) {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const cached = getToken() && getUser()
    if (cached) setUser(cached)
    // Always confirm with the server (and pick up the cookie session if
    // localStorage was cleared). No session → back to login.
    refreshSession().then((u) => {
      if (u) setUser(u)
      else router.replace(`/login?next=${encodeURIComponent(pathname)}`)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => { setMobileOpen(false) }, [pathname])

  if (!user) {
    return (
      <div className="grid h-screen place-items-center">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" aria-label="Loading" />
      </div>
    )
  }

  const current = GROUPS.flatMap((g) => g.items).find((i) => isActive(pathname, i.href))

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r bg-sidebar md:flex">
        <Link href="/dashboard" className="flex h-16 items-center border-b px-5"><Logo /></Link>
        <Nav pathname={pathname} />
        <UserRow user={user} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col pb-20 md:pb-0">
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b bg-background/90 px-4 backdrop-blur md:h-16 md:px-8">
          <div className="flex items-center gap-2">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button className="grid h-9 w-9 place-items-center rounded-md hover:bg-muted md:hidden" aria-label="Open menu">
                  <Menu className="h-5 w-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="flex w-72 flex-col bg-sidebar p-0">
                <SheetHeader className="sr-only">
                  <SheetTitle>Navigation</SheetTitle>
                  <SheetDescription>Main navigation for AgencyOS.</SheetDescription>
                </SheetHeader>
                <div className="flex h-14 items-center border-b px-5"><Logo /></div>
                <Nav pathname={pathname} onNavigate={() => setMobileOpen(false)} />
                <UserRow user={user} />
              </SheetContent>
            </Sheet>
            <span className="text-sm font-medium md:text-muted-foreground md:font-normal">{current?.label || 'Settings'}</span>
          </div>
          <div className="flex items-center gap-1">
            <NotificationCenter />
            <Link href="/dashboard/settings" aria-label="Settings" className="grid h-9 w-9 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
              <Settings className="h-4 w-4" />
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" aria-label="Quick navigation">
        {BOTTOM.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href)
          return (
            <Link key={href} href={href} className={`flex flex-col items-center gap-1 py-2.5 text-[11px] ${active ? 'text-primary' : 'text-muted-foreground'}`}>
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
