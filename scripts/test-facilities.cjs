const assert=require('node:assert/strict'),{chromium}=require('playwright')
const {BASE='http://127.0.0.1:4196/',CAPTURE_DIR,PHONE,ONLY,SKIP,FAST}=process.env
;(async()=>{
 const {facilities,outside}=await import('../public/facilities.js')
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 try{
 for(const mobile of PHONE?[PHONE==='yes']:[false,true]){
  const name=mobile?'touch':'desktop'
  const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1120,height:740},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'})
  p.on('pageerror',e=>console.log('ERR',e.message))
  const errors=[];p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  p.on('console',m=>{if(m.type()==='error')console.log('browser',m.text().slice(0,120))})
  const tap=s=>mobile?p.tap(s):p.click(s)
  const snap=async key=>{if(CAPTURE_DIR)await p.screenshot({path:CAPTURE_DIR+'/'+name+'-'+key+'.jpg',quality:86})}
  const visible=s=>p.waitForSelector(s)
  const check=async(label)=>{
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,label)
   const fit=await p.evaluate(()=>[...document.querySelectorAll('#session button,#gameHint,.game-top>div')].every(el=>{
    const a=el.getBoundingClientRect()
    if(!a.width)return true
    return a.x>=0&&a.y>=0&&a.right<=innerWidth+.51&&a.bottom<=innerHeight+.51
   }))
   assert(fit,label)
  }
  p.setDefaultTimeout(20000)
  await p.goto(BASE+'?place=gate',{waitUntil:'domcontentloaded'})
  await visible('#ui')
  async function visit(id,mode){
   await tap('#explore');await tap('#visitSports')
   assert.equal(await p.locator('#visitChoices button').count(),facilities.length+outside.length)
   await tap('[data-visit="'+id+'"][data-action="'+mode+'"]')
  }
  if(!FAST){
   const audit=await p.evaluate(async()=>{
    const {places}=await import('./places.js?v=4'),{route,allowed,dist}=await import('./geo.js')
    const {facilities,outside}=await import('./facilities.js')
    const ids=new Set([...outside.map(a=>a[0]),...facilities.map(f=>f.parent)])
    const invalid=[]
    for(const id of ids){
     const q=places.find(q=>q.id===id)
     const a=route(places.find(p=>p.id==='gate').p,q.p,0)
     if(!allowed(...q.p,.39)||!a.length||dist(a.at(-1),q.p)>4)invalid.push(id)
    }
    return {count:ids.size,invalid}
   })
   console.log('anchors',name,audit);assert.deepEqual(audit.invalid,[])
  }
  for(const f of facilities.slice(+SKIP||0)){
   if(ONLY&&!ONLY.split(',').includes(f.id))continue
   try{
    await visit(f.parent,'hall:'+f.id)
    await visible('#session.indoors');await check(f.id)
    assert.equal(await p.innerText('#gameTitle'),f.name)
    if(mobile){
     const r=await p.locator('#gamePlay').boundingBox(),c=await p.context().newCDPSession(p)
     const touch=type=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:r.x+r.width/2,y:r.y+r.height/2}]})
     await touch('touchStart')
     try{await p.waitForFunction(txt=>document.querySelector('#gameStat').textContent!==txt,f.caption,{timeout:6000})}finally{await touch('touchEnd');await c.detach()}
    }else{
     await p.keyboard.down('w')
     try{await p.waitForFunction(txt=>document.querySelector('#gameStat').textContent!==txt,f.caption,{timeout:6000})}finally{await p.keyboard.up('w')}
    }
    await tap('[data-direct=main]');await snap(f.id)
    await tap('#gameExtra')
    assert.equal(await p.innerText('#gamePlay'),'Stand up');await tap('#gamePlay')
    await tap('#wingAction')
    const points=await p.locator('[data-to^="point"]').allTextContents()
    for(const [i,title] of points.entries()){
     if(i)await tap('#wingAction')
     await tap('[data-to=point'+i+']')
     assert.equal(await p.innerText('#gameStat'),title,f.id+' '+title)
    }
    await tap('#wingAction');await tap('[data-to=entry]')
    assert.equal(await p.innerText('#gameStat'),f.caption)
    await tap('#gameExit');await visible('#explore')
    assert.deepEqual(errors,[])
    console.log('PASS',name,f.id,points.length)
   }catch(e){await snap('error-'+f.id);console.log('failed',name,f.id,errors);throw e}
  }
  if(!ONLY)for(const [id,label,,mode] of outside){
   await visit(id,mode)
   if(mode==='view'){
    await p.waitForTimeout(270);await snap(id+'-outside')
    const here=await p.innerText('#here span')
    const expected=await p.evaluate(async id=>(await import('./places.js?v=4')).places.find(q=>q.id===id).name,id)
    assert.equal(here,expected,id)
    console.log('PASS',name,id,'view',here)
   }else{
    await visible('#gamePlay');await tap('#gameExit');await visible('#explore')
    console.log('PASS',name,id,'play')
   }
   assert.deepEqual(errors,[])
  }
  await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
