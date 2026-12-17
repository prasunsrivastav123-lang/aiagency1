// POST /api/leads/score { business } — AI opportunity score (local fallback)
import { ok, err, readBody, route } from '@/lib/server/http'
import { scoreBusiness } from '@/lib/server/scoring'

export const dynamic = 'force-dynamic'

export const POST = route(async (request) => {
  const b = await readBody(request)
  if (!b.business?.name) return err('business.name required')
  return ok(await scoreBusiness(b.business))
})
