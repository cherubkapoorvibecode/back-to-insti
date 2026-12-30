import {season,restore,fixture,finishRound,standings,margin,attempts} from './league.js'
const $=s=>document.querySelector(s)
const cup='<svg aria-hidden="true"><use href="#leagueCup"/></svg>'
const arrow='<svg aria-hidden="true"><use href="#arrow"/></svg>'
const key=sport=>'insti.league.1.'+sport
const badge=id=>'<span class="teamShield'+(id==='Tansa'?' wideName':'')+'">'+id+'</span>'
const label=(id,home)=>id+(id===home?' · You':'')
const time=n=>(n/100).toFixed(2)+' s'

function scoreboard(sport,{home,away}){
 const board=$('#matchBoard'),swim=sport==='pool'
 const marks=swim?'<i></i>':'<i></i>'.repeat(attempts)
 board.innerHTML=[home,away].map(id=>'<div><b>'+id+'</b><span class="'+(swim?'lane':'marks')+'">'+marks+'</span><strong></strong></div>').join('')
 const rows=[...board.children]
 return (values,flag)=>{
  if(swim)$('#gauge').classList.toggle('caught',flag)
  rows.forEach((row,i)=>{
   const v=values[i]
   if(swim){
    row.querySelector('i').style.width=(2*v).toFixed(2)+'%'
   }else{
    row.querySelectorAll('i').forEach((p,k)=>p.className=k<v.length?(v[k]?'hit':'miss'):'')
   }
   const text=swim?Math.floor(v)+' m':String(v.filter(Boolean).length)
   if(row.lastChild.textContent!==text)row.lastChild.textContent=text
  })
 }
}

