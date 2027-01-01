// Full road to porch to road round trip, controlled with real keyboard and touch input.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {BASE='http://127.0.0.1:4196/',CAPTURE_DIR}=process.env
assert.equal(new URL(BASE).hostname,'127.0.0.1')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 try{
  for(const phone of [false,true]){
   const name=phone?'touch':'desktop',errors=[]
   const p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1240,height:780},hasTouch:phone,isMobile:phone,reducedMotion:'no-preference'})
   const snap=async label=>{if(CAPTURE_DIR)await p.screenshot({path:CAPTURE_DIR+'/'+name+'-h2-'+label+'.jpg',quality:90})}
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(BASE+'?place=hostel2')
   await p.waitForSelector('#ui')
   await p.waitForTimeout(550)
   const touch=await p.context().newCDPSession(p)
   const point=(type,y)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:80,y}]:[]})
   try{
    if(phone){await point('touchStart',495);await point('touchMove',425)}
    else{await p.keyboard.down('Shift');await p.keyboard.down('w')}
    await p.waitForSelector('#h2Road',{timeout:48000})
   }finally{
    if(phone)await point('touchEnd')
    else{await p.keyboard.up('w');await p.keyboard.up('Shift')}
    await snap('in')
   }
   assert.match(await p.innerText('#gameStat'),/Ground floor/)
   if(phone)await p.tap('#h2Road')
   else await p.click('#h2Road')
   await p.waitForFunction(()=>document.querySelector('#gameStat').textContent.includes('Hostel Road'))
   await p.waitForSelector('#session',{state:'hidden',timeout:48000})
   await p.waitForSelector('#explore')
   await p.waitForTimeout(250)
   await snap('out')
   assert.equal(await p.locator('[data-h2]').count(),0)
   assert.deepEqual(errors,[])
   console.log(name,'PASS H2 from drive on foot, through porch and return to Hostel Road')
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
