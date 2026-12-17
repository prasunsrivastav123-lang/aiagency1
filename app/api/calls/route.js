// GET /api/calls   POST /api/calls (start)   PATCH /api/calls (update)
import { v4 as uuidv4 } from 'uuid'
import { getDb } from '@/lib/db'
import { ok, err, strip, readBody, route } from '@/lib/server/http'

export const dynamic = 'force-dynamic'

export const GET = route(async (request, { user }) => {
  const db = await getDb()
  const rows = await db.collection('calls').find({ userId: user.id }).sort({ createdAt: -1 }).limit(300).toArray()
  return ok({ calls: rows.map(strip) })
})

export const POST = route(async (request, { user }) => {
  const b = await readBody(request)
  const call = {
    id: uuidv4(), userId: user.id,
    leadId: b.leadId || null, business: b.business || '', owner: b.owner || '',
    phone: b.phone || '', website: b.website || '', category: b.category || '',
    address: b.address || '', rating: b.rating || null,
    status: b.status || 'initiated', duration: 0, notes: '', timeline: [],
    createdAt: new Date(),
  }
  const db = await getDb()
  await db.collection('calls').insertOne(call)
  return ok(strip(call))
})

export const PATCH = route(async (request, { user }) => {
  const b = await readBody(request)
  if (!b.id) return err('id required')
  const $set = { updatedAt: new Date() }
  for (const k of ['status', 'duration', 'notes', 'outcome', 'nextActionAt']) if (b[k] !== undefined) $set[k] = b[k]
  const db = await getDb()
  await db.collection('calls').updateOne({ id: b.id, userId: user.id }, { $set })
  const row = await db.collection('calls').findOne({ id: b.id, userId: user.id })
  return row ? ok(strip(row)) : err('Call not found', 404)
})
