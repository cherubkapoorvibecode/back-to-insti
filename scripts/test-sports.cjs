// Run against a local static preview with Playwright and existing Chrome.
const assert=require('node:assert/strict'),{chromium}=require('playwright')
const base=process.env.BASE||'http://127.0.0.1:4196/'
async function run(browser,phone){
 const tag=phone?'phone':'desktop'
 const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1230,height:754},hasTouch:phone,isMobile:phone})
 p.setDefaultTimeout(60000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 const click=s=>phone?p.tap(s):p.click(s)
 const see=s=>p.waitForSelector(s,{state:'visible'})
 const snap=async n=>{if(process.env.CAPTURE_DIR)await p.screenshot({path:process.env.CAPTURE_DIR+'/'+tag+'-'+n+'.jpg',quality:93})}
 const search=async s=>{await click('#atlas');await p.fill('#search',s);await see('#results button')}
 try{
  await p.goto(base+'?place=oat',{waitUntil:'domcontentloaded'})
  await see('#ui')
  await p.waitForFunction(()=>document.querySelector('#here span').textContent==='Open Air Theatre')
  await snap('oat')
  const data=await p.evaluate(async phone=>{
   const {places}=await import('./places.js?v=3'),{route,dist,allowed,alt}=await import('./geo.js')
   const {lap,sprint,oat,oatHeight,local}=await import('./sports-layout.js')
   const {practiceAudit}=await import('./practice.js?v=3')
   const gate=places.find(q=>q.id==='gate')
   const bad=[]
   if(!phone)for(const id of ['oat','gymkhana','new-sac','volleyball','indoor','badminton','pool','football','hockey','cricket','courts','sac','sbi','tennis','west-tennis','squash']){
    const q=places.find(q=>q.id===id)
    const path=route(gate.p,q.p,0)
    if(!allowed(...q.p,.55)||!path.length||dist(path.at(-1),q.p)>4)bad.push(id)
   }
   const entry=[],straight=dist(sprint(0),sprint(100))
   let lapLength=0,jump=0,h=0
   for(let i=0;i<4000;i++)lapLength+=dist(lap(i/10),lap((i+1)/10))
   for(let i=-60;i<=285;i++){
    const a=oat(0,i/10)
    if(!allowed(...a,.34))entry.push(i)
    const level=oatHeight(...a,0)
    jump=Math.max(jump,Math.abs(h-level));h=level
   }
   const aisle=[-1,1].every(s=>Array.from({length:77},(_,k)=>oat(s*6.25,27+k/10)).every(a=>allowed(...a,.34)))
   const clearTrack=Array.from({length:401},(_,k)=>allowed(...lap(k),.34)&&(k>100||allowed(...sprint(k),.34))).every(Boolean)
   return {bad,entry,aisle,clearTrack,lapLength,straight,jump,people:practiceAudit.count,
     localPin:local(...places.find(q=>q.id==='oat').pin),
     icon:document.querySelector('.brand img').naturalWidth>0,
     oversized:document.documentElement.scrollWidth>innerWidth}
  },phone)
  console.log(tag,JSON.stringify(data))
  assert.deepEqual(data.bad,[]);assert.deepEqual(data.entry,[]);assert.ok(data.aisle);assert.ok(data.clearTrack)
  assert.ok(Math.abs(data.lapLength-400)<.01&&Math.abs(data.straight-100)<.01)
  assert.ok(data.people>=20&&data.jump<.20&&data.icon&&!data.oversized)
  assert.ok(Math.abs(data.localPin[0])<9&&data.localPin[1]>10&&data.localPin[1]<29)
  await click('.modes button:nth-child(3)')
  assert.equal(await p.getAttribute('.modes button:first-child','aria-pressed'),'true')
  await search('gymkhana');await click('#jump')
  await p.waitForFunction(()=>document.querySelector('#here span').textContent.includes('Gymkhana'))
  await snap('track')
  await click('.modes button:nth-child(3)')
  assert.equal(await p.getAttribute('.modes button:nth-child(3)','aria-pressed'),'true')
  await search('OAT')
  assert.equal(await p.textContent('#selected'),'Open Air Theatre')
  await click('#guideMe');await see('#cancel');assert.match(await p.textContent('#next span'),/Open Air Theatre/)
  await click('#cancel')
  await search('open air theater');await click('#jump')
  await p.waitForFunction(()=>document.querySelector('#here span').textContent==='Open Air Theatre')
  assert.equal(await p.getAttribute('.modes button:first-child','aria-pressed'),'true')
  await click('#explore');await click('[data-place=gymkhana]')
  await p.waitForFunction(()=>document.querySelector('#here span').textContent.includes('Gymkhana'))
  await click('#explore');await click('[data-place=oat]')
  await p.waitForFunction(()=>document.querySelector('#here span').textContent==='Open Air Theatre')
  if(!phone){
   await p.keyboard.down('w');await p.waitForTimeout(1300);await p.keyboard.up('w')
   await snap('descend')
  }
  await search('Boat House')
  assert.equal(await p.textContent('#selected'),'Boat House')
  await p.goto(base+'directory.html')
  await see('a[href="./?place=oat"]')
  assert.equal(await p.locator('a[href="./?place=oat"] img').evaluate(async el=>{await el.decode();return el.naturalWidth>0}),true)
  await click('a[href="./?place=gymkhana&to=oat"]')
  await see('#ui');await see('#cancel')
  assert.match(await p.textContent('#next span'),/Open Air Theatre/)
  assert.deepEqual(errors,[])
  console.log('PASS',tag,'OAT navigation, practice, measurements and directory')
 }finally{await p.close()}
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{for(const phone of [false,true])await run(b,phone)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
