import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {season,fixture,restore,finishRound,standings,margin,race,catchZone} from '../public/league.js'
const roster=JSON.parse(readFileSync(new URL('../public/directory-data.json',import.meta.url))).filter(q=>/^hostel[0-9]+$/.test(q.id)||q.id==='tansa').map(q=>q.id.replace('hostel','H'))
assert.equal(roster.length,21)
let count=0,shared=0
for(const sport of ['courts','pool'])for(const team of roster)for(let n=1;n<=12;n++){
 let s=season(sport,team,roster,n)
 assert.equal(new Set(s.teams).size,4)
 assert.equal(s.teams[0],team)
 assert.equal(restore(JSON.stringify(s),sport==='courts'?'pool':'courts',roster),null)
 const seen=new Set()
 for(let i=0;i<3;i++){
  const m=fixture(s)
  assert.deepEqual(fixture(restore(JSON.stringify(s),sport,roster)),m)
  const {home,away,other:[a,b]}=m
  assert.equal(new Set([home,away,a,b]).size,4)
  for(const pair of [[home,away],[a,b]])seen.add(pair.sort().join('/'))
  assert.equal(m.powers.filter(k=>k>=.58&&k<=.66).length,2+i)
  const their=sport==='pool'?m.time:i+2,our=their+(sport==='pool'?-1:1)*(1-i)
  s=finishRound(s,our,their)
  assert.equal(s.results.length,i+1)
  const table=standings(s)
  for(const row of table){
   assert.equal(row.wins+row.losses+row.draws,i+1)
   assert.equal(row.points,row.wins*3+row.draws)
  }
  assert.equal(table.reduce((n,row)=>n+row.diff,0),0)
  assert.equal(table.find(row=>row.id===home).points,[3,4,4][i])
  for(let k=1;k<table.length;k++){
   const prev=table[k-1],row=table[k]
   assert.ok(prev.points>row.points||prev.points===row.points&&prev.diff>=row.diff)
   if(prev.points===row.points&&prev.diff===row.diff){shared++;assert.equal(row.rank,prev.rank)}
   else assert.equal(row.rank,k+1)
  }
 }
 assert.equal(seen.size,6)
 assert.equal(fixture(s),null)
 assert.throws(()=>finishRound(s,1,1))
 assert.deepEqual(restore(JSON.stringify(s),sport,roster),s)
 for(const raw of ['bad','{}',JSON.stringify({...s,teams:[team,team,team,team]}),JSON.stringify({...s,results:[[-1,1]]})])assert.equal(restore(raw,sport,roster),null)
 count++
}
assert.ok(shared>0)
assert.equal(margin('pool',2925,3010),85)
assert.equal(margin('courts',1,3),-2)
function timeTrial(fps,aim){
 const r=race()
 r.tick(4);assert.equal(r.distance,0);assert.equal(r.score,null)
 r.stroke()
 for(let i=0;i<fps*90&&r.score===null;i++){
  r.tick(1/fps)
  if(!r.used&&r.meter>=aim){r.stroke();assert.equal(r.stroke(),undefined)}
  if(r.distance<50)assert.equal(r.score,null)
 }
 assert.equal(r.distance,50)
 const t=r.score
 r.tick(32);r.stroke()
 assert.equal(r.score,t)
 return t
}
const short=race()
short.stroke();short.tick(5)
assert.ok(short.distance<2&&short.distance>1)
short.tick(50);assert.equal(short.score,null)
for(const fps of [15,30,60,90,120]){
 const fast=timeTrial(fps,catchZone.centre),slow=timeTrial(fps,.1)
 assert.ok(fast<2900&&slow>3800)
 console.log(fps,'fps',fast/100,slow/100)
}
console.log('PASS',count,'round robins, ranks, ties, storage, incomplete lengths and timing')
