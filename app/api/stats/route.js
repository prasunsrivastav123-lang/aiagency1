// GET /api/stats — overview numbers and the 14-day activity chart
import { getDb } from '@/lib/db'
import { ok, route } from '@/lib/server/http'

export const dynamic = 'force-dynamic'

const dayKey = (d) => new Date(d).toISOString().slice(0, 10)

export const GET = route(async (request, { user }) => {
  const db = await getDb()
  const since = new Date(Date.now() - 13 * 864e5); since.setHours(0, 0, 0, 0)
  const q = { userId: user.id }
  const [leadsSaved, demos, deployments, hotLeads, recentLeads, recentCalls, won] = await Promise.all([
    db.collection('saved_leads').countDocuments(q),
    db.collection('demos').countDocuments(q),
    db.collection('deployments').countDocuments(q),
    db.collection('saved_leads').countDocuments({ ...q, 'score.score': { $gte: 70 } }),
    db.collection('saved_leads').find({ ...q, createdAt: { $gte: since } }, { projection: { createdAt: 1 } }).toArray(),
    db.collection('calls').find({ ...q, createdAt: { $gte: since } }, { projection: { createdAt: 1 } }).toArray(),
    db.collection('saved_leads').countDocuments({ ...q, stage: 'won' }),
  ])
  const trend = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(since.getTime() + i * 864e5)
    const k = dayKey(d)
    return {
      day: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      leads: recentLeads.filter((l) => dayKey(l.createdAt) === k).length,
      messages: recentCalls.filter((c) => dayKey(c.createdAt) === k).length,
    }
  })
  return ok({ leadsSaved, demos, deployments, hotLeads, won, trend })
})
