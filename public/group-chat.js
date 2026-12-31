// Text-only, invite-only groups. No location polling, uploads, external links
// or public directory. Membership stays in this tab across a reload.
const $=s=>document.querySelector(s)
const node=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el}
const button=(label,fn)=>{const b=node('button',label);b.type='button';b.onclick=fn;return b}
const storageKey='insti.circle.1'
export function groupChat(locations,go){
 const form=$('#chatEntry'),room=$('#chatRoom'),code=form.elements.code,menu=$('#meeting')
 const log=$('#history'),status=$('#chatStatus'),line=$('#line'),send=$('#compose button')
 let group=null,revision=0,timer=null,reading=false,leaving=false,sending=false
 let last='',seen=0,attempt=null
 const muted=new Set()
 const visible=()=>$('#social').open&&!$('#livePane').hidden
 const note=s=>{status.textContent=s}
 const unread=on=>{for(const id of ['#friends','#sessionChat'])$(id).classList.toggle('unread',on)}
 const badge=()=>unread(false)
 const loc=id=>locations.find(q=>q.id===id)
 menu.add(new Option('＋ Invite to a place',''))
 for(const q of locations)menu.add(new Option(q.name,q.id))
 async function request(op,data={}){
  const r=await fetch('/api/circles',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({op,token:group?.token,...data}),signal:AbortSignal.timeout(9000)})
  if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Group chat needs the game server.')
  const result=await r.json()
  if(!r.ok)throw Object.assign(Error(result.error||'Try again.'),{status:r.status})
  return result
 }
 function setGroup(value){
  group=value;revision++;clearTimeout(timer);muted.clear();badge()
  last='';seen=0;reading=false;sending=false;leaving=false;send.disabled=false;attempt=null
  try{if(value)sessionStorage.setItem(storageKey,JSON.stringify(value));else sessionStorage.removeItem(storageKey)}catch{}
  room.hidden=!value;form.hidden=!!value;$('#sessionChat').hidden=!value
  line.value='';menu.value='';log.replaceChildren();$('#roster').replaceChildren()
  $('#chatExpiry').textContent='';note('')
  if(!value)return
  $('#groupCode').textContent=value.code
  $('#leaveGroup').textContent=value.host?'Close group':'Leave group'
  poll()
 }
 function fail(e){
  if(e.status===410)setGroup(null)
  note(e.status?e.message:'Connection lost. Check the game server and try again.')
 }
 async function update(op,args){
  const seq=++revision
  reading=false;clearTimeout(timer)
  try{
   const state=await request(op,args)
   if(seq!==revision)return false
   note('');paint(state);return true
  }catch(e){if(seq===revision)fail(e);return false}
  finally{if(seq===revision)schedule()}
 }
 function paint(state){
  const lines=state.lines.filter(l=>!muted.has(l.author))
  const newest=lines.at(-1)
  if(visible())badge()
  else if(lines.some(l=>l.id>seen&&l.author!==group.member))unread(true)
  seen=Math.max(seen,newest?.id||0)
  const key=JSON.stringify([lines.map(l=>l.id),state.members,[...muted]])
  if(key===last)return
  last=key
  const roster=$('#roster')
  roster.replaceChildren()
  for(const m of state.members){
   const me=m.member===group.member,off=muted.has(m.member)
   const label=m.nickname+(me?' · you':off?' · muted':'')+(m.host?' · host':'')
   const el=button(label,()=>{
    if(off)muted.delete(m.member);else muted.add(m.member)
    paint(state)
    roster.children[state.members.indexOf(m)]?.focus()
   })
   el.disabled=me;el.classList.toggle('here',!!m.online)
   const desc=label+(m.online?' · online':' · away')+(me?'':off?' · Unmute':' · Mute')
   el.title=desc;el.setAttribute('aria-label',desc)
   roster.append(el)
  }
  const end=log.scrollHeight-log.scrollTop-log.clientHeight<50
  const focus=document.activeElement
  const old=new Map([...log.querySelectorAll('article')].map(el=>[+el.dataset.id,el]))
  for(const [id,el] of old)if(!lines.some(l=>l.id===id))el.remove()
  log.querySelector('p.empty')?.remove()
  if(!lines.length){
   const el=node('p','Send the code to a friend, then pick a spot to meet.')
   el.className='empty';log.append(el)
  }
  for(const m of lines){
   if(old.has(m.id))continue
   const row=document.createElement('article'),mine=m.author===group.member
   row.dataset.id=m.id;row.classList.toggle('mine',mine)
   row.append(node('b',mine?'You':m.nickname))
   if(mine||group.host){
    const remove=button('Remove',()=>update('remove',{id:m.id}))
    remove.className='remove';row.append(remove)
   }
   if(m.message)row.append(node('p',m.message))
   const q=loc(m.spot)
   if(q){
    row.append(node('p','Meet at '+q.name),button('Route',()=>go(q,true)),button('Go there',()=>go(q,false)))
    if(!mine)row.append(button('Reply',()=>{
     if(!line.value){line.value='I’ll meet you at '+q.name+'!';menu.value=''}
     line.focus()
    }))
   }
   const before=[...log.children].find(el=>Number(el.dataset.id)>m.id)
   log.insertBefore(row,before||null)
  }
  if(focus&&!focus.isConnected&&visible())line.focus()
  if(end||newest?.author===group.member)log.scrollTop=log.scrollHeight
  $('#chatExpiry').textContent='Until '+new Date(state.expires).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+' · Tap a name to mute'
 }
 function schedule(){
  clearTimeout(timer)
  if(group&&!document.hidden)timer=setTimeout(poll,visible()?2500:14000)
 }
 async function poll(){
  if(reading||!group||document.hidden||sending)return
  const seq=revision
  reading=true
  try{
   const state=await request('read')
   if(seq===revision){paint(state);if(status.dataset.offline){note('');delete status.dataset.offline}}
  }catch(e){if(seq===revision){fail(e);status.dataset.offline='1'}}
  finally{if(seq===revision){reading=false;schedule()}}
 }
 function open(){
  badge();clearTimeout(timer)
  if(group){poll();requestAnimationFrame(()=>log.scrollTop=log.scrollHeight)}
 }
 document.addEventListener('visibilitychange',()=>{clearTimeout(timer);if(!document.hidden)poll()})
 code.oninput=()=>$('#joinFriends').textContent=code.value.trim()?'Join group':'Start a group'
 form.onsubmit=async e=>{
  e.preventDefault();if($('#joinFriends').disabled)return
  $('#joinFriends').disabled=true
  try{
   const key=code.value.toLowerCase().replace(/[\s-]/g,'')
   const value=await request(key?'join':'create',{name:form.elements.nick.value.trim(),code:key})
   setGroup(value);form.reset();code.oninput();if(visible())line.focus()
  }catch(err){fail(err)}finally{$('#joinFriends').disabled=false}
 }
 $('#compose').onsubmit=async e=>{
  e.preventDefault()
  if(!group||sending)return
  const message=line.value.trim(),spot=menu.value
  if(!message&&!spot){note('Write a message or choose a place.');return}
  if(!attempt||message!==attempt.message||spot!==attempt.spot)attempt={message,spot,nonce:crypto.randomUUID()}
  send.disabled=sending=true
  if(await update('send',attempt)){
   if(line.value.trim()===message)line.value=''
   if(menu.value===spot)menu.value=''
   attempt=null
   if(visible())line.focus()
  }
  send.disabled=sending=false
 }
 $('#leaveGroup').onclick=async()=>{
  if(leaving||!group)return
  leaving=true
  try{
   if(group.host&&!confirm('Close the group and delete the chat for everyone?'))return
   await request(group.host?'end':'leave')
   setGroup(null)
  }catch(e){fail(e)}finally{leaving=false}
 }
 $('#copyCode').onclick=async()=>{
  try{await navigator.clipboard.writeText(group.code);note('Code copied. Share it with your friends.')}
  catch{getSelection().selectAllChildren($('#groupCode'));note('Select and copy this code.')}
 }
 try{
  const saved=JSON.parse(sessionStorage.getItem(storageKey))
  if(saved&&/^[a-f0-9]{48}$/.test(saved.token))setGroup(saved)
 }catch{}
 return {open,close:schedule}
}
