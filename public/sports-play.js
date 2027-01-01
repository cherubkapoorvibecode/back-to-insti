import {playRally} from './sports-rally.js'
import {carrom} from './carrom.js'

// Reuse existing campus approaches. Practice is a fictional game, not a
// claim that specific equipment or a booking is available at a given site.
const names={tt:'Table tennis',badminton:'Badminton',volleyball:'Volleyball',carrom:'Carrom'}
export const matches=[
 ['hostel1','hostel','badminton','H1 courtyard'],
 ['hostel3','hostel','badminton','H3 courts'],
 ['hostel3','hostel','volleyball','H3 courts'],
 ['volleyball','view','volleyball','Old SAC'],
 ['badminton','hall:badminton','badminton','Badminton hall'],
 ['indoor','hall:volleyball','volleyball','Indoor complex'],
 ['new-sac','hall:tt','tt','New SAC'],
 ['new-sac','hall:games','carrom','New SAC'],
 ['hostel16','hostel','tt','H16 games room'],
 ['hostel16','hostel','carrom','H16 games room']
].map(([id,action,sport,site])=>({id,action,sport,site,name:names[sport],key:id+'-'+sport,carromBest:0}))

function play(match){
 if(match.sport==='carrom')carrom().start(match)
 else playRally(match)
}
export function guideMatches(where,box,btn,el){
 const options=matches.filter(m=>m.id===where||m.action===where||
  (where==='hall:old-gym'||where==='hall:climb')&&m.id==='volleyball'||
  (where==='hall:new-gym'||where==='hall:yoga'||where==='hall:games'||where==='hall:tt')&&m.id==='new-sac')
 if(!options.length)return
 const grid=el('div',null,box);grid.className='innerGrid'
 for(const m of options){
  const label='Play '+m.name.toLowerCase()+(m.id==='volleyball'?' outside':'')
  btn(grid,'play-'+m.sport,label,()=>play(m))
 }
 el('small','Friendly practice · court and room layouts are illustrative.',box)
}

export function quickMatches(box,list,places,go){
 const group=document.createElement('details'),head=document.createElement('summary'),items=document.createElement('section')
 group.id='quickMatches';group.style.marginTop='14px'
 head.style.cssText='cursor:pointer;padding:12px;background:#1e554a;color:#fff8e9;border-radius:15px;font-weight:650'
 group.append(head,items)
 list.before(group)
 for(const m of matches){
  const button=document.createElement('button'),label=document.createElement('small')
  button.dataset.match=m.key;button.textContent=m.name;label.textContent=m.site;button.append(label)
  button.onclick=()=>{
   box.close()
   go(places.find(p=>p.id===m.id),m.action)
   play(m)
  }
  items.append(button)
 }
 return (term,sports)=>{
  let count=0
  for(const [i,button] of [...items.children].entries()){
   const m=matches[i],words=(m.name+' '+m.site+' '+m.id+' '+m.sport+' play').toLowerCase()
   button.hidden=!term.split(/\s+/).every(part=>words.includes(part))
   if(!button.hidden)count++
  }
  group.hidden=!sports||!count;group.open=!!term&&!!count&&sports
  head.textContent=term?'Quick matches · '+count:'Quick matches · hostel courts and SAC'
  return sports&&count
 }
}
