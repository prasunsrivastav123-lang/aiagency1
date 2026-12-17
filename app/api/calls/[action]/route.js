// GET /api/calls/stats   POST /api/calls/script | note | followup | schedule
import { v4 as uuidv4 } from 'uuid'
import { getDb } from '@/lib/db'
import { callGemini } from '@/lib/gemini'
import { ok, err, strip, readBody, route } from '@/lib/server/http'
import { callsStats, localCallScript } from '@/lib/server/calls'

export const dynamic = 'force-dynamic'

export const GET = route(async (request, { user, params }) => {
  if (params.action !== 'stats') return err('Not found', 404)
  const db = await getDb()
  return ok(callsStats(await db.collection('calls').find({ userId: user.id }).toArray()))
})

async function script(b, user, db) {
  const biz = b.business || {}
  const name = typeof biz.business === 'string' ? biz.business : biz.name || biz.business?.name
  const prompt = `Write a short cold-call script (${b.tone || 'professional'}, ${b.language || 'english'}) for a web & AI agency calling "${name}" (${biz.category || 'local business'}${biz.website ? ', has a website' : ', no website'}). We already built them a free demo website.
Return ONLY JSON: {"opening":"","painPoints":["","",""],"pitch":"","questions":["","",""],"objectionHandling":[{"objection":"","response":""},{"objection":"","response":""},{"objection":"","response":""}],"closing":"","followUp":{"day2":"","day5":"","day10":"","final":""}}`
  let s
  try {
    s = await callGemini([{ role: 'user', content: prompt }], { jsonMode: true, temperature: 0.6, maxOutputTokens: 3000, timeoutMs: 25000 })
    if (!s?.opening) throw new Error('incomplete')
    s.source = 'gemini'
  } catch {
    s = localCallScript(biz)
  }
  if (b.callId) await db.collection('calls').updateOne({ id: b.callId, userId: user.id }, { $set: { script: s } })
  return ok(s)
}

async function note(b, user, db) {
  if (!b.callId) return err('callId required')
  const $set = { notes: String(b.notes || '').slice(0, 10000), updatedAt: new Date() }
  if (b.generateSummary && b.notes) {
    try {
      const r = await callGemini([{ role: 'user', content: `Summarise these sales call notes in 2 sentences and list next steps. Return JSON {"summary":"","nextSteps":[""]}\n\n${b.notes}` }], { jsonMode: true, maxOutputTokens: 1024 })
      $set.summary = r.summary; $set.nextSteps = r.nextSteps
    } catch { /* summary is optional */ }
  }
  await db.collection('calls').updateOne({ id: b.callId, userId: user.id }, { $set })
  return ok(strip(await db.collection('calls').findOne({ id: b.callId, userId: user.id })))
}

async function followup(b, user, db) {
  if (!b.callId || !b.outcome) return err('callId and outcome required')
  const entry = { outcome: b.outcome, note: b.note || '', at: new Date().toISOString() }
  await db.collection('calls').updateOne(
    { id: b.callId, userId: user.id },
    { $set: { status: b.outcome, outcome: b.outcome, ...(b.nextActionAt ? { nextActionAt: b.nextActionAt } : {}), updatedAt: new Date() }, $push: { timeline: entry } }
  )
  const call = await db.collection('calls').findOne({ id: b.callId, userId: user.id })
  // Keep the CRM pipeline in sync with call outcomes.
  if (call?.leadId) {
    const stage = b.outcome === 'meeting-booked' ? 'negotiation' : b.outcome === 'not-interested' ? 'lost' : 'contacted'
    await db.collection('saved_leads').updateOne({ id: call.leadId, userId: user.id }, { $set: { stage, lastContact: new Date().toISOString() } })
  }
  return ok(strip(call))
}

async function schedule(b, user, db) {
  if (!b.date || !b.time) return err('date and time required')
  const at = new Date(`${b.date}T${b.time}`)
  const valid = !isNaN(at)
  const doc = {
    id: uuidv4(), userId: user.id, leadId: b.leadId || null, business: b.business || '',
    owner: b.owner || '', phone: b.phone || '', status: 'scheduled',
    scheduledFor: valid ? at.toISOString() : `${b.date} ${b.time}`,
    nextActionAt: valid ? at.toISOString() : null,
    reminder: b.reminder || null, priority: b.priority || 'normal', assignedTo: b.assignedTo || null,
    duration: 0, notes: '', timeline: [], createdAt: new Date(),
  }
  await db.collection('calls').insertOne(doc)
  if (b.callId) await db.collection('calls').updateOne({ id: b.callId, userId: user.id }, { $set: { nextActionAt: doc.nextActionAt } })
  return ok(strip(doc))
}

const ACTIONS = { script, note, followup, schedule }

export const POST = route(async (request, { user, params }) => {
  const fn = ACTIONS[params.action]
  if (!fn) return err('Not found', 404)
  return fn(await readBody(request), user, await getDb())
})
