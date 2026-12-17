// Calling helpers: stats from call records, and a no-AI fallback script.
export function callsStats(calls) {
  const now = new Date()
  const today = new Date(now); today.setHours(0, 0, 0, 0)
  const week = new Date(now.getTime() - 7 * 864e5)
  const created = (c) => new Date(c.createdAt)
  const durations = calls.filter((c) => c.duration > 0).map((c) => c.duration)
  const meetings = calls.filter((c) => c.status === 'meeting-booked').length
  return {
    callsToday: calls.filter((c) => created(c) >= today).length,
    callsThisWeek: calls.filter((c) => created(c) >= week).length,
    interested: calls.filter((c) => c.status === 'interested').length,
    followUp: calls.filter((c) => c.status === 'follow-up' || c.nextActionAt).length,
    missed: calls.filter((c) => ['missed', 'no-answer', 'busy'].includes(c.status)).length,
    meetings,
    conversion: calls.length ? Math.round((meetings / calls.length) * 100) : 0,
    avgDuration: durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : 0,
    total: calls.length,
  }
}

export function localCallScript(b = {}) {
  const name = typeof b.business === 'string' ? b.business : b.business?.name || b.name || 'your business'
  return {
    opening: `Hi, is this the owner of ${name}? I'm calling from a local web studio — do you have two minutes?`,
    painPoints: [
      b.website ? 'Website may not be bringing in enquiries' : 'No website, so new customers can\'t find you online',
      'Enquiries get missed after hours',
      'Competitors show up first on Google',
    ],
    pitch: `We've already put together a free demo website for ${name}. It shows your services, reviews and a WhatsApp button so customers can reach you instantly.`,
    questions: ['How do most new customers find you today?', 'Do you get enquiries on WhatsApp?', 'Who handles your online presence?'],
    objectionHandling: [
      { objection: 'Too expensive', response: 'We have plans for small businesses, and you only pay once you\'re happy with the site.' },
      { objection: 'We already get enough customers', response: 'That\'s great — the site helps you keep them and get better-paying ones.' },
      { objection: 'Send me details', response: 'Sure — I\'ll WhatsApp you the demo link right now. What number is best?' },
    ],
    closing: 'Can I send you the demo on WhatsApp and call back tomorrow for five minutes?',
    followUp: {
      day2: 'Hi! Just checking if you had a chance to look at the demo website.',
      day5: 'We made a couple of tweaks to your demo — happy to walk you through it.',
      day10: 'Would you like us to make the demo live for you this week?',
      final: 'I\'ll close this for now — reply anytime if you\'d like the site.',
    },
    source: 'local',
  }
}

