// Smoke test on loopback only. Use actual keyboard and touch holds on the game.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const base=process.env.BASE||'http://127.0.0.1:4196/',out=process.env.CAPTURE_DIR
assert.equal(new URL(base).hostname,'127.0.0.1')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 try{
 for(const phone of [false,true]){
 const name=phone?'touch':'desktop',errors=[],p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1230,height:775},isMobile:phone,hasTouch:phone})
 const shot=async label=>out&&p.screenshot({path:out+'/'+name+'-'+label+'.jpg',quality:90})
 p.on('pageerror',e=>errors.push(e.message))
 const click=s=>phone?p.tap(s):p.click(s)
 p.setDefaultTimeout(25000)
 const c=phone?await p.context().newCDPSession(p):null
 async function hold(on,look=false){
  if(!phone)return p.keyboard[on?'down':'up'](look?'b':'w')
  const rect=await p.locator(look?'#lookBack':'#runHold').boundingBox()
  await c.send('Input.dispatchTouchEvent',{type:on?'touchStart':'touchEnd',touchPoints:on?[{x:rect.x+rect.width/2,y:rect.y+rect.height/2}]:[]})
 }
 try{
 await p.goto(base+'?place=oat')
 await p.waitForSelector('#talkNearby')
 await shot('oat')
 if(phone)await click('#talkNearby');else await p.keyboard.press('q')
 await p.waitForSelector('#backstage[open]')
 assert.equal(await p.innerText('#stageTitle'),'Asha')
 for(let i=0;i<3;i++)await click('#stageChoices button:first-child')
 await p.waitForSelector('#runBoard')
 assert.equal(await p.innerText('#stageWhistles'),'2')
 await hold(true)
 await p.waitForSelector('#stageCue:has-text("Grab")')
 await p.waitForTimeout(1150)
 await hold(false)
 await hold(true,true);await p.waitForTimeout(200);await shot('pursuit');await hold(false,true)
 await hold(true)
 await p.waitForSelector('#stageCue:has-text("Reach")')
 await hold(false)
 if(phone){await click('#whistle');await click('#stageTurn')}else{await p.keyboard.press('q');await p.keyboard.press('e')}
 await shot('stage')
 assert.equal(await p.innerText('#stageWhistles'),'1')
 await hold(true)
 await p.waitForFunction(()=>document.querySelector('#backstage').open||parseFloat(document.querySelector('#stageCue').textContent.split('· ')[1])<=2)
 await hold(false)
 if(phone)await click('#stageTurn');else await p.keyboard.press('e')
 await hold(true);await p.waitForSelector('#backstage[open]');await hold(false)
 console.log(name,await p.innerText('#stageTitle'),await p.innerText('#stageInfo'))
 assert.equal(await p.innerText('#stageTitle'),'You stole the show')
 await click('#stageChoices button:nth-child(2)')
 await p.waitForSelector('#runBoard');await hold(true);await p.waitForSelector('#stageCue:has-text("Grab")')
 await p.waitForTimeout(830);await hold(false)
 await p.waitForSelector('#backstage[open]');assert.equal(await p.innerText('#stageTitle'),'Tagged!')
 await click('#stageChoices button:first-child')
 if(phone)await click('#stopRun');else await p.keyboard.press('Escape')
 await p.waitForSelector('#explore');await click('#friends');await p.waitForSelector('#joinFriends')
 assert.deepEqual(errors,[])
 console.log(name,'PASS perk, chase, look-back, win, tag, replay, exit and chat')
 }catch(e){await shot('error');console.log(await p.evaluate(()=>['stageCue','stageTitle','stageInfo','stageClock','loading'].map(id=>document.getElementById(id).textContent)),errors);throw e}
 await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
