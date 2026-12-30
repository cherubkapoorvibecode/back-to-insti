// Local, fictional four-hostel leagues. Swimming scores are integer
// hundredths of a second. Standings are always derived from finished games.
export const attempts=5
export const fixtureCount=3
const draw=[[1,2,3],[2,3,1],[3,1,2]]
function dice(seed){
 let x=seed
 return n=>{
  x=(Math.imul(x,1664525)+1013904223)>>>0
  return Math.floor((x/4294967296)*n)
 }
}
export function season(sport,home,roster,number=1){
 const others=roster.filter(x=>x!==home)
 if(!['pool','courts'].includes(sport)||!roster.includes(home)||others.length<3)throw Error('Unknown league or hostel')
 const roll=dice(710093+number*137+roster.indexOf(home)*313+(sport==='pool'?17291:0))
 for(let i=others.length-1;i>0;i--){
  const j=roll(i+1)
  ;[others[i],others[j]]=[others[j],others[i]]
 }
 return {sport,number,teams:[home,...others.slice(0,3)],results:[]}
}
export function restore(raw,sport,roster){
 if(!raw)return null
 try{
  const {sport:savedSport,number,teams,results}=JSON.parse(raw)
  if(savedSport!==sport||!Number.isSafeInteger(number)||number<1||!Array.isArray(teams)||teams.length!==4||
     new Set(teams).size!==4||!teams.every(n=>roster.includes(n))||!Array.isArray(results)||results.length>fixtureCount)return null
  let state={sport,number,teams,results:[]}
  for(const pair of results){
   if(!Array.isArray(pair)||pair.length!==2)return null
   state=finishRound(state,...pair)
  }
  return state
 }catch{return null}
}
export function fixture(state,day=state.results.length){
 const {teams,sport,number}=state
 if(day>=fixtureCount)return null
 const [rival,a,b]=draw[day]
 const roll=dice(77121+number*3524+652*day)
 // A stable draw for this matchday prevents reloading for easier rivals.
 const makes=2+day,order=[0,1,2,3,4]
 for(let i=order.length-1;i>0;i--){
  const j=roll(i+1)
  ;[order[i],order[j]]=[order[j],order[i]]
 }
 const powers=order.map(i=>i<makes?.6+roll(41)/1000:roll(2)?.724:.51)
 const time=3650-370*day+roll(131)
 const simulate=()=>sport==='pool'?2840+roll(1030):1+roll(4)
 return {day,home:teams[0],away:teams[rival],powers,time,other:[teams[a],teams[b],simulate(),simulate()]}
}
export function finishRound(state,home,away){
 const valid=x=>Number.isSafeInteger(x)&&(state.sport==='pool'?x>0:x>=0&&x<=attempts)
 if(!fixture(state)||!valid(home)||!valid(away))throw Error('Invalid match result')
 return {...state,results:[...state.results,[home,away]]}
}
export function margin(sport,a,b){return sport==='pool'?b-a:a-b}
export function standings(state){
 const table=new Map(state.teams.map(id=>[id,{id,points:0,wins:0,draws:0,losses:0,diff:0}]))
 function award(a,b,x,y){
  const row=table.get(a),delta=margin(state.sport,x,y)
  row.diff+=delta
  if(delta>0){row.points+=3;row.wins++}
  else if(delta===0){row.points++;row.draws++}
  else row.losses++
 }
 function record(a,b,x,y){award(a,b,x,y);award(b,a,y,x)}
 state.results.forEach(([x,y],day)=>{
  const {home,away,other}=fixture(state,day)
  record(home,away,x,y)
  record(...other)
 })
 const rows=[...table.values()].sort((a,b)=>b.points-a.points||b.diff-a.diff)
 rows.forEach((row,i)=>{
  const prev=rows[i-1]
  row.rank=prev&&prev.points===row.points&&prev.diff===row.diff?prev.rank:i+1
 })
 return rows
}

// One tap per sweep. The first press pushes off. A missed beat lets the
// swimmer glide to a stop. Missed taps never turn into an automatic finish.
export const catchZone={centre:.60,width:.19,period:1.12}
export function race(){
 const {centre,width,period}=catchZone
 let elapsed=0,distance=0,coast=0,last=-1,started=false,score=null
 const cycle=()=>Math.floor(elapsed/period)
 const meter=()=>elapsed/period-cycle()
 return {
  get elapsed(){return elapsed},get distance(){return distance},get score(){return score},
  get started(){return started},get speed(){return coast*1.53},get meter(){return meter()},
  get used(){return last===cycle()},
  stroke(){
   if(score!==null)return
   if(!started){started=true;coast=1.72;return 'Push off · Tap in green'}
   if(last===cycle())return
   last=cycle()
   const error=meter()-centre
   const good=Math.abs(error)<=width+1e-9
   coast+=good?2.24:.84
   return good?'Strong stroke':error<0?'Early · Wait for green':'Late · Tap a little sooner'
  },
  tick(dt){
   if(!started||score!==null)return
   // Exact exponential decay and crossing time keep outcomes independent
   // of display refresh rate. Only a wall touch produces a result.
   const move=coast*(1-Math.exp(-1.53*dt))
   if(distance+move>=50){
    elapsed+=-Math.log1p(-(50-distance)/coast)/1.53
    distance=50;coast=0;score=Math.round(elapsed*100)
   }else{
    distance+=move;coast-=move;elapsed+=dt
   }
  }
 }
}
