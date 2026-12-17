// Maps a free-text business category ("Restaurants", "Doctor", "Pet Shop",
// "catering.cafe"…) to one of the demo template keys in categories.js.

import categories from './categories'

const ALIASES = [
  [/restaurant|dhaba|food|catering|fast.?food|biryani|pizza/, 'restaurant'],
  [/cafe|coffee|tea/, 'cafe'],
  [/hotel|resort|homestay|lodge|guest.?house|accommodation/, 'hotel'],
  [/gym|fitness|yoga|crossfit/, 'gym'],
  [/hospital/, 'hospital'],
  [/dent/, 'dentist'],
  [/clinic|doctor|physician|praxis|health/, 'clinic'],
  [/salon|hair|barber|beauty|parlou?r/, 'salon'],
  [/spa|massage/, 'spa'],
  [/coaching|tuition|institute|academy|classes/, 'coaching'],
  [/school|college|university|education/, 'school'],
  [/real.?estate|property|estate.?agent|realtor/, 'realestate'],
  [/law|advocate|legal|attorney/, 'lawfirm'],
  [/car|auto(mobile)?|motor/, 'cardealer'],
  [/bike|two.?wheeler|scooter/, 'bikeshowroom'],
  [/furniture|interior.?store/, 'furniture'],
  [/electronic|elektronic|mobile.?shop|computer/, 'electronics'],
  [/jewel/, 'jewellery'],
  [/fashion|cloth|boutique|apparel|garment/, 'fashion'],
  [/bakery|cake/, 'bakery'],
  [/sweet|mithai|halwai/, 'sweetshop'],
  [/pharma|chemist|medical.?store/, 'pharmacy'],
  [/pet|vet/, 'petstore'],
  [/travel|tour/, 'travelagency'],
  [/photo|studio/, 'photography'],
  [/construct|builder|contractor/, 'construction'],
  [/interior/, 'interiordesign'],
  [/electrician/, 'electrician'],
  [/plumb/, 'plumber'],
]

export function matchTemplateCategory(raw = '') {
  const text = String(raw || '').toLowerCase().replace(/[_.-]+/g, ' ').trim()
  const compact = text.replace(/\s+/g, '')
  if (categories[compact]) return compact
  for (const [re, key] of ALIASES) {
    if (re.test(text) && categories[key]) return key
  }
  return 'homeservices'
}

export default matchTemplateCategory
