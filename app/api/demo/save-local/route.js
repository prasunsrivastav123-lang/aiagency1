// POST /api/demo/save-local { business, demo } — saves a template-built demo
import { v4 as uuidv4 } from 'uuid'
import { getDb } from '@/lib/db'
import { ok, err, readBody, route } from '@/lib/server/http'

export const dynamic = 'force-dynamic'

export const POST = route(async (request, { user }) => {
  const b = await readBody(request)
  if (!b.business) return err('Business required')
  if (!b.demo) return err('Demo required')
  const id = uuidv4()
  const db = await getDb()
  await db.collection('demos').insertOne({ id, userId: user.id, business: b.business, demo: b.demo, source: 'template', createdAt: new Date() })
  return ok({ id, business: b.business, demo: b.demo })
})
