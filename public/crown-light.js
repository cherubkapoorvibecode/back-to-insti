// Daylight proxy across the whole crown, independent of the orientation
// of individual leaf cards. Baked into the existing vertex colour stream.
export function crownLight(u,v,w){
 const radius=Math.sqrt(u*u+v*v+w*w+.16)
 const incidence=(.633*u+.737*v+.229*w)/radius
 return Math.max(.55,Math.min(1.41,.96+.37*incidence+.17*v))
}
