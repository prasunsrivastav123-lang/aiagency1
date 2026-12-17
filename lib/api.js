'use client'

// Client-side helper for calling the backend /api and managing the session.
// The server also sets an httpOnly cookie, so requests stay authenticated
// even from code that uses plain fetch().

const TOKEN_KEY = 'agencyos_token'
const USER_KEY = 'agencyos_user'

function decodeJwtExpiry(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return payload.exp ? payload.exp * 1000 : null
  } catch {
    return null
  }
}

export function getToken() {
  if (typeof window === 'undefined') return null
  const token = localStorage.getItem(TOKEN_KEY)
  if (!token) return null
  const expiryMs = decodeJwtExpiry(token)
  if (expiryMs && Date.now() > expiryMs) {
    clearAuth()
    return null
  }
  return token
}

export function getUser() {
  if (typeof window === 'undefined') return null
  try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null') } catch { return null }
}

export function setAuth(token, user) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearAuth() {
  if (typeof window === 'undefined') return
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

/** Headers for code that calls fetch() directly instead of api(). */
export function authHeaders(extra = {}) {
  const token = getToken()
  return { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...extra }
}

export async function logout() {
  try { await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }) } catch {}
  clearAuth()
  if (typeof window !== 'undefined') window.location.href = '/login'
}

/** Restores the session from the httpOnly cookie (e.g. after localStorage was cleared). */
export async function refreshSession() {
  try {
    const res = await fetch('/api/auth/me', { headers: authHeaders(), credentials: 'same-origin' })
    if (!res.ok) return null
    const data = await res.json()
    setAuth(data.token, data.user)
    return data.user
  } catch {
    return null
  }
}

export async function api(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    ...options,
    credentials: 'same-origin',
    headers: authHeaders(options.headers || {}),
    body: options.body ? JSON.stringify(options.body) : undefined,
  })
  const isJson = res.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await res.json() : await res.text()
  if (res.status === 401 && !path.startsWith('/auth/')) {
    clearAuth()
    if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
      window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`
    }
  }
  if (!res.ok) throw new Error((data && data.error) || `Request failed (${res.status})`)
  return data
}
