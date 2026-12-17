import { callGemini } from '@/lib/gemini'

// Local, no-AI lead score used whenever Gemini is unavailable.
export function localScore(biz = {}) {
  const score = Math.min(100,
    (!biz.website ? 40 : 10) + (biz.phone ? 15 : 0) + (biz.email ? 10 : 0) +
    (biz.address ? 10 : 0) + (Number(biz.rating) >= 4 ? 10 : 5) + 10)
  return {
    score,
    verdict: score >= 80 ? 'hot' : score >= 55 ? 'warm' : 'cold',
    summary: !biz.website
      ? 'No website found — a strong opportunity for a first website and online enquiries.'
      : 'Has a website; pitch improvements like speed, WhatsApp chat and online booking.',
    breakdown: {
      digitalPresence: !biz.website ? 90 : 40,
      businessSignal: Number(biz.rating) >= 4 ? 80 : 60,
      aiFit: 75,
      reachability: biz.phone ? 90 : 40,
    },
    opportunities: !biz.website
      ? ['Professional website', 'Google Business profile', 'WhatsApp enquiries']
      : ['Website refresh', 'WhatsApp automation', 'Online booking'],
    pitchAngle: 'Show them a free demo website built for their business before the first call.',
    source: 'local',
  }
}

export async function scoreBusiness(biz) {
  const prompt = `You are a web agency consultant deciding whether a local business is a good sales lead (we sell modern websites + AI automation).

Business data:
${JSON.stringify(biz, null, 2).slice(0, 6000)}

Return ONLY JSON:
{"score":0-100,"verdict":"cold|warm|hot|on-fire","summary":"1-2 sentences","breakdown":{"digitalPresence":0-100,"businessSignal":0-100,"aiFit":0-100,"reachability":0-100},"opportunities":["...","...","..."],"pitchAngle":"one sentence"}`
  try {
    const r = await callGemini([{ role: 'user', content: prompt }], { jsonMode: true, temperature: 0.3, maxOutputTokens: 2048 })
    if (typeof r?.score !== 'number') throw new Error('bad score')
    return { ...r, score: Math.max(0, Math.min(100, Math.round(r.score))), source: 'gemini' }
  } catch {
    return localScore(biz)
  }
}
