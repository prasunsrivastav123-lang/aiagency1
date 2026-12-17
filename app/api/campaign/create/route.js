// POST /api/campaign/create
import { v4 as uuidv4 } from 'uuid'
import { getDb } from '@/lib/db'
import { ok, err, strip, readBody, route } from '@/lib/server/http'

export const dynamic = 'force-dynamic'

export const POST = route(async (request, { user }) => {
  const b = await readBody(request)
  if (!String(b.name || '').trim()) return err('Campaign name is required')
  const audience = Array.isArray(b.audience) ? b.audience : []
  const campaign = {
    id: uuidv4(), userId: user.id, channel: 'whatsapp',
    name: String(b.name).trim(), message: b.message || '', phone: b.phone || '',
    delaySeconds: Number(b.delaySeconds) || 8, audience,
    recipientCount: audience.length || (b.phone ? 1 : 0), delivered: 0, replies: 0,
    status: process.env.WHATSAPP_TOKEN ? 'scheduled' : 'draft',
    createdAt: new Date(),
  }
  const db = await getDb()
  await db.collection('campaigns').insertOne(campaign)
  return ok({ campaign: strip(campaign) })
})
