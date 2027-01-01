const {run,assert}=require('./campus-browser.cjs')
run('guide',async({p,click,snap,load,log,label,fit,ph,hold})=>{
 await load('?place=hostel3')
 const stats=await p.evaluate(async()=>{
  const {roofs}=await import('./scene.js'),{db}=await import('./geo.js')
  const read=id=>{let m=roofs.get(id);if(!m)return null;const rn=db.b.find(v=>v[0]===id);return [rn[1],m.roof-m.floor,rn[3],rn[4]]}
  return [1522807789,315477932,315435070,52656836].map(read)
 })
 log('runtime roofs DSSE, western LHC, ENELEK, duplicate',stats)
 assert(Math.abs(stats[0][1]-28)<.01);assert(stats[2]&&!stats[3])
 const a=[['hostel1','yard',['badminton']],['hostel3','yard',['badminton','volleyball']],['hostel16','club',['carrom']],['hostel16','tt',['tt']],['hall:badminton','point3',['badminton']],['hall:volleyball','point0',['volleyball']],['hall:old-gym','point0',['volleyball']],['hall:new-gym','point0',['tt']],['hall:games','point4',['carrom']],['hall:tt','point0',['tt']]]
 for(const [k,id,games] of a){
  await click('#explore')
  const hall=k.startsWith('hall:')
  if(hall){await click('#visitSports');await click('[data-action="'+k+'"]')}
  else{await click('#visitHomes');assert.equal(await p.locator('#visitChoices [data-visit]').count(),21);await click('[data-visit="'+k+'"]')}
  await p.waitForSelector('#wingAction')
  if(!hall&&id!=='tt'){
    const initial=await label('gameStat')
    await hold('w',()=>!document.querySelector('#gameStat').textContent.includes('Entrance'))
    log(k,'manual',initial,'to',await label('gameStat'))
  }
  await click('#wingAction')
  assert(await p.isChecked('#skipMotion'))
  if(k==='hostel16'&&id==='tt')await snap('h16-options')
  const requested=await p.innerText('[data-to="'+id+'"]')
  await click('[data-to="'+id+'"]')
  await p.waitForSelector('#session.indoors')
  const stat=await label('gameStat'),hint=await label('gameHint')
  log(k,id,requested,'->',stat,hint)
  assert(!hint.includes('No clear')&&!hint.includes('turn back'))
  if(hall)assert.equal(stat,requested)
  else assert.match(stat,id==='yard'?/Courtyard/:/Games|room|Common|Club/i)
  await fit('#session button,#gameHint,.game-top>div')
  await snap(k.replace(':','-')+'-'+id)
  for(const game of games){
    await click('#wingAction')
    await click('[data-to="play-'+game+'"]')
    const modal=game==='carrom'?'#carrom':'.rally'
    await p.waitForSelector(modal+'[open]')
    await click(modal+' .close');await p.waitForSelector(modal+'[open]',{state:'hidden'})
    assert.equal(await label('gameStat'),stat)
  }
  await click('#wingAction');await click('[data-to="entry"]');log('exit from',k,await label('gameStat'))
  await click('#gameExit');await p.waitForSelector('#explore')
 }
},true)
