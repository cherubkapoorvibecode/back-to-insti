const assert=require('node:assert/strict'),{chromium}=require('playwright')
const base=process.env.BASE||'http://127.0.0.1:4196/'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  for(const phone of [false,true]){
   const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1340,height:760},isMobile:phone,hasTouch:phone})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))})
   await p.goto(base+'?place=avenue')
   await p.waitForSelector('#ui')
   const result=await p.evaluate(async()=>{
    const {branchAudit}=await import('./road-crowns.js')
    const {walkAudit,riseAt}=await import('./pavements.js')
    const {db,woodland,crowns,roadCanopy}=await import('./geo.js')
    const foot=riseAt(37.8,310),road=riseAt(42.7,310)
    const opening=riseAt(47.6,271.4)
    const obstruction=[...crowns,...woodland.groups,...woodland.photos].filter(([a,b])=>riseAt(a,b)>.01)
    const crossed=[]
    for(const [name,width,P,foot,id] of db.r){
     if(!walkAudit.ways.includes(id))continue
     for(let i=0;i+1<P.length;i++){
      const [a,b]=P[i],[x,z]=P[i+1],n=Math.ceil(Math.hypot(x-a,z-b)*3)
      for(let j=0;j<=n;j++){
       const X=a+(x-a)*j/n,Z=b+(z-b)*j/n
       if(riseAt(X,Z)>.01)crossed.push([id,X,Z])
      }
     }
    }
    return {branchAudit,walkAudit,foot,opening,road,obstruction,crossed:crossed.slice(0,6),n:roadCanopy.length}
   })
   console.log(phone?'mobile':'desktop',result,errors)
   const {branchAudit:a,walkAudit:w}=result
   assert.deepEqual(errors,[])
   assert.equal(a.parents,a.attached)
   assert.equal(a.outside+a.low+a.high,0)
   assert.equal(a.boughs,result.n)
   assert.ok(a.vertices>0&&w.trimmed>0)
   assert.ok(result.foot>.1)
   assert.equal(result.opening+result.road,0)
   assert.deepEqual(result.obstruction,[])
   assert.deepEqual(result.crossed,[])
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
