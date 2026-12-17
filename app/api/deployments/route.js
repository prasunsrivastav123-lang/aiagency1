// GET /api/deployments — published demos   POST — publish a demo at /demo/:id
import { v4 as uuidv4 } from 'uuid'
import { getDb } from '@/lib/db'
import { ok, err, strip, readBody, baseUrl, route } from '@/lib/server/http'

export const dynamic = 'force-dynamic'

export const GET = route(async (request, { user }) => {
  const db = await getDb()
  const rows = await db.collection('deployments').find({ userId: user.id }).sort({ createdAt: -1 }).limit(100).toArray()
  return ok({ deployments: rows.map(strip) })
})

export const POST = route(async (request, { user }) => {
  const b = await readBody(request)
  if (!b.demoId) return err('Generate a demo first, then publish it.')
  const db = await getDb()
  const demo = await db.collection('demos').findOne({ id: b.demoId })
  if (!demo) return err('Demo not found', 404)
  const doc = {
    id: uuidv4(), userId: user.id, demoId: b.demoId,
    business: b.business || demo.business || null,
    status: 'ready',
    liveUrl: `${baseUrl(request)}/demo/${b.demoId}`,
    repoUrl: null,
    createdAt: new Date(), readyAt: new Date(),
  }
  await db.collection('deployments').insertOne(doc)
  return ok(strip(doc))
})
