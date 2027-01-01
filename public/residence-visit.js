import {PI,cos,sin,db} from './geo.js'
import {residence} from './residences.js'
import {kit} from './h2-kit.js'
import {section} from './section-plan.js'
import {rise} from './h2-layout.js'
import {buildHome,surroundings} from './residence-scene.js'
import {guideMatches} from './sports-play.js'
import {interior} from './interior.js'

function footprint(h,box,el){
 const paths=h.ways.map(id=>db.b.find(b=>b[0]===id)[2])
 const xs=paths.flat().map(p=>p[0]),ys=paths.flat().map(p=>p[1])
 const left=Math.min(...xs),top=Math.min(...ys)
 const c=el('canvas',null,box);c.width=212;c.height=208
 c.setAttribute('aria-label',h.code+' site outline, north up · OpenStreetMap contributors')
 c.role='img'
 const g=c.getContext('2d'),s=184/Math.max(Math.max(...xs)-left,Math.max(...ys)-top)
 g.fillStyle='#28574b';g.strokeStyle='#0a302b';g.lineWidth=2
 for(const p of paths){
  g.beginPath()
  for(const [x,y] of p)g.lineTo(14+s*(x-left),12+s*(y-top))
  g.closePath();g.fill();g.stroke()
 }
}
const label=f=>f<0?'Basement':f?'Floor '+f:'Ground floor'
export function residenceVisit(ui,place,resume,visit){
 const h=residence(place.id),k=kit(),{crowd,local}=k,around=surroundings(h,section(h,[],true)),L=section(h,around.inCourt)
 const {world,front,yard,back,rows,nodes,basement}=L
 buildHome(k,h,L,around)
 let exchange=0
 const lounge=/Library|Study|Reading/.test(h.club),night=h.club==='Night canteen'
 const upper=h.floors-1,cast=(Number(h.id)||22)*4
 const point=(id,p,f=Math.max(0,p.floor))=>{
  const nearest=nodes.reduce((best,z)=>Math.abs(z+1-p.z)<Math.abs(best+1-p.z)?z:best,0)
  const i=nodes.indexOf(nearest)
  const options=rows.filter(r=>r.levels>f)
  const row=options.reduce((a,r)=>Math.hypot(r.aisle-p.z,r.bays[1].x-p.x)<Math.hypot(a.aisle-p.z,a.bays[1].x-p.x)?r:a)
  const bay=row.bays[1]
  const near=p.patch.row||row
  const target={
   entry:front,yard,room:[bay.x,row.wall+1.18,f,PI,-.23],
   gallery:[near.bays[1].x,near.aisle,f,near.side*PI/2,-.067],
   floor:[2.16,nearest+1,f,options.some(r=>r.index===i&&r.side===1)?PI/2:-PI/2,-.067],
   friends:[rows[1].bays[3].x,1,f,PI,-.12],
   billiards:[-24.67,back-3.68,0,0,-.295],bars:[-31,back-3.35,0,-.24,-.08],training:[-17.56,back-2.32,0,0,h.id===7?.055:-.106],club:h.id===16?[-8.86,back-6.12,0,-1.36,-.321]:[-8,back-4.73,0,0,-.098],
   tt:[-8.41,back-5.91,0,1.31,-.248],
   meal:[12,back-3.58,basement,1.17,-.256],terrace:[12,back-5,1,2.41,.04]
  }
  if(id==='floor'&&!options.some(r=>r.index===i))return [2.16,1,f,PI/2,-.06]
  if(id.startsWith('wing')){const r=options.find(r=>r.index===Number(id.slice(4))&&r.side===1)||options.find(r=>r.index===Number(id.slice(4)))
   return [r.bays[1].x,r.aisle,f,r.side*PI/2,-.04]}
  return target[id]
 }
 const titles={entry:'Entrance',yard:'Courtyard',room:'Explore a room',gallery:'Gallery',friends:'Friends',meal:h.dining,club:h.club,tt:'Table tennis table',training:h.training,billiards:'Pool room',bars:'Open gym',terrace:'Terrace'}
 const guide=(api,id,f)=>api.go(point(id,api.point(),f),titles[id]||label(f))
 const friends=p=>Math.abs(p.x-rows[1].bays[3].x)<.82&&Math.abs(p.z-1)<.72&&p.floor>=0
 const hint=matchMedia('(pointer:coarse)').matches?'Drag to turn · Hold to walk':'WASD to walk · Drag or use arrows to turn'
 const secondary=p=>p.seated?'Talk':friends(p)?'Join friends':p.patch.bay?'Step outside':
  [h.training,'Pool room','Open gym'].includes(p.placeName)?'Return':p.placeName===h.dining?'Sit down':p.placeName===h.club?(lounge?'Study break':night?'Chai break':'Hang out'):
  p.floor>=upper?'Go downstairs':'Go upstairs'
 return interior(k,ui,place,{
  profile:h,world,start:resume||front,title:h.id==='Tansa'?'Tansa House':'Hostel '+h.id,
  action:'Explore a room',
  main(api){const p=api.point();guide(api,p.patch.bay||p.seated?'friends':p.placeName==='Courtyard'?'meal':'room')},
  describe(p){
   const r=p.patch.row,s=r?' · '+String.fromCharCode(65+r.index)+(r.side>0?' right':' left'):''
   return {stat:label(p.floor)+' · '+p.placeName+s,secondary:secondary(p),
    action:p.patch.bay||p.seated?'Find friends':p.placeName==='Courtyard'?h.dining:'Explore a room',
    hint:friends(p)?'Come in for chai and carrom':h.id===16&&p.placeName===h.club?'Floor guide · Play carrom or table tennis':
     (h.id===1||h.id===3)&&p.placeName==='Courtyard'?'Floor guide · Play badminton'+(h.id===3?' or volleyball':''):p.patch.bay?'Look around · Leave through the open door':p.placeName==='Stairs'?'Turn on the landing':hint}
  },
  extra(api){
   const p=api.point()
   if(p.seated)api.respond(['“One game of carrom?”','“After chai. Same place?”','“See you at the mess.”'][exchange++%3],true)
   else if(friends(p))return visit([p.x,p.z,p.floor,PI/2,-.1])
   else if(p.patch.bay)guide(api,'gallery')
   else if([h.training,'Pool room','Open gym'].includes(p.placeName))guide(api,'club')
   else if(p.placeName===h.dining)api.respond('Lunch with the wing',true,PI/2,-.22)
   else if(p.placeName===h.club)api.respond(lounge?'“Five more pages?”':night?'“Two cutting chai?”':'“Are we going to the lake?”',true,0,-.1)
   else guide(api,'floor',Math.max(0,p.floor>=upper?p.floor-1:p.floor+1))
  },
  menu(api,box,btn,el){
   const p=api.point(),f=Math.max(0,p.floor)
   const header=el('div',null,box);header.className='siteShape'
   footprint(h,header,el)
   el('p',place.name+'. '+h.note,header)
   el('small','Site outline © OpenStreetMap contributors · Walkable section and floor details estimated',box)
   if(h.training)el('small',(h.id===13?'2021–22 council report': 'Hostel Affairs')+' lists the '+h.training.toLowerCase()+'. Current access, connection to this room and equipment are estimates.',box)
   guideMatches(place.id,box,btn,el)
   const grid=el('div',null,box);grid.className='innerGrid'
   for(const id of ['room','friends','yard','meal','club',...(h.id===16?['tt']:[]),...(h.training?['training']:[]),...(h.id===13?['billiards','bars']:[]),...(h.id===19?['terrace']:[]),'entry'])btn(grid,id,titles[id],()=>guide(api,id))
   el('h3','Galleries · '+label(f),box)
   const wings=el('div',null,box);wings.className='floorList'
   for(const [i,z] of nodes.entries())if(rows.some(r=>r.levels>f&&r.index===i))
    btn(wings,'wing'+i,'Row '+String.fromCharCode(65+i),()=>guide(api,'wing'+i,f))
   el('h3','Take the stairs',box)
   const levels=el('div',null,box);levels.className='floorList'
   for(let i=0;i<h.floors;i++){
    const link=btn(levels,'floor'+i,i?String(i):'G',()=>guide(api,'floor',i))
    link.setAttribute('aria-label',label(i));if(i===p.floor)link.setAttribute('aria-current','location')
   }
  },
  animate({x,z,h:y,patch,clock:t}){
   local.intensity=patch.bay?4.1:z<back?3:.42
   local.position.set(patch.bay?.x??x,y+2.58,patch.bay?patch.row.front-2:z)
   crowd.begin()
   function person(id,u,f,v,a,kind,chat=false){
    const d=Math.hypot(x-u,z-v)
    if(d>29||Math.abs(y-f*rise)>3.6||d<.57)return
    crowd.root(u,f*rise+.012,v,a);crowd.human(id+cast,kind,t+id,t*1.1,d,chat)
   }
   for(const [i,u] of [9,15.08,16.97,7.01].entries()){
    person(41+i,u,basement,back-3.24,i%2?-PI/2:PI/2,'sit',i===Math.floor(t*.6)%4)
    person(9+i,u,basement,back-7.17,i%2?-PI/2:PI/2,'sit')
   }
   for(const s of [-1,1])person(10+s,-8+s*2.6,0,back-5.61,PI,'sit',s>0)
   if(h.id===1&&y<4&&Math.hypot(x-21,z-L.court)<38){
    // Keep the shuttle and both rackets on the marked centre court.
    const flight=sin(2.36*t)
    for(const side of [-1,1]){
     const u=21+side*4.75,v=L.court+side*.562,d=Math.hypot(x-u,z-v)
     if(d<.64)continue
     crowd.root(u,0,v,-side*PI/2)
     crowd.human(238+side,'sport',t,t,d,false,{game:'tennis',reach:Math.max(0,side*flight)**9})
    }
    crowd.root(21+3.86*flight,1+2.72*(1-flight*flight),L.court,0)
    crowd.E(0,0,0,.045,.045,.045,0xebcf62)
    crowd.E(0,.058,0,.055,.064,.055,0xffffe7)
   }
   const angle=yard[3]-.33
   for(const s of [-1,1]){
    const u=10+s*.93*cos(angle),v=L.court+s*.93*sin(angle)-(h.id===1?1.1:0)
    person(22+s,u,0,v,angle-s*PI/2,'talk',s*sin(t*1.46)>0)
   }
   for(const r of rows){
    if(patch.floor>=r.levels)continue
    const len=Math.abs(r.end)-6,cycle=(t*1.1+11*r.index+cast*.49+(r.side+1)*3.12)% (len*2)
    person(r.index*2+17+r.side,r.side*(4.83+Math.abs(cycle-len)),Math.max(0,patch.floor),r.aisle+.17,r.side*(cycle<len?-1:1)*PI/2,'walk')
   }
   crowd.finish()
  }
 })
}
