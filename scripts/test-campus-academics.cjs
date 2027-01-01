const {run,assert}=require('./campus-browser.cjs')
run('academic',async({p,click,snap,load,log,label,fit,ph})=>{
 await load('?place=jal')
 await p.waitForSelector('#here:has-text("Jalvihar Guest House")')
 await snap('jal')
 const stats=await p.evaluate(async()=>{
  const {places}=await import('./places.js?v=4'),{route,dist,allowed,crowns,visibleCrowns,db}=await import('./geo.js'),{inBuilding}=await import('./landmark-pins.js')
  const set=places.filter(q=>q.parts&&q.id!=='oat')
  const invalid=set.filter(q=>!inBuilding(q,q.pin)||!allowed(...q.p,.55)).map(q=>q.name)
  const near=places.filter(q=>['jal','lhc3','hostel1','hostel2','hostel3','hostel16','shiru'].includes(q.id)||['Desai Sethi School','Lecture Hall Complex','SJMSOM'].includes(q.name))
  const paths=near.map(q=>{
   const path=route(places.find(q=>q.id==='gate').p,q.p,0)
   return {id:q.id,name:q.name,p:q.p,pin:q.pin,n:path.length,gap:dist(path.at(-1),q.p),allowed:allowed(...q.p,.55)}
  })
  const j=near.find(q=>q.id==='jal')
  const pond=Math.min(...db.pond.map(([a,b],i)=>{
   const [d,e]=db.pond[(i+1)%db.pond.length],dx=d-a,dz=e-b
   const t=Math.min(1,Math.max(0,((j.p[0]-a)*dx+(j.p[1]-b)*dz)/(dx*dx+dz*dz||1)))
   return Math.hypot(j.p[0]-a-t*dx,j.p[1]-b-t*dz)
  }))
  const removed=crowns.filter(t=>!visibleCrowns.includes(t)).map(t=>t.slice(0,2))
  const lab=db.b.find(q=>q[0]===315435070)
  return {n:set.length,invalid,paths,pond,raw:crowns.length,visible:visibleCrowns.length,removed,identicalLab:JSON.stringify(lab[2].slice(0,-1).sort())===JSON.stringify(db.b.find(q=>q[0]===52656836)[2].slice(0,-1).sort())}
 })
 log(JSON.stringify(stats))
 assert.deepEqual(stats.invalid,[]);assert.equal(stats.visible,2201);assert.equal(stats.raw,2203);assert(stats.pond>24);assert(stats.identicalLab)
 assert.deepEqual(stats.paths.filter(q=>q.n<1||q.gap>4||!q.allowed),[])
 await click('#atlas')
 let results=await p.evaluate(async()=>{
  const {classes}=await import('./teaching.js')
  const search=document.querySelector('#search')
  let fail=[]
  for(const c of classes){
    search.value=c.code;search.dispatchEvent(new Event('input',{bubbles:true}))
    const chosen=document.querySelector('#selected').textContent,inside=document.querySelector('#inside')
    if(chosen!==c.place||inside.textContent!=='Enter '+c.code||inside.hidden)fail.push([c.code,chosen,inside.textContent])
  }
  return {n:classes.length,fail}
 })
 log('map room checks',results);assert.deepEqual(results,{n:44,fail:[]})
 for(const [i,[query,room,block,stop]] of [
  ['LA001','LA001','L3','Lecture Hall Complex 3'],['LA-002','LA002','L3','Lecture Hall Complex 3'],['LA201','LA201','L3','Lecture Hall Complex 3'],['LA 202','LA202','L3','Lecture Hall Complex 3'],['LC001','LC001','L1','Lecture Hall Complex'],['LH301','LH301','L2','Lecture Hall Complex'],['IC4','IC4','SOM','SJMSOM']
 ].entries()){
  if(i)await click('#atlas')
  await p.fill('#search',query)
  if(i===0)await snap('LA001-map')
  assert.equal(await label('selected'),stop)
  assert.equal(await label('inside'),'Enter '+room)
  await click('#inside')
  await p.waitForSelector('#session:not([hidden])')
  const title=await label('gameTitle'),s=await label('gameStat')
  log(query,title,s)
  assert(title.includes(block));assert(s.includes(room))
  await fit('#session button,#gameHint,.game-top>div')
  if(i<5)await snap(room)
  await click('#gameExit')
  await p.waitForFunction(name=>document.querySelector('#here span')?.textContent===name,stop,{timeout:3500})
  if(!i)await snap('L3-exit')
 }
 await click('#atlas');await p.fill('#search','L3');assert.equal(await label('selected'),'Lecture Hall Complex 3');log('L3 alias',await label('inside'))
},true)
