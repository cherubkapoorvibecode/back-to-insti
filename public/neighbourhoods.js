// Existing named OSM outlines. Public approaches, no individual homes.
// The third argument is a preferred side to look from, snapped to walkable ground.
export const neighbourhoods=[
 ['ananta','Ananta',[189,-667],[155,-716],[52511408],'Ananta rises 17 floors above ground. The façade draws on IITB’s similar Type B faculty housing.'],
 ['tulsi','Tulsi wings',[111,-646],[117,-673],[354010751,354010707,52656541],'Three wings run along the hillside. Look across the middle wing, with A to the west and C to the east.'],
 ['aravali','Aravali',[122,-581],[110,-621],[355057957],'Look up at the 17 upper floors south of Tulsi.'],
 ['vidya-nivas','Vidya Nivas',[269,-637],[290,-661],[52514531,52514538],'Two offset footprints on the eastern side of the hillside.'],
 ['white-house','White House',[2,689],[-47,688],[354010733,354010737],'Look west towards the paired blocks in the southern residential area.'],
 ['project-staff','Project staff residence',[-535,-363],[-551,-390],[52663999],'The mapped residence on the south side of Tansa House.'],
 ['vihar-house','Vihar House',[234,-362],[263,-379],[52511407],'The mapped building at the southern end of the hillside area.']
]
export const homeIDs=new Set(neighbourhoods.flatMap(a=>a[4]).concat(959719177))
export function addHomes(add,places){
 for(const [id,name,p,look,,note] of neighbourhoods){
  add(name,...p,...look,note+' Public approach and exterior details are approximate.','campus housing residential neighbourhood staff faculty hillside apartments '+id)
  Object.assign(places.at(-1),{id,pin:look,pinType:'area',housing:true})
 }
 const him=places.find(p=>p.id==='himadri')
 if(him){him.housing=true;him.alias+=' campus housing faculty residential'}
}
