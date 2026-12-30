// Run against the locally built game. Sample the actual joints over full cycles.
const {chromium}=require('playwright')
async function main(){
 const b=await chromium.launch({channel:'chrome',headless:true})
 try {
  const p=await b.newPage()
  await p.goto((process.env.BASE||'http://127.0.0.1:4196/')+'changes.html',{waitUntil:'domcontentloaded'})
  const results=await p.evaluate(async()=>{
   const {T}=await import('./geo.js')
   const {car,pose}=await import('./rider.js?v=3')
   const [bike,person]=car.children
   const cranks=bike.children.slice(-2),wheels=bike.children.filter(n=>n.isGroup).slice(0,2)
   const soles=[person.children[3],person.children[6]]
   const at=m=>m.getWorldPosition(new T.Vector3())
   const check=(b,str)=>{if(!b)throw Error(str)}
   let checks=0
   for(const speed of [2.5,4.45,6.9,-2.8]){
    pose(1,0,speed,0,false)
    for(let i=0;i<140;i++){
     const previous=cranks.map(c=>at(c.children[0])),wheel=wheels.map(w=>w.rotation.x)
     pose(1,speed/30,speed,0,false)
     for(const [k,c] of cranks.entries()){
      const q=at(c.children[0]),r=previous[k],foot=at(soles[k].children[1])
      // At the top the pedal moves toward the front wheel (-Z).
      const oriented=(r.y-.35)*(q.z-.012)-(r.z-.012)*(q.y-.35)
      check(oriented*speed<0,'Reversed cranks')
      check((wheels[k].rotation.x-wheel[k])*speed<0,'Reversed wheel')
      check(Math.abs(foot.z-q.z)<.012&&Math.abs(foot.y-q.y-.033)<.005,'Shoe left pedal')
      check(Math.abs(q.y+at(cranks[1-k].children[0]).y-.7)<1e-6,'Cranks not opposite')
      checks++
     }
    }
   }
   const trials=[]
   for(const [pace,grade] of [[1.5,0],[2.25,0],[1.22,.33],[1.7,-.23],[-1.5,0]]){
    let prev=[null,null],planted=[0,0],lifted=[0,0],slip=0,gap=0
    for(let i=0;i<180;i++){
     pose(0,pace/60,pace,0,false,grade)
     for(const [k,f] of soles.entries()){
      const shoe=at(f),knee=person.children[k?5:2]
      const ankle=f.localToWorld(new T.Vector3(0,.1,0))
      const end=knee.localToWorld(new T.Vector3(0,-.45,0))
      gap=Math.max(gap,Math.hypot(end.y-ankle.y,end.z-ankle.z))
      const height=ankle.y+ankle.z*grade
      if(height<.11201){
       const z=shoe.z-i*pace/60
       if(prev[k]!=null)slip=Math.max(slip,Math.abs(z-prev[k]))
       prev[k]=z;planted[k]++
      }else {prev[k]=null;if(height>.185)lifted[k]++}
     }
    }
    check(Math.min(...planted)>70&&Math.min(...lifted)>10,'Missing footfall')
    check(slip<.002,'Sliding foot '+slip)
    check(gap<.015,'Overextended knee '+gap)
    trials.push({pace,grade,planted,maxSlipMM:+(1000*slip).toFixed(3),maxGapMM:+(1000*gap).toFixed(3)})
   }
   return {checks,trials}
  })
  console.log(JSON.stringify(results,null,2))
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
