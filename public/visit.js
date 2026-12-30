// Completely local interactions. No network, real orders, payments or storage.
import {dist} from './geo.js'
const $=s=>document.querySelector(s)
export function visits(places,stop,lake,announce,sit,carry){
 const btn=$('#action'),dialog=$('#food'),list=$('#dishes'),submit=$('#placeOrder')
 const filters=$('#foodFilters'),query=$('#dishFilter'),course=$('#course')
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'')
 function filterDishes(){
  let n=0
  const term=normalize(query.value.trim())
  for(const b of list.querySelectorAll('button')){
   // Café 92 also files fries and wraps under “Maggi & snacks”.
   const key=counter?.id==='92'&&term==='maggi'?normalize(b.querySelector('.dishTitle').textContent):b.dataset.key
   b.hidden=!!((course.value&&b.dataset.course!==course.value)||!key.includes(term))
   if(!b.hidden)n++
  }
  list.querySelector('.empty').hidden=!!n
  list.scrollTop=0
 }
 query.oninput=course.onchange=filterDishes
 const food=places.filter(p=>p.items?.length)
 let counter=null,table=false,resting=false,selection=new Set(),served=false
 function update(x,z,mode){
  if(table)return
  if(resting&&(mode||dist([x,z],[-494,221])>=10))leave()
  const candidates=food.map(q=>[q,dist(q.p,[x,z])]).filter(([q,d])=>d<(q.id==='chai'?19:12)||(q.id==='gulmohar'&&x>0&&x<36&&z>199&&z<228)).sort((a,b)=>a[1]-b[1])
  const next=mode===3?null:dist([x,z],[-494,221])<10?'boat':candidates[0]?.[0]
  if(next!==counter){
   counter=next;btn.hidden=!next
   $('#action span').textContent=next==='boat'?'Watch sunset':next?'Order · '+next.name:''
  }
 }
 function leave(){
  if(table){table=false;sit(null);btn.hidden=true;counter=null;return}
  if(!resting)return
  resting=false;lake(false);btn.hidden=true
  counter=null
 }
 function fill(){
  submit.disabled=!selection.size
  submit.textContent=selection.size?'Order '+selection.size+(selection.size===1?' item':' items'):'Choose something'
 }
 function order(){
  if(table){leave();return}
  if(!counter||dialog.open)return
  stop()
  if(counter==='boat'){
   if(resting)leave()
   else{resting=true;lake(true);$('#action span').textContent='Stand up';announce('Drag to look around  ·  Move to leave',2400)}
   return
  }
  selection.clear();served=false;fill()
  $('#special').hidden=counter.id!=='gulmohar'||!special.every(item=>counter.items.includes(item))
  $('#foodName').textContent=counter.name
  $('#foodNote').textContent=counter.credit
  $('#receipt').hidden=true;list.hidden=false;list.replaceChildren()
  const rows=counter.menu
  filters.hidden=!rows
  query.value='';course.replaceChildren(new Option('All categories',''))
  if(rows)for(const name of new Set(rows.map(r=>r[0])))course.add(new Option(name,name))
  counter.items.forEach((item,index)=>{
   const [group,label,original,price]=rows?.[index]||[]
   const b=document.createElement('button'),desc=document.createElement('span')
   b.type='button';b.setAttribute('aria-pressed','false')
   b.dataset.course=group||''
   b.dataset.key=normalize([item,group,label].join(' ')+' '+[group,label,original].join(' '))
   const title=document.createElement('span');title.className='dishTitle';title.textContent=item
   desc.append(title);b.append(desc)
   if(rows){
    const meta=document.createElement('small')
    meta.textContent=[group,label].filter(Boolean).join(' · ')
    desc.append(meta)
    if(price){const cost=document.createElement('span');cost.className='cost';cost.textContent=price;b.append(cost)}
   }
   b.onclick=()=>{
    if(selection.has(item))selection.delete(item);else selection.add(item)
    b.setAttribute('aria-pressed',selection.has(item));fill()
   }
   list.append(b)
  })
  const empty=document.createElement('p');empty.className='empty';empty.textContent='No matches. Try a different dish or category.';empty.hidden=true;list.append(empty)
  dialog.showModal();dialog.scrollTop=0;list.scrollTop=0
  if(matchMedia('(pointer:fine)').matches&&rows)query.focus({preventScroll:true})
  else list.children[0].focus({preventScroll:true})
 }
 const special=['Masala Tea','Mysore Sada Dosa']
 function finish(items){
  dialog.close()
  if(counter.id==='gulmohar'){
   sit(items);table=true;counter='table'
   $('#action span').textContent='Leave table';btn.hidden=false
   announce('Drag to look around  ·  Move to leave',2600)
  }else carry(items,counter)
 }
 $('#special').onclick=()=>finish(special)
 submit.onclick=()=>{
  if(served){finish([...selection]);return}
  $('#special').hidden=true
  if(!selection.size)return
  served=true;filters.hidden=true;list.hidden=true;$('#receipt').hidden=false
  $('#receipt p').textContent=[...selection].join('  ·  ')
  $('#foodNote').textContent='Served at '+counter.name+(counter.id==='gulmohar'?' · Only selected dishes have 3D illustrations.':' · Illustrated serving or wrapped takeaway.')
  submit.textContent=counter.id==='gulmohar'?'Sit at a table':'Take it with me'
  dialog.scrollTop=0
 }
 dialog.querySelector('.close').onclick=()=>dialog.close()
 btn.onclick=order
 return {update,leave,order,dialog,get lake(){return resting},get table(){return table},get sitting(){return resting||table}}
}
