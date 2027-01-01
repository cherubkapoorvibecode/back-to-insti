// Each walk is a small curated index. No player or location information
// belongs in the link. Visiting a card never awards itinerary credit.
const walks=[
 ['first-day','First day',[['gate','Enter at Main Gate'],['hostel2','Walk into H2','hostel'],['classroom','Find a seat in class','lesson'],['gulmohar','Dosa at Gulloo','special']]],
 ['wild-ones','H2 reunion',[['hostel2','Through the H2 porch','hostel'],['hostel2','Chai with friends','room'],['92','Maggi at Café 92','food'],['boat','Boat House sunset','lake']]],
 ['paf','A night at the OAT',[['sac','Walk through Old SAC'],['oat','Meet Asha on the steps'],['oat','Steal the show','rehearse']]]
]
const $=id=>document.getElementById(id)
const button=(label,act)=>{const b=document.createElement('button');b.textContent=label;b.onclick=act;return b}
export function shortWalks(places,stop,enter,route,rehearse){
 const pad=$('dayPlan'),dialog=$('walkList'),tabs=$('walkChoices'),list=$('walkPlaces'),note=$('walkStatus')
 const find=id=>places.find(q=>q.id===id)||(id==='gate'?places[3]:null)
 let selected,back=false
 function select(walk){
  selected=walk
  for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.walk===walk[0]))
  list.replaceChildren();note.textContent='Choose any stop. Tap Route to get there on foot.'
  $('walkLink').hidden=true
  for(const [id,title,action='view'] of walk[2]){
   const q=find(id)
   if(!q)continue
   const row=document.createElement('li')
   const visit=button(title,()=>{
    dialog.close()
    if(action==='rehearse'){rehearse();return}
    if(action==='food')enter(q,'enter','Maggi')
    else enter(q,action==='lake'?'enter':action)
   })
   visit.dataset.destination=id
   const way=button('Route',()=>{dialog.close();route(q)})
   way.setAttribute('aria-label','Route to '+q.name)
   row.append(visit,way);list.append(row)
  }
 }
 function show(walk,fromPlan=false){
  back=fromPlan
  if(pad.open)pad.close()
  stop();select(walk);dialog.showModal()
 }
 for(const walk of walks){
  const b=button(walk[1],()=>select(walk));b.dataset.walk=walk[0];tabs.append(b)
 }
 $('openWalks').onclick=()=>show(selected||walks[0],true)
 $('closeWalks').onclick=()=>dialog.close()
 $('walkBack').onclick=()=>{dialog.close();$('daySmall').click()}
 dialog.addEventListener('cancel',()=>{if(back){dialog.close();$('daySmall').click()}})
 $('copyWalk').onclick=async()=>{
  const u=new URL('./',location.href);u.searchParams.set('walk',selected[0])
  const local=['localhost','127.0.0.1'].includes(u.hostname)
  try{
   await navigator.clipboard.writeText(u.href)
   note.textContent=local?'Preview link copied. It works only on this computer.':'Copied a link to this walk.'
  }catch{
   const box=$('walkLink');box.hidden=false;box.value=u.href;box.focus();box.select()
   note.textContent=local?'Copy this local preview link.':'Select and copy this link.'
  }
 }
 return slug=>{const walk=walks.find(w=>w[0]===slug);if(!walk)return false;show(walk);return true}
}
