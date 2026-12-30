// Run with the project’s existing Playwright and Chrome against the loopback build.
const assert=require('node:assert/strict'),{chromium}=require('playwright')
const base=process.env.BASE||'http://127.0.0.1:4196/',shots=process.env.CAPTURE_DIR
const ids=['gulmohar','classroom','92','pool','hill','hostel2','idc','boat']
const labels=['Chai & dosa at Gulmohar','Take a seat in class','Maggi at Café 92','Swim a length','Visit Sameer Hill','Chai with friends at H2','Visit IDC terrace','Sunset at the Boat House']
async function journey(b,phone){
 const name=phone?'phone':'desktop',p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1360,height:900},isMobile:phone,hasTouch:phone})
 p.setDefaultTimeout(42000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 const see=s=>p.waitForSelector(s,{state:'visible'})
 const click=s=>phone?p.tap(s):p.click(s)
 const text=s=>p.locator(s).textContent()
 const snap=async label=>{
  if(!shots)return
  await p.waitForTimeout(250)
  await p.screenshot({path:shots+'/'+name+'-'+label+'.jpg',quality:93})
 }
 const equals=(s,t)=>p.waitForFunction(([s,t])=>document.querySelector(s)?.textContent===t,[s,t])
 const gate=async()=>{await p.goto(base+'?place=gate');await see('#invite')}
 const count=async n=>{
  await equals('#openPlan span',n+' / 8')
  await equals('#dayName',labels[n]||'A day well spent')
  console.log(name,n,await text('#dayName'))
 }
 const checkList=async n=>{
  await see('#dayPlan')
  assert.deepEqual(await p.locator('#dayStops [data-stop]').evaluateAll(all=>all.map(el=>el.dataset.stop)),ids)
  assert.deepEqual(await p.locator('#dayStops strong').allTextContents(),labels)
  assert.deepEqual(await p.locator('#dayStops .suggested [data-stop]').evaluateAll(all=>all.map(el=>el.dataset.stop)),n===8?[]:[ids[n]])
  await p.waitForFunction(()=>Array.from(document.querySelectorAll('#dayStops img')).every(i=>i.naturalWidth>0))
  assert(await p.locator('#dayPlan').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 }
 await gate();await count(0);await snap('gate')
 await click('#explore')
 assert.deepEqual(await p.locator('#activities button').evaluateAll(items=>items.slice(1,9).map(el=>el.dataset.place)),ids)
 await snap('things');await click('#dayList');await checkList(0);await snap('path')
 await click('#dayPlan .close');await click('#dismiss');await click('#daySmall');await checkList(0)
 await click('#dayStops .suggested > button:last-child')
 await see('#cancel');await click('#skipRide');await see('#tableChat')
 await count(1);await click('#tableChat');await snap('gulmohar')
 await click('#takeRide');await see('#cancel');await equals('#dayName',labels[1])
 await click('#takeRide');await see('#panel');assert.equal(await text('#selected'),'Lecture Hall Complex')
 await click('#panel .close');await click('#skipRide');await see('#sessionDay')
 assert.equal(await text('#gameTitle'),'LHC · Classroom')
 await count(2);await snap('class');await click('#gameExtra');await click('#gamePlay')
 await p.waitForFunction(()=>document.querySelector('#gameHint').textContent.includes('8.8 m'))
 await snap('lesson')
 await click('#sessionDay');await see('#cancel');await equals('#dayName',labels[2]);await click('#skipRide')
 await see('#food');assert.equal(await p.inputValue('#dishFilter'),'Maggi')
 const options=await p.locator('#dishes button:visible .dishTitle').allTextContents()
 assert(options.length>=3&&options.every(s=>s.includes('Maggi')))
 await snap('cafe');await click('#dishes button:visible');await click('#placeOrder');await click('#placeOrder')
 await count(3);await click('#consume');await click('#takeRide');await see('#cancel');await click('#skipRide');await see('#gamePlay')
 const client=await p.context().newCDPSession(p),box=await p.locator('#gamePlay').boundingBox()
 if(phone)await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]})
 else await p.keyboard.down('Space')
 await p.waitForFunction(()=>parseInt(document.querySelector('#gameStat').textContent)>2)
 await count(3);await snap('swimming')
 await p.waitForFunction(()=>document.querySelector('#gameHint').textContent==='One length complete',null,{timeout:145000})
 if(phone)await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 else await p.keyboard.up('Space')
 await count(4)
 for(let i=4;i<8;i++){
  await see('#sessionDay');assert((await text('#sessionDay')).includes(labels[i]))
  await click('#sessionDay');await see('#cancel');await equals('#dayName',labels[i])
  await click('#skipRide')
  if(i===5){await equals('#gamePlay','Clear cups');await equals('#gameTitle','H2 · The Wild Ones')}
  if(i===6)await equals('#gameTitle','IDC terrace')
  if(i===7)await equals('#action span','Stand up')
  await count(i+1);await snap(ids[i])
 }
 assert.equal(await p.isVisible('#skipStop'),false)
 await gate();await count(8);await click('#openPlan');await checkList(8);await snap('done')
 await click('#resetDay');await count(0)
 await click('#openPlan');await click('#gateRide');await see('#excursion');await click('#arriveNow')
 await see('#tableChat');await count(1)
 assert.deepEqual(errors,[])
 await p.close()
 console.log('PASS',name)
}
async function main(){
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--disable-background-timer-throttling']})
 try{for(const phone of [false,true])await journey(b,phone)}finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
