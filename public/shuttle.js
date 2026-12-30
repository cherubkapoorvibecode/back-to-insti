// A historical demonstration ride. Sample only connected ways from campus.json.
// The last few metres of the H12 approach branch off the through road.
import {db,dist,mix,clamp} from './geo.js'
const way=id=>db.r.find(w=>w[4]===id)[2]
const line=[...way(366913701),...way(1189601929).slice(1,9),...way(939134576).slice(0,-1).reverse()]
const marks=[0]
for(let i=1;i<line.length;i++)marks[i]=marks[i-1]+dist(line[i-1],line[i])
export const length=marks.at(-1)
export function pointAt(m){
 m=clamp(m,0,length)
 let i=1
 while(m>marks[i])i++
 const f=(m-marks[i-1])/(marks[i]-marks[i-1])
 return line[i].map((v,k)=>mix(line[i-1][k],v,f))
}
function closestMetre(coord){
 let best=Infinity,at=0
 for(let m=0;m<=length;m++){
  let d=dist(pointAt(m),coord)
  if(d<best){best=d;at=m}
 }
 return at
}
// Stop positions projected from the public platforms onto the road. H12 is
// the end of this simulation, not a claim about the exact present-day stop.
export const stops=[
 ['Main Gate',0],['Dean House',closestMetre([29.98,398.96])],
 ['Hostel 10',closestMetre([47.34,270])],['KReSIT',closestMetre([43.65,171.49])],
 ['SOM',closestMetre([19.67,32.66])],['Hostel 11',closestMetre([-325.47,-177.01])],
 ['Campus Hub · H5',closestMetre([-503.25,-253.84])],['Hostel 6',closestMetre([-761.61,-348.7])],
 ['Hostel 12 approach',length]
].map(([name,m])=>({name,m,p:pointAt(m)}))
export function drawLine(ctx,project){
 ctx.beginPath()
 for(const v of line)ctx.lineTo(...project(v))
 ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle='#ffffff';ctx.lineWidth=7;ctx.stroke()
 ctx.strokeStyle='#a33929';ctx.lineWidth=4;ctx.stroke()
 for(let q of stops){
  ctx.beginPath();ctx.arc(...project(q.p),4.4,0,2*Math.PI)
  ctx.strokeStyle='#a33929';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#fff';ctx.fill()
 }
}
export function rideFrom(p){
 let here=stops.reduce((a,b)=>dist(p,b.p)<dist(p,a.p)?b:a)
 let m=here.m,dir=m>length*.7?-1:1,hold=.9,speed=0
 const ride={
  paused:false,
  get next(){return (dir===1?stops:[...stops].reverse()).find(s=>dir*(s.m-m)>.0001)},
  get remaining(){return Math.abs(ride.next.m-m)},
  get current(){return here},
  get heading(){
   const [a,b]=pointAt(m-4*dir),[x,z]=pointAt(m+4*dir)
   return Math.atan2(x-a,b-z)
  },
  reverse(){
   if(m>0&&m<length)dir=-dir
   speed=0;hold=.35;ride.paused=false
  },
  step(dt){
   let d=0
   if(!ride.paused&&hold<=0){
    const next=ride.next,r=ride.remaining
    speed=Math.min(speed+2.8*dt,8.1,Math.sqrt(5.1*r))
    d=Math.min(speed*dt,r)
    m+=dir*d
    if(d>=r-.0001){
     m=next.m;here=next;speed=0;hold=2.25
     if(m===length||m===0)dir=-dir
    }
   }else if(!ride.paused)hold-=dt
   return {p:pointAt(m),d,speed:ride.paused?0:speed,heading:ride.heading}
  }
 }
 return ride
}
