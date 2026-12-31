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
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.goto(base+'?place=hostel13')
 await see('#ui')
 await p.waitForFunction(()=>document.querySelector('#here span').textContent.includes('Hostel 13'))
 await snap('sky-approach')
 if(!phone){
  const stats=await p.evaluate(async()=>{
   const {route,allowed,dist}=await import('./geo.js'),{places}=await import('./places.js?v=4')
   const {inBuilding}=await import('./landmark-pins.js')
   const gate=places.find(p=>p.id==='gate'),sites=places.filter(q=>q.shape)
   const paths=sites.map(q=>{
    const path=route(gate.p,q.p,0)
    return {id:q.id||q.name,ok:path.length>1&&dist(path.at(-1),q.p)<4}
   })
   return {pins:sites.length,hosts:sites.filter(q=>typeof q.hostel==='number').length,
    holes:sites.filter(q=>!inBuilding(q,q.pin)).map(q=>q.name),
    bad:paths.filter(q=>!q.ok),doors:places.filter(q=>!allowed(...q.p,.55)).map(q=>q.name)}
  })
  console.log('map',stats)
  assert.equal(stats.hosts,20);assert.deepEqual(stats.holes,[]);assert.deepEqual(stats.bad,[]);assert.deepEqual(stats.doors,[])
 }
 await click('#explore');await click('[data-place=bridge]')
 await see('#gameExtra')
 assert.equal(await p.textContent('#gameTitle'),'H13 · Sky bridge')
 for(const i of [1,2,3]){
  await p.waitForTimeout(400)
  await snap('bridge-'+i)
  await click('#session .takePicture');await see('#print')
  const detail=await p.evaluate(async()=>{
   const img=document.querySelector('#print img')
   await img.decode()
   const c=document.createElement('canvas').getContext('2d')
   c.drawImage(img,0,0,140,120)
   const pixels=c.getImageData(12,8,116,82).data
   return new Set(pixels.filter((_,i)=>i%4===1)).size
  })
  assert(detail>60,'Blocked sky bridge view')
  await click('#resumeDay');await click('#gamePlay')
 }
 await click('#gameExtra');await click('#gameExit');await see('#explore')
 assert.equal(await p.textContent('#openPlan span'),'0 / 8')
 await p.goto(base+'?place=hostel6');await see('#ui')
 await snap('vikings')
 await click('#atlas');await p.fill('#search','Hostel 13');await click('#results button')
 await click('#plus');await click('#plus');await snap('wings');await click('#guideMe');await see('#cancel')
 for(const page of ['changes','sources']){
  await p.goto(base+page+'.html')
  await p.evaluate(async()=>{for(const img of document.images){img.loading='eager';await img.decode()}})
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),page+' overflows')
  await snap(page)
 }
 assert.deepEqual(errors,[])
 console.log('PASS',tag,'views, navigation, galleries, all images')
 await p.close()
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--disable-background-timer-throttling']})
 try{for(let phone of [false,true])await run(b,phone)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
