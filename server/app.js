import bcrypt from 'bcryptjs'
import express from 'express'
import session from 'express-session'
import { rateLimit } from 'express-rate-limit'
import { randomUUID, timingSafeEqual } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const defaultChecklist=[true,false,false,false,false]
const validEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/
const validPhone=/^\+?[\d\s()-]+$/
const inventoryTypes=new Set(['Bus','Train','Flight','Hotel'])
const distPath=fileURLToPath(new URL('../dist/',import.meta.url))
const indexPath=path.join(distPath,'index.html')

function normalizeContact(value){
  const contact=String(value||'').trim()
  return contact.includes('@')?contact.toLowerCase():contact.replace(/[^\d+]/g,'')
}

function isValidContact(contact){
  if(validEmail.test(contact))return true
  const digitCount=(contact.match(/\d/g)||[]).length
  return validPhone.test(contact)&&digitCount>=7&&digitCount<=15
}

function safeUser(user){
  return {id:user.id,name:user.name,contact:user.contact,email:user.email,role:user.role}
}

function safePreferences(row){
  return {
    favorites:Array.isArray(row?.favorites)?row.favorites:[],
    checklist:Array.isArray(row?.checklist)?row.checklist:defaultChecklist,
  }
}

function equalSecret(actual,expected){
  const actualBytes=Buffer.from(actual)
  const expectedBytes=Buffer.from(expected)
  return actualBytes.length===expectedBytes.length&&timingSafeEqual(actualBytes,expectedBytes)
}

function setSessionUser(request,user){
  return new Promise((resolve,reject)=>{
    request.session.regenerate(error=>{
      if(error){reject(error);return}
      request.session.user=user
      request.session.save(saveError=>saveError?reject(saveError):resolve())
    })
  })
}

function requireTraveller(request,response,next){
  if(request.session.user?.role!=='traveller'||!request.session.user.id){
    response.status(401).json({error:'Please sign in to continue.'})
    return
  }
  next()
}

function requireAdmin(request,response,next){
  if(request.session.user?.role!=='admin'){
    response.status(401).json({error:'Administrator sign-in is required.'})
    return
  }
  next()
}

function validateBooking(input){
  if(!input||typeof input!=='object'||Array.isArray(input))return null
  const name=String(input.name||'').trim()
  const kind=String(input.kind||'').trim()
  const passengerDetails=Array.isArray(input.passengerDetails)?input.passengerDetails:[]
  const travellers=Number(input.travellers)
  const pricePerTraveller=Number(input.pricePerTraveller)
  if(!name||name.length>200||!kind||kind.length>100)return null
  if(!Number.isInteger(travellers)||travellers<1||travellers>6)return null
  if(!Number.isFinite(pricePerTraveller)||pricePerTraveller<0||pricePerTraveller>10000000)return null
  if(passengerDetails.length!==travellers)return null
  const passengers=passengerDetails.map(passenger=>{
    const passengerName=String(passenger?.name||'').trim()
    const age=Number(passenger?.age)
    if(!passengerName||passengerName.length>120||!Number.isInteger(age)||age<1||age>120)return null
    return {name:passengerName,age}
  })
  if(passengers.some(passenger=>!passenger))return null
  const seatNumbers=Array.isArray(input.seatNumbers)?input.seatNumbers.slice(0,6).map(seat=>String(seat).slice(0,40)):[]
  const price=pricePerTraveller
  const id=`TG-${randomUUID().replace(/-/g,'').slice(0,10).toUpperCase()}`
  return {
    id,
    name,
    match:String(input.match||'').slice(0,200),
    location:String(input.location||'').slice(0,300),
    date:String(input.date||'Not selected').slice(0,40),
    passengerName:passengers[0].name,
    passengerAge:String(passengers[0].age),
    passengerDetails:passengers,
    seatNumbers,
    travellers,
    pricePerTraveller:price,
    totalAmount:price*travellers,
    rooms:input.rooms?String(input.rooms).slice(0,20):undefined,
    seats:input.seats?String(input.seats).slice(0,20):String(travellers),
    seatType:String(input.seatType||'').slice(0,100),
    cabinClass:String(input.cabinClass||'').slice(0,100),
    section:String(input.section||'').slice(0,100),
    compartment:input.compartment&&typeof input.compartment==='object'?input.compartment:null,
    status:'Demo confirmed',
    kind,
  }
}

