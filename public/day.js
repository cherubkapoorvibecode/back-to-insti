// The optional path and personal best are stored in this browser only.
const $=s=>document.querySelector(s)
// One ordered set of stops for the path, suggestions and Things to do.
export const journey=[
 {id:'gulmohar',pic:'table',label:'Chai & dosa at Gulmohar',verb:'Sit down',kind:'special',action:'Sit down for chai & dosa'},
 {id:'classroom',pic:'classroom',label:'Take a seat in class',verb:'Enter class'},
 {id:'92',pic:'92',label:'Maggi at Café 92',verb:'Pick a bowl',filter:'Maggi',action:'Pick a bowl of Maggi'},
 {id:'pool',pic:'pool',label:'Swim a length',verb:'Go swimming'},
 {id:'hill',pic:'hill',label:'Visit Sameer Hill',verb:'Start walk',action:'Walk with the leopard'},
 {id:'hostel2',pic:'h2-chai',label:'Chai with friends at H2',verb:'Hang out',kind:'room',title:'H2 · The Wild Ones',action:'Gup over chai'},
 {id:'idc',pic:'idc',label:'Visit IDC terrace',verb:'Go up',action:'Go to the terrace'},
 {id:'boat',pic:'boat',label:'Sunset at the Boat House',verb:'Watch sunset',action:'Watch the sunset'}
]
export function dayPlan(places,go,ride,stop,onMap,routeTo){
 const stops=journey.map(q=>({...q,place:places.find(p=>p.id===q.id)}))
 const pad=$('#dayPlan'),card=$('#invite'),list=$('#dayStops'),open=$('#openPlan'),quick=$('#skipRide'),second=$('#takeRide')
 // The original pool flag meant at least one metre. It cannot prove a length.
 // Leave that record intact and preserve the other visits on migration.
 const key='powai.day.2'
 let saved=[],best=0,legacyPool=false,cursor=0
 try{
  const record=JSON.parse(localStorage.getItem(key)||'null')
  if(record&&Array.isArray(record.stops)){
   saved=record.stops
   cursor=Math.max(0,stops.findIndex(q=>q.id===record.resume))
   best=Number.isInteger(record.best)&&record.best>=0&&record.best<=50?record.best:0
   legacyPool=record.legacyPool===true&&best===0
  }else{
   const old=JSON.parse(localStorage.getItem('powai.day.1')||'[]')
   if(Array.isArray(old)){saved=old;legacyPool=old.includes('pool')}
  }
 }catch{}
 // Keep a previous basketball visit in the save, outside the eight current stops.
 let previousCourt=saved.includes('courts')
 // Preserve the old generic hostel3 flag without claiming a previous H2 visit.
 let earlierGup=saved.includes('hostel3')&&!saved.includes('hostel2')
 const seen=new Set(stops.filter(q=>q.id==='pool'?best===50:saved.includes(q.id)||(q.id==='hostel2'&&earlierGup)).map(q=>q.id))
 function save(){
  const visits=[...seen].map(id=>earlierGup&&id==='hostel2'?'hostel3':id)
  if(previousCourt)visits.push('courts')
  try{localStorage.setItem(key,JSON.stringify({stops:visits,best,legacyPool,resume:stops[cursor].id}))}catch{}
 }
 function swim(metres){
  if(!Number.isInteger(metres)||metres>50||metres<=best)return
  best=metres;legacyPool=false
  if(best===50)mark('pool')
  else {save();paint()}
 }
 let next,collapsed=false,active='',byGate=true,near=false,along=null,current=null
 const asset=q=>'./references/walk-'+q.pic+'.jpg'
 const button=(name,fn)=>{const b=document.createElement('button');b.textContent=name;b.onclick=fn;return b}
 // Skipping rotates the suggestion without adding a visit. After sunset,
 // wrap to any earlier stops that the player left for later.
 function recommend(){
  for(let i=0;i<stops.length;i++){
   const q=stops[(cursor+i)%stops.length]
   if(!seen.has(q.id))return q
  }
 }
 function leaveActivity(){
  if(!$('#session').hidden)$('#gameExit').click()
 }
 function visit(q){
  if(pad.open)pad.close()
  if(!q){show();return}
  leaveActivity()
  collapsed=false
  go(q.place,q.kind||'enter',q.filter||'')
  if(q.id==='idc'&&$('#gameExtra').textContent==='Evening')$('#gameExtra').click()
  if(q.kind==='room'&&$('#gamePlay').textContent==='Share chai')$('#gamePlay').click()
 }
 function paint(){
  const complete=seen.size===stops.length
  next=recommend()
  current=along||next
  const count=seen.size+' / '+stops.length
  $('#dayCount').textContent=count+' visited'
  $('#dayCaption').textContent=along?'On the way':complete?'Day complete':near?'You’re here':seen.size||cursor?'Up next':'Start here'
  $('#openPlan span').textContent=count
  open.setAttribute('aria-label','All stops · Open your campus path · '+count+' visited')
  $('#dayName').textContent=current?.label||'A day well spent'
  if(current?.id==='pool'&&best>0&&best<50&&!along)$('#dayCaption').textContent='Best '+best+'/50 m'
  card.classList.toggle('record',current?.id==='pool'&&best>0&&best<50&&!along)
  card.style.setProperty('--progress',100*seen.size/stops.length+'%')
  open.setAttribute('aria-label',$('#dayName').textContent+' · '+count+' · See all stops and nearby ideas')
  quick.textContent=current?near?current.verb:'Jump in':'Revisit'
  second.hidden=!current
  $('#skipStop').hidden=complete||(!seen.has(current.id)&&seen.size===stops.length-1)
  second.innerHTML=along||near?'<svg><use href="#mapicon"/></svg> Map':'<svg><use href="#arrow"/></svg> Route'
  second.onclick=()=>along||near?onMap(current.place):routeTo(current.place)
  $('#rideOption').hidden=!byGate
  $('#daySmall').textContent=complete?'✓ All stops':next.label+'  ›'
  $('#daySmall').setAttribute('aria-label','Open campus day · '+(next?.label||'All stops visited'))
  $('#sessionDay').textContent=next?'Route · '+next.label+'  ›':''
  $('#sessionPlan').textContent=complete?'✓ All stops visited':'All stops'
  $('#dayFill').style.width=100*seen.size/stops.length+'%'
  card.classList.toggle('folded',collapsed)
  $('#resetDay').hidden=!seen.size&&!cursor&&!best
 }
 function show(){
  stop();list.replaceChildren()
  for(const [i,q] of stops.entries()){
   const row=document.createElement('li'),done=seen.has(q.id)
   const play=button('',()=>visit(q))
   play.className='playStop';play.dataset.stop=q.id
   const num=document.createElement('b'),im=new Image(),copy=document.createElement('span'),name=document.createElement('strong'),place=document.createElement('small')
   num.textContent=done?'✓':String(i+1);im.src=asset(q);im.alt=''
   name.textContent=q.label
   place.textContent=(done?'Visited · ':q===next?'Up next · ':'')+q.place.name
   if(q.id==='hostel2'&&earlierGup){
    name.textContent='Gup with friends'
    place.textContent='Earlier hangout · Replay at H2'
   }
   if(q.id==='pool'){
    if(done)place.textContent='50 m complete · New Swimming Pool'
    else if(best)place.textContent='Best '+best+' of 50 m · Try again'
    else if(legacyPool)place.textContent='Earlier visit · Distance unknown'
   }
   copy.append(name,place);play.append(num,im,copy)
   play.setAttribute('aria-label',name.textContent+(done?' · visited':''))
   const map=button('Route',()=>{pad.close();leaveActivity();collapsed=false;routeTo(q.place);paint()})
   map.setAttribute('aria-label','Route · '+q.label)
   if(done)row.className='visited'
   if(q===next)row.className='suggested'
   row.append(play,map);list.append(row)
  }
  pad.showModal();pad.scrollTop=0
  $('#dayPlan .close').focus({preventScroll:true})
 }
 function mark(id){
  if(id==='hostel2'&&earlierGup){earlierGup=false;save();return}
  if(id==='pool'&&best!==50)return
  if(!id||seen.has(id))return
  const i=stops.findIndex(q=>q.id===id)
  if(i<0)return
  seen.add(id)
  cursor=(i+1)%stops.length
  save()
  collapsed=false;paint()
 }
 $('#dayPlan .close').onclick=()=>pad.close()
 pad.onclick=e=>{if(e.target===pad){const r=pad.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)pad.close()}}
 $('#resetDay').onclick=()=>{
  pad.close();leaveActivity()
  seen.clear();cursor=0;best=0;legacyPool=earlierGup=previousCourt=collapsed=false
  save();routeTo(null);paint()
 }
 $('#sessionPlan').onclick=$('#daySmall').onclick=open.onclick=show
 $('#dayList').onclick=()=>{$('#things').close();show()}
 $('#dismiss').onclick=()=>{collapsed=true;paint()}
 $('#sessionDay').onclick=()=>{if(!next){show();return}leaveActivity();routeTo(next.place)}
 $('#skipStop').onclick=()=>{
  if(!current)return
  cursor=(stops.indexOf(current)+1)%stops.length
  along=null;near=false;save();paint()
  routeTo(null)
 }
 quick.onclick=()=>visit(current)
 $('#gateRide').onclick=()=>{if(pad.open)pad.close();leaveActivity();ride(false)}
 $('#arriveNow').onclick=()=>visit(stops.find(q=>q.id==='gulmohar'))
 paint()
 return {
  get complete(){return seen.size===stops.length},
  get destination(){return collapsed?null:next?.place},
  get open(){return pad.open},
  mark,swim,
  update(id,trip,nearGate,routing,pos){
   if(active!==id){active=id;mark(id)}
   const path=routing&&stops.find(q=>q.place===routing)||null
   const point=(path||next)?.place.p
   const arrived=!!point&&Math.hypot(pos[0]-point[0],pos[1]-point[1])<10
   if(byGate!==nearGate||path!==along||near!==arrived){byGate=nearGate;along=path;near=arrived;paint()}
   const hide=!!trip||!!routing&&!path
   if(card.hidden!==hide)card.hidden=hide
  }
 }
}
