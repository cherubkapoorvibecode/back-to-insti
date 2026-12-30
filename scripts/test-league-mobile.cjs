const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {BASE='http://127.0.0.1:4196/',CAPTURE_DIR}=process.env
assert.ok(['127.0.0.1','localhost'].includes(new URL(BASE).hostname))
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const [width,height] of [[320,568],[844,390]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true})
  await p.addInitScript(()=>{
   const set=Storage.prototype.setItem
   Storage.prototype.setItem=function(k,v){
    if(k.startsWith('insti.league.'))throw new DOMException('Test blocked storage','QuotaExceededError')
    return set.call(this,k,v)
   }
  })
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const snap=async id=>{
   if(!CAPTURE_DIR)return
   await p.waitForTimeout(350)
   await p.screenshot({path:CAPTURE_DIR+'/'+width+'-'+id+'.jpg',quality:86})
  }
  const fits=async selector=>{
   const overflow=await p.locator(selector).evaluate(n=>n.scrollWidth-n.clientWidth)
   assert.ok(overflow<=1,selector+' overflow at '+width+' px')
  }
  const tap=s=>p.tap(s)
  await p.goto(BASE+'?place=pool&league=swimming')
  await p.waitForSelector('#leagues',{timeout:60000})
  await p.selectOption('#leagueTeam','Tansa')
  assert.equal(await p.innerText('#leagueTeam option:checked'),'Tansa House')
  await snap('league')
  await fits('#leagues')
  await tap('#playFixture');await tap('#gamePlay');await snap('swim')
  await fits('.game-top')
  await fits('.game-buttons')
  await tap('#gameExit');await snap('pause')
  await tap('#keepPlaying');await tap('#gameExit');await tap('#quitFixture')
  await p.waitForSelector('#leagues')
  assert.match(await p.innerText('#leagueHome'),/Storage unavailable/)
  assert.doesNotMatch(await p.innerText('#leagueHome'),/Saved in this browser/)
  await tap('[data-sport=courts]');await tap('[data-sport=pool]')
  assert.equal(await p.locator('.leagueTeams .teamShield').first().innerText(),'Tansa')
  await tap('#leagues .close');await tap('#localPlay')
  await p.waitForSelector('#sportLeague')
  await snap('practice')
  const title=await p.locator('.game-top').boundingBox()
  const path=await p.locator('#sessionPath').boundingBox()
  assert.ok(path.y>=title.y+title.height,'Practice buttons must clear the venue title')
  await fits('#sessionPath')
  await tap('#sportLeague');await p.waitForSelector('#leagues')
  assert.equal(await p.getAttribute('[data-sport=pool]','aria-pressed'),'true')
  await tap('[data-sport=courts]');await tap('#playFixture')
  await p.waitForSelector('#session.duel')
  await fits('.game-top')
  await fits('.game-buttons')
  await snap('court')
  await tap('#gameExit');await tap('#quitFixture')
  assert.match(await p.innerText('#leagueHome'),/Storage unavailable/)
  assert.deepEqual(errors,[])
  console.log('PASS',width,height,'both venues, Tansa, blocked storage, pause, deep link, re-open from solo')
  await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
