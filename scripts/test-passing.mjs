import {hands,passingPlay} from '../public/passing.js'
import assert from 'node:assert/strict'
for(const points of [[[-4,4],[4,2],[0,-5]],[[-3,3],[3,7],[4,-5],[-4,-3]]]){
 let last,exchanges=0,maxDelta=0
 for(let frame=0;frame<3600;frame++){
  const state=passingPlay(points,frame/120),{passer,actors,flight,ball}=state
  if(!flight){
   const {heading,reach}=actors[passer],{height,forward}=hands(reach)
   assert.deepEqual(ball,[points[passer][0]+Math.sin(heading)*forward,height,points[passer][1]-Math.cos(heading)*forward])
  }
  if(last){
   if(last.passer!==passer){assert(last.flight>.98);exchanges++}
   maxDelta=Math.max(maxDelta,Math.hypot(...ball.map((x,i)=>x-last.ball[i])))
   for(const [i,a] of actors.entries()){
    assert(Math.cos(a.heading-last.actors[i].heading)>.995,'facing jumps')
    assert(Math.abs(a.reach-last.actors[i].reach)<.07,'arm jumps')
   }
  }
  assert(ball[1]<2.11&&ball[1]>=1.09)
  last=state
 }
 assert(maxDelta<.14&&exchanges>15)
 console.log(points.length,'players,',exchanges,'catches, max step',maxDelta.toFixed(3),'m at 120 Hz')
}
