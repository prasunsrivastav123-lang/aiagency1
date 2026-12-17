// GET /api/whatsapp/stats   POST /api/whatsapp/send
import { v4 as uuidv4 } from 'uuid'
import { getDb } from '@/lib/db'
import { ok, err, strip, readBody, route } from '@/lib/server/http'

export const dynamic = 'force-dynamic'

export const GET = route(async (request, { user, params }) => {
  if (params.action !== 'stats') return err('Not found', 404)
  const db = await getDb()
  const campaigns = await db.collection('campaigns').find({ userId: user.id, channel: 'whatsapp' }).toArray()
  const sent = campaigns.reduce((s, c) => s + (c.delivered || 0), 0)
  const replies = campaigns.reduce((s, c) => s + (c.replies || 0), 0)
  return ok({
    connected: Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID),
    phoneNumber: process.env.WHATSAPP_PHONE_NUMBER_ID ? 'WhatsApp Business' : null,
    campaigns: campaigns.length,
    messagesSent: sent,
    replies,
    responseRate: sent ? Math.round((replies / sent) * 100) : 0,
  })
})

export const POST = route(async (request, { user, params }) => {
  if (params.action !== 'send') return err('Not found', 404)
  const b = await readBody(request)
  const doc = { id: uuidv4(), userId: user.id, to: b.to, template: b.template || 'agency_intro', variables: b.variables || {}, status: 'queued', createdAt: new Date() }
  const db = await getDb()
  await db.collection('whatsapp_messages').insertOne(doc)
  return ok(strip(doc))
})
