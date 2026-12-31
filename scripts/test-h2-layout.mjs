import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {projectTrees,rise,rows,plan,dining,stairZ} from '../public/h2-layout.js'
const read=path=>JSON.parse(readFileSync(new URL('../public/'+path,import.meta.url)))
const trees=projectTrees([...read('canopy.json'),...read('materials/woodland.json').groups])
const {surfaces,step,route,at}=plan(trees),entrance=[0,.77,0]
const goals=[[10.37,-11.22,0],[13.981,-.6645,0],[-20,-35,0]]
for(const x of dining.aisles)for(const z of dining.cross)goals.push([x,z,0])
for(let f=0;f<3;f++)for(const row of rows){
 for(const bay of row.bays)if(bay.open||bay.friends){
  goals.push([bay.x,bay.open?row.wall+.881:row.aisle,f])
 }
 goals.push([row.side*5.48,row.aisle,f])
}
const walk=([x,z,f],[a,b,F])=>{
 let h=f*rise,p=at(x,z,h)
 assert(p,'invalid origin '+[x,z,f])
 const path=route(p,x,z,a,b,F)
 assert(path.length,'no route '+[x,z,f]+' to '+[a,b,F])
 for(const [u,v] of path){
  const n=Math.max(1,Math.ceil(Math.hypot(x-u,z-v)/.034))
  const startX=x,startZ=z
  for(let j=1;j<=n;j++){
   x=j===n?u:startX+(u-startX)*j/n
   z=j===n?v:startZ+(v-startZ)*j/n
   const next=step(p,x,z)
   assert(next,'disconnected '+p.name+' at '+[x,z,h]+' to '+[a,b,F])
   const y=next.height(x,z,next)
   assert(Math.abs(y-h)<.04,'unexpected change of level')
   p=next;h=y
  }
 }
 assert(Math.abs(h-F*rise)<.001)
}
for(const goal of goals){walk(entrance,goal);walk(goal,entrance)}
for(const {x,z} of trees)assert(!at(x,z,0),'walkable trunk '+[x,z])
for(let f=0;f<3;f++)for(const row of rows){
 for(const bay of row.bays){
  assert.equal(!!at(bay.x,row.wall,f*rise),bay.open)
  assert(!at(bay.x+.9,row.wall,f*rise))
 }
 if(f!==2)assert(!at(-.99,stairZ(row.index)-1.4,(f+.25)*rise))
}
console.log('PASS',goals.length*2,'walks,',surfaces.length,'walkable patches,',trees.length,'canopy samples')
