const fs=require('fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const page=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,240))})
 await page.goto((process.env.BASE||'http://127.0.0.1:4196/')+'?place=avenue')
 await page.waitForSelector('#ui')
 const data=await page.evaluate(async()=>{
  const {foliageAudit}=await import('./woodland.js')
  const {woodland,allowed,surface,route}=await import('./geo.js')
  const {scene,canopyAudit,standAudit}=await import('./scene.js')
  const {places}=await import('./places.js?v=4')
  const gate=places.find(p=>p.id==='gate').p
  const patches=scene.children.filter(q=>q.name==='Satellite canopy')
  const mem=patches.map(p=>p.geometry).reduce((n,g)=>n+Object.values(g.attributes).reduce((v,a)=>v+a.array.byteLength,0)+g.index.array.byteLength,0)
  let roads=woodland.groups.filter(([x,z])=>surface(x,z)>174)
  const labels=places.filter(q=>q.shape)
  const walkPaths=labels.filter(q=>!route(gate,q.p,0)?.length)
  const rejected=woodland.groups.filter(([x,z])=>allowed(x,z,.18))
  const bad=places.filter(q=>!allowed(...q.p,.55))
  const footprintMismatch=woodland.photos.filter(([x,z])=>allowed(x,z,.18)).length
  return {footprintMismatch,foliageAudit,canopyAudit,standAudit,geometryMB:mem/1048576,tiles:patches.length,roads:roads.length,nominalCount:woodland.groups.length,rootsPassable:rejected.length,doors:labels.length,bad:bad.map(q=>q.name),unreached:walkPaths.map(q=>q.name)}
 })
 console.log(data,errors)
 assert.equal(data.rootsPassable,0)
 assert.equal(data.foliageAudit.skipped,0)
 assert.equal(data.foliageAudit.groups,data.nominalCount)
 assert.equal(data.footprintMismatch,0)
 assert.equal(data.doors,51)
 if(process.env.CAPTURE_DIR){
  fs.writeFileSync(process.env.CAPTURE_DIR+'/launch.json',JSON.stringify(data))
  await page.screenshot({path:process.env.CAPTURE_DIR+'/phone.jpg',quality:90})
 }
 assert.deepEqual(errors,[])
 assert.deepEqual(data.bad,[])
 assert.deepEqual(data.unreached,[])
 for(const k of ['excess','above'])assert.equal(data.foliageAudit[k],0)
 assert.equal(data.roads,0)
 assert.equal(data.canopyAudit.maxExcess,0)
 assert.equal(data.standAudit.outside,0)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
