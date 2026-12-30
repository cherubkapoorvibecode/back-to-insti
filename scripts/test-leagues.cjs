// Exercise the rendered games in real time via keyboard and CDP touch input.
// BASE must be a local preview. Never advance the league by injecting scores.
const assert=require('node:assert/strict'),{chromium}=require('playwright')
const base=process.env.BASE||'http://127.0.0.1:4196/'
assert.ok(['127.0.0.1','localhost'].includes(new URL(base).hostname))
async function run(phone){
 const device=phone?'phone':'desktop'
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 const p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1240,height:780},hasTouch:phone,isMobile:phone})
 const errors=[]
 const tap=s=>phone?p.tap(s):p.click(s)
 const see=s=>p.waitForSelector(s,{state:'visible'})
 const read=id=>p.evaluate(k=>JSON.parse(localStorage.getItem('insti.league.1.'+k)),id)
 const count=()=>p.locator('#openPlan span').textContent()
 const snap=async name=>{if(process.env.CAPTURE_DIR)await p.screenshot({path:process.env.CAPTURE_DIR+'/'+device+'-'+name+'.jpg',quality:92})}
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 p.setDefaultTimeout(65000)
 const client=await p.context().newCDPSession(p)
 const center=async()=>{
  const box=await p.locator('#gamePlay').boundingBox()
  return {x:box.x+box.width/2,y:box.y+box.height/2}
 }
 const down=async pos=>phone?client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pos]}):p.keyboard.down('Space')
 const up=()=>phone?client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}):p.keyboard.up('Space')
 const playable=async()=>{
  await see('#session.duel')
  await p.waitForFunction(()=>!document.querySelector('#gamePlay').disabled)
 }
 async function playHoops(day){
  for(let i=0;i<5;i++){
   await p.waitForFunction(n=>{
    const play=document.querySelector('#gamePlay')
    return !play.disabled&&play.textContent==='Hold to shoot'&&document.querySelector('#gameStat').textContent.includes('Your throw · '+n)
   },i+1)
   const pos=await center()
   await down(pos)
   // Include a deliberately short shot. The rest use the on-screen gauge.
   if(i||day)await p.waitForFunction(()=>parseFloat(document.querySelector('#progress').style.width)>=55)
   await up()
   await p.waitForFunction(()=>document.querySelector('#gamePlay').disabled)
   if(i===2&&day===0)await snap('duel')
  }
 }
 async function playSwim(day){
  const pos=await center()
  await down(pos);await up()
  const until=Date.now()+165000
  for(let i=0;i<80;i++){
   if(Date.now()>until)throw Error('Swim timed out')
   await p.waitForFunction(()=>{
    const f=parseFloat(document.querySelector('#progress').style.width)
    return document.querySelector('#leagues').open||document.querySelector('#gamePlay').disabled||
     (!document.querySelector('#gauge').classList.contains('caught')&&f>=46&&f<70)
   })
   if(await p.evaluate(()=>document.querySelector('#leagues').open||document.querySelector('#gamePlay').disabled))break
   await down(pos);await up()
   // Several automation events can arrive between rendered frames. Wait
   // for the next sweep before trying another stroke, like a human player.
   await p.waitForFunction(()=>document.querySelector('#leagues').open||
    document.querySelector('#gamePlay').disabled||parseFloat(document.querySelector('#progress').style.width)<40)
   if(i===5&&day===0){assert.equal(await count(),'0 / 8');await snap('sprint')}
   if(i===10&&day===0){
    await tap('#gameExtra');await snap('race-side');await tap('#gameExtra')
   }
  }
  assert.ok(await p.evaluate(()=>document.querySelector('#leagues').open||document.querySelector('#gamePlay').disabled),'Stroke budget exhausted before reaching the wall')
 }
 async function season(id){
  for(let day=0;day<3;day++){
   await tap('#playFixture');await playable()
   const initial=await read(id)
   assert.equal(initial.results.length,day)
   if(id==='pool')await playSwim(day)
   else await playHoops(day)
   await see('#leagues[open]')
   const now=await read(id)
   console.log(device,id,'day',day+1,now.results[day])
   assert.equal(now.results.length,day+1)
   assert.deepEqual(now.teams,initial.teams)
   assert.deepEqual(now.results.slice(0,day),initial.results)
   if(id==='pool'){
    assert.equal(await count(),'1 / 8')
    assert.ok(now.results[day].every(t=>t>2000))
   }else{
    assert.equal(await count(),'0 / 8')
    assert.equal(now.results[day][1],2+day)
   }
   const rows=await p.locator('#leagueHome tbody tr').evaluateAll(rows=>rows.map(row=>Array.from(row.cells,c=>c.innerText)))
   assert.equal(rows.length,4)
   for(const row of rows){
    const [,w,d,l,,pts]=row.map(Number)
    assert.equal(w+d+l,day+1);assert.equal(3*w+d,pts)
   }
   assert.ok(rows.every((r,i)=>!i||+r[5]<=+rows[i-1][5]))
   assert.equal(await p.locator('#leagueResults li').count(),day+1)
   await snap(id+'-day'+(day+1))
   if(day===0){
    await p.goto(base+'?league='+(id==='pool'?'swimming':'basketball'))
    await see('#leagues')
    assert.deepEqual(await read(id),now)
    assert.match(await p.locator('#playFixture').textContent(),new RegExp(now.teams[2]))
    await tap('#restartLeague')
    await p.selectOption('#leagueTeam','H5')
    await tap('#cancelSeason')
    assert.deepEqual(await read(id),now)
   }
  }
  await see('.leagueWinners');await tap('#leagueResults summary')
  await snap(id+'-results')
 }
 try{
  await p.goto(base+'?place=gymkhana')
  await see('#ui');await tap('#explore');await tap('#openLeagues')
  assert.equal(await p.locator('#leagueTeam option').count(),21)
  assert.equal(await p.inputValue('#leagueTeam'),'H2')
  if(phone)await p.selectOption('#leagueTeam','H3')
  await snap('season')
  await tap('#playFixture');await playable()
  await down(await center());await up()
  if(phone)await tap('#gameExit');else await p.keyboard.press('Escape')
  await see('#fixturePause');await tap('#keepPlaying')
  await tap('#gameExit');await tap('#quitFixture')
  assert.deepEqual((await read('courts')).results,[])
  await season('courts')
  const hoops=await read('courts')
  await tap('[data-sport=pool]')
  assert.equal(await p.inputValue('#leagueTeam'),phone?'H3':'H2')
  await p.selectOption('#leagueTeam',phone?'Tansa':'H2')
  await tap('#playFixture');await playable()
  await down(await center());await up()
  await p.waitForFunction(()=>document.querySelector('#gameStat').textContent.includes(' 1 / 50 m'))
  await tap('#gameExit')
  const paused=await p.textContent('#gameStat')
  await p.waitForTimeout(350);assert.equal(await p.textContent('#gameStat'),paused)
  await tap('#quitFixture')
  assert.deepEqual((await read('pool')).results,[]);assert.equal(await count(),'0 / 8')
  await season('pool')
  assert.deepEqual(await read('courts'),hoops)
  const pool=await read('pool')
  await tap('[data-sport=courts]');await tap('#playFixture')
  await p.selectOption('#leagueTeam','H13');await tap('#playFixture')
  await playable()
  assert.equal((await read('courts')).number,2)
  assert.equal((await read('courts')).teams[0],'H13')
  assert.deepEqual(await read('pool'),pool)
  await tap('#gameExit');await tap('#quitFixture');await tap('#leagues .close')
  await see('#ui');await tap('#localPlay')
  await see('#sportLeague');await tap('#sportLeague');await see('#leagues')
  assert.equal(await p.getAttribute('[data-sport=courts]','aria-pressed'),'true')
  await tap('#leagues .close');await see('#gamePlay')
  await tap('#gameExtra');assert.match(await p.textContent('#gameTitle'),/Left wing/)
  await tap('#gameExit');await see('#ui')
  assert.deepEqual(errors,[])
  console.log('PASS',device,'two full seasons, real input, interruptions, points, storage, replay, practice')
 }catch(e){
  console.error(device,errors,await p.locator('body').innerText().then(s=>s.slice(-550)))
  await snap('failure');throw e
 }finally{await b.close()}
}
;(async()=>{
 const target=process.argv[2]
 if(target!=='phone')await run(false)
 if(target!=='desktop')await run(true)
})().catch(err=>{console.error(err);process.exitCode=1})
