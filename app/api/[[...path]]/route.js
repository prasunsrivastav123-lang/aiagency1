// GET /api  → health check. Any other unknown /api/* path → 404.
// Each real endpoint lives in its own route file under app/api/ so it
// compiles and loads on its own (much faster than one giant file).
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

async function handle(request, { params }) {
  const { path = [] } = await params
  if (path.length === 0 && request.method === 'GET') return NextResponse.json({ ok: true, service: 'AgencyOS' })
  return NextResponse.json({ error: `Route /api/${path.join('/')} not found` }, { status: 404 })
}

export const GET = handle
export const POST = handle
export const PUT = handle
export const PATCH = handle
export const DELETE = handle
