// A stretched fabric hood with rounded corners and a low crown.
import {T,sin,cos,PI} from './geo.js'
export function hood(){
 const vertices=[],indices=[],n=40
 const rounded=x=>Math.sign(x)*Math.pow(Math.abs(x),.37)
 const rings=[[-.09,.001,.001],[-.09,.686,1.015],[-.05,.699,1.04],[.032,.669,1.023],[.078,.618,.942],[.106,.5,.797],[.122,.31,.51],[.124,.001,.001]]
 for(const [y,w,d] of rings)for(let j=0;j<n;j++){
  const a=2*PI*j/n
  vertices.push(w*rounded(cos(a)),y,d*rounded(sin(a)))
 }
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){
  const k=i*n+j,l=i*n+(j+1)%n
  indices.push(k,k+n,l,l,k+n,l+n)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals()
 return g
}
