const fs=require('fs')
// Export the previous game's public paths, soil mask and approach points.
// Run with the v7 site at BASE and an output directory as the argument.
const {chromium}=require('playwright'),dir=process.argv[2]
if(!dir||!process.env.BASE)throw Error('Set BASE to the local v7 site and supply an output directory')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage()
 await p.goto(process.env.BASE+'?place=main')
 await p.waitForSelector('#ui')
 const {bits,places}=await p.evaluate(async()=>{
  const {surface,span,left,top,db}=await import('./geo.js')
  const {places}=await import('./places.js?v=4')
  let rows=[]
  for(let z=-1100;z<950;z++){
   let v=''
   for(let x=-1450;x<680;x++)v+=String.fromCharCode(surface(x,z),surface(x,z,1))
   rows.push(btoa(v))
  }
  return {bits:rows,places:places.map(q=>[...q.p,q.name])}
 })
 fs.writeFileSync(dir+'/surface.bin',Buffer.concat(bits.map(b=>Buffer.from(b,'base64'))))
 fs.writeFileSync(dir+'/doors.json',JSON.stringify(places))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
