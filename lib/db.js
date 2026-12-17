// lib/db.js
//
// One shared MongoDB connection for the whole app.
//
// Why this file exists (the old bug):
//   - The old route created a new MongoClient on every hot-reload in dev,
//     so Atlas quickly hit its connection limit and logins started failing.
//   - Two requests arriving together could both start connecting.
//   - There were no timeouts, so a blocked IP / bad DNS made every request
//     hang for 30s instead of failing with a clear message.
//   - On many Indian ISPs + Windows, Node can't resolve `mongodb+srv://`
//     SRV records ("querySrv ECONNREFUSED"). We retry with public DNS.
//
// The client promise is cached on globalThis so it survives hot reloads.

import { MongoClient } from 'mongodb'
import dns from 'node:dns'

const OPTIONS = {
  serverSelectionTimeoutMS: 8000,
  connectTimeoutMS: 10000,
  maxPoolSize: 10,
}

const g = globalThis
g.__agencyosMongo = g.__agencyosMongo || { promise: null, indexesReady: false }
const cache = g.__agencyosMongo

function friendlyError(e) {
  const msg = String(e?.message || e)
  if (/querySrv|ENOTFOUND|ECONNREFUSED.*_mongodb\._tcp/i.test(msg)) {
    return 'Cannot resolve the MongoDB Atlas address (DNS). Check your internet connection or try another network.'
  }
  if (/bad auth|Authentication failed/i.test(msg)) {
    return 'MongoDB rejected the username/password in MONGO_URL. Re-copy the connection string from Atlas (special characters in the password must be URL-encoded).'
  }
  if (/Server selection timed out|ReplicaSetNoPrimary|ETIMEDOUT/i.test(msg)) {
    return 'Could not reach MongoDB Atlas. In Atlas → Network Access, add your current IP address (or 0.0.0.0/0 for testing).'
  }
  return 'Database connection failed: ' + msg
}

async function connect() {
  const url = process.env.MONGO_URL
  if (!url) throw new Error('MONGO_URL is missing in .env.local')

  try {
    return await new MongoClient(url, OPTIONS).connect()
  } catch (e) {
    // SRV lookup failures are usually the local DNS resolver — retry once
    // with public resolvers before giving up.
    if (/querySrv|ENOTFOUND|ECONNREFUSED/i.test(String(e?.message)) && url.startsWith('mongodb+srv://')) {
      console.warn('[db] SRV lookup failed, retrying with public DNS (8.8.8.8, 1.1.1.1)…')
      dns.setServers(['8.8.8.8', '1.1.1.1'])
      return await new MongoClient(url, OPTIONS).connect()
    }
    throw e
  }
}

export async function getClient() {
  if (!cache.promise) {
    cache.promise = connect().catch((e) => {
      cache.promise = null // allow the next request to retry
      const err = new Error(friendlyError(e))
      err.status = 503
      throw err
    })
  }
  return cache.promise
}

export async function getDb() {
  const client = await getClient()
  const db = client.db(process.env.DB_NAME || 'agencyos')
  if (!cache.indexesReady) {
    cache.indexesReady = true
    // Best-effort indexes; never block a request on failure.
    Promise.all([
      db.collection('users').createIndex({ email: 1 }, { unique: true }),
      db.collection('users').createIndex({ id: 1 }),
      db.collection('saved_leads').createIndex({ userId: 1, createdAt: -1 }),
      db.collection('saved_leads').createIndex({ id: 1 }),
      db.collection('demos').createIndex({ id: 1 }),
      db.collection('calls').createIndex({ userId: 1, createdAt: -1 }),
      db.collection('campaigns').createIndex({ userId: 1, createdAt: -1 }),
    ]).catch((e) => console.warn('[db] index creation skipped:', e.message))
  }
  return db
}
