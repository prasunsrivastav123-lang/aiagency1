// POST /api/outreach/generate { business, tone, language, force } — email, WhatsApp, call script, proposal
import { getDb } from '@/lib/db'
import { callGemini } from '@/lib/gemini'
import { ok, err, strip, readBody, route } from '@/lib/server/http'
import { localCallScript } from '@/lib/server/calls'

export const dynamic = 'force-dynamic'

export const POST = route(async (request, { user }) => {
  const b = await readBody(request)
  const business = b.business
  const leadKey = business?.id || business?.name
  if (!leadKey) return err('Business is required')

  const db = await getDb()
  const cached = await db.collection('outreachs').findOne({ userId: user.id, leadId: leadKey })
  if (cached && !b.force) return ok({ ...strip(cached), cached: true })

  const tone = b.tone || 'professional'
  const language = b.language || 'english'
  const prompt = `You write cold outreach for a small web & AI agency in India. Tone: ${tone}. Language: ${language}.
We have already built a free demo website for this business. Be specific to the business, short and human. No emojis in email.

Business:
${JSON.stringify({ name: business.name, category: business.category, city: business.city, website: business.website, rating: business.rating, address: business.address }, null, 2)}

Return ONLY JSON:
{
 "emailSubject": "",
 "emailBody": "plain text, under 120 words, signed by ${b.userName || 'the team'}",
 "whatsapp": "under 60 words",
 "callScript": {"opening":"","painPoints":["","",""],"pitch":"","questions":["",""],"objectionHandling":[{"objection":"","response":""}],"closing":""},
 "followUp": {"day2":"","day5":"","day10":"","final":""},
 "proposalIntro": {"intro":"","problem":"","solution":"","benefits":["","",""],"services":["","",""],"timeline":"","price":"in INR","estimatedROI":""}
}`
  let result
  try {
    result = await callGemini([{ role: 'user', content: prompt }], { jsonMode: true, temperature: 0.7, maxOutputTokens: 4096, timeoutMs: 30000 })
    if (!result?.emailBody) throw new Error('incomplete')
  } catch {
    const s = localCallScript({ business: business.name, website: business.website })
    result = {
      emailSubject: `A free website demo for ${business.name}`,
      emailBody: `Hi ${business.name} team,\n\nI run a small web studio and put together a free demo website for ${business.name} — it shows your services, location and a one-tap WhatsApp button so new customers can reach you.\n\nCould I send you the link? If you like it, we can make it live within a week.\n\nRegards,\n${b.userName || 'AgencyOS'}`,
      whatsapp: `Hi! I made a free demo website for ${business.name}. Would you like me to send the link?`,
      callScript: s,
      followUp: s.followUp,
      proposalIntro: {
        intro: 'Digital Growth Proposal', problem: business.website ? 'Your website isn\'t turning visitors into enquiries.' : 'Customers can\'t find you online.',
        solution: 'A fast, mobile-first website with WhatsApp enquiries and Google Business setup.',
        benefits: ['More enquiries', 'Instant WhatsApp replies', 'Better Google visibility'],
        services: ['Website', 'WhatsApp integration', 'Google Business profile'],
        timeline: '7 days', price: '₹19,999', estimatedROI: '3–5x in the first year',
      },
    }
  }
  await db.collection('outreachs').updateOne(
    { userId: user.id, leadId: leadKey },
    { $set: { userId: user.id, leadId: leadKey, ...result, updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } },
    { upsert: true }
  )
  return ok({ ...result, cached: false })
})
