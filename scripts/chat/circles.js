// Same-origin, temporary friend groups. Never use feedback or account identity.
// Only opaque identifiers leave this API. No member/session secrets in URLs.
const hex=bytes=>Array.from(bytes,v=>v.toString(16).padStart(2,'0')).join('')
const random=n=>hex(crypto.getRandomValues(new Uint8Array(n)))
async function digest(value){
 return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))))
}
const places=['gulmohar','classroom','92','courts','pool','hill','hostel2','idc','boat','oat','civil-eng','hostel13']
const reply=(object,status=200)=>Response.json(object,{status,headers:{
 'cache-control':'private, no-store','x-content-type-options':'nosniff','cross-origin-resource-policy':'same-origin'
}})
const error=(status,message)=>reply({error:message},status)
const expired=()=>error(410,'This group is closed or your session has ended.')
const nickname=/^[\p{L}\p{N}][\p{L}\p{M}\p{N} _.-]{0,19}$/u
const validText=s=>typeof s==='string'&&s.length<=240&&!/[\p{Cc}\p{Cs}\u202a-\u202e\u2066-\u2069]/u.test(s)
export async function circles(req,db,now=Date.now()){
 if(req.method!=='POST')return error(405,'Use POST.')
 if(req.headers.get('origin')!==new URL(req.url).origin)return error(403,'Open this game directly.')
 if(!/^application\/json(;|$)/i.test(req.headers.get('content-type')||''))return error(415,'Send JSON.')
 if(!db)return error(503,'Chat unavailable.')
 let data
 try{
  const reader=req.body.getReader(),bytes=new Uint8Array(2048)
  let n=0
  for(;;){
   const {done,value}=await reader.read()
   if(done)break
   if(n+value.length>bytes.length){await reader.cancel();return error(413,'Too long.')}
   bytes.set(value,n);n+=value.length
  }
  data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,n)))
 }catch{return error(400,'Invalid request.')}
 const {op,token}=data||{},sql=(s,...args)=>db.prepare(s).bind(...args)
 if(op==='create'||op==='join'){
  const name=typeof data.name==='string'?data.name.normalize('NFC').trim():''
  if(!nickname.test(name))return error(400,'Use a nickname of 1–20 letters or numbers.')
  const host=op==='create',code=host?random(8):data.code
  if(typeof code!=='string'||!/^[0-9a-f]{16}$/.test(code))return error(400,'Enter the 16-character group code.')
  // An expired group cannot be read even before the next cleanup.
  await sql('DELETE FROM circles WHERE expires<=?',now).run()
  const secret=random(24),key=await digest(secret),member=random(8)
  const add=sql('INSERT OR IGNORE INTO circle_members(secret,member,room,nickname,host,seen) SELECT ?,?,code,?,?,? FROM circles WHERE code=? AND expires>? AND (SELECT COUNT(*) FROM circle_members WHERE room=?)<8',key,member,name,+host,now,code,now,code)
  if(host){
   const [created]=await db.batch([sql('INSERT INTO circles SELECT ?,?,? WHERE (SELECT COUNT(*) FROM circles WHERE created>?)<40 AND (SELECT COUNT(*) FROM circles)<300',code,now+7200000,now,now-60000),add])
   if(!created.meta.changes)return error(429,'Too many groups. Try again later.')
  }else if(!(await add.run()).meta.changes){
   if(!await sql('SELECT 1 FROM circles WHERE code=?',code).first())return error(404,'Check the group code or start a new group.')
   return error(409,'That name is taken or all eight spots are full.')
  }
  return reply({token:secret,member,code,name,host},201)
 }
 if(!['read','send','remove','end','leave'].includes(op))return error(400,'Unknown action.')
 if(typeof token!=='string'||!/^[a-f0-9]{48}$/.test(token))return expired()
 const key=await digest(token)
 const user=await sql('SELECT m.member,m.room,m.nickname,m.host,m.seen,c.expires FROM circle_members m JOIN circles c ON m.room=c.code WHERE secret=? AND c.expires>?',key,now).first()
 if(!user)return expired()
 const {room,member}=user
 if(op==='end'||op==='leave'){
  if(op==='end'&&!user.host)return error(403,'Only the host can close this group.')
  if(user.host)await sql('DELETE FROM circles WHERE code=?',room).run()
  else await sql('DELETE FROM circle_members WHERE secret=?',key).run()
  return reply({left:true})
 }
 if(op==='remove'){
  if(!Number.isSafeInteger(data.id))return error(400,'Choose a message.')
  await sql('DELETE FROM circle_lines WHERE room=? AND id=? AND (author=? OR ?=1)',room,data.id,member,user.host).run()
 }
 if(op==='send'){
  const {message,spot='',nonce}=data
  if(!validText(message)||!message.trim()&&!spot||spot!==''&&!places.includes(spot)||typeof nonce!=='string'||!/^[0-9a-f-]{36}$/.test(nonce))return error(400,'Check the message or meeting place.')
  // Atomic rate limit & duplicate protection, including retries on lost responses.
  const [sent]=await db.batch([
   sql('INSERT OR IGNORE INTO circle_lines(room,author,nickname,message,spot,posted,nonce) SELECT room,member,nickname,?,?,?,? FROM circle_members WHERE secret=? AND last_post<=?',message.trim(),spot,now,nonce,key,now-1100),
   sql('UPDATE circle_members SET last_post=?,seen=? WHERE secret=? AND EXISTS (SELECT 1 FROM circle_lines WHERE author=? AND nonce=? AND posted=?)',now,now,key,member,nonce,now),
   sql('DELETE FROM circle_lines WHERE room=? AND id < (SELECT id FROM circle_lines WHERE room=? ORDER BY id DESC LIMIT 1 OFFSET 59)',room,room)
  ])
  if(!sent.meta.changes&&!await sql('SELECT 1 FROM circle_lines WHERE author=? AND nonce=?',member,nonce).first())return error(429,'Give it a second, then send again.')
 }else if(now-user.seen>15000)await sql('UPDATE circle_members SET seen=? WHERE secret=?',now,key).run()
 const [members,history]=await db.batch([
  sql('SELECT nickname, member, host, (seen>?) AS online FROM circle_members WHERE room=? ORDER BY host DESC,nickname',now-45000,room),
  sql('SELECT id,author,nickname,message,spot,posted FROM circle_lines WHERE room=? ORDER BY id DESC LIMIT 60',room)
 ])
 return reply({members:members.results,lines:history.results.reverse(),expires:user.expires})
}
