// IITB booking tariff + Academic Office room list. See campus-notes.html.
// Seats per row, rake, aisle splits and windows are modelling choices.
export const families=[
 ['LA','L3 · Large lecture halls',[0,2],2,14,25],
 ['LH','L2 · Lecture halls',[1,3],2,12,20],
 ['LC','L1 · Classrooms',[0,1,2,3],2,10,15],
 ['LT','L1 · Tutorial rooms',[0,1,2,3],6,5,10],
 ['IC','SOM / IRCC · Institute rooms',[0,1,2,2],1,7,10]
]
export const classes=families.flatMap(([type,description,floors,count,rows,seats])=>
 floors.flatMap((floor,index)=>Array.from({length:count},(_,i)=>({
  code:type+(type==='IC'?String(index+1):floor+'0'+(i+1)),
  type,description,floor,rows,seats,capacity:type==='IC'&&index===3?140:rows*seats,
  modelRows:type==='IC'&&index===3?14:rows,
  place:type==='IC'?'SJMSOM':type==='LA'?'Lecture Hall Complex 3':'Lecture Hall Complex'
 }))))
export function roomOf(code){
 const id=String(code).toUpperCase().replace(/[ -]/g,'')
 return classes.find(r=>r.code===id)
}
