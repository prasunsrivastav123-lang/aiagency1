// GET /api/leads — saved leads   POST /api/leads — save a lead to the pipeline
import { v4 as uuidv4 } from 'uuid'
import { getDb } from '@/lib/db'
import { ok, err, strip, readBody, route } from '@/lib/server/http'

export const dynamic = 'force-dynamic'

export const GET = route(async (request, { user }) => {
  const db = await getDb()
  const leads = await db.collection('saved_leads').find({ userId: user.id }).sort({ createdAt: -1 }).limit(500).toArray()
  return ok({ leads: leads.map(strip) })
})

export const POST = route(async (request, { user }) => {
  const b = await readBody(request)
  if (!b.business?.name) return err('business is required')
  const db = await getDb()
  const sourceId = b.business.id || null
  if (sourceId) {
    const existing = await db.collection('saved_leads').findOne({ userId: user.id, 'business.id': sourceId })
    if (existing) {
      await db.collection('saved_leads').updateOne({ id: existing.id }, { $set: { business: b.business, ...(b.score ? { score: b.score } : {}), updatedAt: new Date() } })
      return ok({ success: true, id: existing.id, duplicate: true })
    }
  }
  const now = new Date()
  const lead = {
    id: uuidv4(), userId: user.id, business: b.business, score: b.score || null,
    stage: 'new', favorite: false, notes: '', timeline: { created: now.toISOString(), saved: now.toISOString() },
    createdAt: now,
  }
  await db.collection('saved_leads').insertOne(lead)
  return ok({ success: true, id: lead.id, lead: strip(lead) })
})
