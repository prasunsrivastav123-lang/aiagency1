// /api/auth/config | register | login | google | logout | me | profile
import { v4 as uuidv4 } from 'uuid'
import bcrypt from 'bcryptjs'
import { getDb } from '@/lib/db'
import { signToken, verifyToken, setSessionCookie, clearSessionCookie, publicUser } from '@/lib/auth-server'
import { ok, err, readBody, route } from '@/lib/server/http'

export const dynamic = 'force-dynamic'

async function register(request) {
  const b = await readBody(request)
  const name = String(b.name || '').trim()
  const email = String(b.email || '').trim().toLowerCase()
  const password = String(b.password || '')
  if (!name || !email || !password) return err('Name, email and password are required.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return err('Please enter a valid email address.')
  if (password.length < 6) return err('Password must be at least 6 characters.')
  const db = await getDb()
  if (await db.collection('users').findOne({ email })) return err('This email is already registered. Try logging in.', 409)
  const user = { id: uuidv4(), name, email, passwordHash: await bcrypt.hash(password, 10), role: 'sales', provider: 'email', createdAt: new Date() }
  try {
    await db.collection('users').insertOne(user)
  } catch (e) {
    if (e?.code === 11000) return err('This email is already registered. Try logging in.', 409)
    throw e
  }
  const token = signToken(user)
  return setSessionCookie(ok({ token, user: publicUser(user) }), token)
}

async function login(request) {
  const b = await readBody(request)
  const email = String(b.email || '').trim().toLowerCase()
  const db = await getDb()
  const user = await db.collection('users').findOne({ email })
  if (!user) return err('No account found with that email.', 401)
  if (!user.passwordHash) return err('This account uses Google sign-in. Use "Continue with Google".', 401)
  if (!(await bcrypt.compare(String(b.password || ''), user.passwordHash))) return err('Incorrect password.', 401)
  db.collection('users').updateOne({ id: user.id }, { $set: { lastLoginAt: new Date() } }).catch(() => {})
  const token = signToken(user)
  return setSessionCookie(ok({ token, user: publicUser(user) }), token)
}

async function google(request) {
  if (!process.env.GOOGLE_CLIENT_ID) return err('Google sign-in is not configured (GOOGLE_CLIENT_ID missing).', 503)
  const b = await readBody(request)
  if (!b.credential) return err('Missing Google credential.')
  const { OAuth2Client } = await import('google-auth-library') // loaded only when needed
  let payload
  try {
    const ticket = await new OAuth2Client(process.env.GOOGLE_CLIENT_ID).verifyIdToken({ idToken: b.credential, audience: process.env.GOOGLE_CLIENT_ID })
    payload = ticket.getPayload()
  } catch {
    return err('Google sign-in could not be verified. Please try again.', 401)
  }
  if (!payload?.email) return err('Google account has no email.', 401)
  const email = payload.email.toLowerCase()
  const db = await getDb()
  let user = await db.collection('users').findOne({ email })
  if (!user) {
    user = { id: uuidv4(), name: payload.name || email.split('@')[0], email, picture: payload.picture, provider: 'google', role: 'sales', createdAt: new Date() }
    try { await db.collection('users').insertOne(user) } catch (e) {
      if (e?.code !== 11000) throw e
      user = await db.collection('users').findOne({ email })
    }
  } else if (payload.picture && !user.picture) {
    await db.collection('users').updateOne({ id: user.id }, { $set: { picture: payload.picture } })
  }
  const token = signToken(user)
  return setSessionCookie(ok({ token, user: publicUser(user) }), token)
}

async function me(request) {
  const t = verifyToken(request)
  if (!t) return err('Please log in to continue.', 401)
  const db = await getDb()
  const user = await db.collection('users').findOne({ id: t.id })
  if (!user) return clearSessionCookie(err('Account not found.', 401))
  const token = signToken(user)
  return setSessionCookie(ok({ token, user: publicUser(user) }), token)
}

async function profile(request) {
  const t = verifyToken(request)
  if (!t) return err('Please log in to continue.', 401)
  const name = String((await readBody(request)).name || '').trim()
  if (!name) return err('Name is required.')
  const db = await getDb()
  await db.collection('users').updateOne({ id: t.id }, { $set: { name } })
  return ok({ user: publicUser(await db.collection('users').findOne({ id: t.id })) })
}

const HANDLERS = {
  'GET config': async () => ok({ googleEnabled: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) }),
  'POST register': register,
  'POST login': login,
  'POST google': google,
  'POST logout': async () => clearSessionCookie(ok({ success: true })),
  'GET me': me,
  'PATCH profile': profile,
}

const handle = route(async (request, { params }) => {
  const fn = HANDLERS[`${request.method} ${params.action}`]
  return fn ? fn(request) : err('Not found', 404)
}, { auth: false })

export const GET = handle
export const POST = handle
export const PATCH = handle
