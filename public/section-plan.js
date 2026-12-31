import {core,plan,rise,run} from './h2-layout.js'
// Local north is along the connecting walk. A section is unfolded, so
// dimensions here never change the campus map, canopy or routing graph.
export function section(h,trees=[],outlineOnly=false){
 const rows=[],nodes=[],back=-(h.arms.length-1)*h.gap-14
 const basement=h.shared?-1:0
 const court=(h.gap-5)/-2
 const w=h.id===17||h.id===19?3.18:h.floors<=4?3.46:3.63
 const depth=h.floors<=4?4.68:5.12
 for(const [i,counts] of h.arms.entries()){
  const z=-i*h.gap;nodes.push(z)
  for(const [j,n] of counts.entries()){
   if(!n)continue
   const side=j?1:-1
   const bays=Array.from({length:n},(_,a)=>({x:side*(core+(a+.5)*w),open:a===1,friends:a===3&&i===0&&j===1}))
   rows.push({side,edge:z,aisle:z+1,wall:z+2.08,front:z+2.08+depth,index:i,
    end:side*(core+n*w),width:w,bays,levels:h.id==='Tansa'&&i?3:h.floors,
    single:[17,18,19].includes(h.id)&&j===1,profile:h})
  }
 }
 function draw(add,yard){
  add(1.45,1.1,2.94,16.2,0,'Entrance')
  add(1.54,1.52+court,3.72,2.92+court,0,'Arcade')
  const extent=rows[1].end-([14,7,8,21].includes(h.id)?2.45:0)
  yard(3.67,Math.max(back+.6,(-h.gap+8.05)),h.id===1?20.41:h.id===3?33.34:extent-.4,-.52,0,'Courtyard')
  const door=back+1.7
  for(let f=basement;f<h.floors;f++){
   const b=f<0
   if(!b)add(1.55,f?nodes.at(-1)+.6:door,2.82,1.61,f,'Arcade')
   for(const [i,z] of nodes.entries()){
    if(b&&i!==nodes.length-1)continue
    add(-3.99,z,2.5,z+1.81,f,'Landing')
    if(f===h.floors-1)continue
    add(-.52,z-run,.52,z,f,'Stairs',(x,v)=>f*rise+(z-v)*rise*.5/run)
    add(-2.47,z-run-1.32,.52,z-run,f,'Stairs',()=>rise*(f+.5))
    add(-2.47,z-run,-1.45,z,f,'Stairs',(x,v)=>rise*(f+1)-(z-v)*rise*.5/run)
   }
   for(const r of rows){
    if(b||f>=r.levels)continue
    const {side,aisle,wall,end,front,bays}=r
    add(side<0?end+.43:1.75,aisle-.52,side<0?-3.43:end-.43,aisle+.61,f,'Gallery',undefined,r)
    for(const bay of bays.filter(p=>p.open)){
     const x=bay.x
     add(x-.29,aisle,x+.29,wall+.81,f,'Room',undefined,r,bay)
     add(x-.43,wall+.61,x+.29,front-2.08,f,'Room',undefined,r,bay)
    }
   }
  }
  const gate=(f,X,name)=>{
   if(f!==0)add(1.55,door,2.82,nodes.at(-1)+1.1,f,'Arcade')
   add(Math.min(X-.55,1.7),door-.57,Math.max(2.72,X+.55),door+.6,f,'Arcade')
   add(X-.58,back-1.91,X+.58,door,f,name)
   add(X-1,back-9.12,X+1,back-1.55,f,name)
  }
  gate(basement,12,h.dining);gate(0,-8,h.club)
  for(const x of [6.5,17.5])add(x-.89,back-9.12,x+.89,back-1.2,basement,h.dining)
  for(const z of [-1.62,-5.58,-8.98])add(5.6,back+z-.39,18.4,back+z+.43,basement,h.dining)
  add(-12.3,back-2.16,-3.75,back-1.24,0,h.club)
  add(-12.3,back-8.62,-3.75,back-7.45,0,h.club)
  if(h.training){
   add(-14.93,back-2.08,-12.19,back-1.28,0,h.club)
   add(-20.46,back-2.4,-14.81,back-.67,0,h.training)
   add(h.id===7?-20.46:-18.13,back-10.62,h.id===7?-14.75:-17.05,back-1.75,0,h.training)
  }
  if(h.id===13){
   for(const [u,v] of [[-21.87,-20.17],[-27.53,-21.58],[-28.92,-27.38],[-34.96,-28.73]])
    add(u,back-2.03,v,back-1.33,0,u< -28?'Open gym':'Pool room')
   add(-25.53,back-4.48,-23.79,back-1.54,0,'Pool room')
   add(-32.38,back-7.14,-29.07,back-1.53,0,'Open gym')
  }
  if(h.id===19){
   gate(1,12,'Terrace')
   add(5,back-9.5,19,back-1,1,'Terrace')
  }
 }
 const world=outlineOnly?null:plan(trees,draw)
 const front=[2.21,15.6,0,0,.036],yard=[6.15,court+2,0,
  [16,21].includes(h.id)?2.32:[1,3,14,18].includes(h.id)?1.384:h.id===13?1.48:1.08,
  h.id===13?.85:h.floors>=7?.21:.05]
 return {world,rows,nodes,back,court,basement,front,yard,door:back+1.7}
}
