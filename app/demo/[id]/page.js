// Public, shareable demo website: /demo/<id>
// This is the link you send a prospect on WhatsApp, so it needs no login.
import { notFound } from 'next/navigation'
import { getDb } from '@/lib/db'
import DemoPreview from '@/components/demo-preview'

export const dynamic = 'force-dynamic'

async function load(id) {
  try {
    const db = await getDb()
    const row = await db.collection('demos').findOne({ id }, { projection: { _id: 0, userId: 0 } })
    return row ? JSON.parse(JSON.stringify(row)) : null
  } catch {
    return null
  }
}

export async function generateMetadata({ params }) {
  const { id } = await params
  const row = await load(id)
  if (!row) return { title: 'Demo not found' }
  const name = row.business?.name || 'Demo'
  return {
    title: `${name}${row.business?.city ? ` — ${row.business.city}` : ''}`,
    description: row.demo?.hero?.subheadline || `Website preview for ${name}`,
    robots: { index: false, follow: false },
  }
}

export default async function PublicDemo({ params }) {
  const { id } = await params
  const row = await load(id)
  if (!row) notFound()
  return (
    <div className="light" style={{ colorScheme: 'light' }}>
      <DemoPreview business={row.business || {}} demo={row.demo || {}} demoId={row.id} mode="public" />
    </div>
  )
}
