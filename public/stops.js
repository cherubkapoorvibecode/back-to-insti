// Site pins refer to the local OSM snapshot. Block-level records point
// at the approach only. Collections with unknown menus remain view-only.
import {db} from './geo.js'
const campus='Sample dishes for the game. No prices or live orders.'
const guide='IIT Bombay visitor and student guides. The selection is historical.'
export function stops(add,places){
 const get=n=>places.find(p=>p.name===n)
 function food(id,name,look,from,items,note,alias='',credit=campus){
  const at=typeof look==='number'?db.pins[look]:look
  add(name,...from.slice(0,2),...at,note,'food '+alias,from[2]??175)
  let q=places.at(-1)
  Object.assign(q,{id,items:items?items.split('|'):[],credit,food:true})
 }
 let garden=get('Gulmohar')
 Object.assign(garden,{id:'gulmohar',name:'Gulmohar Garden Café',p:[36.8,216.3],look:[22,216.2],yaw:-1.578,food:true,
  note:'Walk through the break in the stone wall for the garden café. The upstairs restaurant is in the cream building on the left. Seating positions are estimated.',
  alias:'food gulmohur gulmohar cafe masala chai tea dosa',credit:'Illustrative café menu.',
  items:[]})
 food('restaurant','Gulmohar Restaurant',1608381874,[36.3,232.5,0],'','The restaurant is on the second floor, above Canara Bank. This outdoor stop serves a sample of the upstairs menu.','gulmohur restaurant dining','IIT Bombay’s 2025 tender, Annex IX, and Campus Daily. The tender specifies requested dishes.')
 food('92','Café 92',9935560217,[97.4,9.7,0],'','By PC Saxena Auditorium, across from SOM. The rooftop seating and glazed corner come from campus references. The footprint is an estimate.','cafe 92 café 92 cafe92 cafe 92 coffee','Campus Daily and the 2021 IITB Café 92 bid sheet. Sample selections from different years.')
 food('chai','KReSIT Canteen',5107315431,[60.8,139.4,0],'','Badlu’s chai stop is on the ground floor by the CSE library. The order point is outside the block.','kresit tea chai badlu crescent coffee snacks')
 food('shack','Chaayos at Shack',13873411104,[55,6],'Chai','The map places this tea stop between SOM and Main Building. Only tea is confirmed for this counter.','shack chai tea','OpenStreetMap identifies this counter as a tea café.')
 food('gg','GG Canteen',[166,45],[160,27],'','The second-floor canteen at the Girish Gaitonde Building. This outdoor stop uses the north approach.','gg canteen girish gaitonde')
 food('lhc','LHC Food Court',[175,136],[124,138],'','The food court is in the lecture hall atrium. Approach it from the western footpath.','lhc canteen chai tea dosa')
 food('shiru','Shiru Café',5107315432,[230,132],'Coffee|Tea|Juice','Shiru Café is on the first floor between L1 and L2. This stop marks the outdoor approach.','shiru cafe chai coffee',guide)
 food('quantum','Café Quantum',[358,-90],[347,-117],'Coffee','The fourth-floor café at the Rahul Bajaj Technology and Innovation Centre. This stop uses the building approach.','cafe quantum coffee rbtic',guide)
 food('ccd','Café Coffee Day',[349,-42],[345,-25],'','By Environmental Science and Engineering toward Market Gate. The exact door is unverified.','cafe coffee day ccd chai')
 food('des','DesCafé',[245,-157],[218,-145],'Tea|Coffee|Samosa|Vada pav','Near the vehicle design lab at IDC. This stop uses the IDC approach.','descafe design chai tea coffee',guide)
 food('coop','IIT Co-op Milk & Snacks',13895987790,[458,315],'Tea|Coffee','At the eastern edge of campus near Market Gate. Only the listed drinks are modelled.','tea chai coffee milk','Tea and coffee are marked in the local map data.')
 food('aroma','Aromas Delight Dhaba',[-106,-455],[-106,-439],'','Near Hostel 1, on the Hostel Road approach. The precise counter location is unknown.','aroma dhaba h1')
 food('amul4','Amul near H4',[-489,-466],[-491,-450],'','The parlour is near Hostel 4. Look for this stop on the hostel approach.','amul ice cream hostel 4')
 food('amul12','Amul near H12',5072048084,[-989,-332],'Ice cream','This stop uses the Amul Canteen point by the western hostels. Flavours are unverified.','amul ice cream hostel 12')
 food('h2','H2 Canteen',[-284,-467],[-284,-451,0],'Shawarma|Paneer Tagda Frankie|Sandwich|Biryani|Noodles','The small mapped canteen building is just beyond Hostel Road. This is the outdoor approach.','hostel 2 canteen','Paneer Tagda Frankie was suggested by a player. Other selections follow H2 Canteen’s ordering site. Orders are simulated.')
 food('h3','H3 Canteen',5878271913,[-374,-458.4,0],'','Inside Hostel 3, past the Vitruvians gate. The canteen and the hostel mess are separate. Order here in the courtyard.','hostel 3 canteen chai')
 food('fruit','H3 Fruit Shop',[-374,-460],[-353,-466],'','Shri Narayan Juice Parlour is listed at H3. This stop uses the hostel approach.','h3 juice hostel 3')
 food('h5','H5 Canteen',[-564,-302],[-564,-280],'','A night canteen inside Hostel 5. Use the hostel approach to order.','hostel 5 canteen chai')
 food('chaayos','Chaayos near H5',[-518,-284],[-513,-254],'','This Chaayos is near the hostel hub. Its position on the approach is approximate.','chaayos chai tea hostel 5')
 food('juice','Shree Krishna Juice',5880343473,[-321,-191],'','The juice and soup stall is near New SAC. The marker uses the building approach.','new sac soup salad juice')
 food('h1','H1 Canteen',5584919105,[-75,-446],'Coffee|Ice cream','The canteen is marked inside Hostel 1. This stop uses the outside approach.','hostel 1 canteen','The local map lists coffee and ice cream categories. Specific flavours and the present menu are unknown.')
 food('h6','H6 Canteen',[-807,-391],[-816,-375],'Open shawarma|Omelette with rice','By the Hostel 6 entrance. The exact seat layout is unverified.','hostel 6 canteen','Student recollections of H6 dishes. No dated vendor menu was located.')
 food('h10','H10 Canteen',[73,359],[44,371],'Cutting chai|Tadka Maggi|Egg cheese Maggi|Paneer paratha|Aloo paratha|Coffee','Inside Hostel 10. This stop uses the Main Gate Road approach.','hostel 10 canteen chai','Selected from Hostel 10’s archived canteen menu.')
 food('h12','H12–14 Canteen',[-1040,-339],[-1022,-333],'Chicken biryani|Tea','The western hostels share a night canteen in their basement mess. Order outside the conical roof.','hostel 12 canteen hostel 13 canteen hostel 14 canteen h13 canteen h14 canteen chai','The 2024–25 Eateries Booklet identifies the shared mess. Dishes come from H12 diner reports.')
 food('pizza','Domino’s Pizza',[-82,-454],[-87,-441],'Pizza','The student guide places this outlet near H1. The marker is on the approach and the storefront is unverified.','pizza dominos',guide)
 for(let [id,name,look,at,alias] of [


  ['h9','H9 Canteen',4228622740,[-694,-419],'hostel 9 canteen'],

  ['h15','H15 Canteen',[-121,-625],[-121,-596],'hostel 15 canteen'],
  ['civil','Civil Café',5107315433,[147,-54],'civil cafe'],
  ['dhaba','Dhaba',5304409435,[-30,-158],'library dhaba'],
  ['staff','Staff Canteen',[-12,-133],[-20,-133],'staff'],
  ['bakery','IMK Bakery',7147945060,[-345,-39],'bakery h11'],
  ['aahar','Aahar Welfare Society',13895987791,[471,312],'aahar']
 ])food(id,name,look,at,'','This is the outdoor approach to '+name+'. The counter and its menu have not been verified.',alias)
 add('Main Gate Road',123,665,101,618,'Look past the split in the lanes toward the avenue of palms. Individual trunks and the short fences are estimates from the tours.','avenue palms',0)
 places.at(-1).id='avenue'
 add('Himadri',67.1,713,58,705,'Look for the bilingual sign above the red awning. Gate position and storey count are estimates.','apartments',0)
 places.at(-1).id='himadri'
 let hostel=get('Hostel 3')
 Object.assign(hostel,{id:'hostel3',p:[-374,-442],yaw:Math.atan2(-2,13),note:'The Vitruvians gate opens onto the internal drive. Follow it toward the canteen, past the green mesh and gateposts.'})
 add('Boat House',-494,221,-521,234,'At the end of Boathouse Path, sit by the water and watch the light change over Powai Lake. The viewpoint is approximate.','boat house boathouse sunset lake bench',0)
 places.at(-1).id='boat'
 Object.assign(get('Sameer Hill'),{id:'hill',p:[272.2,-947.6],look:[294,-969],yaw:.655,alias:'sameer hill samir hill leopard hillside trail',note:'Follow the steep trail up to the ridge. A fictional leopard walks alongside you here. The grade is an estimate.'})
 add('Sameer Hill lookout',340.8,-974.3,280,-315,'Look south toward campus, with the wire boundary on your left. The exposed path and shrubs draw on July 2024 views.','summit ridge samir hill viewpoint',0)
 places.at(-1).id='lookout'
 for(let [name,id] of [['Infinity Corridor','corridor'],['Gymkhana Grounds','gymkhana'],['Hostels 12–14','western'],['Main Building','main'],['Convocation Hall','hall'],['Main Gate','gate'],['Powai Lake','lake']])get(name).id=id
}
