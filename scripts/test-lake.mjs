// Pure boundary test against the same polygon and terrain samples as the game.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {lakeCourse} from '../public/lake-course.js'
import {inBuilding} from '../public/landmark-pins.js'
const db=JSON.parse(readFileSync(new URL('../public/campus.json',import.meta.url)))
const {h,nx}=db
const ring=db.water[0]
const lake={parts:[[ring]]}
assert.equal(inBuilding(lake,[-513,231]),true,'Launch point must lie on water')
assert.equal(inBuilding(lake,[5000,5000]),false,'Far inland must lie outside the lake')
function altitude(x,z){
 const u=(x+2480)*.1,v=(z+2020)*.1,i=u|0,j=v|0,n=j*nx+i,a=u-i,b=v-j
 return .1*(a+b<=1?h[n]*(1-a-b)+h[n+1]*a+h[n+nx]*b:h[n+nx+1]*(a+b-1)+h[n+nx]*(1-a)+h[n+1]*(1-b))
}
for(const input of ['straight','boost','drag','left','right']){
 const course=lakeCourse(ring,altitude)
 let turns=0,block=0,worst=0,last=0
 for(let i=0;i<4500;i++){
  if(input==='drag'&&i%62===4)course.steer(Math.sin(i)*2.8)
  course.step(.08,input==='left'?-1:input==='right'?1:0,input!=='straight')
  const [x,z]=course.position
  assert(inBuilding(lake,[x,z]),'Exited lake polygon')
  assert(altitude(x,z)<.6,'Reached dry land')
  if(course.avoiding)turns++
  if(course.distance<=last)worst=Math.max(worst,++block)
  else block=0
  last=course.distance
 }
 console.log(input,course.distance.toFixed(1),'m, turns active on',turns,'samples, longest pause',worst*.08,'s')
 assert(course.distance>(input==='straight'?850:1900))
 assert(worst<42)
}
