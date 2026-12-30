const assert=require('node:assert/strict'),{chromium}=require('playwright')
const base=process.env.BASE||'http://127.0.0.1:4196/'
const run=async(b,phone)=>{
 const tag=phone?'phone':'desktop'
 const p=await b.newPage({viewport:phone?{width:375,height:730}:{width:1160,height:710},hasTouch:phone,isMobile:phone})
 p.setDefaultTimeout(45000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))})
 const click=s=>phone?p.tap(s):p.click(s)
 const see=s=>p.waitForSelector(s,{state:'visible'})
 const snap=async n=>{if(process.env.CAPTURE_DIR)await p.screenshot({path:process.env.CAPTURE_DIR+'/'+tag+'-'+n+'.jpg',quality:91})}
 await p.goto(base+'?place=boat&play=crocodile')
 await p.waitForFunction(()=>parseInt(gameStat.textContent)>=2)
 assert.equal(await p.textContent('#gameTitle'),'Crocodile ride')
 const stats=await p.evaluate(async()=>{
  const {scene,canopyAudit,standAudit}=await import('./scene.js')
  const {places}=await import('./places.js?v=3'),{allowed}=await import('./geo.js')
  const {inBuilding}=await import('./landmark-pins.js')
  window.pair=scene.getObjectByName('Boat House · crocodiles').children
  const sites=places.filter(q=>q.shape)
  return {canopyAudit,standAudit,total:sites.length,misplaced:sites.filter(q=>!inBuilding(q,q.pin)||!allowed(...q.p,.55)).map(q=>q.name),unreachable:places.filter(q=>!allowed(...q.p,.55)).map(q=>q.name)}
 })
 console.log(tag,JSON.stringify(stats))
 assert.equal(stats.canopyAudit.maxExcess,0);assert.equal(stats.standAudit.outside,0)
 assert.equal(stats.total,50);assert.deepEqual(stats.misplaced,[]);assert.deepEqual(stats.unreachable,[])
 const visits=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('powai.day.2')||'{}').stops||[])
 assert.deepEqual(await visits(),[])
 const before=await p.evaluate(()=>pair[0].quaternion.toArray())
 await snap('chase')
 if(phone){
  const c=await p.context().newCDPSession(p)
  const touch=(type,x,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
  await touch('touchStart',90,340);await touch('touchMove',235,340);await touch('touchEnd')
  const {x,y,width,height}=await p.locator('#gamePlay').boundingBox()
  await touch('touchStart',Math.round(x+width/2),Math.round(y+height/2))
  await p.waitForFunction(()=>pair[1].scale.x>1.42)
  await touch('touchEnd')
 }else{
  await p.keyboard.down('d');await p.keyboard.down('Space')
  await p.waitForFunction(()=>pair[1].scale.x>1.42)
  await p.keyboard.up('d');await p.keyboard.up('Space')
 }
 await p.waitForFunction(()=>pair[1].scale.x<1.12)
 const after=await p.evaluate(()=>pair[0].quaternion.toArray())
 assert(Math.abs(after.reduce((s,a,i)=>s+a*before[i],0))<.996)
 await click('#gameExtra');await p.waitForTimeout(1600)
 assert.equal(await p.textContent('#gameExtra'),'Chase view')
 await snap('side')
 if(phone)await click('#gameExit');else await p.keyboard.press('Escape')
 await see('#localPlay')
 assert.deepEqual(await visits(),[])
 console.log(tag,'boost, steer, camera, shore, no extra visit')
 await click('#explore');await click('[data-place="crocodile"]')
 await see('#gamePlay');await click('#sessionPlan');await see('#dayPlan')
 await click('#dayPlan .close');await click('#gameExit')
 await click('#atlas');await p.fill('#search','Central Library')
 await click('#results button');await see('#guideMe')
 assert.match(await p.textContent('#selected'),/Central Library/)
 await click('#plus');await snap('map');await click('#guideMe');await see('#cancel')
 await click('#cancel')
 await click('#atlas');await p.fill('#search','Hostel 2 ');await click('#results button')
 await click('#jump');await see('#here')
 console.log(tag,'jump',await p.textContent('#here'))
 for(let i of [1,2,3,0]){
  await click('.modes button:nth-child('+(i+1)+')')
  await p.waitForFunction(i=>document.querySelectorAll('.modes button')[i].getAttribute('aria-pressed')==='true',i)
 }
 await p.goto(base+'?place=boat&play=1')
 await see('#localPlay');await snap('shore')
 const v=await visits()
 await click('#localPlay');await see('#gamePlay');await click('#gameExit');await see('#localPlay')
 assert.deepEqual(await visits(),v)
 assert.deepEqual(errors,[])
 console.log('PASS',tag,'ride, access from sunset and Things to do, map routing, modes')
 await p.close()
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--disable-background-timer-throttling']})
 try{for(let phone of [false,true])await run(b,phone)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
