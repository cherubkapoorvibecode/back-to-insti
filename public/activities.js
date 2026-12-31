import {sportChoices} from './facilities.js'
import {visitList} from './visit-list.js'
// All cards use captures of this local scene. Menu facts stay with the place
// records so the map, counter and directory share one source of truth.
import {journey} from './day.js?v=10'
import {T,alt} from './geo.js'
const $=s=>document.querySelector(s)
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'')
export function activities(places,stop,go,startRide,directions){
 visitList(places,go,sportChoices)
 const dialog=$('#things'),all=$('#cafes'),picks=$('#activities'),spots=$('#spots'),query=$('#foodSearch')
 const foods=places.filter(q=>q.items?.length),get=id=>places.find(p=>p.id===id)
 const close=fn=>()=>{dialog.close();fn()}
 const control=(tag,label,fn)=>{
  const el=document.createElement(tag);el.textContent=label
  if(fn)el.onclick=close(fn)
  return el
 }
 for(const q of [
  {id:'gate',pic:'avenue',title:'From Main Gate',action:'Ride to Gulmohar'},
  ...journey,
  {id:'hostel2',kind:'hostel',pic:'h2-room',title:'H2 · The Wild Ones',action:'Explore H2 rooms, mess and courtyard'},
  {id:'boat',kind:'crocodile',pic:'crocodile',title:'Powai Lake',action:'Ride a crocodile'},
  {id:'hostel13',kind:'bridge',pic:'bridge',title:'H13 · House of Titans',action:'Look out from the sky bridge'},
  {id:'courts',pic:'courts',title:'Basketball courts',action:'Shoot hoops'},
  {id:'civil-eng',pic:'civil',title:'Civil Engineering',action:'Go to the terrace'},
  {id:'chai',pic:'chai',action:'Stop for chai'},
  {id:'oat',pic:'oat',title:'Open Air Theatre',action:'Catch a PAF rehearsal'},
  {id:'gymkhana',pic:'gymkhana',title:'Gymkhana grounds',action:'Walk the grass track'},
  {id:'hostel14',pic:'western',title:'Hostels 12–14',action:'Visit the western loop'}
 ]){
  const place=get(q.id)
  const card=control('button','',()=>q.id==='gate'?startRide(true):go(place,q.kind||'enter',q.filter||''))
  const image=new Image()
  image.src='references/walk-'+q.pic+'.jpg';image.alt=''
  card.dataset.place=['bridge','crocodile','hostel'].includes(q.kind)?q.kind:q.id
  card.append(image,control('small',q.title||place.name),control('strong',q.action||q.label))
  picks.append(card)
 }
 const menus=$('#kitchens'),tab=$('#picks')
 menus.textContent+=' · '+foods.length
 function change(show){
  tab.setAttribute('aria-pressed',!show);menus.setAttribute('aria-pressed',show)
  all.hidden=!show;picks.hidden=show
  if(show){query.value='';filter()}
  dialog.scrollTop=0
 }
 menus.onclick=()=>change(true);tab.onclick=()=>change(false)
 function filter(){
  const term=clean(query.value.trim())
  spots.replaceChildren()
  for(const q of foods){
   const hit=!!term&&q.items.find(s=>clean(s).includes(term))
   if(!hit&&!clean(q.name+' '+q.alias).includes(term))continue
   const row=document.createElement('div'),label=document.createElement('span')
   const detail=hit||(q.menu?q.items.length+' menu items':'Sample · '+q.items.slice(0,2).join(', '))
   label.append(control('strong',q.name),control('small',detail))
   const way=control('button','Route',()=>directions(q))
   way.setAttribute('aria-label','Route to '+q.name)
   const open=control('button','Order',()=>go(q,'enter',hit?query.value:''))
   open.setAttribute('aria-label','Order at '+q.name)
   row.dataset.id=q.id;row.append(label,way,open);spots.append(row)
  }
  if(!spots.children.length)spots.append(control('p','No matches. Try another place or dish.'))
  spots.scrollTop=0
 }
 query.oninput=filter
 $('#explore').onclick=()=>{stop();change(false);dialog.showModal()}
 dialog.querySelector('.close').onclick=()=>dialog.close()
 const point=new T.Vector3(),marker=$('#pin')
 let pin=null
 marker.onclick=()=>{if(pin)go(pin,'enter')}
 function update(camera,x,z,canOrder){
  let best=Infinity,candidate=null,U,V
  if(canOrder)for(const q of foods){
   let [a,b]=q.id==='gulmohar'?[34.2,216.1]:q.p
   const d=Math.hypot(a-x,b-z)
   if(d<4||d>60||d>=best)continue
   point.set(a,alt(a,b)+2.55,b).project(camera)
   const u=(1+point.x)*innerWidth/2,v=(1-point.y)*innerHeight/2
   if(point.z>1||point.z<0||u<97||u>innerWidth-97||v<148||v>innerHeight-145)continue
   best=d;candidate=q;U=u;V=v
  }
  marker.hidden=!candidate;pin=candidate
  if(!candidate)return
  marker.style.left=U+'px';marker.style.top=V+'px'
  const text=candidate.name.replace(' Garden Café','')+' · '+Math.round(best)+' m'
  if(marker.lastElementChild.textContent!==text)marker.lastElementChild.textContent=text
 }
 return {dialog,update,foods}
}
