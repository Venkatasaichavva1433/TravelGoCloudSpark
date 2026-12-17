export function createMemoryPool(){
  const users=new Map()
  const bookings=new Map()
  const preferences=new Map()
  const inventory=[]

  return {
    async query(text,values=[]){
      const sql=String(text).replace(/\s+/g,' ').trim()

      if(sql==='SELECT 1')return {rows:[{column:1}],rowCount:1}

      if(sql.startsWith('INSERT INTO users')){
        const [id,name,contact,email,passwordHash]=values
        if([...users.values()].some(user=>user.contact===contact)){
          const error=new Error('An account with that email or phone number already exists.')
          error.code='23505'
          throw error
        }
        const user={id,name,contact,email,password_hash:passwordHash,role:'traveller'}
        users.set(id,user)
        return {rows:[user],rowCount:1}
      }

      if(sql.includes('FROM users WHERE contact = $1')){
        const user=[...users.values()].find(account=>account.contact===values[0])
        return {rows:user?[user]:[],rowCount:user?1:0}
      }

      if(sql.startsWith('SELECT payload FROM bookings')){
        const rows=(bookings.get(values[0])||[]).map(payload=>({payload}))
        return {rows,rowCount:rows.length}
      }

      if(sql.startsWith('INSERT INTO bookings')){
        const [,userId,payloadText]=values
        const payload=typeof payloadText==='string'?JSON.parse(payloadText):payloadText
        const rows=bookings.get(userId)||[]
        rows.unshift(payload)
        bookings.set(userId,rows)
        return {rows:[{payload}],rowCount:1}
      }

      if(sql.includes('FROM user_preferences WHERE user_id = $1')){
        const row=preferences.get(values[0])
        return {rows:row?[row]:[],rowCount:row?1:0}
      }

      if(sql.includes('INSERT INTO user_preferences')){
        const [userId,favoritesText,checklistText]=values
        const favorites=typeof favoritesText==='string'?JSON.parse(favoritesText):favoritesText
        const checklist=typeof checklistText==='string'?JSON.parse(checklistText):checklistText
        preferences.set(userId,{user_id:userId,favorites,checklist})
        return {rows:[],rowCount:1}
      }

      if(sql.startsWith('SELECT payload FROM inventory')){
        return {rows:inventory.map(payload=>({payload})),rowCount:inventory.length}
      }

      if(sql.startsWith('INSERT INTO inventory')){
        const [, , payloadText]=values
        const payload=typeof payloadText==='string'?JSON.parse(payloadText):payloadText
        inventory.unshift(payload)
        return {rows:[{payload}],rowCount:1}
      }

      if(sql.startsWith('DELETE FROM inventory')){
        const index=inventory.findIndex(item=>item.id===values[0])
        if(index<0)return {rows:[],rowCount:0}
        inventory.splice(index,1)
        return {rows:[],rowCount:1}
      }

      return {rows:[],rowCount:0}
    },
    on(){},
    async end(){},
  }
}
