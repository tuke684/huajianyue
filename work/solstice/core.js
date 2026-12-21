
const ease=(a,b,t)=>{const f=clamp((t-a)/(b-a),0,1);return f*f*(3-2*f)};
add(sun.target);
function picture(name,srgb=true){
 const a=new T.Texture(assets[name]);if(srgb)a.colorSpace=T.SRGBColorSpace;
 a.anisotropy=4;a.needsUpdate=true;return a
}
function tile(name,srgb=true){
 const a=picture(name,srgb);a.wrapS=a.wrapT=T.RepeatWrapping;return a
}
function geometry(p,c,idx){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 if(c)g.setAttribute('color',new T.Float32BufferAttribute(c,3));if(idx)g.setIndex(idx);return g
}
const solid=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const mountains=group();
const uniforms={clk:{value:0},noiseMap:{value:noise},sunsetMap:{value:picture('sunset',false)},nightMap:{value:picture('night',false)},moon:{value:V(.48,.231,-1).normalize()},solar:{value:V(.455,.118,-1).normalize()},nightfall:{value:0},avatar:{value:V()},cameraAlt:{value:0},boatSlip:{value:V()}};
let nightTarget=0,night=0;
const colors={fogSun:color(0x918ca9),fogNight:color(0x203257)};
const hdr=renderer.extensions.has('EXT_color_buffer_float')&&renderer.extensions.has('EXT_float_blend');
const smallDevice=matchMedia('(pointer:coarse)').matches||navigator.hardwareConcurrency<5;
function framebuffer(samples=0,depth=true,hdrMode=hdr){
 return new T.WebGLRenderTarget(16,16,{samples,depthBuffer:depth,type:hdrMode?T.HalfFloatType:T.UnsignedByteType,colorSpace:hdrMode?T.LinearSRGBColorSpace:T.SRGBColorSpace})
}
function atmosphericColor(mat,glow=0,swatch=0){
 const prev=mat.onBeforeCompile;
 mat.onBeforeCompile=(s,r)=>{
  prev.call(mat,s,r);
  s.uniforms.evening=uniforms.nightfall;
  s.fragmentShader='uniform float evening;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
   'outgoingLight*=mix(vec3(1.),mix(vec3(.088,.154,.318),vec3(.51,.55,.81),'+swatch.toFixed(3)+'),evening);outgoingLight*='+(1+glow).toFixed(2)+';\n#include <opaque_fragment>');
 };
 mat.customProgramCacheKey=()=>'skyTint'+[glow,swatch].join('_');
 return mat
}
