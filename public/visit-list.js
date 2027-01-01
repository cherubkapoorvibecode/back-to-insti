import {quickMatches} from './sports-play.js'
import {residences} from './residences.js'
export function visitList(places,go,sports=[]){
 const $=s=>document.querySelector(s),box=$('#visitList'),list=$('#visitChoices'),q=$('#visitFilter')
 const games=quickMatches(box,list,places,go)
 let mode
 function paint(){
  const term=q.value.trim().toLowerCase()
  const playable=games(term,mode==='sports')
  list.replaceChildren()
  const options=mode==='home'?residences.map(h=>[h.slug,h.code,h.id==='Tansa'?'Tansa House':places.find(p=>p.id===h.slug).name.split(' · ')[1]||h.club,'hostel',[h.training,h.club,h.id===1?'badminton':h.id===3?'badminton volleyball':h.id===16?'carrom table tennis':''].join(' ')]):sports
  // For a shared site, rank the requested activity above a building
  // whose description only mentions it. Never mutate the original order.
  const rank=([,name,small])=>{
   const title=name.toLowerCase()
   return title===term?4:title.startsWith(term)?3:title.includes(term)?2:small.toLowerCase().includes(term)?1:0
  }
  const matches=term?options.slice().sort((a,b)=>rank(b)-rank(a)):options
  for(const [id,name,small,action,alias=''] of matches){
   const spot=places.find(p=>p.id===id)
   if(![name,small,alias,spot.name,id==='hostel4'?'H20 Hostel 20 Chellaram':''].join(' ').toLowerCase().includes(term))continue
   const btn=document.createElement('button'),label=document.createElement('small')
   btn.textContent=name
   label.textContent=mode==='sports'?(action==='view'?'Campus · ':action.startsWith('hall:')?'Tour · ':'Play · ')+small:small
   if(mode==='home'&&term&&alias.toLowerCase().includes(term)&&!small.toLowerCase().includes(term))label.textContent+=' · '+alias.trim()
   btn.append(label)
   btn.dataset.visit=id;btn.dataset.action=action
   btn.onclick=()=>{box.close();go(spot,action)}
   list.append(btn)
  }
  if(!list.children.length&&!playable)list.textContent='No matches. Try another name.'
 }
 const open=id=>{
  mode=id;$('#things').close();q.value=''
  $('#visitName').textContent=id==='home'?'Hostel walks':'Sport at insti'
  q.placeholder=id==='home'?'Find H2, Phoenix, Tansa…':'Find a court, gym or ground…'
  paint();box.showModal();box.scrollTop=0
 }
 q.oninput=paint
 $('#visitHomes').onclick=()=>open('home')
 $('#visitSports').onclick=()=>open('sports')
 box.querySelector('.close').onclick=()=>box.close()
 box.onclose=()=>{if(!$('#session').hidden)return;$('#explore').focus({preventScroll:true})}
}
