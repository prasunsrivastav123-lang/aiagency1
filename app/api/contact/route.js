// Public endpoint used by the contact form on shared demo websites.
import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function POST(req) {
  try {
    const b = await req.json().catch(() => ({}))
    if (!b.businessId) return NextResponse.json({ error: 'Business ID required' }, { status: 400 })
    if (!b.name) return NextResponse.json({ error: 'Name required' }, { status: 400 })
    const db = await getDb()
    await db.collection('contactLeads').insertOne({
      businessId: String(b.businessId).slice(0, 200),
      demoId: b.demoId ? String(b.demoId).slice(0, 100) : null,
      name: String(b.name).slice(0, 200),
      phone: String(b.phone || '').slice(0, 50),
      email: String(b.email || '').slice(0, 200),
      message: String(b.message || '').slice(0, 3000),
      createdAt: new Date(),
    })
    return NextResponse.json({ success: true })
  } catch (e) {
    return NextResponse.json({ error: e.message || 'Could not send' }, { status: e.status || 500 })
  }
}
