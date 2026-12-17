// POST /api/leads/:id/score — re-score a saved lead
import { getDb } from '@/lib/db'
import { ok, err, route } from '@/lib/server/http'
import { scoreBusiness } from '@/lib/server/scoring'

export const dynamic = 'force-dynamic'

export const POST = route(async (request, { user, params }) => {
  const db = await getDb()
  const lead = await db.collection('saved_leads').findOne({ id: params.id, userId: user.id })
  if (!lead) return err('Lead not found', 404)
  const score = await scoreBusiness(lead.business || {})
  await db.collection('saved_leads').updateOne({ id: lead.id }, { $set: { score, updatedAt: new Date() } })
  return ok({ score })
})
