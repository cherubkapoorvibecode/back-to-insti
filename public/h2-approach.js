// Horizontal frame of OSM way 556314742, north from Hostel Road. The
// service road ends just short of the covered porch. Offsets are estimates.
const lane=[-261.1,-439.6],end=[-257.3,-482.2]
export const driveYaw=Math.atan2(end[0]-lane[0],lane[1]-end[1])
const c=Math.cos(driveYaw),s=Math.sin(driveYaw)
export const driveLength=45,threshold=4.6,roadEdge=driveLength-4.55
export const driveway=(v,u=0)=>[lane[0]+v*s+u*c,lane[1]-v*c+u*s]
export const fromPorch=(x,z)=>driveway(driveLength-z,x)

// Common open entrance on both sides of the change of scene. No desk
// or wall across the centreline. Both renderers measure boxes from below.
export function porch(b){
 const stone=0xe6dac6
 for(const side of [-1,1]){
  for(const z of [-1.34,3.05])b(side*2.38,-.24,z,.43,3.64,.432,stone)
  b(side*2.69,-.96,-.22,.23,3.17,1.85,0x627963)
  b(side*2.09,-1.84,-.22,1.37,3.17,.2,0x718374)
 }
 b(0,2.82,.44,5.36,.39,5.9,0xd8d5c7)
 b(0,2.83,3.05,5.42,.468,.6,stone)
 b(0,3.31,3.05,5.55,.101,.72,0xa99576)
 b(0,2.883,3.39,4.522,.89,.063,0xc79c47)
 for(const z of [-1,1,2.62])b(0,2.755,z,1.61,.058,.16,0xf8f6e6)
}
