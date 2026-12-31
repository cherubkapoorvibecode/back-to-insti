const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage()
  await p.goto((process.env.BASE||'http://127.0.0.1:4196/')+'sources.html',{waitUntil:'domcontentloaded'})
  const result=await p.evaluate(async()=>{
   const {facilities}=await import('./facilities.js'),{kit}=await import('./h2-kit.js'),{hallScene}=await import('./hall-scene.js')
   const errors=[]
   let count=0,stops=0
   for(const f of facilities){
    const k=kit(),{start,world,spots}=hallScene(k,f)
    const views=[{name:'start',p:start},...spots]
    stops+=spots.length
    for(const {p:[X,Z],name} of views){
     const patch=world.at(X,Z,0)
     if(!patch){errors.push(f.id+': '+name);continue}
     for(const to of views){
      let x=X,z=Z,m=patch
      const path=world.route(m,x,z,...to.p)
      if(!path.length)errors.push(f.id+' blocked '+name+' to '+to.name)
      for(const [u,v] of path){
       const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/.032))
       for(let j=n;j>0&&m;j--){
        x=j===1?u:x+(u-x)/j;z=j===1?v:z+(v-z)/j;m=world.step(m,x,z)
       }
      }
      count++
      if(!m)errors.push(f.id+' step '+name+' to '+to.name)
     }
    }
    k.bake();k.destroy()
   }
   return {errors,count,stops}
  })
  console.log(result)
  assert.deepEqual(result.errors,[])
 }finally{await b.close()}
})()
