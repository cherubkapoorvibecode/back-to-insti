// Real UI in desktop Chrome and a touch viewport. No scene instrumentation.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {BASE='http://127.0.0.1:4196/',CAPTURE_DIR,ONLY,SKIP=0,PHONE}=process.env
;(async()=>{
 const {residences}=await import('../public/residences.js')
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 try{
 for(const phone of PHONE?[PHONE==='yes']:[false,true]){
  const tag=phone?'touch':'desktop'
  const p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1120,height:740},hasTouch:phone,isMobile:phone,reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  p.setDefaultTimeout(30000)
  const tap=s=>phone?p.tap(s):p.click(s)
  const stat=()=>p.innerText('#gameStat')
  const shot=async label=>{if(CAPTURE_DIR)await p.screenshot({path:CAPTURE_DIR+'/'+tag+'-'+label+'.jpg',quality:81})}
  const go=async id=>{await tap('#wingAction');await tap('[data-to="'+id+'"]')}
  await p.goto(BASE+'?place=gate',{waitUntil:'domcontentloaded'})
  await p.waitForSelector('#ui')
  const paths=await p.evaluate(async()=>{
   const {places}=await import('./places.js?v=4'),{route,allowed,dist}=await import('./geo.js')
   const start=places.find(p=>p.id==='gate')
   return places.filter(p=>p.hostel).map(q=>{const r=route(start.p,q.p,0);return [q.id,!!allowed(...q.p,.38),r.length,r.length?dist(r.at(-1),q.p):999]})
  })
  assert.equal(paths.length,21)
  assert.deepEqual(paths.filter(([,a,l,d])=>!a||!l||d>4),[])
  console.log(tag,'paths',JSON.stringify(paths.filter(([,a,l,d])=>!a||!l||d>4)),paths.length)
  for(const h of residences.filter(h=>h.id!==2).slice(+SKIP)){
   if(ONLY&&!ONLY.split(',').includes(h.slug))continue
   const t=Date.now()
   try{
    await tap('#explore');await tap('#visitHomes')
    assert.equal(await p.locator('#visitChoices button').count(),21)
    await tap('[data-visit="'+h.slug+'"]')
    await p.waitForSelector('#session.indoors');assert.match(await stat(),/Entrance/)
    const layout=await p.evaluate(()=>{
     const els=[...document.querySelectorAll('#session button,#gameHint,.game-top>div')].filter(b=>b.offsetWidth)
     return els.filter((el,i)=>{const a=el.getBoundingClientRect()
      return a.x<0||a.right>innerWidth+.5||a.bottom>innerHeight+.5||els.slice(i+1).some(e=>{
       const b=e.getBoundingClientRect();return a.right>b.left+2&&a.left<b.right-2&&a.top<b.bottom-2&&a.bottom>b.top+2
      })
     }).map(el=>el.id||'caption')
    })
    assert.deepEqual(layout,[])
    if(phone){
     const r=await p.locator('#gamePlay').boundingBox()
     const c=await p.context().newCDPSession(p)
     const touch=async type=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:r.x+r.width/2,y:r.y+r.height/2}]})
     await touch('touchStart')
     try{await p.waitForFunction(()=>document.querySelector('#gameStat').innerText.includes('Arcade'),null,{timeout:10000})}finally{await touch('touchEnd');await c.detach()}
    }else{
     await p.keyboard.down('Shift');await p.keyboard.down('w')
     try{await p.waitForFunction(()=>document.querySelector('#gameStat').innerText.includes('Arcade'),null,{timeout:10000})}finally{await p.keyboard.up('w');await p.keyboard.up('Shift')}
    }
    await tap('#gameExtra');assert.match(await stat(),/Floor 1/)
    await tap('[data-direct=main]');assert.match(await stat(),/Room/)
    await tap('#gameExtra');assert.match(await stat(),/Gallery/)
    await go('floor'+(h.floors-1));assert.match(await stat(),new RegExp('Floor '+(h.floors-1)+' '))
    await go('friends');assert.equal(await p.innerText('#gameExtra'),'Join friends')
    await tap('#gameExtra');assert.equal(await p.innerText('#gamePlay'),'Share chai')
    await tap('#gamePlay');assert.equal(await p.innerText('#gamePlay'),'Clear cups')
    await tap('#wingAction');assert.match(await stat(),new RegExp('Floor '+(h.floors-1)+' · Gallery'))
    await go('meal');assert.ok((await stat()).endsWith(h.dining))
    await tap('#gameExtra');assert.equal(await p.innerText('#gamePlay'),'Stand up')
    await tap('#gamePlay')
    await go('club');assert.ok((await stat()).endsWith(h.club));await tap('#gameExtra')
    assert.equal(await p.innerText('#gamePlay'),'Stand up')
    if(h.training){
     await go('training');assert.ok((await stat()).endsWith(h.training))
     await shot(h.slug+'-sport')
     await tap('#gameExtra');assert.ok((await stat()).endsWith(h.club))
    }
    if(h.id===13)for(const [id,title] of [['billiards','Pool room'],['bars','Open gym']]){
     await go(id);assert.ok((await stat()).endsWith(title));await shot(h.slug+'-'+id)
     await tap('#gameExtra');assert.ok((await stat()).endsWith(h.club))
    }
    if(h.id===19){await go('terrace');assert.match(await stat(),/Terrace/)}
    await go('yard');assert.match(await stat(),/Courtyard/);await shot(h.slug)
    await go('entry');assert.match(await stat(),/Entrance/)
    await tap('#gameExit');await p.waitForSelector('#localPlay')
    assert.equal(await p.getAttribute('#localPlay','data-hostel'),h.slug)
    assert.deepEqual(errors,[])
    console.log('PASS',tag,h.slug,(Date.now()-t)/1000)
   }catch(e){await shot(h.slug+'-error');console.log(tag,h.slug,errors,(await stat().catch(()=>'')));throw e}
  }
  await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
