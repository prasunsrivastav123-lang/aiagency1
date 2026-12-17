import { callGemini } from '@/lib/gemini'
import { renderTemplate } from '@/lib/demoTemplates/renderTemplate'
import { matchTemplateCategory } from '@/lib/demoTemplates/match'

// Builds a complete demo: a hand-written category template as the base,
// with Gemini rewriting the copy for this specific business when available.
export async function buildDemo(biz) {
  const category = matchTemplateCategory(biz.category || biz.categoryLabel || biz.name)
  const base = renderTemplate(category, biz)

  const prompt = `Write website copy for this local business. Be specific to the business and city, warm and concrete, no buzzwords, no emojis, no made-up awards or statistics.

Business:
${JSON.stringify({ name: biz.name, category: biz.category, city: biz.city, address: biz.address, rating: biz.rating, description: biz.description, services: biz.services }, null, 2)}

Return ONLY JSON with exactly this shape:
{
  "tagline": "short line, max 8 words",
  "hero": { "headline": "max 9 words", "subheadline": "1-2 sentences", "ctaPrimary": "2-3 words", "ctaSecondary": "2-3 words" },
  "about": { "title": "max 5 words", "body": "3-4 sentences" },
  "services": [ { "title": "", "description": "1 sentence" } ],   // exactly 4
  "features": [ { "title": "", "description": "1 sentence" } ],   // exactly 4
  "testimonials": [ { "name": "first name + initial", "role": "customer type", "quote": "1-2 sentences" } ], // exactly 3
  "faq": [ { "q": "", "a": "" } ],                                // exactly 4
  "cta": { "headline": "", "subheadline": "", "button": "" }
}`

  let ai = null
  try {
    ai = await callGemini([{ role: 'user', content: prompt }], { jsonMode: true, temperature: 0.7, maxOutputTokens: 4096, timeoutMs: 30000 })
  } catch (e) {
    console.log('[demo] Gemini unavailable, using template copy:', e.message)
  }

  const pickList = (aiList, baseList, n) => {
    if (!Array.isArray(aiList) || aiList.length < 2) return baseList
    return aiList.slice(0, n).map((item, i) => ({ ...(baseList?.[i] || {}), ...item }))
  }

  const demo = ai
    ? {
        ...base,
        source: 'gemini',
        brand: { ...base.brand, tagline: ai.tagline || base.brand.tagline },
        hero: { ...base.hero, ...(ai.hero || {}) },
        about: { ...base.about, ...(ai.about || {}) },
        services: pickList(ai.services, base.services, 6),
        features: pickList(ai.features, base.features, 6),
        testimonials: pickList(ai.testimonials, base.testimonials, 3),
        faq: pickList(ai.faq, base.faq, 6),
        cta: { ...base.cta, ...(ai.cta || {}) },
      }
    : base

  return { category, demo }
}