// Keep the two draws independent from the optional day route and from
// one another. Hostels and nicknames come from the existing place list.
export function leagues(places,stop,launch,outings){
 const dialog=$('#leagues'),pause=$('#fixturePause'),body=$('#leagueHome')
 const names=new Map(places.filter(q=>q.hostel).sort((a,b)=>(+a.hostel||99)-(+b.hostel||99)).map(q=>{
  const id=typeof q.hostel==='number'?'H'+q.hostel:'Tansa'
  return [id,q.name.split(' · ')[1]||q.name]
 }))
 const roster=[...names.keys()]
 const states={},problems={}
 let sport='courts',active=null,editing=false,choice='H2',notice=''
 const sports=['courts','pool']
 function load(id){
  if(problems[id])return
  try{
   const raw=localStorage.getItem(key(id))
   states[id]=restore(raw,id,roster)
   if(raw&&!states[id])problems[id]='The previous save could not be read. Start again to replace it.'
  }catch{problems[id]='Storage unavailable. This season lasts until you reload.'}
 }
 function save(state){
  const id=state.sport
  states[id]=state
  try{localStorage.setItem(key(id),JSON.stringify(state));delete problems[id]}
  catch{problems[id]='Storage unavailable. This season lasts until you reload.'}
 }
 function show(id){
  sport=id
  load(id)
  editing=false;notice=''
  choice=states[id]?.teams[0]||states[id==='pool'?'courts':'pool']?.teams[0]||'H2'
  stop()
  paint()
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
 }
 for(const id of sports)load(id)
 function paint(){
  dialog.querySelectorAll('[data-sport]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.sport===sport))
  const swim=sport==='pool',prev=states[sport],draft=editing||!prev
  const state=draft?season(sport,choice,roster,(prev?.number||0)+1):prev
  const home=state.teams[0],n=state.results.length,next=fixture(state)
  const score=x=>swim?time(x):x
  const rows=standings(state),leaders=rows.filter(r=>r.rank===1).map(r=>r.id)
  const win=leaders.includes(home),winner=leaders.join(' & ')
  const caption=next?'Match '+(n+1)+' of 3':leaders.length>1?'Shared title':win?'League champions':'League winner'
  const matchup=next?'<div class="leagueTeams"><div>'+badge(home)+'<b>You</b></div><span>vs</span><div>'+badge(next.away)+'<b>'+names.get(next.away)+'</b></div></div>'
   :'<div class="leagueWinners">'+cup+'<strong>'+winner+'</strong><span>'+(win?'Your hostel takes the cup':'Your hostel placed '+rows.find(r=>r.id===home).rank+' of 4')+'</span></div>'
  const rules=swim?'Race 50 m in the gold cap. Push off, then tap or press Space once per green sweep.':'Five free throws each. Hold the button or Space and release in green. Take turns with your rival.'
  const teamName=id=>id==='Tansa'?names.get(id):id+' · '+names.get(id)
  const form=draft?'<label class="homePick">Your hostel<select id="leagueTeam">'+roster.map(id=>'<option value="'+id+'" '+(id===home?'selected':'')+'>'+teamName(id)+'</option>').join('')+'</select></label>':''
  function recap(day){
   const {away,other:[a,b,x,y]}=fixture(state,day)
   const [our,their]=state.results[day]
   const delta=margin(sport,our,their),verdict=delta>0?'Win':delta<0?'Loss':'Draw'
   return '<li><div><b>'+verdict+'</b> '+home+' '+score(our)+' · '+away+' '+score(their)+'</div><small>'+a+' '+score(x)+' · '+b+' '+score(y)+'</small></li>'
  }
  const diff=n=>!n?'0':(n>0?'+':'−')+(swim?(Math.abs(n)/100).toFixed(2):Math.abs(n))
  const table='<table><caption>Standings</caption><thead><tr><th>Hostel</th><th>W</th><th>D</th><th>L</th><th>'+(swim?'Gap (s)':'Diff')+'</th><th>Pts</th></tr></thead><tbody>'+
   rows.map(r=>'<tr'+(r.id===home?' class="own"':'')+'><th scope="row">'+(n?r.rank:'–')+' &nbsp;'+label(r.id,home)+'</th><td>'+r.wins+'</td><td>'+r.draws+'</td><td>'+r.losses+'</td><td>'+diff(r.diff)+'</td><td>'+r.points+'</td></tr>').join('')+'</tbody></table>'
  let summary=notice
  if(n&&!summary){
   const pair=state.results[n-1],d=margin(sport,...pair)
   summary=(d>0?'Win · +3 pts':d<0?'Loss · 0 pts':'Draw · +1 pt')+' &nbsp; '+home+' '+score(pair[0])+' · '+state.teams[n]+' '+score(pair[1])
  }
  body.innerHTML=form+
   (summary?'<p class="lastResult" role="status">'+summary+'</p>':'')+
   '<div class="leagueBanner '+sport+'"><div>Season '+state.number+' · '+caption+'</div>'+matchup+'</div>'+
   (next?'<p class="leagueRules">'+rules+'</p>':'')+
   (editing?'<p class="leagueWarning">Starting this season replaces the previous '+(swim?'swimming':'basketball')+' table.</p>':'')+
   '<button class="leagueGo" id="playFixture">'+(next?(editing?'Replace season & play':swim?'Race '+next.away:'Play '+next.away):'New season')+arrow+'</button>'+
   (editing?'<button class="leagueLink" id="cancelSeason">Keep current season</button>':'')+
   table+
   '<p class="leagueInfo">Play each hostel once. A win earns 3 points, a draw 1. Ties go to the best total '+(swim?'time advantage':'basket difference')+', then share rank.</p>'+
   (n?'<details id="leagueResults"><summary>Match results · '+n+' of 3</summary><ol>'+state.results.map((_,i)=>recap(i)).join('')+'</ol></details>':'')+
   '<p class="leagueInfo">Single player · Simulated rivals'+(problems[sport]?'':' · Saved in this browser')+'</p>'+
   (problems[sport]?'<p class="leagueWarning" role="alert">'+problems[sport]+'</p>':'')+
   (!draft&&next?'<button class="leagueLink" id="restartLeague">Start a new season</button>':'')
  if(draft)$('#leagueTeam').onchange=e=>{choice=e.target.value;paint();$('#leagueTeam').focus({preventScroll:true})}
  function replace(){editing=true;notice='';paint();dialog.scrollTop=0;$('#leagueTeam').focus({preventScroll:true})}
  if(editing)$('#cancelSeason').onclick=()=>show(sport)
  if($('#restartLeague'))$('#restartLeague').onclick=replace
  $('#playFixture').onclick=next?()=>play(state,next):replace
 }
 function play(state,next){
  if(active)return
  if(state!==states[sport])save(state)
  dialog.close()
  const match={...next,board:scoreboard(sport,next),pause:pauseMatch,
   complete(you,rival){
    if(active!==match)return
    save(finishRound(state,you,rival))
    active=null
    // Let the last frame credit a completed swim before clearing the venue.
    queueMicrotask(()=>{outings.end();show(sport)})
   }}
  active=match
  launch(places.find(q=>q.id===sport),sport,match)
 }
 function pauseMatch(){
  if(!active||pause.open)return
  outings.release()
  pause.showModal()
 }
 $('#keepPlaying').onclick=()=>pause.close()
 $('#quitFixture').onclick=()=>{
  pause.close();active=null;outings.end()
  notice='Fixture left unfinished · Replay it when ready'
  paint();dialog.showModal();dialog.scrollTop=0
 }
 dialog.querySelector('.close').onclick=()=>dialog.close()
 $('#openLeagues').onclick=()=>{$('#things').close();show(sport)}
 $('#sportLeague').onclick=()=>{outings.release();show(outings.type)}
 for(const btn of dialog.querySelectorAll('[data-sport]'))btn.onclick=()=>show(btn.dataset.sport)
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&active&&!document.querySelector('dialog[open]'))pauseMatch()})
 return {show,get open(){return dialog.open||pause.open}}
}
