const {run,assert}=require('./campus-browser.cjs')
run('matches',async({p,click,snap,load,log,label,fit,ph})=>{
 await load('?place=hostel1')
 async function open(){
  await click('#explore');await click('#visitSports');await click('#quickMatches summary')
 }
 await open();await snap('list')
 const keys=await p.locator('#quickMatches button').evaluateAll(nodes=>nodes.map(n=>n.dataset.match))
 assert.equal(keys.length,10)
 for(const [text,n] of [['badminton',3],['h3',2],['carrom',2],['h16',2],['volleyball',3],['old sac',1],['table tennis',2]]){
  await p.fill('#visitFilter',text)
  assert.equal(await p.locator('#quickMatches button:not([hidden])').count(),n,text)
 }
 log('filters 7 passed')
 await p.fill('#visitFilter','')
 await click('#quickMatches summary')
 for(const [index,key] of keys.entries()){
  if(index)await open()
  await click('[data-match="'+key+'"]')
  const board=key.endsWith('carrom')
  const modal=board?'#carrom':'.rally'
  await p.waitForSelector(modal+'[open]')
  const where=await p.innerText(board?'#carromHome':'.rally h2')
  await fit(modal+' button,'+modal+' canvas')
  if(board){
   assert.equal(await label('boardTurn'),'Your shot')
   await click('#strike')
   assert.match(await label('boardTurn'),/In play/)
   assert(await p.isDisabled('#strike'))
   log(key,where,await label('boardTurn'))
  }else{
   await click('.rally .innerGrid button:last-child')
   await p.waitForFunction(()=>document.querySelector('.rally .innerGrid button')?.style.background.includes('217'),null,{timeout:6500})
   if(ph)await p.tap('.rally .innerGrid button:first-child',{timeout:320})
   else await p.keyboard.press('ArrowLeft')
   await p.waitForSelector('.rally p:has-text("rally 3")',{timeout:2000})
   log(key,where,await p.innerText('.rally p'))
  }
  if(key.startsWith('hostel'))await snap(key)
  await click(modal+' .close')
  await p.waitForSelector(modal+'[open]',{state:'hidden'})
  if(await p.isVisible('#session'))await click('#gameExit')
  await p.waitForSelector('#explore')
 }
},true)
