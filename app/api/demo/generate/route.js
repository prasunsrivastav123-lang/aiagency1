// POST /api/demo/generate { business } — builds and saves a demo website
import { v4 as uuidv4 } from 'uuid'
import { getDb } from '@/lib/db'
import { ok, err, readBody, route } from '@/lib/server/http'
import { buildDemo } from '@/lib/server/demo'

export const dynamic = 'force-dynamic'

export const POST = route(async (request, { user }) => {
  const biz = (await readBody(request)).business
  if (!biz?.name) return err('business.name required')
  const { demo } = await buildDemo(biz)
  const id = uuidv4()
  const db = await getDb()
  await db.collection('demos').insertOne({ id, userId: user.id, business: biz, demo, source: demo.source, createdAt: new Date() })
  return ok({ id, business: biz, demo })
})
