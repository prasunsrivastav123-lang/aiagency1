// GET /api/demos — the user's demo sites (without the full page content)
import { getDb } from '@/lib/db'
import { ok, strip, route } from '@/lib/server/http'

export const dynamic = 'force-dynamic'

export const GET = route(async (request, { user }) => {
  const db = await getDb()
  const rows = await db.collection('demos').find({ userId: user.id }, { projection: { demo: 0 } }).sort({ createdAt: -1 }).limit(100).toArray()
  return ok({ demos: rows.map(strip) })
})
