import {training} from './practice.js?v=3'
import {riseAt} from './pavements.js'
import {campusLife} from './campus-life.js'
import {shape,gap,obstacleSystem} from './clearance.js'
// Pedestrians and traffic are simulated. The paths sample the mapped
// centre lines on either side of the fork. Distances run north from it.
import {T,db,dist,alt,surface,allowed,PI,TAU,cos,sin,clamp,mix} from './geo.js'
import {troupe} from './people.js?v=2'
import {gardenTables,inside92} from './dining.js'
import {seat} from './table.js'
const path=id=>db.r.find(r=>r[4]===id)[2]
const avenue=path(366913701),start=path(22843276)
const walkIn=[...path(1076229509).slice().reverse(),start[0],...path(1274595607).slice().reverse()]
const walkOut=[...path(622415793),...path(1076229504).slice(1)]
function measure(points){
 const marks=[0]
 for(let i=1;i<points.length;i++)marks.push(marks.at(-1)+dist(points[i-1],points[i]))
 return m=>{
  let j=1
  while(j<marks.length-1&&m>marks[j])j++
  const k=clamp((m-marks[j-1])/(marks[j]-marks[j-1]),0,1)
  return points[j].map((v,i)=>mix(points[j-1][i],v,k))
 }
}
const north=measure(avenue),west=measure(walkIn),east=measure(walkOut)
function raw(s,d){return s>=0?north(s):d===1?west(-s):east(-s)}
const ease=(x,a,b)=>{let f=clamp((x-a)/(b-a),0,1);return f*f*(3-2*f)}
const atlas=new Map()
function frame(s,d){
 const k=s*2+(d===1?1:0)
 if(atlas.has(k))return atlas.get(k)
 let a=raw(s-4,d),b=raw(s+4,d),m=raw(s,d)
 const t=Math.atan2(b[0]-a[0],a[1]-b[1])
 const data={x:m[0]*.7+(a[0]+b[0])*.15,z:m[1]*.7+(a[1]+b[1])*.15,c:cos(t),v:sin(t)}
 atlas.set(k,data)
 return data
}
const low=-140,high=619
const tracks=new Map()
function lane(d,kind,side=0){
 const key=d+kind+side
 if(tracks.has(key))return tracks.get(key)
 const pedestrian=kind==='walk',bike=kind==='bike'
 const grid=[]
 for(let s=low;s<=high;s++){
  const {x,z,c,v}=frame(s,d)
  let offset=pedestrian?mix(4.13,4.99,ease(s,-14,9))+side:bike?mix(2.05,3.14,ease(s,-12,10)):mix(.25,1.49,ease(s,-13,14))
  // Pass between the checkpoint piers on the two separated carriageways.
  if(pedestrian){
   const gate=ease(s,-113,-91)*(1-ease(s,-51,-36))
   offset=mix(offset,2.91+side,gate)
   if(s<0&&d===1)offset=mix(offset,3.29+side,ease(s,-101,-98)*(1-ease(s,-84,-79)))
  }
  const clear=pedestrian?.23:bike?.32:.73
  const pos=l=>[x-c*d*l,z-v*d*l]
  let u=offset
  // Obstructions take precedence over the approximate line of the kerb.
  for(let j=0;j<54;j++){
   const test=offset+Math.ceil(j*.5)*.147*(j%2?-1:1)
   if(allowed(...pos(test),clear)){u=test;break}
  }
  grid.push({u,x,z,c,v})
 }
 const points=grid.map(({u,x,z,c,v},i)=>{
  const av=(j)=>grid[clamp(i+j,0,grid.length-1)].u
  const smooth=(u*4+3*(av(1)+av(-1))+2*(av(2)+av(-2))+av(3)+av(-3))/16
  const l=allowed(x-c*d*smooth,z-v*d*smooth,pedestrian?.23:.4)?smooth:u
  return [x-c*d*l,z-v*d*l]
 })
 const sample=s=>{
  const f=clamp(s-low,0,points.length-1.0001),j=f|0
  return [mix(points[j][0],points[j+1][0],f-j),mix(points[j][1],points[j+1][1],f-j)]
 }
 function get(s,bias=0){
  const [x,z]=sample(s),a=sample(s-1.5),b=sample(s+1.5)
  const dir=Math.atan2(b[0]-a[0],a[1]-b[1]),X=x+bias*cos(dir),Z=z+bias*sin(dir)
  let curb=0
  if(pedestrian){
   // A line between safe samples can still clip a corner in the metre grid.
   if(!allowed(X,Z,.21)){
    for(let i=1;i<=32;i++){
     const b=(i%2?1:-1)*Math.ceil(i/2)*.14
     if(allowed(X+b*cos(dir),Z+b*sin(dir),.21)){
      return get(s,bias+b)
     }
    }
   }
   curb=riseAt(X,Z)
  }
  return {x:X,z:Z,y:alt(X,Z)+curb,dir,pitch:Math.atan2(alt(...b)-alt(...a),dist(a,b))}
 }
 tracks.set(key,get)
 return get
}
export function closestStation(x,z){
 let best=Infinity,s=0
 for(let i=-113;i<=506;i++){
  let [a,b]=raw(i,1),r=Math.hypot(a-x,b-z)
  if(r<best){best=r;s=i}
 }
 return {s,distance:best}
}
export const drop=closestStation(41.4,216.2).s
export const ridePoint=s=>lane(1,'auto')(s)
export const safety=obstacleSystem()
export const crowdAudit={walk:0,bike:0,auto:0,sit:0,talk:0,visible:0,lanes:[],actors:[]}
export function street(scene,places){
 const pop=troupe(scene),agents=[],locals=[]
 let t=0
 function add(kind,d,s,speed,id,side=0,travelDirection=d){
  const track=lane(d,kind,side)
  agents.push({kind,track,id,d,s,speed,go:travelDirection,travel:id*.271,bias:0,pace:speed})
 }
 // Streams are staggered in both directions. Speeds are fictional.
 let seed=3535
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let n=1
 for(let d of [1,-1]){
  for(let s of (d===1?[-106,-32,72,163,279,382,445,574]:[-100,-11,114,213,311,416,482,588]))add('auto',d,s,6.82,n++)
  for(let s of (d===1?[-101,-61,13,46,151,219,294,346,421,466,557,606]:[-85,-54,29,79,120,186,257,335,391,428,495,563]))add('bike',d,s,4.12,n++)
  // Independent groups share a speed so that friends stay together.
  let j=0
  for(let s of (d===1?[-104,-77,-36,10,43,95,144,191,217,274,312,379,411,449,483,531,570,600]:[-93,-71,-23,26,69,114,162,203,246,286,361,394,429,461,505,536,581,601])){
   const go=(j++%3===1?-1:1)*d
   const pair=(j%3!==0&&s>0)||s===-104
   add('walk',d,s,go===d?1.34:1.2,n++,pair?-.38:go===d?-.23:.36,go)
   if(pair)add('walk',d,s-.26-r()*.39,go===d?1.34:1.2,n++,.425,go)
  }
 }
 // Leave the player's chair free, using the chair across the table for a friend.
 const shared=gardenTables.find(t=>Math.hypot(t.x-.449-seat.x,t.z+.774-seat.z)<.02)
 if(shared){
  const {x,z,y,k}=shared
  locals.push({kind:'sit',id:1307,x:x-.449,z:z-(.654+.045*sin(k+1)),angle:PI,y,cup:[x-.285,z-.229]})
 }
 for(const {x,z,y,k} of gardenTables){
  if(Math.hypot(x-seat.x,z-seat.z)<2.05||r()<.34)continue
  const left=r()>.5?1:-1
  for(const j of [-1,1]){
   const u=(j===1?left:-left)*.449,v=j*(.654+.045*sin(k+u/.449*j))
   locals.push({kind:'sit',x:x+u,z:z+v,y,angle:j===1?0:PI,id:n++,cup:[x+u-.094,z+.229*j]})
  }
 }
 // Small groups talking beside the name wall, near the bank and in the open centre aisle.
 for(const [x,z,a] of [[156.75,753.1,1.42],[157.69,752.53,-2.05],[156.94,751.97,-3.06],[33.43,218.1,.72],[34.27,217.35,-2.29],[33.49,216.99,-3.22],[36.25,236.9,.27],[36.7,235.8,-2.93],[15.72,213,1.47],[16.87,212.72,-1.56],[16.62,213.72,-.74]]){
  locals.push({kind:'talk',x,z,y:alt(x,z)+(x<32?.06:0),angle:a,id:n++})
 }
 // Match Café 92 diners to the modelled chairs and add a few visitors
 // stopping for tea at outdoor approaches. No counter footprint is inferred.
 for(const [i,seat] of inside92.entries())if(![1,4,5,6,9].includes(i))locals.push({...seat,kind:'sit',id:n++})
 for(const q of places){
  if(!q.items?.length||['restaurant','gulmohar'].includes(q.id))continue
  const c=cos(q.yaw),v=sin(q.yaw),at=(d,k)=>[q.p[0]+v*d+c*k,q.p[1]-c*d+v*k]
  const side=n%2?1:-1
  for(const offset of [side*1.7,-side*2.38,side*2.8,-side*1.5]){
   const a=at(4.77,offset),b=at(5.59,offset+.87)
   if([a,b].some(point=>!allowed(...point,.43)||surface(...point)>235||locals.some(o=>Math.hypot(o.x-point[0],o.z-point[1])<.92)))continue
   const t=Math.atan2(b[0]-a[0],a[1]-b[1])
   for(const [[x,z],angle] of [[a,t],[b,t+PI]])locals.push({kind:'tea',x,z,y:alt(x,z)+.033,angle,id:n++})
   break
  }
 }
 const play=training()
 const elsewhere=campusLife(places,locals,n)
 // Expose deterministic lane samples for the offline geometry check.
 crowdAudit.lanes=Array.from(tracks,([id,at])=>({id,at}))
 for(const a of agents){
  const p=a.track(a.s)
  a.body=shape(a.kind,p.x,p.z,p.dir)
 }
 for(const a of locals)a.body=shape('person',a.x,a.z)
 let visible=[]
 function animate(camera,dt,x,z,mode,yaw,draw=true,shooting=false){
  const player=shape(['walk','bike','auto','bus'][mode],x,z,yaw)
  player.shooting=shooting
  safety.begin()
  for(const a of locals)if(Math.abs(a.x-x)<21&&Math.abs(a.z-z)<21)safety.add(a.body)
  crowdAudit.clearance=5
  t+=dt
  let eye=camera.position
  const view=new T.Vector3();camera.getWorldDirection(view)
  if(draw)pop.begin()
  for(const k of ['walk','sit','talk','bike','auto'])crowdAudit[k]=0
  visible=[]
  const range=(X,Z,limit)=>{
   let u=X-eye.x,v=Z-eye.z,r=Math.hypot(u,v)
   return r<limit&&(r<6||view.x*u+view.z*v>r*.36)?r:Infinity
  }
  for(let a of agents){
   const {id,go,d,kind,track}=a
   const auto=kind==='auto',walk=kind==='walk'
   const initial=track(a.s)
   const dx=x-initial.x,dz=z-initial.z
   const along=go*(dx*sin(initial.dir)-dz*cos(initial.dir)),across=dx*cos(initial.dir)+dz*sin(initial.dir)
   const tolerance=auto?1.31:walk?.64:.96
   const rad=tolerance+(mode===2?.39:mode===3?.82:0)
   // Yield to the player. A little lateral give on wide pavement and
   // braking when a full-sized vehicle occupies the same lane.
   let wanted=0,goal=a.speed
   if(along> -4&&along<18&&Math.abs(across)<rad+.18){
    const gain=ease(along,auto?16:7,1.5)*(1-ease(along,-1,-4))
    wanted=(across<0?1:-1)*Math.min(rad-Math.abs(across)+.15,auto?1.18:walk?.53:.82)*gain
    let b=track(a.s,wanted)
    if(!allowed(b.x,b.z,auto?.73:.29))wanted=0
    if(auto&&mode===0&&Math.abs(across)<.55&&along<9){
     // A pedestrian standing in the arrival lane leaves space on the
     // opposite side of the lane. Do not form a queue behind a still camera.
     const l=(across<0?1:-1)*1.46*gain,free=track(a.s,l)
     if(allowed(free.x,free.z,.75))wanted=l
    }
    if(Math.abs(across-wanted)<rad-.08&&along>0&&!walk)goal*=ease(along,auto?3.6:1.7,auto?11:5)
   }
   if(!walk){
    for(let b of agents)if(b!==a&&b.kind===kind&&b.go===go){
     let diff=go*(b.s-a.s)
     if(diff>0&&diff<8)goal=Math.min(goal,a.speed*ease(diff,auto?3.4:1.95,8))
    }
   }
   const bias=mix(a.bias,wanted,1-Math.exp(-4*dt))
   a.pace=mix(a.pace,goal,1-Math.exp(-4*dt))
   let delta=a.pace*dt,next=a.s+go*delta
   if(next>high-3)next=low+3
   if(next<low+3)next=high-3
   let p=track(next,bias),body=shape(kind,p.x,p.z,p.dir)
   // Check all actors, even off camera. An auto cannot drive through a
   // slower cyclist at a bend. A blocked actor waits or takes a clear step.
   const oldGap=gap(player,a.body)
   let blocked=gap(player,body)<.18&&gap(player,body)<oldGap
   if(!blocked&&(!walk||mode>=1)){
    for(const b of agents){
     if(b===a||walk&&b.kind==='walk'||Math.abs(b.s-next)>6)continue
     const d=gap(body,b.body)
     if(d<.11&&d<gap(a.body,b.body)){blocked=true;break}
    }
   }
   if(blocked){
    const side=track(a.s,bias),sideBody=shape(kind,side.x,side.z,side.dir)
    if(gap(sideBody,player)>oldGap&&allowed(side.x,side.z,auto?.73:.26)){
     a.bias=bias;a.body=sideBody
    }
    a.pace=0
   }else{
    a.bias=bias;a.body=body;a.travel+=delta;a.s=next
   }
   if(Math.abs(a.body.x-x)<21&&Math.abs(a.body.z-z)<21)safety.add(a.body)
   crowdAudit.clearance=Math.min(crowdAudit.clearance,gap(player,a.body))
   if(!draw)continue
   const {x:X,z:Z,y,dir,pitch}=track(a.s,a.bias)
   const R=range(X,Z,auto?157:walk?91:109)
   if(!isFinite(R)||R<(auto?1.52:.49))continue
   const scale=walk?.946+(id%9)*.012:1
   pop.root(X,y+.026,Z,dir+(go===1?0:PI),scale,walk?0:pitch*go)
   if(auto)pop.auto(id,R,a.travel)
   else pop.human(id,kind,t,a.travel/scale,R)
   crowdAudit[kind]++
   visible.push([kind,id,X,Z])
  }
  elsewhere(pop,safety,camera,player,t,dt,draw,range,visible)
  play(pop,safety,player,t,dt,draw,range)
  if(!draw)return
  for(const a of locals){
   const R=range(a.x,a.z,68)
   if(R===Infinity||R<.52)continue
   pop.root(a.x,a.y,a.z,a.angle)
   pop.human(a.id,a.kind,t,0,R,1)
   if(a.cup){
    pop.root(a.cup[0],a.y,a.cup[1],a.angle)
    pop.cup(0,0,a.id===1307?false:a.id%3)
   }
   crowdAudit[a.kind==='tea'?'talk':a.kind]++;visible.push([a.kind,a.id,a.x,a.z])
  }
  crowdAudit.actors=visible;crowdAudit.visible=visible.length
  pop.finish()
 }
 return animate
}
