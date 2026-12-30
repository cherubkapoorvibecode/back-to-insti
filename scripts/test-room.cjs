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
 await p.goto(base+'?place=hostel2&play=1')
 await see('#roomGame');await snap('friend')
 await click('#roomGame');await see('#carrom')
 const fits=()=>p.locator('#carrom').evaluate(el=>el.scrollWidth<=el.clientWidth+1)
 assert(await fits())
 await snap('carrom')
 await p.locator('#power').focus();await p.keyboard.press('End');await p.keyboard.press('ArrowLeft')
 await click('#strike')
 await p.waitForFunction(()=>!document.getElementById('strike').disabled)
 assert.equal(await p.textContent('#myScore'),'1')
 await click('#carrom .close')
 await click('#session .takePicture');await see('#print')
 assert.equal(await p.getAttribute('#print img','alt'),'Winner buys chai')
 await click('#resumeDay')
 await click('#roomGame');assert.equal(await p.textContent('#myScore'),'1')
 await p.locator('#board').focus();await p.keyboard.press('ArrowRight')
 await p.keyboard.press('Enter');await p.waitForFunction(()=>!document.getElementById('strike').disabled)
 if(phone){
  await p.setViewportSize({width:730,height:375})
  await snap('board-wide');assert(await fits())
  await p.setViewportSize({width:375,height:730})
 }
 await click('#carrom .close')
 await click('#gameExit');await see('#ui')
 assert.equal(await p.textContent('#openPlan span'),'0 / 8')
 await click('#explore');await click('#activities [data-place=hostel2]')
 await click('#roomGame');assert.equal(await p.textContent('#myScore'),'0')
 await click('#carrom .close')
 await click('#gamePlay')
 await click('#gameExit')
 await p.waitForFunction(()=>document.querySelector('#openPlan span').textContent==='1 / 8')
 assert.deepEqual(errors,[])
 console.log('PASS',tag,'pocket, postcard, re-open, restart, clear, actual tea credit')
 await p.close()
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--disable-background-timer-throttling']})
 try{for(let phone of [false,true])await run(b,phone)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
