import {families,classes,roomOf} from './teaching.js'
const $=s=>document.querySelector(s)
const tag=(el,text)=>{const n=document.createElement(el);n.textContent=text;return n}
function action(label,fn){
 const b=tag('button',label);b.onclick=fn;return b
}
export function discover(places,stop,pos,enter,route,session,social){
 const dialog=$('#buildings'),blocks=$('#blockChoices')
 const get=id=>places.find(q=>q.id===id)
 const byName=name=>places.find(q=>q.name===name)
 const distance=q=>Math.hypot(q.p[0]-pos()[0],q.p[1]-pos()[1])
 const launchRoom=code=>{
  const room=roomOf(code)
  if(!room)return
  const door={...byName(room.place),room}
  // The L3 footprint is east of the shared approach. Face it on exit.
  if(room.type==='LA')door.yaw=Math.atan2(262-door.p[0],door.p[1]-132)
  enter(door,'lesson')
 }
 for(const r of classes)byName(r.place).alias+=' '+r.code+' '+r.code.replace(r.type,r.type+' ')
 const leave=()=>{
  $('#dayPlan').close();$('#things').close();dialog.close()
  if(session.current)session.end()
 }
 function open(title,copy){
  stop();$('#things').close();blocks.replaceChildren()
  $('#blockTitle').textContent=title;$('#blockIntro').textContent=copy
  dialog.showModal();dialog.scrollTop=0
 }
 function teaching(){
  open('Find a classroom','Choose a room to sit in. Layouts follow hall photos. Exact rows and fittings are estimates.')
  for(const [type,desc] of families){
   const section=tag('section',''),rooms=classes.filter(r=>r.type===type)
   section.append(tag('h3',desc),tag('small',type==='IC'?'Capacity varies by source · approximate':rooms[0].capacity+' seats · '+(type==='LT'?'Flat floor':'Tiered seating')))
   for(const r of rooms){
    const b=action(r.code,()=>{leave();launchRoom(r.code)})
    b.dataset.room=r.code;b.classList.toggle('current',session.current?.room===r.code)
    b.title=(r.floor?'Floor '+r.floor:'Ground floor')+' · '+r.capacity+' seats'
    b.setAttribute('aria-label',r.code+' · '+b.title)
    section.append(b)
   }
   blocks.append(section)
  }
  source()
 }
 function source(){
  const a=tag('a','Sources and limits ↗')
  a.href='./campus-notes.html';a.target='_blank';a.rel='noopener'
  blocks.append(a)
 }
 function housing(){
  open('Campus housing','Walk the public approaches. Names and outlines follow the campus map. Façades and heights are estimates.')
  for(const q of places.filter(q=>q.housing).sort((a,b)=>distance(a)-distance(b))){
   const section=tag('section','')
   section.append(tag('h3',q.name),tag('small',q.note),
    action('Route',()=>{leave();route(q)}),action('Go there',()=>{leave();enter(q,'view')}))
   section.dataset.address=q.id;blocks.append(section)
  }
  source()
 }
 $('#homesList').onclick=housing
 $('#classList').onclick=teaching
 dialog.querySelector('.close').onclick=()=>dialog.close()
 function ideas(){
  const picks=$('#nearIdeas')
  picks.replaceChildren()
  const nearestHostel=places.filter(q=>q.hostel).sort((a,b)=>distance(a)-distance(b))[0]
  const candidates=[
   ...((nearestHostel&&distance(nearestHostel)<75)?[[nearestHostel.id,'Explore '+nearestHostel.name.split(' · ')[0],'hostel']]:[]),
   ['courts','Shoot hoops'],['hostel2','H2 courtyard','hostel'],['hostel13','Sky bridge','bridge'],['boat','Crocodile ride','crocodile'],
   ['oat','PAF at the OAT','view'],['civil-eng','Civil terrace'],['chai','Chai break'],['pool','Go swimming'],
   ['idc','IDC terrace'],['hill','Sameer Hill'],['hostel14','H14 mess','hostel'],['classroom','Pick a classroom','choose'],
   ['gulmohar','Dosa at Gulloo','special'],['92','Café 92'],['himadri','Housing walks','housing']
  ].filter(([id],i,all)=>get(id)&&id!==session.current?.place?.id&&i===all.findIndex(a=>a[0]===id))
  candidates.sort((a,b)=>distance(get(a[0]))-distance(get(b[0])))
  const gate=distance(places[3])<65
  if(gate){
   picks.append(action('Shoot hoops',()=>{leave();enter(get('courts'),'enter')}),action('Walk through H2',()=>{leave();enter(get('hostel2'),'hostel')}))
  }
  for(const [id,text,act] of candidates.slice(0,gate?0:2)){
   picks.append(action(text,()=>{leave();if(act==='choose')teaching();else if(act==='housing')housing();else enter(get(id),act||'enter')}))
  }
  picks.append(action('Meet friends',()=>{leave();social.open(false)}),action('All activities',()=>{leave();$('#explore').click()}))
 }
 new MutationObserver(()=>{if($('#dayPlan').open)ideas()}).observe($('#dayPlan'),{attributes:true,attributeFilter:['open']})
 return {teaching,launchRoom,housing}
}
