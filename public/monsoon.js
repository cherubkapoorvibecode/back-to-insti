import {T} from './geo.js'
// Wrap a small world-space rain field around the moving camera.
export const weather={preset:'day',wet:{value:0}}
export function setWeather(preset){
 weather.preset=preset
 document.querySelectorAll('[data-sky]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sky===preset))
}
export function shower(scene){
 const n=innerWidth<600?1250:2400
 let seed=7633
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const data=new Float32Array(n*6),ends=new Float32Array(n*2)
 for(let i=0;i<n;i++){
  const a=[r(),r(),r()]
  data.set(a,i*6);data.set(a,i*6+3);ends[2*i+1]=1
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(data,3))
 geometry.setAttribute('end',new T.BufferAttribute(ends,1))
 const clock={value:0}
 const drops=new T.LineSegments(geometry,new T.ShaderMaterial({
  depthWrite:false,transparent:true,uniforms:{time:clock,wet:weather.wet},
  vertexShader:`uniform float time;attribute float end;varying float visibleDrop;
   void main(){
    vec3 box=vec3(21.,13.,21.);
    vec3 dir=vec3(-1.26,-8.2, .32);
    vec3 offset=position*box+dir*(.82+.32*position.x)*time;
    vec3 p=mod(offset-cameraPosition+box*.5,box)-box*.5;
    visibleDrop=smoothstep(.6,2.6,length(p))*(1.-smoothstep(6.,10.4,length(p)))*(.34+.66*end);
    p+=dir*(.011+.016*position.z)*end;
    gl_Position=projectionMatrix*viewMatrix*vec4(p+cameraPosition,1.);
   }`,
  fragmentShader:`uniform float wet;varying float visibleDrop;
   void main(){gl_FragColor=vec4(.85,.94,1.,visibleDrop*wet*.38);}`
 }))
 drops.frustumCulled=false;drops.renderOrder=4;drops.visible=false;scene.add(drops)
 const quiet=matchMedia('(prefers-reduced-motion: reduce)')
 return dt=>{
  drops.visible=weather.wet.value>.01&&!quiet.matches
  if(drops.visible)clock.value+=dt
 }
}
