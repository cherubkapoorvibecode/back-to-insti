// Playwright and a local static server. BASE can also target a published build.
const assert=require('node:assert/strict'),{chromium}=require('playwright')
const base=process.env.BASE||'http://127.0.0.1:4196/'
async function run(b,phone){
 const viewport=phone?{width:375,height:748}:{width:1040,height:650}
 const p=await b.newPage({viewport,hasTouch:phone,isMobile:phone,reducedMotion:'no-preference'})
 const which=phone?'phone':'desktop',errors=[]
 const click=s=>phone?p.tap(s):p.click(s)
 const label=id=>p.textContent('#'+id)
 const snap=async name=>{
  if(process.env.CAPTURE_DIR)await p.screenshot({path:process.env.CAPTURE_DIR+'/'+which+'-'+name+'.jpg',quality:93})
 }
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-150))})
 p.setDefaultTimeout(90000)
 try{
  await p.goto(base+'?place=hostel2',{waitUntil:'domcontentloaded'})
  await p.waitForSelector('#localPlay')
  assert.equal(await label('localPlay'),'Enter H2')
  await snap('gate')
  await click('#localPlay');await p.waitForSelector('#gamePlay')
  await snap('entrance')
  const walk=async (btn,expected)=>{
   await click('#'+btn)
   await p.waitForFunction(()=>document.querySelector('#gameExtra').textContent!=='Stop walk')
   await p.waitForTimeout(800)
   const stat=await label('gameStat')
   console.log(which,stat)
   assert.match(stat,expected)
  }
  const fit=async()=>assert.ok(await p.evaluate(()=>{
   const rects=Array.from(document.querySelectorAll('#session button,#gameHint,.game-top>div')).map(b=>b.getBoundingClientRect()).filter(r=>r.width)
   return rects.every((r,i)=>r.left>=0&&r.right<=innerWidth+.1&&r.top>=0&&r.bottom<=innerHeight+.1&&rects.every((q,j)=>i===j||q.left>=r.right||q.right<=r.left||q.top>=r.bottom||q.bottom<=r.top))
  }),'controls overlap')
  await fit()
  await click('#h2Courtyard')
  assert.equal(await label('gameExtra'),'Stop walk')
  await click('#gameExtra')
  assert.notEqual(await label('gameExtra'),'Stop walk')
  await walk('h2Courtyard',/Courtyard/)
  await snap('court');await fit()
  // Interrupt and finish a normal walk first. Then test the accessible
  // mode independently, including stairs and room returns.
  await p.emulateMedia({reducedMotion:'reduce'})
  await walk('h2Mess',/Mess/)
  await snap('mess');await fit()
  await walk('gameExtra',/Mess/)
  assert.equal(await label('gameExtra'),'Sit down')
  await click('#gameExtra')
  await p.waitForTimeout(1100);await snap('lunch')
  assert.equal(await label('gamePlay'),'Stand up')
  assert.equal(await label('gameExtra'),'Talk')
  await click('#gameExtra')
  assert.match(await label('gameHint'),/roti/)
  await fit()
  await click('#gamePlay')
  await click('#gameExit')
  await p.waitForSelector('#localPlay');await click('#localPlay')
  if(!phone){
   await p.keyboard.down('w')
   await p.waitForFunction(()=>document.querySelector('#gameStat').textContent.startsWith('Stairs'))
   await p.keyboard.up('w')
  }else{
   const area=await p.locator('#gamePlay').boundingBox(),input=await p.context().newCDPSession(p)
   await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:area.x+30,y:area.y+17}]})
   await p.waitForFunction(()=>document.querySelector('#gameStat').textContent.includes('Verandah'))
   await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }
  await walk('gameExtra',/First floor · Verandah/)
  await snap('verandah')
  await walk('wingAction',/First floor · Hostel room/)
  await snap('study');await fit()
  if(phone){await p.setViewportSize({width:748,height:375});await fit();await p.setViewportSize(viewport)}
  await walk('wingAction',/First floor · Verandah/)
  assert.equal(await label('gameExtra'),'Join friends')
  await click('#gameExtra');await p.waitForSelector('#roomGame')
  await snap('friends')
  assert.equal(await label('wingAction'),'Back to corridor')
  const done=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('powai.day.2')||'{}').stops||[])
  assert.deepEqual(await done(),[])
  await click('#gamePlay')
  await snap('chai')
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem('powai.day.2')||'{}').stops?.includes('hostel2'))
  await click('#wingAction')
  assert.equal(await label('gameExtra'),'Join friends')
  await walk('wingAction',/First floor · Hostel room/)
  await walk('gameExtra',/First floor · Verandah/)
  if(!process.env.QUICK){
   await walk('gameExtra',/Second floor · Verandah/)
   await walk('gameExtra',/First floor · Verandah/)
   await walk('gameExtra',/Ground floor · Verandah/)
  }
  await click('#gameExit');await p.waitForSelector('#explore')
  assert.equal(await p.locator('[data-h2]').count(),0)
  await click('#explore');await click('[data-place=hostel]');await p.waitForSelector('#gamePlay')
  assert.match(await label('gameStat'),/Entrance/)
  await click('#gameExit')
  await p.goto(base+'?place=hostel5&play=explore',{waitUntil:'domcontentloaded'})
  await p.waitForSelector('#gamePlay')
  assert.equal(await label('gameTitle'),'Hostel 5')
  assert.deepEqual(await done(),['hostel2'])
  assert.deepEqual(errors,[])
  console.log('PASS',which)
 }finally{console.log(which,errors);await p.close()}
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{for(const phone of [false,true])await run(b,phone)}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
