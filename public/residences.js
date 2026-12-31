// Schematic walkable sections, not surveyed interiors. ways are the IDs in
// the shipped OpenStreetMap extract. Pairs count modelled west/east bays,
// not room capacities. Storey counts default to the exterior model.
const hostel='https://gymkhana.iitb.ac.in/~hostel',iit='https://www.iitb.ac.in/',commons='https://commons.wikimedia.org/wiki/File:'
const ref={
 forest:'https://dcoop.in/projects/cloister-in-the-forest/',
 hall:commons+'IITB_H14_Mess.jpg',student:'https://smp.gymkhana.iitb.ac.in/life-at-iitb/culture-at-iitb',
 housing:'https://gymkhana.iitb.ac.in/students/housing.html',directory:iit+'students/students-affair-office'
}
const data=[
 [1,[52656555,657830879],3,[[8,10],[10,9],[9,10],[10,10]],27,0xa45638,'TV room','Twin beds, a desk and a grille window follow a room photograph. The short 0th Wing is mapped separately.',commons+'IITB_Hostel_room_in_hostel_1.JPG'],
 [2,[52656554],3,[],0,0xb56539,'Friends','Four staggered pairs of galleries, the garden walk and a large mess. Room and stair positions are estimates.','./sources.html#residences'],
 [3,[52656553],3,[[10,11],[10,10],[11,11],[10,10]],29,0x347676,'Music room','Parallel rows around playing yards. Look for the small football field between wings on the campus map.',ref.directory],
 [4,[1524122287],10,[[8,8],[7,9]],24,0xb05034,'Reading room','Chellaram Residences, ground plus nine. The dining hall, reading room and gym are documented.','https://acr.iitbombay.org/donor-wall/'],
 [5,[52664000,52664001,52664002],3,[[10,10],[10,10],[10,10]],24,0xb96540,'Music room','Three parallel bars and the warm salmon trim of the open galleries. The mess also serves as a night canteen.',commons+'Hostel_5_IIT_Bombay.jpg'],
 [6,[52663997,52664003,52664004,52663998],3,[[8,9],[8,9],[8,9]],23,0x994239,'Common room','Three long blocks and a distinct mess footprint. The entrance photo supports the Vikings colours. Common room inferred.',commons+'Hostle6entrance.jpg'],
 [7,[1524136338],10,[[7,10]],25,0x9d583d,'TV room','The western edge of the Evergreen court. The design reuses timber openings at the dining block. TV room from the directory, fit-out uncertain.',ref.forest],
 [8,[1524136339],10,[[10,7],[5,7]],22,0x637952,'Common room','Northern side of Evergreen. Sheltered social spaces sit along the central court. The internal link is schematic.',ref.forest],
 [9,[52663994,52663995,52663996,52664006],3,[[10,8],[9,9],[9,8]],22,0x48669a,'Common room','A, B and C run alongside one another. A separate mess is mapped. Shared seating is inferred from campus housing guidance.',ref.housing],
 [10,[52511384],10,[[6,8],[7,6]],21,0xa54c52,'Dance room','Phoenix lists a garden, dance room and indoor games. The break between blocks is a sample of the larger complex.',hostel+'10/'],
 [11,[52514335],4,[[7,6],[5,8]],19,0x33726b,'Library','Athena’s directory lists a library and dance space. The angled perimeter is simplified into two galleries.',hostel+'11/'],
 [12,[546401985,546401986],7,[[8,6],[6,7]],27,0x346382,'Reading room','The D wing is separate on the map. The western hostels share a basement mess. Its access here is condensed.',hostel+'12/'],
 [13,[52511749],7,[[9,6],[0,8]],28,0x428298,'Night canteen','Blue trim and a raised bridge link the wings. The campus bridge lookout remains accessible from Things to do.',commons+'H13_IIT_Bombay.jpg'],
 [14,[546415113,546415115,546415118],7,[[6,7],[7,0],[0,7]],24,0x397577,'Music room','Three blocks, paired round openings and the conical shared dining entrance. The radiating site is unfolded for walking.',commons+'Hostel_14_of_IIT_Bombay.jpg'],
 [15,[266456155,331173354,353203926],10,[[6,6],[0,6]],23,0x97553a,'Lounge','Trident’s three blocks are on the site map. Six-bay sections follow the student guide. The night counter is near A.',ref.student],
 [16,[355018006,355018005,355018007],10,[[6,6],[6,0]],24,0x346498,'Games room','Three wing blocks. A and B list sports rooms. Short galleries use the student guide’s six-room grouping.',hostel+'16/about-us/facilities.html'],
 [17,[1029326963],10,[[10,7],[9,7]],20,0x587395,'Lounge','Ground plus nine with a mix of room types including accessible singles. The walkthrough samples one configuration.',iit+'breaking-news/education-minister-dharmendra-pradhan-inaugurates-new-hostel-17-iit-bombay'],
 [18,[975941335],10,[[7,10],[7,9]],21,0xc5602e,'Study room','Tall pale façades, bright orange and yellow reveals and a vertical screen follow the exterior photo.',commons+'Hostel_18_in_IIT_Bombay.jpg'],
 [19,[1524122289],10,[[8,9],[9,8]],22,0x875440,'Study room','IIT Bombay describes two ground levels, wardrobes, study spaces, a ventilated hall and a recreation terrace over dining. Levels condensed here.',iit+'breaking-news/iit-bombay-inaugurates-hostel-19'],
 [21,[1524136337],10,[[6,9],[6,0]],20,0x506e6a,'Common room','The east side of the Evergreen cluster. Its shaded breakout spaces and shared court inform this section. Room use estimated.',ref.forest],
 ['Tansa',[52656549,52656550],4,[[6,5],[5,6]],19,0x785c43,'Common room','Two blocks of different heights in the map. A catering tender confirms the dining hall. Common room and link inferred.','https://www.ircc.iitb.ac.in/IRCC-Webpage/rnd/tansatenderdocument.pdf']
]
export const residences=data.map(([id,ways,floors,arms,gap,trim,club,note,url])=>({
 id,ways,floors,arms,gap,trim,club,note,url,slug:id==='Tansa'?'tansa':'hostel'+id,
 training:[1,3,4,8,10,12,13,14,16,17,18].includes(id)?'Gym':id===7?'Squash court':null,
 code:id==='Tansa'?'Tansa':'H'+id,shared:[12,13,14].includes(id),forest:[7,8,21].includes(id),
 dining:id===4?'Pramod Chaudhari Hall':[12,13,14].includes(id)?'Shared mess':id===19?'Dining hall':'Mess',
 directory:'https://gymkhana.iitb.ac.in/~hostelaffairs/hostels/'+(id==='Tansa'?'tansa':'h'+id)+'/'
}))
export const residence=slug=>residences.find(h=>h.slug===slug)
