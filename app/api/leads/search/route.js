// POST /api/leads/search { city, category, filters } — businesses near a city (Geoapify)
import { ok, err, readBody, route } from '@/lib/server/http'
import { CATEGORY_MAP } from '@/lib/server/geoapify'

export const dynamic = 'force-dynamic'

export const POST = route(async (request) => {
  const b = await readBody(request)
  if (!b.city || !b.category) return err('Please include both a city and a business type.')
  const key = process.env.GEOAPIFY_API_KEY
  if (!key) return err('GEOAPIFY_API_KEY is missing in .env.local', 503)

  const cat = String(b.category).toLowerCase().trim()
  const selected = CATEGORY_MAP[cat.replace(/s$/, '')] || CATEGORY_MAP[cat] || ['commercial']

  const geo = await fetch(`https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(b.city)}&type=city&limit=1&apiKey=${key}`)
  if (!geo.ok) return err(`Location service error (${geo.status}). Check GEOAPIFY_API_KEY.`, 502)
  const geoData = await geo.json()
  if (!geoData.features?.length) return err(`Couldn't find the city "${b.city}".`, 404)
  const [lon, lat] = geoData.features[0].geometry.coordinates

  const results = await Promise.all(selected.map(async (category) => {
    const r = await fetch(`https://api.geoapify.com/v2/places?categories=${category}&filter=circle:${lon},${lat},10000&bias=proximity:${lon},${lat}&limit=40&apiKey=${key}`)
    if (!r.ok) return []
    const data = await r.json()
    return (data.features || [])
      .filter((p) => p.properties?.name)
      .map(({ properties: p }) => ({
        id: p.place_id,
        name: p.name,
        address: p.formatted || '',
        phone: p.contact?.phone || p.phone || null,
        website: p.website || p.contact?.website || null,
        email: p.contact?.email || p.email || null,
        city: b.city,
        category: b.category,
        lat: p.lat, lng: p.lon,
        rating: 0, reviewCount: 0,
        source: 'Geoapify',
      }))
  }))

  let leads = Array.from(new Map(results.flat().map((l) => [l.id, l])).values())
  if (b.filters?.noWebsite) leads = leads.filter((l) => !l.website)
  if (b.filters?.hasPhone) leads = leads.filter((l) => l.phone)
  return ok({ leads, count: leads.length, source: 'geoapify' })
})
