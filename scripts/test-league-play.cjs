// Fixed-step checks on real 3D throws and swims, independent of rendering speed.
const assert=require('node:assert/strict'),{chromium}=require('playwright')
const base=process.env.BASE||'http://127.0.0.1:4196/'
assert.ok(['localhost','127.0.0.1'].includes(new URL(base).hostname))
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage()
  await p.goto(base+'changes.html')
  const rows=await p.evaluate(async()=>{
   const {T}=await import('./geo.js'),{hoops,swim}=await import('./sports.js?v=8')
   const {fixture,season}=await import('./league.js')
   const world=new T.Scene(),cam=new T.PerspectiveCamera(),rows=[]
   let locked=false,stat='',shotCount=0,complete=0,result,feedback=[]
   const ui={title(){},stat:t=>stat=t,primary(){},secondary(){},hint:t=>feedback.push(t),lock:v=>locked=v,meter(){}}
   function opponent(sport,n){
    const draw=season(sport,'H2',['H2','H3','H6','H7'])
    locked=false;shotCount=0;complete=0;result=null;feedback=[]
    return {...fixture(draw,n),board:(values)=>{if(sport==='courts')shotCount=values[0].length+values[1].length},
     complete:(...scores)=>{complete++;result=scores}}
   }
   function check(ok,msg){if(!ok)throw Error(msg)}
   for(const fps of [15,30,60]){
    const step=1/fps,advance=(game,seconds)=>{
     while(seconds>1e-9){const dt=Math.min(step,seconds);game.tick(cam,dt);seconds-=dt}
    }
    for(const day of [0,1,2]){
     const match=opponent('courts',day)
     const g=hoops(world,ui,match)
     g.down();advance(g,.4);g.release();g.up()
     check(!g.visited&&!locked,'blur must cancel an unreleased shot')
     for(let i=0;i<5;i++){
      g.extra();g.down()
      const power=i<2+day?.62:i%2?.577:.665
      advance(g,power/1.06);g.up()
      check(locked,'release must lock the button')
      advance(g,2.13)
      check(shotCount===i*2+1,'turn order')
      g.down();g.up();g.extra()
      advance(g,3.2)
      check(shotCount===(i+1)*2,'CPU completes one throw')
      check(i===4?complete===1:complete===0,'premature scoring')
     }
     g.down();g.up();advance(g,4)
     check(complete===1&&result[0]===2+day&&result[1]===2+day,'draw and duplicate guard')
     check(feedback.some(v=>v===match.away+' missed'),'silent rival miss')
     check(feedback.some(v=>v.startsWith('Miss · just')),'marginal feedback')
     check(g.baskets===2+day,'CPU buckets count as player baskets')
     g.destroy();check(!world.children.length,'hoops cleanup')
     rows.push({fps,game:'hoops',result})
    }
    for(const fast of [true,false]){
     const match=opponent('pool',2)
     const g=swim(world,ui,match)
     advance(g,2);check(g.distance===0,'motion before input')
     g.down();advance(g,.1);g.down();g.down();advance(g,.15)
     check(!complete&&!g.visited&&g.distance<2,'partial distance')
     g.extra();advance(g,.1)
     for(let k=0;k<70&&!complete;k++){
      if(k===0)advance(g,.77)
      const d=fast?.67:.12
      advance(g,d);g.down();g.down();advance(g,1.12-d)
      for(const aspect of [390/844,320/568,1240/780,844/390]){
       cam.aspect=aspect;cam.fov=aspect<.94?73:56;cam.updateProjectionMatrix()
       g.tick(cam,0);cam.updateMatrixWorld()
       const player=world.children[0].children[0]
       for(const end of [-1.05,1.05]){
        const edge=player.localToWorld(new T.Vector3(0,0,end)).project(cam)
        check(Math.abs(edge.x)<.99&&Math.abs(edge.y)<.8,'swimmer cropped in side view at '+aspect)
       }
      }
     }
     advance(g,2)
     check(g.distance===50&&g.visited&&complete===1,'wall or duplicate result')
     check((result[0]<result[1])===fast&&result[1]===match.time,'race scoring')
     g.destroy();check(!world.children.length,'swim cleanup')
     rows.push({fps,game:'swim',result})
    }
   }
   return rows
  })
  assert.equal(rows.length,15)
  console.log('PASS',rows.length,'3D fixtures at 15, 30 and 60 fps, draws, fast and slow races, duplicate input, cleanup')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
