// Non-reduced, uninterrupted guided walks, early stop, direct links and
// keyboard/touch round trips. Exercise the application at loopback only.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {BASE='http://127.0.0.1:4196/',CAPTURE_DIR}=process.env
assert(['localhost','127.0.0.1'].includes(new URL(BASE).hostname))
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 try{
  for(const touch of [false,true]){
   const device=touch?'phone':'desktop',errors=[]
   async function page(url){
    const p=await b.newPage({viewport:touch?{width:320,height:568}:{width:1280,height:800},hasTouch:touch,isMobile:touch})
    p.setDefaultTimeout(36000)
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto(BASE+url,{waitUntil:'domcontentloaded'})
    return p
   }
   let p=await page('field-guide.html')
   const tap=sel=>touch?p.tap(sel):p.click(sel)
   const shot=async n=>{if(CAPTURE_DIR)await p.screenshot({path:CAPTURE_DIR+'/'+device+'-'+n+'.jpg',quality:90})}
   const stat=()=>p.innerText('#gameStat')
   const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('dialog[open]')].every(d=>d.scrollWidth<=d.clientWidth+1)))
   const arrive=async()=>p.waitForFunction(()=>document.querySelector('#gameExtra').textContent!=='Stop walk')
   await p.waitForSelector('#residenceCards a')
   assert.equal(await p.locator('article h3 a').count(),55)
   await fit();await shot('guide');await p.close()
   p=await page('?place=hostel14&play=explore')
   await p.waitForSelector('#session.indoors')
   await shot('entry');await tap('#gameExtra');await p.waitForSelector('[data-direct=skip]')
   await tap('#gameExtra');assert.notEqual(await p.innerText('#gameExtra'),'Stop walk')
   await tap('#gameExtra');await arrive();assert.match(await stat(),/Floor 1/)
   await tap('[data-direct=main]');await arrive();assert.match(await stat(),/Room/)
   await p.waitForTimeout(960);await shot('room')
   await tap('#gameExtra');await arrive();assert.match(await stat(),/Gallery/)
   if(touch)await tap('.insideMap')
   else{await p.focus('#wingAction');await p.keyboard.press('Enter')}
   await p.waitForSelector('.innerGuide[open]');await fit();await shot('plan')
   await tap('[data-to=meal]');await tap('[data-direct=skip]');assert.match(await stat(),/Basement/)
   if(touch){await p.setViewportSize({width:844,height:390});await shot('landscape')}
   await tap('#gameExit');await p.waitForSelector('#localPlay')
   await tap('#atlas');await p.fill('#search','H20');assert.match(await p.innerText('#selected'),/Hostel 4/)
   await p.fill('#search','H3');await shot('map');await tap('#inside')
   assert.equal(await p.innerText('#gameTitle'),'Hostel 3')
   await tap('#gameExit')
   if(touch)await p.setViewportSize({width:390,height:844})
   await tap('#atlas');await p.fill('#search','table tennis');await tap('#inside')
   await p.waitForSelector('.indoors')
   assert.equal(await p.innerText('#gameTitle'),'Table tennis')
   await tap('#wingAction');await tap('[data-to=hall-yoga]');assert.equal(await p.innerText('#gameTitle'),'Yoga hall')
   await tap('#gameExit');await p.waitForSelector('#localPlay')
   for(const [term,action] of [['pool','Swim'],['pool gym','Tour'],['yoga','Tour']]){
    await tap('#atlas');await p.fill('#search',term)
    assert.equal(await p.innerText('#inside'),action)
    await tap('#inside')
    if(term==='yoga')assert.equal(await p.innerText('#gameTitle'),'Yoga hall')
    if(term==='pool gym')assert.equal(await p.innerText('#gameTitle'),'Pool gym')
    await tap('#gameExit');await p.waitForSelector('#explore')
   }
   await p.close()
   p=await page('?place=indoor&hall=volleyball')
   await p.waitForSelector('#session.indoors');assert.equal(await p.innerText('#gameTitle'),'Indoor volleyball')
   await tap('[data-direct=main]');await arrive();assert.equal(await stat(),'Court 1')
   await p.waitForTimeout(850);await shot('hall')
   await tap('#gameExit')
   for(const i of [1,2,3,4,1]){
    await tap('.modes button:nth-child('+i+')')
    assert.equal(await p.getAttribute('.modes button:nth-child('+i+')','aria-pressed'),'true')
    if(i!==4){await p.keyboard.down('w');await p.waitForTimeout(430);await p.keyboard.up('w')}
   }
   await p.close();assert.deepEqual(errors,[]);console.log('PASS',device,'guide, fresh H14 stairs & room, map enter, hall switch, volleyball, four modes')
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
