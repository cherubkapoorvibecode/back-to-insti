// H2 in metres, looking north down the covered walk. Rounded limits from
// way 52656554 in campus.json. The galleries, stair runs, rooms and paths
// within the envelope are estimates. Local z decreases towards the rear.
import {threshold,roadEdge} from './h2-approach.js'
export const wings=[
 [[-43.3,17,23],[41.7,22,29.5]],
 [[-48.3,45.4,53.3],[45.1,49.5,57.4]],
 [[-47.6,74.9,83],[46,78,86]],
 [[-45.9,105,112.9],[45.8,110.7,118.7]]
]
export const rise=3.42,steps=9,run=2.97,core=3.55
export const rows=wings.flatMap(([west,east],index)=>[west,east].map(([end,front,back])=>{
 const side=Math.sign(end),length=Math.abs(end)-core,count=Math.round(length/3.38)
 const width=length/count
 const bays=Array.from({length:count},(_,i)=>({
  x:side*(core+(i+.5)*width),open:i===1||i===count-2,friends:i===2&&side===1&&index===0
 }))
 return {end,side,width,bays,index,front:-front,wall:2.08-back,edge:-back,aisle:1.04-back}
}))
export const stairZ=i=>1-wings[i][0][2]
export const dining={door:-4.6,aisles:[13.1,21.5,29.9,38.3],cross:[-4.6,4.2,13,21.8]}
const inRect=(r,x,z)=>x>=r.l&&x<=r.r&&z>=r.n&&z<=r.s
const flat=(x,z,r)=>r.floor*rise
// The same connected convex patches serve free walking and assisted walks.
// A connection requires matching heights, even where two floors overlap.
export function plan(trees=[],build){
 const surfaces=[]
 function add(l,n,r,s,floor,name,height=flat,row,bay){
  const patch={l,n,r,s,floor,name,height,row,bay,links:[]}
  for(const other of surfaces){
   const x1=Math.max(l,other.l),x2=Math.min(r,other.r),z1=Math.max(n,other.n),z2=Math.min(s,other.s)
   if(x2<x1||z2<z1)continue
   const x=(x1+x2)/2,z=(z1+z2)/2
   if(Math.abs(height(x,z,patch)-other.height(x,z,other))>.025)continue
   patch.links.push({patch:other,x,z})
   other.links.push({patch,x,z})
  }
  surfaces.push(patch)
 }
 // Split lawn patches around trunks. Each remaining piece is convex.
 function yard(l,n,r,s,f,name){
  const roots=trees.filter(t=>t.x>l-.7&&t.x<r+.7&&t.z>n-.7&&t.z<s+.7)
  const cuts=[l,...roots.flatMap(t=>[t.x-.69,t.x+.69]).filter(v=>v>l&&v<r),r].sort((a,b)=>a-b)
  for(let i=1;i<cuts.length;i++){
   const a=cuts[i-1],b=cuts[i]
   let z=n
   for(const t of roots.filter(t=>Math.abs(t.x-(a+b)/2)<.69).sort((a,b)=>a.z-b.z)){
    if(t.z-.69>z)add(a,z,b,t.z-.69,f,name)
    z=Math.max(z,t.z+.69)
   }
   if(s>z)add(a,z,b,s,f,name)
  }
 }
 if(build)build(add,yard)
 else{
 add(-1.04,-18,1.07,1,0,'Entrance')
 add(-1.43,.81,1.43,threshold,0,'Porch')
 // Only the assisted walk continues here. The live campus provides its
 // elevation. Free walking switches to campus controls at the threshold.
 add(-1.43,threshold,1.43,roadEdge,0,'Driveway')
 add(-.95,-5.62,11.6,-3.58,0,'Covered walk')
 add(-.8,-11.9,3.45,-10.4,0,'Garden gate')
 yard(2.21,-21.51,41,-8.23,0,'Courtyard')
 yard(-41,-16.54,-2.19,-2,0,'Front yard')
 add(-3.2,-11.9,.14,-10.4,0,'Garden gate')
 for(const z of dining.cross)add(z===dining.door?10.25:11.12,z-1,40.8,z+1,0,'Mess')
 for(const x of dining.aisles)add(x-.96,-6.6,x+.96,23,0,'Mess')
 for(let f=0;f<3;f++){
  add(1.22,-117.9,2.85,-16.6,f,'Verandah')
  for(let i=0;i<wings.length;i++){
   const z=stairZ(i)
   add(-4.2,z,2.7,z+1.9,f,'Verandah')
   if(f===0){
    add(-1.1,z+.3,2.3,z+5.4,0,'Verandah')
    if(i<wings.length-1)yard(-41,-wings[i+1][0][1]+.4,1.6,z-4.9,f,i===0?'Cricket yard':'Yard')
   }
   if(f===2)continue
   const h=rise/2
   add(-.51,z-run,.51,z,f,'Stairs',(x,v)=>f*rise+(z-v)*h/run)
   add(-2.48,z-run-1.32,.51,z-run,f,'Stairs',()=>f*rise+h)
   add(-2.48,z-run,-1.46,z,f,'Stairs',(x,v)=>(f+1)*rise-(z-v)*h/run)
  }
  for(const row of rows){
   const {side,aisle,front,end,wall,bays}=row
   add(side<0?end+.4:1.4,aisle-.61,side<0?-3.15:end-.4,aisle+.64,f,'Verandah',flat,row)
   for(const bay of bays.filter(b=>b.open)){
    const {x}=bay
    add(x-.34,aisle,x+.34,wall+1.33,f,'Hostel room',flat,row,bay)
    add(x-.95,wall+.42,x+.95,wall+1.19,f,'Hostel room',flat,row,bay)
    add(x-.39,wall+.8,x+.39,front-1.34,f,'Hostel room',flat,row,bay)
   }
  }
 }
 }
 function at(x,z,h){
  return surfaces.find(r=>inRect(r,x,z)&&Math.abs(h-r.height(x,z,r))<.04)
 }
 function step(p,x,z){
  if(inRect(p,x,z))return p
  return p.links.find(q=>inRect(q.patch,x,z))?.patch
 }
 function route(p,x,z,X,Z,floor){
  const dest=at(X,Z,rise*floor)
  if(!dest)return []
  const q=[{patch:p,path:[],x,z,cost:0}],seen=new Set()
  while(q.length){
   q.sort((a,b)=>b.cost-a.cost)
   const cur=q.pop()
   if(seen.has(cur.patch))continue
   seen.add(cur.patch)
   if(cur.patch===dest)return [...cur.path,[X,Z]]
   for(const link of cur.patch.links)if(!seen.has(link.patch)){
    const cost=cur.cost+Math.hypot(link.x-cur.x,link.z-cur.z)
    const path=cur.path.slice()
    if(cur.patch.name==='Stairs'&&cur.patch.r-cur.patch.l>2){
     const v=(cur.patch.n+cur.patch.s)/2
     path.push([cur.x,v],[link.x,v])
    }
    path.push([link.x,link.z])
    q.push({...link,cost,path})
   }
  }
  return []
 }
 return {surfaces,at,step,route}
}

// Reproject only existing canopy samples. Omit samples over paths, roofs
// and openings rather than moving them to make room for the player.
export function projectTrees(samples){
 return samples.flatMap(([X,Z,h,r])=>{
  if(Math.abs(X+257)>92||Math.abs(Z+484)>160)return []
  const x=(X+257)*.994+(Z+484)*.107,z=(Z+484)*.994-(X+257)*.107
  if(Math.abs(x)>72||z>33||z< -148||h<3||Math.abs(x)<2.1||Math.abs(x)<4&&z< -16)return []
  if(z> -7.9&&x>10&&x<54.5&&z<29||x< -18&&x> -31&&z>9)return []
  if(x<0&&x> -4&&z>-12.45&&z< -10)return []
  if(rows.some(row=>row.side*x>0&&Math.abs(x)<Math.abs(row.end)+.6&&z>row.edge-.5&&z<row.front+.5))return []
  return [{x,z,h,r}]
 })
}
