import {hallsAt} from './facilities.js'
import {oat,angle,sprint,sac as portal,sacYaw} from './sports-layout.js'
// The point on the map and the place to stand are distinct. The former
// follows the reference pin, the latter has to lie on accessible ground.
import {db,allowed,near,dist,cos,sin,TAU,surface} from './geo.js'
const data=await (await fetch('./sample-menu.json')).json()
const houses=[
 [1,'Queen of the Campus',-112,-517],[2,'The Wild Ones',-249,-552],
 [3,'Vitruvians',-366,-516],[4,'Madhouse',-514,-497],
 [5,'Penthouse',-561,-332],[6,'Vikings',-844,-434],
 [7,'Lady of the Lake',-434,-158],[8,'Woodlands',-396,-189],[9,'Pluto',-712,-399],
 [10,'Phoenix',87,344],[11,'Athena',-331,-111],[12,'Crown of the Campus',-1094,-392],
 [13,'House of Titans',-1075,-287],[14,'The Silicon Ship',-940,-298],
 [15,'Trident',-119,-620],[16,'Olympus',-199,-636],
 [17,'Cordelia',-696,-242],[18,'Lycans',-599,-503],[19,'',-730,-502],[21,'',-378,-110]
]
const service={
 1:'H1 Canteen is on the southeast side.',2:'The canteen building is at the south end near the hostel road.',
 4:'The rebuilt hostel includes the Pramod Chaudhari dining hall. A separate night menu is unverified.',
 5:'The night canteen uses the mess after hours, north of the wings.',
 6:'The canteen is near the entrance.',9:'The canteen point is beside the mess.',
 10:'The canteen is inside Phoenix. The game offers a few sample dishes.',
 15:'The night canteen is in the open space near A Wing.',16:'The night canteen tender names H16. Its exact counter is unverified.'
}
// One common approach for a shared counter. Never infer a separate café
// from a dormitory or mess alone.
const contract='Sample dishes in IIT Bombay’s 2024 night canteen tender. The current vendor menu is unknown.'
const tender=['Plain Maggi','Veg Maggi','Egg Maggi']
export function directory(add,places){
 const get=id=>places.find(q=>q.id===id)
 const named=name=>places.find(q=>q.name===name)
 function position(q,pin,stand){
  q.pin=pin;q.look=pin
  if(stand)q.p=stand
  q.yaw=Math.atan2(pin[0]-q.p[0],q.p[1]-pin[1])
 }
 function spot(id,name,pin,stand,note,alias){
  add(name,...stand,...pin,note,alias,0)
  const q=places.at(-1);q.id=id;position(q,pin,stand)
  return q
 }
 for(const [i,title,x,z] of houses){
  const q=named('Hostel '+i)
  q.hostel=i;q.id='hostel'+i
  q.alias+=' hostel '+i+' h '+i+' hostel '+i+' canteen hostel '+i+' mess'+(i===17?' kings landing':'')
  if(i===4)q.alias+=' hostel 20 h20 h 20 chellaram residences'
  if(i===9)q.alias+=' nawaabon ki basti nawabon ki basti'
  if(i===8)q.alias+=' woodland woodlanders'
  if(title)q.name+=' · '+title
  const common=[12,13,14].includes(i),evergreen=[7,8,21].includes(i)
  let text=evergreen?'Project Evergreen, between New SAC and the lake. Height estimated from the 2024 construction photos.':common?'The night canteen for H12, H13 and H14 is in the shared basement mess.':i===19?'West of H18, inaugurated in December 2025.':i===17?'The council now calls H17 Cordelia. An older guide lists Kings Landing.':i===3?q.note:i===10?'On the east side of Main Gate Road.':i===15||i===16?'North of the older hostels, towards Pipeline Road.':i===11?'Near New SAC and the Evergreen complex.':i===18?'On the east side of H19.':''
  q.note=[text,service[i]||(!common&&i!==3?'The hostel is mapped. A separate canteen here is unverified.':'')].filter(Boolean).join(' ')
  position(q,[x,z],({4:[-489,-440],5:[-568,-281],7:[-467,-154],8:[-402,-216],9:[-711,-337],10:[49,344],11:[-333,-164],12:[-1074,-332],13:[-1058,-310],14:[-903,-324],15:[-123,-594],16:[-205,-608],17:[-690,-312],18:[-587,-440],19:[-716,-451],21:[-411,-119]})[i])
 }
 get('hostel14').note='Paired circular windows and stair bays follow a photo of H14. The wing and bay positions are estimates. H12–14 share a canteen.'
 const t=named('Tansa House');t.id='tansa';t.hostel='Tansa';t.alias+=' hostel tansa';position(t,[-551,-430],[-537,-423])
 const j=named('Jal Vihar');j.id='jal';j.name='Jalvihar Guest House';j.alias+=' jal vihar';j.note='Follow the drive past the white guest house. The pond is on the lawn side, opposite Powai Lake. The April 2026 refurbishment is only partly documented.'
 // The bend in guest-house lane 699526248 offers a dry approach. Keep
 // the pin inside Jalvihar, and look along the frontage toward the lawn.
 position(j,[-93,304],[-66.1,280.9])
 j.yaw=Math.atan2(-83-j.p[0],j.p[1]-312)
 spot('padma','Padmavihar Guest House',[-73,245],[-69,306],'The tall block beyond the garden. The recessed window rows and blue vertical glazing follow a 2024 photograph.','padma vihar guest house guests')
 spot('van','Vanvihar Guest House',[-27,254],[-9,285],'Next to Padmavihar. The red porch roof and pale entrance follow the alumni photo. The approach angle is estimated.','van vihar guest house guests')
 const sac=named('SAC');sac.name='Old SAC';sac.id='sac';sac.alias+=' sports sac gymnasium';position(sac,[-138,-350],portal(2.92,-18.6));sac.yaw=sacYaw
 sac.note='Old SAC · Walk through the right arch and turn right for the OAT stands. Gate position and connecting aisle are estimates.'
 const venue=spot('oat','Open Air Theatre',[-162.46,-336.0],oat(0,-15.85),'OAT · Climb past the cycles to the centre aisle. Talk to Asha to join a PAF rehearsal. The stairs follow a campus photo. The approach is estimated.','oat open air theater old sac sports performing arts festival paf amphitheatre theatre')
 venue.yaw=angle
 spot('new-sac','New SAC',[-321,-209],[-302,-246],'South of Gymkhana near the Evergreen residences. The auditorium and table tennis hall are inside.','sports student activity centre new sac table tennis')
 spot('sbi','State Bank of India · SAC',[-103,-363],[-69,-353],'The branch is at Old SAC. The bank and its ATM have separate pins. The blue signs are game markers. The frontage is unverified.','sbi bank sac')
 spot('atm','SBI ATM · SAC',[-92,-367],[-70,-364],'Near the bank at Old SAC. The ATM pin comes from Campus Daily.','sbi cash machine state bank atm')
 position(get('gymkhana'),[-269,-289],[-298,-234])
 get('gymkhana').note='The mapped cricket oval sits between football and hockey, below the arched roof on the Hostel Road side. Follow a lap of the grass track. The sprint straight is by the football pitch.'
 let tq=named('Tennis Courts');tq.id='tennis';position(tq,[-130,-44],[-116,-44])
 for(const [id,name,pin,stand,note] of [
  ['volleyball','Volleyball Courts · Old SAC',[-118,-328],[-92,-323],'Two outdoor courts at Old SAC. The east approach and the layout inside the mapped pitches are estimates.'],
  ['h3-field','H3 Football Ground',[-343,-522],[-324,-516],'The small football ground inside the H3 wings. Markings and goals are schematic.'],
  ['pool','New Swimming Pool',[-237,-420],[-232,-422],'Look southeast at the pool pair. The map pin is near the access side. Lane positions are illustrative.'],
  ['badminton','Badminton Hall',[-262.1,-396.1],[-266,-340],'Between the pool and the indoor sports complex, opposite H2. The curved roof follows the Gymkhana project illustration. Go inside to explore the seven courts.'],
  ['indoor','Indoor Sports Complex',[-345,-397],[-323,-347],'Look north across the steps at the arched spans. The courts are inside.'],
  ['football','Football Field',[-414,-301],[-406,-247],'West of the cricket oval, towards Hostel 5. The goals and markings are fitted to the pitch.'],
  ['hockey','Hockey Ground',[-185,-208],[-198,-164],'The long axis follows the mapped ground east of cricket. Markings are schematic.'],
  ['cricket','Cricket Ground',[-286,-284],[-279,-264],'The central oval follows the mapped ground. The pitch position is approximate.'],
  ['courts','Basketball Courts',[-252,-195],[-259,-171],'Two mapped courts east of New SAC. The hoops and markings are schematic.'],
  ['squash','Squash · New SAC',[-315,-211],[-311,-238],'IIT Bombay Sports lists three courts at New SAC. This is a shared approach, the door is approximate.'],
  ['sprint','100 m sprint straight',sprint(50),sprint(0),'Look along the synthetic straight beside the football ground. The alignment is estimated.'],
  ['h2-yard','H2 cricket yard',[-278,-520],[-268,-510],'Practice wicket in the mapped H2 yard. The exact crease location is estimated.'],
  ['west-tennis','Western Tennis Courts',[-232,-72],[-241,-61],'Three courts towards the Staff Hostel. Net and line spacing are estimates.']
 ])spot(id,name,pin,stand,note,'sports '+(id==='pool'?'swim pool aquatics':id==='indoor'?'indoor stadium':''))
 for(const [id,name,pin,stand] of [['h16','H16 Canteen',[-199,-636],[-183,-615]],['tansa-food','Tansa Canteen',[-507,-421],[-503,-418]]]){
  let q=spot(id,name,pin,stand,id==='h16'?'H16 has a documented night canteen. The stop uses the C Wing approach because the exact door is unknown.':'The map marks Shree Ganesh Snack Center near Tansa. The night menu is a tender sample.','food hostel '+(id==='h16'?'16':'tansa shree ganesh')+' canteen')
  Object.assign(q,{food:true,items:tender,credit:contract})
 }
 for(let id of ['h9','h15']){
  const q=get(id);q.items=tender;q.credit=contract
  q.note=id==='h15'?'Open area near H15 A Wing. The serving point and current dishes are unverified.':'The mapped counter is near the H9 mess. The current dishes are unverified.'
 }
 get('h3-field').alias+=' hostel 3 football ground badminton basketball volleyball cricket'
 get('tennis').alias+=' upper courts'
 get('west-tennis').alias+=' lower courts'
 get('sprint').alias+=' athletics 100m'
 for(const q of places){
  const halls=hallsAt(q.id)
  if(!halls.length)continue
  q.tour=halls[0].id
  q.alias+=' '+halls.map(f=>f.name+' '+f.caption+' '+f.sources).join(' ')
  if(halls.length>1)q.note+=' Hall guide · '+halls.map(f=>f.name).join(', ')+'.'
 }
 get('sprint').yaw=Math.atan2(-.325,-.946)
 get('pool').yaw=Math.atan2(18,-25)
 get('courts').yaw=Math.atan2(-4,23)
 const pins={
  amul4:[[-514,-497],[-478,-432]],amul12:[[-978,-339]],aroma:[[-55,-427],[-54,-437]],ccd:[[349,-42]],
  restaurant:[[15,244],[38,237.6]],gulmohar:[[17,227]],h3:[[-391,-486],[-377,-477]],h5:[[-552,-386],[-545,-381]],
  juice:[[-321,-209],[-318,-188]],'92':[[94,-8]],lhc:[[177,138]],chaayos:[[-522,-274],[-519,-272]],
  gg:[[166,46]],fruit:[[-366,-516],[-353,-466]],chai:[[77,146]],shack:[[58,-13]],
  civil:[[149,-69]],dhaba:[[-30,-158]],shiru:[[225,128]],staff:[[-11,-131]],bakery:[[-344,-40]],
  coop:[[466,314]],aahar:[[470,314]],h1:[[-76,-475],[-76,-461]],h2:[[-284,-467]],h6:[[-807,-391]],h9:[[-694,-419]],
  h10:[[67,376],[54,374]],h12:[[-1040,-339]],h15:[[-119,-620],[-110,-596]]
 }
 for(let [id,[pin,stand]] of Object.entries(pins)){
  let q=get(id)
  const yaw=q.yaw
  position(q,pin,stand)
  if(['gulmohar','92'].includes(id))q.yaw=yaw
  if(id==='restaurant')q.yaw=-.67
  if(['amul4','fruit','juice','lhc','gg','ccd','h15'].includes(id))q.pinType='area'
 }
 get('restaurant').note='Above Canara Bank on the second floor. Try the sample menu at the outdoor approach.'
 get('h5').note='The mess doubles as the night canteen. The dishes are examples.'
 get('hostel3').note+=' The food stop is inside the grounds.'
 get('hostel18').note='East of H19. A kitchen tender documents canteen facilities. The current night counter and menu are unverified.'
 get('h16').pinType='area'
 get('ccd').alias+=' ccd rahul bajaj'
 get('amul4').alias+=' amul parlour near h4'
 get('amul12').alias+=' amul parlour near h12'
 get('aroma').alias+=' aroma dhaba'
 get('h5').alias+=' subhash caterers'
 get('juice').alias+=' shree krishna soup juice salad shree krishna soup, juice & salad'
 get('fruit').alias+=' shri narayan juice parlour'
 get('lhc').alias+=' lhc canteen'
 get('chai').alias+=' badlu'
 for(const [id,menu] of Object.entries(data.menus)){
  const q=get(id),titles=menu.map(r=>r[2])
  q.menu=menu
  q.items=menu.map(([cat,,name])=>titles.indexOf(name)===titles.lastIndexOf(name)?name:name+' · '+cat)
  q.credit='Sample dishes for the game. No prices or live orders.'
 }
}
// A choice must work for the widest free-moving vehicle. Keep the pin fixed.
export function safeApproaches(places){
 for(const q of places.filter(q=>q.pin)){
  const valid=p=>allowed(...p,.82)&&places.every(r=>r===q||dist(r.p,p)>3.1)
  if(valid(q.p))continue
  let best=null,cost=Infinity
  for(let r=1;r<=55&&r<cost;r++)for(let k=0;k<r*7;k++){
   const a=k*TAU/(r*7),p=[q.p[0]+r*cos(a),q.p[1]+r*sin(a)]
   const weight=r+(surface(...p)<175?4:0)+.1*dist(p,q.pin)
   if(weight<cost&&valid(p)){best=p;cost=weight}
  }
  if(!best)throw Error('No approach for '+q.name)
  q.p=best;q.yaw=Math.atan2(q.pin[0]-best[0],best[1]-q.pin[1])
 }
}
