// Observe position only. The entire approach uses the real controls, no teleports.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {BASE='http://127.0.0.1:4196/',CAPTURE_DIR}=process.env
assert.equal(new URL(BASE).hostname,'127.0.0.1')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 try{
  for(const mobile of [false,true]){
   const errors=[],label=mobile?'phone':'desktop'
   const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1260,height:790},isMobile:mobile,hasTouch:mobile})
   p.on('pageerror',e=>errors.push(e.message))
   await p.route('**/app.js?*',async r=>{
    const raw=await r.fetch()
    await r.fulfill({response:raw,body:(await raw.text())+'\nwindow.standQA=()=>atTheatre(x,z);'})
   })
   await p.goto(BASE+'?place=sac')
   await p.waitForSelector('#ui')
   const cdp=await p.context().newCDPSession(p)
   const touch=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:82,y}]:[]})
   const capture=async n=>{if(CAPTURE_DIR)await p.screenshot({path:CAPTURE_DIR+'/'+label+'-walk-'+n+'.jpg',quality:90})}
   await p.waitForTimeout(650)
   assert.match(await p.innerText('#next span'),/right arch/)
   if(mobile)await p.tap('#next')
   else await p.click('#next')
   await p.waitForTimeout(180)
   assert(await p.isHidden('#cancel'))
   async function forward(name,cond,turn){
    if(mobile){await touch('touchStart',510);await touch('touchMove',434)}
    else{await p.keyboard.down('Shift');await p.keyboard.down('w')}
    try{await p.waitForFunction(cond,null,{timeout:26000})}
    finally{
     if(mobile)await touch('touchEnd')
     else{await p.keyboard.up('w');await p.keyboard.up('Shift')}
     await p.waitForTimeout(430)
     console.log(label,name,await p.evaluate(()=>[...standQA(),localPlay.textContent,localPlay.hidden]))
     await capture(name)
    }
    if(turn){
     assert.equal(await p.innerText('#localPlay'),turn)
     if(mobile)await p.tap('#localPlay')
     else await p.keyboard.press('e')
     await p.waitForTimeout(190)
    }
   }
   await forward('arch',()=>standQA()[0]>-22.45,'Face the OAT steps')
   await forward('turn',()=>standQA()[1]<4.4,'Face the centre aisle')
   await forward('centre',()=>standQA()[0]>-.4,'Look at the stage')
   await forward('pit',()=>standQA()[1]>15)
   assert.deepEqual(errors,[])
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
