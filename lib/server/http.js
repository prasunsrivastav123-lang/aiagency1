// Shared helpers for every API route file.
import { NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth-server'

export function ok(data, status = 200) {
  return NextResponse.json(data, { status })
}

export function err(message, status = 400) {
  return NextResponse.json({ error: message }, { status })
}

export function strip(doc) {
  if (!doc) return doc
  const { _id, ...rest } = doc
  return rest
}

export async function readBody(request) {
  try { return await request.json() } catch { return {} }
}

export function baseUrl(request) {
  if (process.env.NEXT_PUBLIC_BASE_URL) return process.env.NEXT_PUBLIC_BASE_URL.replace(/\/$/, '')
  const u = new URL(request.url)
  return `${u.protocol}//${u.host}`
}

/**
 * Wraps a route handler with error handling and (by default) a login check.
 *   export const GET = route(async (req, { user, params }) => ok(...))
 *   export const POST = route(handler, { auth: false })   // public
 */
export function route(handler, { auth = true } = {}) {
  return async (request, ctx = {}) => {
    try {
      const user = verifyToken(request)
      if (auth && !user) return err('Please log in to continue.', 401)
      const params = ctx.params ? await ctx.params : {}
      return await handler(request, { user, params })
    } catch (e) {
      console.error(`[api] ${request.method} ${new URL(request.url).pathname}:`, e)
      return err(e.message || 'Internal server error', e.status || 500)
    }
  }
}
