// Run against the separate local preview with the existing Playwright / Chrome setup.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
async function run(){
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']})
 try{
  const p=await b.newPage()
  await p.goto((process.env.BASE||'http://127.0.0.1:4196/')+'?place=courts&play=1')
  await p.waitForSelector('#gamePlay')
  assert.deepEqual(await p.locator('#targetZone').evaluate(el=>[el.style.left,el.style.width]),['58%','8%'])
  const results=await p.evaluate(async()=>{
   const {T}=await import('./geo.js'),{hoops}=await import('./sports.js?v=7')
   const world=new T.Scene(),cam=new T.PerspectiveCamera()
   let stat,hint,power
   const ui={title(){},stat:x=>stat=x,hint:x=>hint=x,primary(){},secondary(){},meter:x=>power=x}
   const game=hoops(world,ui),rows=[]
   for(const fps of [30,60]){
    for(let i=0;i<=1000;i++){
     game.down()
     let left=i/1060
     while(left>1e-10){const d=Math.min(left,1/fps);game.tick(cam,d);left-=d}
     game.up()
     for(let k=0;k<2.5*fps;k++)game.tick(cam,1/fps)
     rows.push({fps,expected:i/1000,power,stat,hint})
    }
   }
   game.destroy()
   return rows
  })
  let attempts=0,made=0
  for(const {fps,expected,power,stat,hint} of results){
   const label=fps+' fps at '+expected
   assert(Math.abs(power-expected)<1e-9,label)
   const good=expected>=.58&&expected<=.66
   if(good)made++
   assert.equal(stat,made+' / '+(++attempts),label)
   assert.match(hint,good?/^Swish!|^Made/:/^Miss/,label)
   if(expected===.579)assert.match(hint,/just short/)
   if(expected===.661)assert.match(hint,/just long/)
   if(expected===1)assert.match(hint,/too much power/)
   if(expected===0)assert.match(hint,/too little power/)
  }
  console.log('PASS ·',attempts,'free throws at 30 and 60 fps,',made,'makes in 58–66%')
 }finally{await b.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1})
