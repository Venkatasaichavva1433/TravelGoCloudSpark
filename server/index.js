import 'dotenv/config'
import connectPgSimple from 'connect-pg-simple'
import pg from 'pg'
import session from 'express-session'
import { createApp } from './app.js'
import { initializeDatabase } from './db.js'
import { createMemoryPool } from './memoryPool.js'
import { createAwsStore } from './aws.js'

const {Pool}=pg
const PgSessionStore=connectPgSimple(session)

async function start(){
  const databaseUrl=process.env.DATABASE_URL
  if(!process.env.SESSION_SECRET){
    if(databaseUrl)throw new Error('SESSION_SECRET must be configured.')
    process.env.SESSION_SECRET='local-development-only-travelgo-session-secret'
  }

  const awsStore=createAwsStore()
  let pool
  let sessionStore
  if(databaseUrl){
    pool=new Pool({
      connectionString:databaseUrl,
      max:10,
      ssl:process.env.DATABASE_SSL==='true'?{rejectUnauthorized:false}:undefined,
    })
    pool.on('error',error=>console.error('Unexpected PostgreSQL pool error:',error))
    sessionStore=new PgSessionStore({
      pool,
      tableName:'travelgo_sessions',
      createTableIfMissing:true,
      pruneSessionInterval:15,
    })
  }else if(awsStore){
    console.log('DATABASE_URL is not configured. Using AWS DynamoDB as primary data and session store.')
    pool=awsStore.createPool()
    sessionStore=awsStore.createSessionStore()
  }else{
    console.warn('DATABASE_URL is not configured. Using temporary in-memory data for local development.')
    pool=createMemoryPool()
    sessionStore=new session.MemoryStore()
  }

  try{
    if(databaseUrl)await initializeDatabase(pool)
    const app=createApp({pool,sessionStore,awsStore})
    const server=app.listen(Number(process.env.PORT)||3001,()=>{
      console.log(`TravelGo server listening on port ${Number(process.env.PORT)||3001}`)
    })

    const shutdown=()=>{
      server.close(async error=>{
        if(error)console.error('Server shutdown error:',error)
        await pool.end()
        process.exitCode=error?1:0
      })
    }
    process.on('SIGINT',shutdown)
    process.on('SIGTERM',shutdown)
  }catch(error){
    await pool.end()
    throw error
  }
}

start().catch(error=>{
  console.error('TravelGo startup failed:',error)
  process.exitCode=1
})
