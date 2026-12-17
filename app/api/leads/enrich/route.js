// POST /api/leads/enrich — pulls phone, email, socials etc. from the business website
import { ok, readBody, route } from '@/lib/server/http'
import { enrichBusiness } from '@/lib/enrichment/business'

export const dynamic = 'force-dynamic'

export const POST = route(async (request) => ok(await enrichBusiness(await readBody(request))))
