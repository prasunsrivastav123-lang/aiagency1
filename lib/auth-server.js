// lib/auth-server.js — server-only auth helpers shared by API routes.
//
// The session token is accepted from either:
//   1. `Authorization: Bearer <jwt>` (what lib/api.js sends), or
//   2. the httpOnly `agencyos_session` cookie (set on login/register).
// The cookie is what lets the middleware protect /dashboard on the server,
// and it also authenticates plain fetch() calls and browser redirects
// (e.g. the Gmail OAuth callback) that can't attach a header.

import jwt from 'jsonwebtoken'

export const SESSION_COOKIE = 'agencyos_session'
const MAX_AGE = 60 * 60 * 24 * 30 // 30 days

function secret() {
  const s = process.env.JWT_SECRET
  if (!s) throw new Error('JWT_SECRET is missing in .env.local')
  return s
}

export function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role || 'sales' },
    secret(),
    { expiresIn: MAX_AGE }
  )
}

function readCookie(request, name) {
  const raw = request.headers.get('cookie') || ''
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k === name) return decodeURIComponent(v.join('='))
  }
  return null
}

export function verifyToken(request) {
  const h = request.headers.get('authorization') || ''
  const bearer = h.startsWith('Bearer ') ? h.slice(7).trim() : null
  const token = bearer && bearer !== 'null' && bearer !== 'undefined' ? bearer : readCookie(request, SESSION_COOKIE)
  if (!token) return null
  try {
    return jwt.verify(token, secret())
  } catch {
    return null
  }
}

export function setSessionCookie(res, token) {
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: MAX_AGE,
  })
  return res
}

export function clearSessionCookie(res) {
  res.cookies.set(SESSION_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 })
  return res
}

export function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    picture: user.picture || null,
    role: user.role || 'sales',
    gmailConnected: Boolean(user.gmailRefreshToken),
  }
}
