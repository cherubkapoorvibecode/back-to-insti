import assert from 'node:assert/strict'
import {section} from '../public/section-plan.js'
import {residences} from '../public/residences.js'
import {rise} from '../public/h2-layout.js'
import fs from 'node:fs'
const data=JSON.parse(fs.readFileSync('public/campus.json'))
let runs=0,rooms=0
for(const h of residences){
 for(const way of h.ways)assert(data.b.some(([id])=>id===way))
 if(h.id===2)continue
 const {world,front,yard,back,rows,basement}=section(h)
 let [x,z]=front,p=world.at(x,z,0)
 function go([X,Z,f]){
  const route=world.route(p,x,z,X,Z,f)
  assert(route.length, h.code+' no path to '+[X,Z,f])
  for(const [u,v] of route){
   const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/.031))
   for(let j=n;j>0;j--){
    x=j===1?u:x+(u-x)/j;z=j===1?v:z+(v-z)/j
    const next=world.step(p,x,z)
    assert(next,h.code+' lost at '+[x,z,p.name,p.floor]+' via '+[u,v])
    p=next
   }
  }
  assert(Math.abs(p.height(x,z,p)-f*rise)<.01)
  p=world.at(x,z,f*rise)
  runs++
 }
 go(yard)
 for(let f=0;f<h.floors;f++)for(const r of rows)if(f<r.levels){
  go([r.bays[1].x,r.wall+1.2,f])
  assert(p.bay)
  rooms++
  go([r.bays[1].x,r.aisle,f])
 }
 for(let dest of [[12,back-3.7,basement],[-8,back-5,0],...(h.training?[[-17.56,back-2.32,0],[-17.56,back-9.94,0],[-8,back-5,0]]:[]),...(h.id===13?[[-24.67,back-3.68,0],[-31,back-3.35,0],[-8,back-5,0]]:[]),...(h.id===19?[[12,back-4,1]]:[]),front])go(dest)
}
console.log({runs,rooms})
