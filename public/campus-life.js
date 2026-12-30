import {walkHeight} from './pavements.js'
// All motion outside the entrance corridor follows existing road/path
// polylines. The groups and timetables are fictional, fixed by a local seed.
import {db,sin,cos,PI,TAU,alt,allowed,surface,dist,clamp,mix} from './geo.js'
import {shape,gap} from './clearance.js'
const inside=(x,z)=>db.c.some(ring=>{
 let on=false
 for(let i=0,k=ring.length-1;i<ring.length;k=i++){
  const [a,b]=ring[k],[c,d]=ring[i]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)on=!on
 }
 return on
})
const main=new Set([22843276,622415793,1076229509,1076229504,1274595607])
const exclude=[[-494,221,15],[36,216,12],[159,766,31]]
export const campusAudit={roads:0,walk:0,auto:0,bike:0,groups:0,nearby:[],areas:[]}
export function campusLife(places,locals,baseId){
 let seed=42087,n=baseId
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const people=[]
 // End cross-street flows at the junction pavement. Main Gate Road and
 // the forks already have through lanes, so a path meeting either road
 // must not send a second stream turning around in the carriageway.
 const verge=new Set(),key=(x,z)=>Math.round(x)+4096*Math.round(z)
 for(const [name,width,path,foot,id] of db.r){
  if(id!==366913701&&!main.has(id))continue
  let run=0
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],d=dist(a,b)
   for(let u=0;u<d;u+=.75){
    if(id===366913701&&run+u>618)break
    const x=mix(a[0],b[0],u/d),z=mix(a[1],b[1],u/d)
    const r=width/2+1.15
    for(let X=Math.floor(x-r);X<=x+r;X++)for(let Z=Math.floor(z-r);Z<=z+r;Z++)
     if((X-x)**2+(Z-z)**2<r*r)verge.add(key(X,Z))
   }
   run+=d
  }
 }
 // Sample at metre intervals so a wall or a pool splits a path, even if
 // there is no vertex at the obstruction. Leave small gaps at each end.
 function population(points,w,foot,id){
  const length=points.length-1
  if(length<15)return
  const point=t=>points[clamp(Math.floor(t),0,length)]
  function sample(s){
   const a=point(s-2),b=point(s+2),p=point(s),q=point(s+1),f=s%1
   return [mix(p[0],q[0],f),mix(p[1],q[1],f),Math.atan2(b[0]-a[0],a[1]-b[1])]
  }
  const offset=(kind,pair)=>kind==='auto'?1.37:kind==='bike'?Math.min(2.64,w/2-1.12):foot?(pair?.31:.59):w/2-(pair?.95:.31)
  function add(kind,f,side,pair=0){
   const width=offset(kind,pair)+(pair===2?.72:0)
   const pace=kind==='bike'?3.93+rand()*.73:kind==='auto'?6.25:pair?1.27:1.12+rand()*.46
   people.push({kind,id:n++,way:id,s:side===1?f:2*length-f,width,length,pace,sample,travel:rand()*4,at:0})
   campusAudit[kind]++
  }
  const N=Math.max(1,Math.round(length/(foot?28:39)))
  for(let j=0;j<N;j++){
   const s=3+(length-6)*(j+.18+.64*rand())/N,side=rand()<.5?1:-1
   const pair=(w>4.4||foot)&&rand()<.36
   add('walk',s,side,pair?1:0)
   if(pair)add('walk',s-.48,side,2)
  }
  if(!foot&&w>5&&length>52)for(let j=0,N=Math.max(1,Math.round(length/99));j<N;j++)add('bike',length*(j+.14+.72*rand())/N,rand()<.5?1:-1)
  if(!foot&&w>=8&&length>181)for(let j=0,N=Math.max(1,Math.round(length/211));j<N;j++)add('auto',length*(j+.16+.68*rand())/N,rand()<.5?1:-1)
  campusAudit.roads++
 }
 for(const [name,w,path,foot,id] of db.r){
  if(main.has(id)||/Flyover|Shastri Marg|Adi Shankar|Gandhinagar|Pipeline Road/i.test(name))continue
  let pts=[],len=0,skip=0,inBounds=false
  const end=()=>{if(pts.length>16)population(pts,w,foot,id);pts=[]}
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],d=dist(a,b)
   if(d<.001)continue
   for(;skip<d;skip++,len++){
    const x=mix(a[0],b[0],skip/d),z=mix(a[1],b[1],skip/d)
    if(len%6===0)inBounds=inside(x,z)
    if(!inBounds||verge.has(key(x,z))||id===366913701&&len<618||!allowed(x,z,.32)||exclude.some(([u,v,r])=>(x-u)**2+(z-v)**2<r*r)){end();continue}
    pts.push([x,z])
   }
   skip-=d
  }
  end()
 }
 // Groups at the hostels, lecture buildings, grounds and other approaches.
 // Check both feet, leave the viewpoint clear and never move the map pin.
 for(const q of places){
  if(q.food||['gate','boat','avenue','lookout','hill','lake','pool','oat','gymkhana','cricket','indoor','football','hockey','courts'].includes(q.id))continue
  const v=sin(q.yaw),c=cos(q.yaw)
  for(let attempt=0;attempt<30;attempt++){
   const side=(attempt%2?1:-1)*(1.92+rand()*4.15)
   const reach=4.85+rand()*(attempt<15?7:13)
   const x=q.p[0]+reach*v+side*c,z=q.p[1]-reach*c+side*v
   const pair=[[x,z],[x+v*.77+c*.73,z-c*.77+v*.73]]
   if(pair.some(([u,k])=>verge.has(key(u,k))||!allowed(u,k,.47)||surface(u,k)>224||locals.some(a=>Math.hypot(a.x-u,a.z-k)<3.5)||places.some(p=>Math.hypot(p.p[0]-u,p.p[1]-k)<2.6)))continue
   for(const [j,[X,Z]] of pair.entries())locals.push({kind:rand()<.42?'tea':'talk',x:X,z:Z,y:walkHeight(X,Z)+.027,angle:q.yaw+.76+j*PI,id:n++})
   campusAudit.groups++;campusAudit.areas.push(q.name)
   break
  }
 }
 function position(a,s){
  const {sample,width,length:L,kind}=a
  const f=s%(2*L),forward=f<L,along=forward?f:2*L-f
  const [x,z,heading]=sample(along)
  const turn=Math.min(1,Math.min(along,L-along)/Math.max(.85,width*1.48))
  const lateral=(forward?-1:1)*width*sin(turn*PI/2)
  const dir=heading+(forward?0:PI)+(along<L/2?-1:1)*(1-turn)*PI/2
  const c=cos(heading),v=sin(heading),r=kind==='auto'?.73:kind==='bike'?.34:.21
  for(const scale of [1,.91,.77,.53,.27,0]){
   const X=x+lateral*c*scale,Z=z+lateral*v*scale
   if(allowed(X,Z,r))return {x:X,z:Z,dir}
  }
 }
 let lastX=Infinity,lastZ=Infinity
 return (pop,safety,camera,player,t,dt,draw,range,visible)=>{
  const eye=camera.position
  const moved=Math.hypot(lastX-eye.x,lastZ-eye.z)>22
  lastX=eye.x;lastZ=eye.z
  if(draw)campusAudit.nearby=[]
  const occupied=[]
  for(const a of people){
   const {kind,id}=a
   // Distant groups advance by elapsed simulation time, with no rendering.
   if(moved)a.delay=0
   if(a.delay>0){a.delay-=dt;a.s+=dt*a.pace;a.travel+=dt*a.pace;a.pose=null;continue}
   let next=position(a,a.s+dt*a.pace)
   if(!next){a.s+=dt*a.pace;a.pose=null;continue}
   const D=Math.hypot(eye.x-next.x,eye.z-next.z)
   if(D>132){a.s+=dt*a.pace;a.travel+=dt*a.pace;a.delay=Math.min(1.65,(D-126)/28);a.pose=null;continue}
   let body=shape(kind,next.x,next.z,next.dir)
   const old=a.pose
   if(old&&((gap(body,player)<.2&&gap(body,player)<gap(old.body,player))||
     occupied.some(b=>gap(body,b)<.05&&gap(body,b)<gap(old.body,b)))){
    next=old;body=old.body
   }else{
    a.pose={...next,body}
    a.s+=dt*a.pace;a.travel+=dt*a.pace
   }
   if(gap(player,body)<0&&!old){a.pose=null;continue}
   occupied.push(body)
   if(Math.abs(body.x-player.x)<20&&Math.abs(body.z-player.z)<20)safety.add(body)
   if(!draw)continue
   const R=range(next.x,next.z,kind==='auto'?120:kind==='bike'?83:64)
   if(!isFinite(R)||R<(kind==='auto'?1.6:.54))continue
   const y=(kind==='walk'?walkHeight:alt)(next.x,next.z)+.027
   pop.root(next.x,y,next.z,next.dir,kind==='walk'?.94+.012*(id%10):1)
   if(kind==='auto')pop.auto(id,R,a.travel)
   else pop.human(id,kind,t,a.travel,R)
   const row=[kind,id,next.x,next.z];visible.push(row);campusAudit.nearby.push(row)
  }
 }
}
