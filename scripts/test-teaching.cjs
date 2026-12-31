const assert=require('node:assert/strict'),{chromium}=require('playwright')
const base=process.env.BASE||'http://127.0.0.1:4196/',dir=process.env.CAPTURE_DIR
;(async()=>{
 const {classes}=await import('../public/teaching.js')
 assert.equal(classes.length,44);assert.equal(new Set(classes.map(r=>r.code)).size,44)
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 for(const phone of [false,true]){
  const label=phone?'phone':'desk',p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1260,height:820},isMobile:phone,hasTouch:phone})
  p.setDefaultTimeout(20000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,178))})
  const click=s=>phone?p.tap(s):p.click(s)
  const snap=async name=>{if(dir){await p.waitForTimeout(220);await p.screenshot({path:dir+'/'+label+'-'+name+'.jpg',quality:92})}}
  await p.goto(base+'?show=classes')
  await p.waitForSelector('#blockChoices [data-room]')
  assert.equal(await p.locator('[data-room]').count(),44)
  await snap('list')
  for(const [i,r] of classes.entries()){
   if(i)await click('#wingAction')
   await click('[data-room="'+r.code+'"]')
   await p.waitForSelector('#gameStat:has-text("'+r.code+'")')
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
   if(['LA001','LC101','LT204','LH302','IC3','IC4'].includes(r.code)){
    await snap(r.code)
    for(let j=0;j<3;j++)await click('#gameExtra')
    await p.waitForSelector('#gameStat:has-text("lectern")')
    await snap(r.code+'-lectern')
    await click('#gamePlay');await p.waitForSelector('#gameHint:has-text("8.8 m")')
   }
   if(!((i+1)%10))console.log(label,'classrooms',i+1)
  }
  await click('#gameExit')
  await click('#atlas');await p.fill('#panel input[type=search]','LT 105');await click('#inside')
  await p.waitForSelector('#gameStat:has-text("LT105")')
  await click('#gameExit');await p.waitForSelector('#here:has-text("Lecture Hall Complex")')
  await p.goto(base+'?room=IC2');await p.waitForSelector('#gameStat:has-text("IC2")');await click('#gameExit')
  await p.waitForSelector('#here:has-text("SJMSOM")')
  assert.deepEqual(errors,[]);console.log(label,'44 rooms, 6 lecterns & launches, map, IC link and exits passed')
  await p.close()
 }
 await b.close()
})().catch(e=>{console.log(e);process.exit(1)})
