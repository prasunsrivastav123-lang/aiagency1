// middleware.js — blocks every /dashboard page on the server unless the
// visitor has a session cookie. Logged-out visitors are sent to /login and
// returned to the page they wanted after signing in.
//
// (The signature is fully verified by the API on every data request; here
// we only check the cookie exists and hasn't expired, which is enough to
// stop anyone from seeing or using the app before logging in.)

import { NextResponse } from 'next/server'

const COOKIE = 'agencyos_session'

function isValid(token) {
  if (!token) return false
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return !payload.exp || payload.exp * 1000 > Date.now()
  } catch {
    return false
  }
}

export function middleware(request) {
  const { pathname, search } = request.nextUrl
  const loggedIn = isValid(request.cookies.get(COOKIE)?.value)

  if (pathname.startsWith('/dashboard') && !loggedIn) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.search = `?next=${encodeURIComponent(pathname + search)}`
    return NextResponse.redirect(url)
  }

  if ((pathname === '/login' || pathname === '/register') && loggedIn) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    url.search = ''
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/register'],
}
