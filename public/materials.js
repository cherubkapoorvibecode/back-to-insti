// Poly Haven CC0 maps, packaged by Vineet Gala. Original images and map
// provenance in sources.html. Keep the satellite colour out of navigation,
// vegetation placement, and building geometry.
import {T} from './geo.js'
const load=new T.TextureLoader()
async function layers(file,colour){
 const source=await load.loadAsync('./materials/'+file)
 const {image}=source,n=image.width
 if(image.height!==n*12)throw new Error('Unexpected surface strip')
 const c=document.createElement('canvas')
 c.width=c.height=n
 const ctx=c.getContext('2d',{willReadFrequently:true})
 const pixels=new Uint8Array(12*n*n*4)
 for(let i=0;i<12;i++){
  ctx.drawImage(image,0,i*n,n,n,0,0,n,n)
  pixels.set(ctx.getImageData(0,0,n,n).data,i*n*n*4)
 }
 source.dispose()
 const t=new T.DataArrayTexture(pixels,n,n,12)
 if(colour)t.colorSpace=T.SRGBColorSpace
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.anisotropy=2;t.needsUpdate=true
 return t
}
const [finish,relief,land]=await Promise.all([
 layers('surfaces.webp',true),
 Math.min(innerWidth,innerHeight)<600?null:layers('normal.webp',false),
 load.loadAsync('./materials/powai.jpg')
])
land.flipY=false
land.colorSpace=T.SRGBColorSpace

// Use the measured palette of the scene. The detail maps modulate reflectance
// relative to the average for each material, preserving the chosen paint colour.
export function surfaces(shader,ground=false){
 shader.uniforms.finishes={value:finish}
 shader.fragmentShader=`
 uniform highp sampler2DArray finishes;
 vec3 grainRatio(float k, vec2 at){
  vec3 base=textureLod(finishes,vec3(.5,.5,k),9.).rgb;
  return clamp(texture(finishes,vec3(at,k)).rgb/max(base,vec3(.014)),.24,2.35);
 }
 `+shader.fragmentShader
 if(!ground)return
 shader.uniforms.powai={value:land}
 shader.fragmentShader='uniform sampler2D powai;\n'+shader.fragmentShader
 if(relief){
  shader.uniforms.surfaceNormal={value:relief}
  shader.fragmentShader='uniform highp sampler2DArray surfaceNormal;\n'+shader.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
   vec2 xy=texture(surfaceNormal,vec3(tileUV,layer)).xy*2.-1.;
   normal=normalize(normal+mat3(viewMatrix)*vec3(xy.x,0.,-xy.y)*(.19+.19*paver)*microFade);
  `)
 }
}
