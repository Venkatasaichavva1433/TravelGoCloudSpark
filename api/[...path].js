import connectPgSimple from 'connect-pg-simple'
import expressSession from 'express-session'
import pg from 'pg'
import { createApp } from '../server/app.js'
import { initializeDatabase } from '../server/db.js'
import { createAwsStore, runWithOidcToken } from '../server/aws.js'

const { Pool } = pg
const PgSessionStore = connectPgSimple(expressSession)
const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.DATABASE_URL_UNPOOLED
const sessionSecret = process.env.SESSION_SECRET
const pool = databaseUrl
  ? new Pool({
      connectionString: databaseUrl,
      max: 1,
      ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
    })
  : null

let app
let databaseReady
const awsStore = createAwsStore()

export default async function handler(request, response) {
  if ((!pool && !awsStore) || !sessionSecret) {
    response.status(503).json({
      error: 'Account service is not configured. Set SESSION_SECRET and either DATABASE_URL or AWS_REGION + AWS_DYNAMODB_TABLE in Vercel.',
    })
    return
  }

  if (!app) {
    const activePool = pool || awsStore.createPool()
    const sessionStore = pool
      ? new PgSessionStore({
          pool,
          tableName: 'travelgo_sessions',
          createTableIfMissing: true,
          pruneSessionInterval: 15,
        })
      : awsStore.createSessionStore()
    app = createApp({ pool: activePool, sessionStore, awsStore })
  }

  if (pool) {
    try {
      databaseReady ||= initializeDatabase(pool)
      await databaseReady
    } catch (error) {
      console.error('Vercel API database initialization failed:', error)
      response.status(503).json({
        error: 'Account database is unavailable. Check DATABASE_URL and the database connection.',
      })
      return
    }
  }

  const oidcToken = request.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN
  return runWithOidcToken(oidcToken, () => app(request, response))
}
