// POST /api/outreach/send-email { to, subject, text|html } — sends from the user's Gmail
import { v4 as uuidv4 } from 'uuid'
import { getDb } from '@/lib/db'
import { ok, err, readBody, route } from '@/lib/server/http'

export const dynamic = 'force-dynamic'

const escape = (l) => l.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))

export const POST = route(async (request, { user: t }) => {
  const b = await readBody(request)
  if (!b.to) return err('Recipient email is required')
  const db = await getDb()
  const user = await db.collection('users').findOne({ id: t.id })
  if (!user?.gmailRefreshToken) return err('Connect Gmail first in Settings.')
  const textBody = b.text || b.body || ''
  const html = b.html || String(textBody).split('\n').map(escape).join('<br>')
  const { sendEmail } = await import('@/lib/email') // googleapis is large — load only here
  const result = await sendEmail({ refreshToken: user.gmailRefreshToken, to: b.to, subject: b.subject || '(no subject)', html, text: textBody })
  await db.collection('emails').insertOne({ id: uuidv4(), userId: t.id, provider: 'gmail', to: b.to, subject: b.subject, status: 'sent', gmailId: result.id, createdAt: new Date() })
  return ok({ success: true, result })
})
