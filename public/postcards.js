import {weather,setWeather} from './monsoon.js'

const $=s=>document.querySelector(s)
const $$=s=>[...document.querySelectorAll(s)]
const stops=[
 ['bridge','Between the wings','Go up to the sky bridge at H13.',s=>s.type==='bridge'],
 ['viking','Vikings','Find the Hostel 6 sign.','hostel6'],
 ['letter','Wish you were here','Stand beside the red postbox just outside H2.',s=>!s.type&&!s.mode&&Math.hypot(s.x+264.4,s.z+448.5)<3.6],
 ['drenched','The first downpour','Go for a cycle ride in the monsoon.',s=>s.wet&&s.mode===1],
 ['cutting','Baarish aur chai','Carry a hot chai out into the rain.',s=>s.wet&&/\bchai\b|\btea\b/i.test(s.dish)],
 ['nightbus','Last Tum-Tum home','Catch a Tum-Tum at golden hour.',s=>s.gold&&s.mode===3],
 ['fare','Meter down','Take an auto through campus.',s=>s.mode===2],
 ['pedal','Two wheels, no timetable','Get on a cycle.',s=>s.mode===1],
 ['window','Window seat','Board the Tum-Tum.',s=>s.mode===3],
 ['rain','The smell of wet earth','Walk through the monsoon.',s=>s.wet&&!s.type&&!s.mode&&!s.sitting],
 ['carrom','Winner buys chai','Pocket a coin in a hostel carrom match. Then return to your friends.',s=>s.type==='room'&&s.game.carromBest>0],
 ['wild','The Wild Ones','Share chai with your friends at H2.',s=>s.type==='room'&&s.game.hostelId==='hostel2'&&s.game.visited],
 ['neighbour','Wrong wing, right people','Share chai in another hostel.',s=>s.type==='room'&&s.game.hostelId!=='hostel2'&&s.game.visited],
 ['front','Surprise quiz','Stand where the professor stands.',s=>s.type==='classroom'&&s.game.lectern],
 ['angle','The perfect arc','Find the longest throw in class.',s=>s.type==='classroom'&&s.game.arc],
 ['bench','Proxy, please','Go to the very back of the lecture hall.',s=>s.type==='classroom'&&s.game.back],
 ['clean','Nothing but net','Make a basket.',s=>s.type==='courts'&&s.game.baskets>0],
 ['halfway','Deep breath','Swim past halfway.',s=>s.type==='pool'&&s.game.distance>=25],
 ['summit','Above Powai','Make it to the lookout.',s=>s.type==='hill'&&s.game.summit],
 ['trail','Paw prints','Take the trail on Sameer Hill.',s=>s.type==='hill'&&!s.game.summit],
 ['detour','A different kind of auto','Ride a crocodile and try the side view.',s=>s.type==='crocodile'&&s.game.side],
 ['ride','The lake is lava','Leave the Boat House on a crocodile.',s=>s.type==='crocodile'],
 ['light','The last bit of light','Watch the sun go down from IDC.',s=>s.type==='idc'&&(s.game.dusk>.5||s.gold)&&!s.wet],
 ['sketch','A change of perspective','Try a second view from IDC.',s=>s.type==='idc'&&s.game.view>0],
 ['civil','On top of Civil','Head up to Civil terrace.',s=>s.type==='civil-eng'],
 ['friends','Make that two','Keep the conversation going over a meal at Gulmohar.',s=>s.talk>=2&&s.table],
 ['dosa','No rush at Gulloo','Sit down for a meal at Gulmohar.',s=>s.table],
 ['tagda','The H2 order','Get a Paneer Tagda Frankie to go.',s=>/paneer tagda frankie/i.test(s.dish)],
 ['two','Two minutes, allegedly','Order Maggi at Café 92.',s=>s.counter==='92'&&/\bmaggi\b/i.test(s.dish)],
 ['coffee','One more before class','Pick up a coffee to go.',s=>/coffee|espresso|americano|latte|cappuccino/i.test(s.dish)],
 ['end','Stay till the sky turns pink','Sit down for sunset at the Boat House.',s=>s.lake&&!s.wet],
 ['gate','Back through the gates','Stand at the Main Gate.','Main Gate'],
 ['cap','The day we graduated','Look up at Convocation Hall.','Convocation Hall'],
 ['books','All nighter','Stop at the Central Library.','Central Library'],
 ['forever','See you at infinity','Find Infinity Corridor.','Infinity Corridor'],
 ['grid','The iconic screen','Walk up to the Main Building lawns.','Main Building'],
 ['sports','Before the floodlights','Head to Gymkhana Grounds.','Gymkhana Grounds']
]
// Store each full-resolution postcard on this device only. An unavailable
// database still lets the player download a card and keep a session album.
function albumStore(items){
 let db
 const ready=new Promise(resolve=>{
  try{
   const req=indexedDB.open('insti-postcards',1)
   req.onupgradeneeded=()=>req.result.createObjectStore('prints')
   req.onerror=req.onblocked=()=>resolve()
   req.onsuccess=()=>{
    db=req.result
    const read=db.transaction('prints').objectStore('prints').getAll()
    read.onsuccess=()=>{for(const x of read.result)if(!items.has(x.id)&&stops.some(s=>s[0]===x.id))items.set(x.id,x);resolve()}
    read.onerror=()=>resolve()
   }
  }catch{resolve()}
 })
 return {ready,async save(item){
  await ready
  return new Promise(resolve=>{
   try{
    const tx=db.transaction('prints','readwrite')
    tx.oncomplete=()=>resolve(true)
    tx.onerror=tx.onabort=()=>resolve(false)
    tx.objectStore('prints').put(item,item.id)
   }catch{resolve(false)}
  })
 }}
}
function print(gl,title,location){
 const c=document.createElement('canvas'),w=gl.width,h=gl.height
 const k=Math.max(w/1080,h/1740,.45)
 c.width=w+Math.round(52*k);c.height=h+Math.round(235*k)
 const ctx=c.getContext('2d'),W=c.width/k,y=h/k+26
 ctx.fillStyle='#fffbef';ctx.fillRect(0,0,c.width,c.height)
 ctx.drawImage(gl,Math.round(k*26),Math.round(k*26))
 ctx.scale(k,k)
 ctx.fillStyle='#174534'
 ctx.font='italic bold 55px Georgia, serif';ctx.fillText(title,32,y+74,W-185)
 ctx.font='500 27px sans-serif';ctx.fillText(location,34,y+118,W-190)
 ctx.strokeStyle='#d3ceba';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(32,y+145);ctx.lineTo(W-32,y+145);ctx.stroke()
 ctx.fillStyle='#536657';ctx.font='20px sans-serif'
 ctx.fillText('iitbombay.cherubkapoor.com',34,y+181,W*.43)
 ctx.textAlign='right';ctx.fillText('© OpenStreetMap contributors',W-32,y+181,W*.43)
 ctx.translate(W-95,y+75);ctx.rotate(-.11)
 ctx.fillStyle='#ffc059';ctx.beginPath();ctx.arc(0,0,53,0,Math.PI*2);ctx.fill()
 ctx.fillStyle='#144434';ctx.textAlign='center';ctx.font='bold 21px Georgia'
 ctx.fillText('back to',0,-5);ctx.font='italic bold 31px Georgia';ctx.fillText('insti',0,22)
 return c.toDataURL('image/jpeg',.94)
}
export function postcards(gl,places,state,stop){
 const dialog=$('#postcards'),book=$('#stampBook'),paper=$('#print'),grid=$('#stampGrid')
 const items=new Map(),db=albumStore(items)
 const triggers=$$('.takePicture')
 const choose=stops.map(([id,title,hint,when])=>{
  if(typeof when==='function')return when
  const q=places.find(q=>q.id===when||q.name===when)
  return s=>!!q&&!s.type&&!s.mode&&Math.hypot(q.p[0]-s.x,q.p[1]-s.z)<22
 })
 let pending=false,last=0,fresh=false
 function count(){
  $('#stampCount').textContent=items.size+' / '+stops.length
  $('#bookCount').textContent=items.size+' of '+stops.length+' moments found'
 }
 function show(){
  if(!dialog.open){stop();dialog.showModal()}
  dialog.scrollTop=0
  dialog.querySelector('.close').focus({preventScroll:true})
 }
 function gallery(){
  book.hidden=false;paper.hidden=true
  grid.replaceChildren()
  count()
  for(const [id,title,hint] of stops){
   const item=items.get(id)
   const card=document.createElement(item?'button':'div')
   const label=document.createElement('span')
   if(item){
    const picture=new Image()
    picture.src=item.src;picture.alt=''
    label.textContent=title
    card.append(picture)
    card.onclick=()=>preview(item,'From your album')
   }else{
    const num=document.createElement('strong')
    num.textContent=String(grid.childElementCount+1).padStart(2,'0')
    card.append(num)
    label.textContent=hint
   }
   card.append(label);grid.append(card)
  }
  show()
 }
 // Lettering is drawn onto a copy. The browser album retains the first print.
 let original=null
 const form=$('#personalise'),caption=$('#caption')
 $('#signCard').onclick=()=>{
  form.hidden=!form.hidden
  if(!form.hidden)caption.focus()
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  const item=original,note=caption.value.trim()
  const picture=new Image()
  picture.src=item.src
  await picture.decode()
  if(original!==item||!dialog.open)return
  let src=item.src
  if(note){
   const c=document.createElement('canvas')
   c.width=picture.naturalWidth;c.height=picture.naturalHeight
   const ctx=c.getContext('2d')
   ctx.drawImage(picture,0,0)
   const k=Math.max(c.width/1132,c.height/1975,.45)
   ctx.scale(k,k)
   const w=c.width/k-185,y=c.height/k-209
   ctx.fillStyle='#fffbef';ctx.fillRect(14,y+5,w+4,86)
   ctx.fillStyle='#174534'
   let size=51
   do{ctx.font='italic bold '+size+'px Georgia, serif';size--}while(ctx.measureText(note).width>w&&size>23)
   ctx.fillText(note,32,y+72,w-4)
   src=c.toDataURL('image/jpeg',.95)
  }
  form.hidden=true
  $('#print img').src=src;$('#saveCard').href=src
  $('#signCard').textContent=note?'Edit note':'Add a note'
  $('#saveCard').focus()
 }
 function preview(item,message){
  original=item;form.hidden=true;caption.value='';$('#signCard').textContent='Add a note'
  book.hidden=true;paper.hidden=false
  $('#printStatus').textContent=message
  const img=$('#print img')
  img.src=item.src;img.alt=item.title
  const link=$('#saveCard')
  link.href=item.src;link.download='back-to-insti-'+(item.id||'postcard')+'.jpg'
  show()
 }
 db.ready.then(()=>{count();if(dialog.open&&!book.hidden)gallery()})
 function snap(){if(!document.querySelector('dialog[open]'))pending=true}
 $('#openAlbum').onclick=()=>{$('#things').close();gallery()}
 $('#allCards').onclick=gallery
 dialog.querySelector('.close').onclick=()=>dialog.close()
 $('#resumeDay').onclick=()=>dialog.close()
 dialog.onclose=()=>{original=null;caption.value='';$('#print img').removeAttribute('src');$('#saveCard').removeAttribute('href')}
 for(const b of triggers)b.onclick=snap
 for(const b of $$('[data-sky]'))b.onclick=()=>{
  setWeather(b.dataset.sky)
  const url=new URL(location.href)
  url.searchParams.set('sky',b.dataset.sky)
  history.replaceState(history.state,'',url)
  $('#things').close()
 }
 function frame(t){
  if(!pending&&t-last<225)return
  last=t
  const s=state()
  s.wet=weather.wet.value>.7;s.gold=weather.preset==='gold'
  const discovered=stops.find((a,i)=>!items.has(a[0])&&choose[i](s))
  if(!!discovered!==fresh){
   fresh=!!discovered
   triggers.forEach(b=>{
    b.classList.toggle('spark',fresh)
    b.title=fresh?'Capture a hidden moment (C)':'Take a postcard (C)'
   })
  }
  if(!pending)return
  pending=false
  const [id,title]=discovered||stops.find((a,i)=>choose[i](s))||['','A day at insti']
  const item={id,title,src:print(gl,title,s.where)}
  preview(item,discovered?'New moment found!':id?'Another take · First photo kept':'Your postcard')
  if(discovered){
   items.set(id,item);count();last=-Infinity
   db.save(item).then(ok=>{
    if(!ok&&$('#print img').src===item.src)$('#printStatus').textContent='Session only · Download to keep'
   })
  }
 }
 return {frame,snap,get open(){return dialog.open}}
}
