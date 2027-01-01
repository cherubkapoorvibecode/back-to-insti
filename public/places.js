import {addHomes} from './neighbourhoods.js'
import {sportsDistrict} from './sports-district.js'
import {grounds} from './grounds.js'
import {visitors} from './visitors.js'
import {directory} from './directory.js'
import {stops} from './stops.js?v=2'
import {dining} from './dining.js'
import {streets} from './walks.js'
import {arrival} from './arrival.js'
import {mainBuilding,convocation} from './precinct.js'
import {db,alt,sin,cos,corners,near,allowed,barrier} from './geo.js'
import {titans,vikings,wildOnes,library,lycans,civil,management} from './campus-frontages.js?v=2'
import {box,stick,roofs} from './scene.js'
// Point to a safe approach, then look toward the landmark.
export const places=[]
function add(name,x,z,X,Z,note,alias='',level=175){
 let p=level?near(x,z,100,level):[x,z]
 if(!allowed(...p))p=near(x,z)
 let yaw=Math.atan2(X-p[0],p[1]-Z)
 places.push({name,p,look:[X,Z],yaw,note,alias})
}
add('Main Building',114.3,-93.688,39,-88.47,'The screen over the entrance faces the lawns. Turn around for Infinity Corridor. Tree cover is approximate and sparse where data are missing.','MB Nandan Nilekani LT Lawn',0)
add('Powai Lake',-485,207,-540,248,'Follow the last bend of Boathouse Path to the water. Look southwest across the lake.','lakefront')
add('Infinity Corridor',215,-176,225,5,'Look down the long covered spine. Follow it south past VMCC toward the lecture halls.','infinite corridor IC')
add('Main Gate',159.35,767.84,129.2,688.86,'Enter through Gate 2, on the left of the name wall. Follow Main Gate Road toward Gulmohar. The checkpoint dimensions and trunk positions are estimates.','entrance gate 2 JVLR')
add('Gymkhana Grounds',-303,-235,-283,-297,'Look across the running track and cricket field. Hostel Road runs along the far side of the grounds.','sports track cricket Gymkhana',0)
add('Hostels 12–14',-999,-340,-1040,-339,'The western hostels fan out above the lake. Follow the loop around the mess to see the wings.','H12 H13 H14 hostel 12 hostel 13 hostel 14')
add('Convocation Hall',1.34,-38.31,-43,-16.4,'Climb the short approach from Main Gate Road. The folded porch faces northeast, with the tennis courts beyond the west side.','convo convocation hill',0)
add('Central Library',5,-180,6,-225,'Pause at the north arm of the corridor. The library is just across the path, on its north side.','lib')
add('V. M. Convention Centre',221,-70,264,-60,'The Victor Menezes Convention Centre sits east of the covered corridor. Go south for the lecture halls.','vmcc victor')
add('Lecture Hall Complex',233.5,138,175,145,'L1 and L2 are west of Infinity Corridor. L3 is across the walkway to the east.','lhc lectures l1 l2 lecture hall complex 1 lecture hall complex 2')
add('Gulmohar',42,239,17,242,'This is a useful halfway stop from Main Gate. Go north for the academic core or west toward the guest houses.','gulmohur cafe gulmohar')
add('Hostel Road',-320,-440,-180,-448,'The sports grounds are on the south side of this road. Look north for the older hostel courtyards.','hostels 1 2 3')
add('Lakeside Road',-300,65,-342,95,'The smaller branch leads to the boathouse. Stay on Lakeside Road for the guest house precinct.','lake road')
add('Sameer Hill',254,-941,324,-993,'This is the wooded northern ridge. Turn back downhill toward the hostel district for a long ride.','sameer hillside')
add('SAC',-101,-355,-140,-356,'The Students’ Activity Centre sits at the eastern edge of the sports district. Head north for Hostel Road.','student activity centre')
add('IDC School of Design',216,-150,245,-157,'At the elbow of the covered corridor, look toward the design school. Turn west for the library.','industrial design')
add('YP Gate',431,351,448,398,'The eastern entrance meets the campus near the school precinct. Follow the road west toward Hostel 10.','market gate')
add('Lakeside Gate',-395,871,-390,817,'Walk north from the south gate, then follow the lakeside residential lane.','lake gate third gate')
add('Padmavati Temple',-655,673,-628,650,'This narrow peninsula reaches into the lake. Look back east along the shore.','devi')
add('Jal Vihar',-70,304,-97,311,'The guest house faces the lake. Follow the road north for the boathouse.','guest house jalvihar')
add('Research Park',-1220,-540,-1220,-600,'ASPIRE occupies the northwestern parcel above the hostel cluster. Look north toward the research park.','ASPIRE')
for(let [i,x,z,X,Z] of [[1,-98,-450,-111,-517],[2,-242,-444,-251,-552],[3,-370,-441,-371,-523],[4,-472,-457,-517,-503],[5,-565,-275,-567,-330],[6,-831,-360,-840,-420],[7,-457,-236,-442,-160],[8,-402,-216,-409,-190],[9,-703,-326,-711,-394],[10,45,345,92,330],[11,-338,-185,-335,-108],[12,-1058,-314,-1081,-379],[13,-1050,-325,-1061,-249],[14,-947,-382,-940,-300],[15,-139,-596,-121,-627],[16,-225,-614,-213,-658],[17,-653,-308,-691,-254],[18,-595,-432,-589,-501],[19,-745,-447,-727,-502],[21,-396,-210,-379,-106]]){
 add('Hostel '+i,x,z,X,Z,i>=12&&i<=14?'Circle the western loop toward the shared mess and lake.':i<=6||i>=15&&i<=19?'Look for the hostel wings. Take the campus roads back toward the sports grounds.':'Follow the road out to the academic area and the student gathering spaces.','H'+i)
}
const context={
 'SJMSOM':'The Shailesh J. Mehta School of Management stands south of the Main Building, across Main Gate Road from the hall precinct.',
 'KReSIT':'The Kanwal Rekhi building sits between Computer Science and the Gulmohar junction, east of Main Gate Road.',
 'Computer Science':'This is the newer CSE block, just north of KReSIT. Old CSE lies beyond the library arm of Infinity Corridor.',
 'Civil Engineering':'The department faces the southern edge of the drive to Main Building, opposite Mechanical Engineering.',
 'Electrical Engineering':'The main department is west of Infinity Corridor. Its annex lies across the covered walkway.',
 'Mechanical Engineering':'Look across the northern side of the Main Building approach, between the lawns and IDC.',
 'Physics':'The Physics building is just south of the Lecture Hall Complex, on the west side of Infinity Corridor.',
 'Chemistry & Chemical Engineering':'These laboratories occupy the southeast corner of the academic area, across the corridor from Physics.',
 'Mathematics':'The department is east of Central Library along the north arm of Infinity Corridor.',
 'Aerospace Engineering':'This is the eastern side of the academic area. Head back west for Infinity Corridor.',
 'IIT Hospital':'The campus hospital sits southwest of Convocation Hall, towards the lakeside roads.',
 'Campus School':'The school grounds are in the eastern residential area, between the YP entrance and Main Gate.',
 'VMCC east plaza':'Look west towards the Victor Menezes Convention Centre. IDC lies north of it.',
 'Desai Sethi School':'The entrepreneurship school is immediately west of Central Library, near the sports district.',
 'Tansa House':'This residence is near Hostel 4, on the northwestern side of the sports grounds.'
}
for(let [name,x,z,alias] of [['SJMSOM',72,37,'management'],['KReSIT',87,170,'computer science IT'],['Computer Science',90,116,'cse'],['Civil Engineering',155,-74,'civil'],['Electrical Engineering',151,5,'ee'],['Mechanical Engineering',150,-154,'mech'],['Physics',166,193,'physics'],['Chemistry & Chemical Engineering',316,181,'chemical'],['Mathematics',83,-234,'math'],['Aerospace Engineering',371,100,'aero'],['IIT Hospital',-64,127,'hospital'],['Campus School',316,462,'school'],['VMCC east plaza',336,-78,'research centre'],['Desai Sethi School',-53,-230,'entrepreneurship'],['Tansa House',-537,-416,'tansa']]){
 let q=name==='Desai Sethi School'?[-85,-237]:near(x,z);add(name,...q,x,z,context[name],alias)
}
add('PC Saxena Auditorium',80,-53,85,-35,'The auditorium stands on the south edge of the Main Building lawn.','PCSA LT')
add('Tennis Courts',-138,-78,-135,-43,'The courts sit between the grounds and the wooded Convocation Hall slope.','sports')
stops(add,places)
directory(add,places)
addHomes(add,places)
// Append the new stop so existing place indices and links remain stable.
// Approach from OSM 1523365794. Pin inside the separate eastern footprint.
add('Lecture Hall Complex 3',236.8,135.25,262,132,'L3 is east of Infinity Corridor near Chemical Engineering. Look for LA001 and LA002 on the ground floor, LA201 and LA202 on the second.','lhc 3 lhc3 l3 large lecture halls auditorium la-001 la-002 la-201 la-202',0)
Object.assign(places.at(-1),{id:'lhc3',pin:[262,132],yaw:-.16})
for(const [name,id,alias] of [['Lecture Hall Complex','classroom','classroom class lecture hall back bench'],['Civil Engineering','civil-eng','Civil terrace rooftop'],['IDC School of Design','idc','IDC terrace design building rooftop']]){
 const q=places.find(p=>p.name===name)
 q.id=id;q.alias+=' '+alias
}
const civilDoor=places.find(q=>q.id==='civil-eng')
civilDoor.p=[85,-68.7];civilDoor.yaw=1.512;civilDoor.door=[116,-71]
const school=places.find(q=>q.name==='SJMSOM')
school.p=[33.4,34.9];school.yaw=1.633
const libraryDoor=places.find(p=>p.name==='Central Library')
libraryDoor.p=[3.65,-186.7];libraryDoor.yaw=-.022
const cafeDoor=places.find(p=>p.id==='92')
cafeDoor.p=[107.7,2.7];cafeDoor.yaw=-.698
// OSM 556314742 runs from Hostel Road towards the south wing.
const h2=places.find(p=>p.id==='hostel2')
h2.p=[-262.6,-440.2];h2.yaw=.135;h2.door=[-258,-465];h2.porch=[-257.4,-480.5]
h2.note+=' The gate follows historical photos and the sign follows H2 council photos. Four pairs of wings follow the mapped footprint. The rooms, seating and stairs are estimates.'
const h18=places.find(p=>p.id==='hostel18')
h18.p=[-636.9,-471.6];h18.yaw=.45
h18.note+=' The coloured bays and screened stairs follow 2024 photos. Their alignment along the west access lane is estimated.'
const h6=places.find(p=>p.id==='hostel6')
h6.p=[-831.1,-358.8];h6.yaw=.233
h6.note+=' The gate is based on a 2013 photo. Its position on the driveway is approximate.'
const h13=places.find(p=>p.id==='hostel13')
h13.p=[-1019,-322];h13.yaw=-2.56;h13.door=[-1058,-310]
h13.note+=' The arched stair towers and sky bridge follow the 2023 photo. Their heights and alignment are estimates.'
h13.alias+=' sky bridge skybridge'
const hall=places.find(p=>p.id==='hall')
hall.yaw=-2.047
places.find(p=>p.id==='boat').alias+=' crocodile croc ride'
export function landmarks(scene){
 const ivory=0xe8dbc2
 for(const [id,front] of [[723512524,library],[975941335,lycans],[315588849,civil],[52511383,management]]){
  const {floor,roof}=roofs.get(id)
  front(floor,roof)
 }
 const wing=roofs.get(52511749)
 titans(wing.floor,wing.roof-wing.floor)
 vikings()
 wildOnes()
 mainBuilding()
 convocation(scene)
 arrival()
 streets();dining();visitors();grounds();sportsDistrict()
 // 17 recorded rear steps (OSM 1521298279).
 const p=db.r.find(q=>q[4]===1521298279)[2],[[x,z],[X,Z]]=p
 for(let i=0;i<17;i++){
  let t=(i+.5)/17,u=x+(X-x)*t,v=z+(Z-z)*t
  box(u,alt(u,v)-.2,v,.856,.34,2.96,0xb8af9d,-.09)
 }
}
