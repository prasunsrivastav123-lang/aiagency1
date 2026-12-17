// GET /api/demo/:id — public: the shareable demo link
import { getDb } from '@/lib/db'
import { ok, err, strip, route } from '@/lib/server/http'

export const dynamic = 'force-dynamic'

export const GET = route(async (request, { params }) => {
  const db = await getDb()
  const row = await db.collection('demos').findOne({ id: params.id })
  if (!row) return err('Demo not found', 404)
  const { userId, ...rest } = strip(row)
  return ok(rest)
}, { auth: false })
