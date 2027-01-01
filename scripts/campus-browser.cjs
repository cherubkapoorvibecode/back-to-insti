const {chromium}=require('playwright'),assert=require('node:assert/strict')
const base=process.env.BASE||'http://127.0.0.1:4196/'
assert.equal(new URL(base).hostname,'127.0.0.1')
async function run(name,fn,reduced=true){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
 let pass=true
 try {
 for(const ph of (process.env.ONLY?[process.env.ONLY==='touch']:[false,true])){
  const tag=(ph?'touch':'desktop')+'-'+name
  const viewport=ph?{width:390,height:844}:{width:1240,height:780}
  const p=await browser.newPage({viewport,isMobile:ph,hasTouch:ph,reducedMotion:reduced?'reduce':'no-preference',deviceScaleFactor:1})
  p.setDefaultTimeout(11000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.stack))
  p.on('response',r=>{if(r.status()>=400)errors.push('bad response '+r.status()+' '+r.url())})
  p.on('console',m=>{if(m.type()==='error')errors.push('console '+m.text().slice(0,175))})
  await p.route('**/*',r=>{let url=new URL(r.request().url());if(url.origin===new URL(base).origin||url.protocol==='data:'||url.protocol==='blob:')return r.continue();else return r.abort()})
  const click=s=>ph?p.tap(s):p.click(s)
  const label=id=>p.textContent('#'+id)
  const snap=async s=>{await p.waitForTimeout(160);if(process.env.CAPTURE_DIR)await p.screenshot({path:process.env.CAPTURE_DIR+'/'+tag+'-'+s+'.jpg',quality:90})}
  const load=async path=>{await p.goto(base+path,{waitUntil:'domcontentloaded'});await p.waitForSelector('#ui',{timeout:45000})}
  const fit=async sel=>{let out=await p.evaluate(s=>[...document.querySelectorAll(s)].filter(b=>{const r=b.getBoundingClientRect();return r.width&&(r.x<-.51||r.y<-.51||r.right>innerWidth+.51||r.bottom>innerHeight+.51)}).map(b=>[b.id,b.textContent,b.getBoundingClientRect().toJSON()]),sel);assert.deepEqual(out,[],'control crop '+JSON.stringify(out))}
  const hold=async (key,until,ms=5500)=>{
   if(!ph){await p.keyboard.down(key);try{await p.waitForFunction(until,null,{timeout:ms})}finally{await p.keyboard.up(key)}}
   else {const b=await p.locator('#gamePlay').boundingBox(),c=await p.context().newCDPSession(p);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width*.5,y:b.y+b.height*.5}]});try{await p.waitForFunction(until,null,{timeout:ms})}finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach()}}
  }
  const log=(...args)=>console.log(tag,...args)
  try{await fn({p,ph,tag,viewport,errors,click,label,snap,load,fit,hold,log});assert.deepEqual(errors,[]);log('PASS')}
  catch(e){console.error(tag,e,errors);try{await snap('error');log(await p.evaluate(()=>[...document.querySelectorAll('dialog[open],#session:not([hidden]),#loading,#here')].map(i=>i.textContent.slice(0,320))))}catch{}pass=false}
  finally{await p.close()}
 }
 }finally{await browser.close()}
 if(!pass)process.exitCode=1
}
module.exports={run,assert}
