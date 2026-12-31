import {T,allowed,dist} from './geo.js'
import {walkHeight} from './pavements.js'
import {troupe} from './people.js'
import {groupChat} from './group-chat.js'
const $=s=>document.querySelector(s)
const friends=[
 {name:'Zoya',id:151,invite:'Save me a back bench? We can get Maggi after class.',stops:[['classroom','Sit in class'],['92','Maggi at Café 92'],['idc','Catch the light at IDC']]},
 {name:'Kabir',id:164,invite:'One game before chai? Loser washes the cups.',stops:[['courts','Shoot hoops'],['hostel2','Chai in H2','room'],['hostel2','Walk through the wings','hostel']]},
 {name:'Meera',id:158,invite:'Meet you at Gulloo. We’ve got just enough time to make sunset.',stops:[['gulmohar','Share a dosa','special'],['hill','Walk up Sameer Hill'],['boat','Sunset by the lake']]}
]
export function social(scene,places,stop,go,route,arrive,toast,session){
 const panel=$('#social'),key='insti.outings.1',saved={}
 let partner=null,crowd=null,point=null,travel=0,dir=0
 const group=new T.Group();scene.add(group);group.visible=false
 const get=id=>places.find(q=>q.id===id)
 const locations=['gulmohar','classroom','92','courts','pool','hill','hostel2','idc','boat','oat','civil-eng','hostel13'].map(get).filter(Boolean)
 const chat=groupChat(locations,(q,directions)=>{
  panel.close()
  if(session.current)session.end()
  if(directions)route(q);else arrive(q)
 })
 for(const f of friends){
  try{saved[f.id]=JSON.parse(localStorage.getItem(key)||'{}')?.[f.id]||0}catch{}
  if(!Number.isInteger(saved[f.id])||saved[f.id]<0||saved[f.id]>3)saved[f.id]=0
 }
 function pair(f){
  partner=f;point=null;group.visible=false
  $('#friends span').textContent=f?f.name:''
  $('#friends').classList.toggle('paired',!!f)
  $('#friends').setAttribute('aria-label','Friends and group chat'+(f?' · With '+f.name:''))
 }
 function studentList(){
  const list=$('#companions');list.replaceChildren()
  for(const f of friends){
   const row=document.createElement('section'),h=document.createElement('h3'),copy=document.createElement('p'),actions=document.createElement('footer')
   const joined=partner===f,n=saved[f.id],done=n===f.stops.length
   const [id,label,action]=f.stops[n%3]
   h.textContent=f.name+(joined?' · with you':'')
   copy.textContent=done?'“Same time tomorrow?” · Three stops together':n?'Next up · '+label+' · '+n+' of 3 together':'“'+f.invite+'”'
   function button(text,fn,primary=false){
    const b=document.createElement('button');b.textContent=text;b.onclick=fn
    if(primary)b.className='primary'
    actions.append(b)
   }
   function join(){
    pair(f);panel.close()
    if(done){saved[f.id]=0;persist()}
   }
   if(!joined)button('Walk together',()=>{pair(f);panel.close();toast(f.name+' joins you on foot or by cycle. Open Friends for plans.')},true)
   button(done?'Go again':label,()=>{join();go(get(id),action||'enter',id==='92'?'Maggi':'')},joined)
   if(joined){
    button('Route',()=>{join();route(get(id))})
    button('Say bye',()=>{pair(null);studentList()})
   }
   row.append(h,copy,actions);list.append(row)
  }
 }
 function persist(){try{localStorage.setItem(key,JSON.stringify(saved))}catch{}}
 function progress(kind){
  if(!partner)return
  const stage=partner.stops[saved[partner.id]]
  if(stage&&kind===(stage[2]==='hostel'?'hostel':stage[0])){
   saved[partner.id]++;persist()
  }
 }
 function tab(live){
  $('#livePane').hidden=!live;$('#meetPane').hidden=live
  $('#liveTab').setAttribute('aria-pressed',live);$('#meetTab').setAttribute('aria-pressed',!live)
  if(live)chat.open();else{chat.close();studentList()}
 }
 function open(live=true){
  stop();session.release();$('#things').close()
  $('#meetTab').hidden=!!session.current
  panel.showModal();panel.scrollTop=0;tab(live||!!session.current)
 }
 $('#sessionChat').onclick=()=>open()
 $('#friends').onclick=$('#openFriends').onclick=()=>open(!partner||$('#friends').classList.contains('unread'))
 $('#meetTab').onclick=()=>tab(false);$('#liveTab').onclick=()=>tab(true)
 panel.querySelector('.close').onclick=()=>panel.close()
 panel.onclose=()=>chat.close()
 function hide(){group.visible=false;point=null}
 function tick(x,z,yaw,mode,t,dt){
  if(!partner||mode>1){hide();return}
  if(!crowd)crowd=troupe(group)
  const c=Math.cos(yaw),s=Math.sin(yaw),bike=mode===1
  let goal
  const close=!bike&&innerWidth/innerHeight<.86
  for(const [side,ahead] of [[close?.60:1.17,close?3.75:2.45],[close?-.60:-1.17,close?3.75:2.45],[1.4,.6],[-1.4,.6],[0,-2]]){
   const d=bike?ahead*1.48:ahead
   const dest=[x+c*side+s*d,z+s*side-c*d]
   if(allowed(...dest,bike?.77:.41)&&Math.abs(walkHeight(...dest)-walkHeight(x,z))<1.12){goal=dest;break}
  }
  if(!goal){hide();return}
  if(!point||dist(point,goal)>9){point=goal;dir=yaw}
  const length=dist(point,goal),step=Math.min(length*(1-Math.exp(-dt*5)),dt*(bike?10:3.85))
  const dx=goal[0]-point[0],dz=goal[1]-point[1]
  let moving=step>dt*.16
  const next=point.map((v,i)=>v+(goal[i]-v)*step/Math.max(.001,length))
  if(allowed(...next)&&dist(next,[x,z])>.86){point=next;travel+=step}
  else if(dist(point,[x,z])<.94||dist(point,[x,z])>5){point=goal;moving=false}
  else moving=false
  const heading=moving?Math.atan2(dx,-dz):bike?yaw:Math.atan2(x-point[0],point[1]-z)
  dir+=Math.atan2(Math.sin(heading-dir),Math.cos(heading-dir))*(1-Math.exp(-dt*7))
  group.visible=true;group.name='Campus companion'
  crowd.begin();crowd.root(point[0],walkHeight(...point),point[1],dir)
  crowd.human(partner.id,bike?'bike':moving?'walk':'talk',t,travel,3,!moving);crowd.finish()
 }
 return {tick,hide,progress,open}
}
