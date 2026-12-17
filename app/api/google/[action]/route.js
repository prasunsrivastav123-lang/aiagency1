// /api/google/connect | callback | disconnect  — Gmail sending permission
import jwt from 'jsonwebtoken'
import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { verifyToken } from '@/lib/auth-server'
import { ok, err, baseUrl, route } from '@/lib/server/http'

export const dynamic = 'force-dynamic'

async function oauthClient(request) {
  const { OAuth2Client } = await import('google-auth-library')
  return new OAuth2Client(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET, `${baseUrl(request)}/api/google/callback`)
}

export const GET = route(async (request, { params }) => {
  if (params.action === 'connect') {
    const t = verifyToken(request)
    if (!t) return NextResponse.redirect(`${baseUrl(request)}/login?next=/dashboard/settings`)
    if (!process.env.GOOGLE_CLIENT_SECRET) return err('GOOGLE_CLIENT_SECRET missing in .env.local', 503)
    const state = jwt.sign({ uid: t.id }, process.env.JWT_SECRET, { expiresIn: '10m' })
    const url = (await oauthClient(request)).generateAuthUrl({
      access_type: 'offline', prompt: 'consent', state,
      scope: ['openid', 'email', 'profile', 'https://www.googleapis.com/auth/gmail.send'],
    })
    return NextResponse.redirect(url)
  }

  if (params.action === 'callback') {
    const sp = new URL(request.url).searchParams
    const back = (q) => NextResponse.redirect(`${baseUrl(request)}/dashboard/settings?gmail=${q}`)
    let uid
    try { uid = jwt.verify(sp.get('state') || '', process.env.JWT_SECRET).uid } catch { return back('error') }
    if (!sp.get('code')) return back('error')
    try {
      const { tokens } = await (await oauthClient(request)).getToken(sp.get('code'))
      const db = await getDb()
      await db.collection('users').updateOne({ id: uid }, {
        $set: {
          gmailConnected: true,
          ...(tokens.refresh_token ? { gmailRefreshToken: tokens.refresh_token } : {}),
          gmailScope: tokens.scope, gmailConnectedAt: new Date(),
        },
      })
      return back('connected')
    } catch (e) {
      console.error('Gmail connect failed:', e.message)
      return back('error')
    }
  }
  return err('Not found', 404)
}, { auth: false })

export const POST = route(async (request, { user, params }) => {
  if (params.action !== 'disconnect') return err('Not found', 404)
  const db = await getDb()
  await db.collection('users').updateOne({ id: user.id }, { $unset: { gmailRefreshToken: '', gmailScope: '' }, $set: { gmailConnected: false } })
  return ok({ success: true })
})
