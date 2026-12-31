// Use the actual campus map initialised by app.js. No instrumentation
// or mutation of the player. The browser sessions are local and isolated.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const base=process.env.BASE||'http://127.0.0.1:4196/'
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname))
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 try{
  for(const touch of [false,true]){
   const p=await b.newPage({viewport:touch?{width:375,height:735}:{width:1280,height:780},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
   await p.goto(base+'field-guide.html')
   await p.waitForSelector('#residenceCards a')
   const links=await p.locator('article h3 a').evaluateAll(xs=>xs.map(a=>a.href))
   assert.equal(new Set(links).size,55)
   assert.equal(await p.locator('#unclassified a').count(),16)
   await p.goto(base+'?place=gate')
   await p.waitForSelector('#ui')
   const invalid=await p.evaluate(async links=>{
    const {places}=await import('./places.js?v=4'),{byHall}=await import('./facilities.js')
    return links.filter(link=>{
     const s=new URL(link).searchParams,q=places.find(p=>p.id===s.get('place'))
     if(!q)return true
     if(s.has('hall'))return !q.tour||byHall(s.get('hall'))?.parent!==q.id
     if(s.get('play')==='explore')return !q.hostel
     if(s.has('play'))return !['pool','courts'].includes(q.id)
     return false
    })
   },links)
   assert.deepEqual(invalid,[])
   const tap=s=>touch?p.tap(s):p.click(s)
   const samples=[]
   for(let i=0;i<3;i++)for(const [tab,needle,id,title] of [['Homes','squash','hostel7','Hostel 7'],['Sports','six-a-side','gymkhana','Six-a-side turf'],['Homes','h19','hostel19','Hostel 19'],['Sports','yoga','new-sac','Yoga hall']]){
    await tap('#explore');await tap('#visit'+tab)
    await p.fill('#visitFilter',needle)
    const started=Date.now()
    assert.equal(await p.getAttribute('#visitChoices button:first-child','data-visit'),id)
    await tap('#visitChoices button:first-child')
    await p.waitForSelector('#session.indoors')
    assert.equal(await p.innerText('#gameTitle'),title)
    await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))
    samples.push(Date.now()-started)
    await tap('#wingAction')
    await p.waitForSelector('.innerGuide[open]')
    await p.keyboard.press('Escape')
    await p.waitForSelector('.innerGuide',{state:'detached'})
    await tap('#gameExit')
    await p.waitForSelector('#explore')
    assert.equal(await p.locator('.insideMap,.walkStatus,button[data-direct],.innerGuide').count(),0)
   }
   assert.deepEqual(errors,[])
   samples.sort((a,b)=>a-b)
   console.log('PASS',touch?'touch':'desktop','55 links resolved, 12 entry/guide/close cycles, no leftover controls. Entry to second frame including browser actionability delay, ms',samples)
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
