// Merges website-crawl data into a lead. Shared by the API routes.
import { enrichWebsite } from './index'

export function enrichedShape(business, w) {
  return {
    ...business,
    phone: w?.phones?.[0] || business.phone || '',
    email: w?.emails?.[0] || business.email || '',
    phones: w?.phones || [],
    emails: w?.emails || [],
    whatsapp: w?.whatsapp || '',
    socials: w?.socials || {},
    businessName: w?.businessName || business.name || '',
    description: w?.description || '',
    tagline: w?.tagline || '',
    logo: w?.logo || '',
    heroImage: w?.heroImage || '',
    colors: w?.colors || [],
    primaryColor: w?.primaryColor || '',
    services: w?.services || [],
    faq: w?.faq || [],
    testimonials: w?.testimonials || [],
    pricing: w?.pricing || [],
    hours: w?.hours || {},
    address: w?.address || business.address || '',
    geo: w?.geo || {},
    bookingUrl: w?.bookingUrl || '',
    maps: w?.maps || business.maps || '',
    contactFormEndpoint: w?.contactFormEndpoint || '',
    schema: w?.schema || {},
    confidence: w?.confidence || { phone: 0, email: 0, website: 0 },
    completeness: w?.completeness || 0,
    missingFields: w?.missingFields || [],
    pagesCrawled: w?.pagesCrawled || 0,
  }
}

export async function enrichBusiness(business = {}) {
  let w = null
  if (business.website) {
    try { w = await enrichWebsite(business.website) } catch (e) { console.log('Website enrichment failed:', e.message) }
  }
  return enrichedShape(business, w)
}

