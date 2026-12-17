// GET /api/campaigns
import { getDb } from '@/lib/db'
import { ok, strip, route } from '@/lib/server/http'

export const dynamic = 'force-dynamic'

export const GET = route(async (request, { user }) => {
  const db = await getDb()
  const rows = await db.collection('campaigns').find({ userId: user.id }).sort({ createdAt: -1 }).limit(200).toArray()
  return ok({ campaigns: rows.map(strip) })
})
