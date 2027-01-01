// The stop remains a place to stand. Anchor the label inside its own building
// (including courtyards as exclusions) rather than at the roadside camera.
const footprints={
 'Main Building':52511388,'Convocation Hall':52511756,'Central Library':723512524,
 'V. M. Convention Centre':52663747,'Lecture Hall Complex':315477932,'Lecture Hall Complex 3':266456488,
 'IDC School of Design':52511405,'PC Saxena Auditorium':52640861,
 SJMSOM:52511383,KReSIT:52511386,'Computer Science':52511387,
 'Civil Engineering':315588849,'Electrical Engineering':315588033,
 'Mechanical Engineering':52511378,Physics:315588846,
 'Chemistry & Chemical Engineering':315588848,Mathematics:52511390,
 'Aerospace Engineering':52511395,'IIT Hospital':568771385,
 'Campus School':52511399,'Desai Sethi School':1522807789
}
// Match each named wing separately so the open courtyards and gaps between
// buildings do not respond as rooms. Keep independent mess buildings separate.
const wings={
 hostel1:[52656555,657830879],hostel2:[52656554],hostel3:[52656553],
 hostel4:[1524122287],hostel5:[52664000,52664001,52664002],
 hostel6:[52663997,52664003,52664004],hostel7:[1524136338],hostel8:[1524136339],
 hostel9:[52663994,52663995,52663996],hostel10:[52511384],hostel11:[52514335],
 hostel12:[546401985,546401986],hostel13:[52511749],
 hostel14:[546415118,546415115,546415113],hostel15:[266456155,331173354,353203926],
 hostel16:[355018006,355018005,355018007],hostel17:[1029326963],
 hostel18:[975941335],hostel19:[1524122289],hostel21:[1524136337],
 tansa:[52656549,52656550],jal:[52511755],padma:[622519503],
 sac:[52511856],'new-sac':[52514503],gulmohar:[52511381],
 h2:[1474136691],h6:[52663998],h9:[52664006],staff:[1520836508]
}
function inside([x,z],p){
 let hit=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[c,d]=p[j]
  if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))hit=!hit
 }
 return hit
}
export function inBuilding(q,p){
 return q.parts?.some(part=>inside(p,part[0])&&!part.slice(1).some(h=>inside(p,h)))
}
export function markBuildings(places,db){
 for(const place of places){
  const ids=wings[place.id]||(footprints[place.name]?[footprints[place.name]]:null)
  if(!ids)continue
  place.parts=ids.map(id=>{
   const [,,ring,,,holes]=db.b.find(b=>b[0]===id)
   return [ring,...holes]
  })
  const [X,Z]=place.pin||place.p
  const nearest=part=>Math.min(...part[0].map(([x,z])=>Math.hypot(x-X,z-Z)))
  place.shape=place.parts.slice().sort((a,b)=>nearest(a)-nearest(b))[0]
  const ring=place.shape[0]
  if(place.pin&&inBuilding(place,place.pin))continue
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
  const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs)
  let score=-Infinity
  for(let x=l+1;x<r;x+=2)for(let z=t+1;z<b;z+=2){
   if(!inBuilding({parts:[place.shape]},[x,z]))continue
   let radius=12
   for(const edge of place.shape)for(let i=1;i<=edge.length;i++){
    const [a,c]=edge[i-1],u=edge[i%edge.length][0]-a,v=edge[i%edge.length][1]-c
    const f=Math.min(1,Math.max(0,((x-a)*u+(z-c)*v)/(u*u+v*v||1)))
    radius=Math.min(radius,Math.hypot(x-a-u*f,z-c-v*f))
   }
   const rank=radius-.18*Math.hypot(x-(l+r)*.5,z-(t+b)*.5)
   if(rank>score){place.pin=[x,z];score=rank}
  }
 }
}