function validateInventory(input){
  if(!input||typeof input!=='object'||Array.isArray(input))return null
  const type=String(input.type||'')
  const name=String(input.name||'').trim()
  const price=Number(input.price)
  const available=Number(input.available)
  if(!inventoryTypes.has(type)||!name||name.length>200)return null
  if(!Number.isFinite(price)||price<1||price>10000000)return null
  if(!Number.isInteger(available)||available<1||available>100000)return null
  return {
    type,
    name,
    origin:String(input.origin||'').trim().slice(0,160),
    destination:String(input.destination||'').trim().slice(0,160),
    location:String(input.location||'').trim().slice(0,250),
    price,
    available,
    schedule:String(input.schedule||'').trim().slice(0,250),
  }
}

async function getAccountData(pool,userId){
  const [bookingsResult,preferencesResult]=await Promise.all([
    pool.query('SELECT payload FROM bookings WHERE user_id = $1 ORDER BY created_at DESC',[userId]),
    pool.query('SELECT favorites, checklist FROM user_preferences WHERE user_id = $1',[userId]),
  ])
  return {
    bookings:bookingsResult.rows.map(row=>row.payload),
    ...safePreferences(preferencesResult.rows[0]),
  }
}

export function createApp({pool,sessionStore,awsStore=null}){
  if(!pool)throw new Error('A PostgreSQL connection pool is required.')
  if(!sessionStore)throw new Error('A PostgreSQL session store is required.')
  const app=express()
  const runAws=async operation=>{
    if(!awsStore)return
    try{await operation()}catch(error){console.error('AWS integration operation failed:',error)}
  }
  const cookieName='travelgo.sid'
  const allowedOrigins=new Set(
    String(process.env.ALLOWED_ORIGINS||'')
      .split(',')
      .map(value=>value.trim())
      .filter(Boolean)
      .flatMap(origin=>{try{return [new URL(origin).origin]}catch{return []}}),
  )
  const cookieOptions={httpOnly:true,secure:'auto',sameSite:'lax',path:'/'}
  const authLimiter=rateLimit({windowMs:15*60*1000,limit:20,standardHeaders:true,legacyHeaders:false})
  const sessionSecret=process.env.SESSION_SECRET
  if(!sessionSecret)throw new Error('SESSION_SECRET must be configured.')

  app.disable('x-powered-by')
  app.set('trust proxy',1)
  app.use(express.json({limit:'64kb'}))
  app.use((request,response,next)=>{
    if(['GET','HEAD','OPTIONS'].includes(request.method)){next();return}
    const origin=request.get('origin')
    if(origin){
      let requestOrigin
      try{requestOrigin=new URL(origin).origin}catch{
        response.status(403).json({error:'Request origin is not allowed.'})
        return
      }
      const expectedOrigin=`${request.protocol}://${request.get('host')}`
      if(requestOrigin!==expectedOrigin&&!allowedOrigins.has(requestOrigin)){
        response.status(403).json({error:'Request origin is not allowed.'})
        return
      }
    }
    next()
  })
  app.use(express.static(distPath,{index:false}))
  app.use('/api',session({
    name:cookieName,
    store:sessionStore,
    secret:sessionSecret,
    resave:false,
    saveUninitialized:false,
    cookie:{...cookieOptions,maxAge:30*24*60*60*1000},
  }))

  app.get('/api/health',async(_request,response)=>{
    await pool.query('SELECT 1')
    let aws=null
    if(awsStore){
      try{
        aws=await awsStore.health()
      }catch(error){
        aws={dynamodb:'error',error:error.message}
      }
    }
    response.json({status:'ok',aws})
  })

  app.get('/api/auth/session',(request,response)=>{
    response.json({user:request.session.user||null})
  })

  app.post('/api/auth/register',authLimiter,async(request,response)=>{
    const name=String(request.body?.name||'').trim()
    const contact=normalizeContact(request.body?.contact)
    const password=String(request.body?.password||'')
    if(name.length<2||name.length>120||!isValidContact(contact)||Buffer.byteLength(password)<8||Buffer.byteLength(password)>72){
      response.status(400).json({error:'Enter a valid name, email or phone number, and a password of 8 to 72 bytes.'})
      return
    }
    const email=validEmail.test(contact)?contact:''
    try{
      const passwordHash=await bcrypt.hash(password,12)
      const result=await pool.query(
        'INSERT INTO users (id,name,contact,email,password_hash) VALUES ($1,$2,$3,$4,$5) RETURNING id,name,contact,email,\'traveller\' AS role',
        [randomUUID(),name,contact,email,passwordHash],
      )
      const user=safeUser(result.rows[0])
      await setSessionUser(request,user)
      if(!pool.isDynamoPool)await runAws(()=>awsStore.putUser(user))
      response.status(201).json({user,...await getAccountData(pool,user.id)})
    }catch(error){
      if(error.code==='23505'){
        response.status(409).json({error:'An account with that email or phone number already exists.'})
        return
      }
      throw error
    }
  })

  app.post('/api/auth/login',authLimiter,async(request,response)=>{
    const contact=normalizeContact(request.body?.contact)
    const password=String(request.body?.password||'')
    if(!contact||!password||Buffer.byteLength(password)>72){
      response.status(400).json({error:'Enter your email or phone number and password.'})
      return
    }
    const result=await pool.query(
      'SELECT id,name,contact,email,password_hash,\'traveller\' AS role FROM users WHERE contact = $1',
      [contact],
    )
    const account=result.rows[0]
    if(!account||!await bcrypt.compare(password,account.password_hash)){
      response.status(401).json({error:'Email or password is incorrect.'})
      return
    }
    const user=safeUser(account)
    await setSessionUser(request,user)
    await runAws(()=>awsStore.updateLogin(user))
    response.json({user,...await getAccountData(pool,user.id)})
  })

  app.post('/api/admin/login',authLimiter,async(request,response)=>{
    const expectedEmail=String(process.env.ADMIN_EMAIL||'').trim().toLowerCase()
    const expectedPassword=String(process.env.ADMIN_PASSWORD||'')
    if(!validEmail.test(expectedEmail)||Buffer.byteLength(expectedPassword)<12||Buffer.byteLength(expectedPassword)>72){
      response.status(503).json({error:'Administrator access is not configured correctly. Set a valid ADMIN_EMAIL and an ADMIN_PASSWORD of 12 to 72 bytes.'})
      return
    }
    const email=String(request.body?.email||'').trim().toLowerCase()
    const password=String(request.body?.password||'')
    if(!equalSecret(email,expectedEmail)||!equalSecret(password,expectedPassword)){
      response.status(401).json({error:'Email or password is incorrect.'})
      return
    }
    const user={id:null,name:'TravelGo Admin',contact:expectedEmail,email:expectedEmail,role:'admin'}
    await setSessionUser(request,user)
    response.json({user})
  })

  app.post('/api/auth/logout',(request,response,next)=>{
    request.session.destroy(error=>{
      if(error){next(error);return}
      response.clearCookie(cookieName,{httpOnly:true,sameSite:'lax',path:'/',secure:request.secure})
      response.json({ok:true})
    })
  })

  app.get('/api/me',requireTraveller,async(request,response)=>{
    response.json({user:request.session.user,...await getAccountData(pool,request.session.user.id)})
  })

  app.put('/api/me/preferences',requireTraveller,async(request,response)=>{
    const favorites=request.body?.favorites
    const checklist=request.body?.checklist
    if(!Array.isArray(favorites)||favorites.length>500||favorites.some(item=>typeof item!=='string'||item.length>120)){
      response.status(400).json({error:'Saved destinations must be a list of up to 500 names.'})
      return
    }
    if(!Array.isArray(checklist)||checklist.length>100||checklist.some(item=>typeof item!=='boolean')){
      response.status(400).json({error:'Checklist values must be a list of up to 100 true/false items.'})
      return
    }
    await pool.query(
      `INSERT INTO user_preferences (user_id,favorites,checklist)
       VALUES ($1,$2::jsonb,$3::jsonb)
       ON CONFLICT (user_id) DO UPDATE SET favorites=EXCLUDED.favorites,checklist=EXCLUDED.checklist,updated_at=NOW()`,
      [request.session.user.id,JSON.stringify(favorites),JSON.stringify(checklist)],
    )
    if(!pool.isDynamoPool)await runAws(()=>awsStore.putPreferences(request.session.user.id,favorites,checklist))
    response.json({favorites,checklist})
  })

  app.get('/api/bookings',requireTraveller,async(request,response)=>{
    const result=await pool.query('SELECT payload FROM bookings WHERE user_id = $1 ORDER BY created_at DESC',[request.session.user.id])
    response.json({bookings:result.rows.map(row=>row.payload)})
  })

  app.post('/api/bookings',requireTraveller,async(request,response)=>{
    const booking=validateBooking(request.body)
    if(!booking){
      response.status(400).json({error:'Booking details are incomplete or invalid.'})
      return
    }
    await pool.query('INSERT INTO bookings (id,user_id,payload) VALUES ($1,$2,$3::jsonb)',[
      randomUUID(),request.session.user.id,JSON.stringify(booking),
    ])
    await runAws(()=>pool.isDynamoPool?awsStore.notifyBooking(booking):awsStore.putBooking(request.session.user.id,booking))
    response.status(201).json({booking})
  })

  app.get('/api/inventory',async(_request,response)=>{
    const result=await pool.query('SELECT payload FROM inventory ORDER BY created_at DESC')
    response.json({items:result.rows.map(row=>row.payload)})
  })

  app.get('/api/destinations',async(_request,response)=>{
    const items=await awsStore?.listDestinations()
    response.json({items:items||[]})
  })

  app.get('/api/admin/inventory',requireAdmin,async(_request,response)=>{
    const result=await pool.query('SELECT payload FROM inventory ORDER BY created_at DESC')
    response.json({items:result.rows.map(row=>row.payload)})
  })

  app.post('/api/admin/inventory',requireAdmin,async(request,response)=>{
    const item=validateInventory(request.body)
    if(!item){
      response.status(400).json({error:'Enter a valid inventory type, name, price, and availability.'})
      return
    }
    const id=randomUUID()
    const payload={id,...item}
    await pool.query('INSERT INTO inventory (id,type,payload) VALUES ($1,$2,$3::jsonb)',[
      id,item.type,JSON.stringify(payload),
    ])
    if(!pool.isDynamoPool)await runAws(()=>awsStore.putInventory(payload))
    response.status(201).json({item:payload})
  })

  app.delete('/api/admin/inventory/:id',requireAdmin,async(request,response)=>{
    const result=await pool.query('DELETE FROM inventory WHERE id = $1',[request.params.id])
    if(!result.rowCount){
      response.status(404).json({error:'Inventory listing was not found.'})
      return
    }
    if(!pool.isDynamoPool)await runAws(()=>awsStore.deleteInventory(request.params.id))
    response.json({ok:true})
  })

  app.post('/api/admin/destinations',requireAdmin,async(request,response)=>{
    const name=String(request.body?.name||'').trim()
    if(name.length<2||name.length>200){
      response.status(400).json({error:'Enter a valid destination name.'})
      return
    }
    const destination={
      id:randomUUID(),
      name,
      location:String(request.body?.location||'').trim().slice(0,300),
      description:String(request.body?.description||'').trim().slice(0,1000),
      season:String(request.body?.season||'').trim().slice(0,100),
      type:String(request.body?.type||'Other').trim().slice(0,100),
      price:Number(request.body?.price||0),
      image:String(request.body?.image||'').trim().slice(0,1000),
    }
    await runAws(()=>awsStore.putDestination(destination))
    response.status(201).json({destination})
  })

  app.delete('/api/admin/destinations/:id',requireAdmin,async(request,response)=>{
    await runAws(()=>awsStore.deleteDestination(request.params.id))
    response.json({ok:true})
  })

  app.get(/^(?!\/api\/).*/,(_request,response,next)=>{
    response.sendFile(indexPath,error=>error&&next(error))
  })

  app.use('/api',(request,response)=>{
    response.status(404).json({error:'API endpoint was not found.'})
  })

  app.use((error,_request,response,_next)=>{
    console.error(error)
    response.status(500).json({error:'The server could not complete this request.'})
  })

  return app
}
