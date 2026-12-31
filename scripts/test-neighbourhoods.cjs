const {chromium}=require('playwright'),assert=require('node:assert/strict')
const base=process.env.BASE||'http://127.0.0.1:4196/',dir=process.env.CAPTURE_DIR
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 for(const phone of [false,true]){
  const name=phone?'mob':'pc',p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1240,height:776},isMobile:phone,hasTouch:phone})
  p.setDefaultTimeout(18000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,280))})
  const click=s=>phone?p.tap(s):p.click(s)
  const snap=async id=>{await p.waitForTimeout(350);if(dir)await p.screenshot({path:dir+'/'+name+'-'+id+'.jpg',quality:90})}
  const touch=phone?await p.context().newCDPSession(p):null
  await p.goto(base+'?show=housing');await p.waitForSelector('[data-address]')
  const homes=await p.evaluate(async()=>{
   const {places}=await import('./places.js?v=4'),{route,allowed,dist}=await import('./geo.js')
   const gate=places.find(q=>q.id==='gate')
   return places.filter(q=>q.housing).map(q=>{
    const path=route(gate.p,q.p,0)
    return {name:q.name,id:q.id,point:q.p.map(Math.round),safe:!!allowed(...q.p,.6),gap:path.length?Math.round(dist(path.at(-1),q.p)):999}
   })
  })
  console.log(name,homes.map(q=>[q.id,q.point,q.safe,q.gap]))
  assert.equal(homes.length,8)
  for(const [i,q] of homes.entries()){
   if(i){await click('#explore');await click('#homesList')}
   await click('[data-address="'+q.id+'"] button:last-child')
   await p.waitForSelector('#here span:has-text("'+q.name+'")')
   await snap(q.id)
   if(touch){
    const drag=(type,y)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:80,y}]:[]})
    await drag('touchStart',490);await drag('touchMove',425);await p.waitForSelector('#stick')
    await p.waitForTimeout(380);await drag('touchEnd');await p.waitForSelector('#stick',{state:'hidden'})
   }else{
    await p.keyboard.down('w');await p.waitForTimeout(380);await p.keyboard.up('w')
   }
  }
  await click('#explore');await click('#homesList');await click('[data-address="ananta"] button:first-of-type');await p.waitForSelector('#cancel')
  await click('#cancel')
  for(const q of ['Basketball Courts','Main Gate Road','Main Gate']){
   await click('#atlas');await p.fill('#search',q);await click('#jump');await snap(q.replaceAll(' ',''))
  }
  for(const sky of ['gold','rain','day']){
   await click('#explore');await click('[data-sky='+sky+']')
   if(await p.isVisible('#things'))await click('#things .close')
   await snap(sky)
  }
  assert.deepEqual(errors,[]);assert(homes.every(q=>q.safe&&q.gap<5))
  console.log(name,'route, housing, weather passed');await p.close()
 }
 await b.close()
})().catch(e=>{console.log(e);process.exit(1)})
