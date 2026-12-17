// GET | PATCH | DELETE /api/leads/:id — one saved lead (pipeline stage, notes…)
import { getDb } from '@/lib/db'
import { ok, err, strip, readBody, route } from '@/lib/server/http'

export const dynamic = 'force-dynamic'

const STAGES = ['new', 'contacted', 'demo', 'negotiation', 'won', 'lost']
const TIMELINE_KEY = { contacted: 'contacted', demo: 'demo', negotiation: 'meeting', won: 'closed', lost: 'closed' }

async function findLead(user, id) {
  const db = await getDb()
  return { db, lead: await db.collection('saved_leads').findOne({ id, userId: user.id }) }
}

export const GET = route(async (request, { user, params }) => {
  const { lead } = await findLead(user, params.id)
  return lead ? ok({ lead: strip(lead) }) : err('Lead not found', 404)
})

export const PATCH = route(async (request, { user, params }) => {
  const { db, lead } = await findLead(user, params.id)
  if (!lead) return err('Lead not found', 404)
  const b = await readBody(request)
  const $set = { updatedAt: new Date() }
  if (b.stage !== undefined) {
    if (!STAGES.includes(b.stage)) return err('Invalid stage')
    $set.stage = b.stage
    $set.lastContact = new Date().toISOString()
    const tk = TIMELINE_KEY[b.stage]
    if (tk) $set[`timeline.${tk}`] = new Date().toLocaleString('en-IN')
  }
  if (b.favorite !== undefined) $set.favorite = Boolean(b.favorite)
  if (b.notes !== undefined) $set.notes = String(b.notes).slice(0, 10000)
  if (b.nextFollowUp !== undefined) $set.nextFollowUp = String(b.nextFollowUp)
  if (b.dealValue !== undefined) $set.dealValue = Number(b.dealValue) || 0
  await db.collection('saved_leads').updateOne({ id: lead.id }, { $set })
  return ok({ lead: strip(await db.collection('saved_leads').findOne({ id: lead.id })) })
})

export const DELETE = route(async (request, { user, params }) => {
  const { db, lead } = await findLead(user, params.id)
  if (!lead) return err('Lead not found', 404)
  await db.collection('saved_leads').deleteOne({ id: lead.id, userId: user.id })
  return ok({ success: true })
})
