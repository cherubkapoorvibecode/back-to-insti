const [data,{menus}]=await Promise.all(['directory-data.json','sample-menu.json'].map(file=>fetch('./'+file).then(r=>r.json())))
const q=id=>data.find(row=>row.id===id),$=id=>document.getElementById(id)
const add=(parent,tag,text='',cls='')=>{
 const el=document.createElement(tag)
 if(cls)el.className=cls
 if(text)el.textContent=text
 parent.append(el)
 return el
}
const link=(parent,text,path,cls)=>{const a=add(parent,'a',text,cls);a.href=path;return a}
const walk=id=>'./?place='+encodeURIComponent(id)
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'')
const canteens=['h1','h2','h3','h5','h6','h9','h10','h12','h15','h16','tansa-food']
const food=data.filter(a=>a.food).sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true}))
const filter={
 all:()=>true,menus:a=>a.entries,
 halls:a=>canteens.includes(a.id),samples:a=>a.items?.length,only:a=>!a.items?.length&&!a.entries
}
function catalog(){
 const term=norm($('search').value.trim()),el=$('catalog')
 el.replaceChildren()
 for(const a of food.filter(filter[$('scope').value])){
  const {id,name,items,entries}=a
  const rows=menus[id]||items.map(d=>['','',d,''])
  const nameMatch=!term||norm(name+' '+a.alias).includes(term)
  const hits=term?rows.filter(r=>norm(r.slice(0,3).join(' ')).includes(term)):[]
  if(!nameMatch&&!hits.length)continue
  const item=add(el,'div','','entry'),desc=add(item,'div')
  link(desc,name,walk(id))
  const level=entries?entries+' entries':items.length?'Sample selection':'Location only'
  add(desc,'span',level+(a.area?' · Area pin':''))
  if(hits.length){
   const [, ,title,price]=hits[0]
   add(desc,'span',[title,price,hits.length>1?'+'+(hits.length-1)+' more':''].filter(Boolean).join(' · '),'price')
  }
  const filtered=hits.length&&entries&&!norm(name).includes(term)
  if(rows.length)link(item,entries?'Menu ↗':'Try ↗',walk(id)+'&menu='+encodeURIComponent(filtered?term:''),'open')
  else link(item,'Visit ↗',walk(id),'open')
 }
 const n=el.children.length
 $('count').textContent=n?n+(n===1?' stop':' stops')+'  ·  Simulated orders only':'No matches. Try a different dish or list.'
}
$('search').oninput=$('scope').onchange=catalog
$('f').onsubmit=e=>e.preventDefault()
catalog()
for(const a of data.filter(a=>a.hostel).sort((a,b)=>(+a.hostel||99)-(+b.hostel||99))){
 const n=a.hostel,entry=add($('houses'),'div','','entry')
 const home=add(entry,'div')
 link(home,a.name,walk(a.id))
 link(home,'Enter hostel ↗',walk(a.id)+'&play=explore','open')
 const id=n==='Tansa'?'tansa-food':n===13||n===14?'h12':'h'+n
 if(canteens.includes(id))link(entry,id==='h12'?'Shared canteen ↗':'Canteen ↗',walk(id)+'&menu=','open')
 else if(n===4)link(entry,'Amul nearby ↗',walk('amul4')+'&menu=','open')
 else add(entry,'span','Canteen unverified','quiet')
}
function picture(container,id,name,caption,src,label){
 const destination=walk(id)+(['courts','pool'].includes(id)?'&play=1':'')
 const fig=add($(container),'figure'),img=add(link(fig,'',destination),'img')
 img.src='./references/'+(id==='oat'||id==='gymkhana'?'walk-':'check-')+id+'.jpg';img.alt=name+' in the local walk'
 const c=add(fig,'figcaption');link(add(c,'h3'),name,destination);add(c,'p',caption)
 link(add(c,'div','','ref'),label+' ↗',src)
}
const alumni='https://www.iitbombay.org/page/guest-house',osm='https://www.openstreetmap.org/way/',club='https://gymkhana.iitb.ac.in/sports/'
picture('guestViews','jal','Jalvihar','Look across the pond at the long white frontage and recessed windows.',alumni,'Alumni photos')
picture('guestViews','padma','Padmavihar','Look up from the lawn at the two blue strips of glass and rows of recessed windows.','https://commons.wikimedia.org/wiki/File:IITB_Padmavihar.jpg','2024 photograph')
picture('guestViews','van','Vanvihar','See the terracotta porch, angled braces and handrail beside the ramp.',alumni,'Alumni photos')
picture('facilityViews','oat','Open Air Theatre','Walk down through the audience at Old SAC. A fictional PAF rehearsal is in progress.','./sources.html#sports','Theatre references')
picture('facilityViews','gymkhana','Gymkhana Grounds','Look for the 400 m grass track around cricket and the separate 100 m sprint straight by football.',club+'athletics','Athletics club')
picture('facilityViews','badminton','Badminton Hall','The barrel roof between the pool and indoor complex, opposite H2.','./sources.html#sports','Hall references')
picture('facilityViews','indoor','Indoor Sports Complex','The vaulted hall faces the grounds. Look for students gathered on the steps.','./sources.html#sports','Hall references')
picture('facilityViews','pool','New Swimming Pool','The larger pool measures 50 by 25 metres. Hold to swim or switch to the side view. Lane markings and deck details are approximate.','https://www.iitb.ac.in/deanpl/bldgs/recre/gym1.html','Institute dimensions')
picture('facilityViews','courts','Basketball','Two outdoor courts beside New SAC. Move between four shooting positions and release in the green zone.','https://gymkhana.iitb.ac.in/instiapp/org/basketball','Basketball club')
picture('facilityViews','volleyball','Volleyball','From the east side of Old SAC, look across the nets on the two outdoor pitches.',club+'volleyball','Volleyball club')
picture('facilityViews','cricket','Cricket','The football and hockey fields flank the central oval. The wicket and track are illustrative.',osm+'723515098','Mapped ground')
picture('facilityViews','h3-field','H3 football','A small courtyard pitch with the hostel on three sides, separate from the full football field.',osm+'1046452703','Mapped pitch')
picture('facilityViews','sbi','SBI at Old SAC','The branch and the ATM have separate map points. The labels on the exterior are game directions.','https://campusdaily.in/visit?tab=map','Campus map')
for(const id of ['football','hockey','tennis','west-tennis','squash','sac','new-sac','atm']){
 const a=q(id),e=add($('sportList'),'div','','entry')
 link(e,a.name,walk(id));link(e,'Visit ↗',walk(id),'open')
}
for(const [from,to,name,detail] of [
 ['gate','avenue','Main Gate to the palms','Pass the Jubilee wall and find the merge.'],
 ['avenue','gulmohar','Up Main Gate Road','Follow the avenue to the garden café.'],
 ['gulmohar','chai','Chai at KReSIT','From the garden to Badlu’s counter.'],
 ['main','corridor','The academic spine','Leave the Main Building for Infinity Corridor.'],
 ['hostel3','h3','Back to H3','Go from the sign to the canteen approach.'],
 ['western','h12','The western hostels','Find the H12–14 shared mess.'],
 ['jal','van','Guest-house gardens','From the pond towards the tiled porch.'],
 ['gymkhana','oat','From practice to PAF','Leave the track for the Open Air Theatre at Old SAC.'],
 ['pool','courts','Across Gymkhana','Find the outdoor basketball courts.'],
 ['hill','lookout','Sameer Hill','Join the leopard on the ridge walk.']
]){
 const item=link($('legs'),name+' →',walk(from)+'&to='+to)
 add(item,'span',detail)
}
