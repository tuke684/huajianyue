
// 在实地形上采样海岸线，并同时记录水下石砾与浅水区。
function shelfMap(){
 const n=2560,data=new Uint8Array(n*n*2);
 for(const b of islands){
  if(b.base)continue;
  const radius=Array.from({length:1025},(_,i)=>coastRadius(b,i*TAU/1024-pi));
  const i0=Math.floor(n*.5+b.x),j0=Math.floor(n*.5+b.z),span=Math.ceil(1.37*b.r+31);
  for(let j=max(0,j0-span);j<=min(n-1,j0+span);j++)for(let i=max(0,i0-span);i<=min(n-1,i0+span);i++){
   const x=i-n*.5+.5,z=j-n*.5+.5;
   const bin=(Math.atan2(z-b.z,x-b.x)+pi)*(1024/TAU),t=min(1023,Math.floor(bin));
   const d=max(runnel(b,x-b.x,z-b.z)+.67,sqrt((x-b.x)**2+(z-b.z)**2)-mix(radius[t],radius[t+1],bin-t));
   const index=2*(j*n+i);
   data[index]=max(data[index],Math.round(255*clamp((24-d)/28,0,1)))
  }
  // 岸石的水线切面也要推开浪花，形成曲折的泡沫边和礁影。
  const xform=new T.Matrix4();
  for(const [mesh,g] of b.lod){
   if(g!==shapes.stone&&g!==shapes.rock&&g!==shapes.cliff)continue;
   for(let k=0;k<mesh.count;k++){
    mesh.getMatrixAt(k,xform);
    const m=xform.elements;
    const H=hypot(m[1],m[5],m[9]),R=hypot(m[0],m[1],m[2]),W=hypot(m[8],m[9],m[10]);
    if(abs(m[13])>H*1.02||R<.39||W<.39)continue;
    const cross=sqrt(max(.073,1.-(m[13]/(1.08*H))**2)),len=max(R,W)*1.36+4.6;
    const a=m[0]/R,c=m[2]/R,X=n*.5+m[12]-.5,Z=n*.5+m[14]-.5;
    for(let j=max(0,Math.floor(Z-len));j<=min(n-1,Z+len);j++)for(let i=max(0,Math.floor(X-len));i<=min(n-1,X+len);i++){
     const u=(i-X)*a+(j-Z)*c,v=(j-Z)*a-(i-X)*c;
     const s=sqrt((u/R)**2+(v/W)**2);
     const d=(s-cross)*min(R,W);
     const key=2*(j*n+i);
     data[key+1]=max(data[key+1],Math.round(255*clamp((4.5-d)/6,0,1)))
    }
   }
  }
 }
 const a=new T.DataTexture(data,n,n,T.RGFormat);
 a.magFilter=a.minFilter=T.LinearFilter;a.needsUpdate=true;
 water.material.uniforms.shelf.value=a
}
const water=add(new T.Mesh(surfaceMesh(),new T.ShaderMaterial({
 uniforms:{...uniforms,reflection:{value:mirror.texture},mvpReflection:{value:mirrorMatrix},slopeMap:{value:seaSpectrum()},shelf:{value:null}},
 vertexShader:`
 varying vec3 pos;
 uniform float clk,nightfall;
 varying vec2 longSlope;
 `+swellCode+`
 void main(){
  pos=(modelMatrix*vec4(position,1.)).xyz;
  float range=length(position.xz);
  vec3 s=waves(pos.xz)*(1.-nightfall*.19);
  pos.y=s.z*(1.-smoothstep(28.,112.,range));
  longSlope=s.xy*(1.-smoothstep(35.,135.,range));
  gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,
 fragmentShader:dome+`
 uniform sampler2D reflection,slopeMap,shelf;
 uniform mat4 mvpReflection;
 uniform vec3 avatar,boatSlip;
 varying vec2 longSlope;
 varying vec3 pos;
 float pathOfLight(vec3 normal,vec3 V,vec3 L,float distanceToWater){
  vec3 h=normalize(V+L);
  vec2 delta=normal.xz-h.xz;
  float sigma=.012+.016*smoothstep(12.,160.,distanceToWater);
  float core=exp(-dot(delta,delta)/(sigma*sigma));
  float falloff=exp(-132.*dot(delta,delta));
  float widen=exp(-380.*dot(delta,delta));
  return 3.83*core+.482*widen+.092*falloff;
 }
 void main(){
  vec3 V=normalize(cameraPosition-pos);
  float dst=length(cameraPosition-pos);
  vec2 p=pos.xz;
  mat2 rot=mat2(.861,.509,-.509,.861);
  vec3 a=texture2D(slopeMap,p*.018+clk*vec2(.0029,-.017)).rgb-.50196;
  vec3 b=texture2D(slopeMap,rot*p*.074+clk*vec2(-.010,-.031)).rgb-.50196;
  vec3 c=texture2D(slopeMap,p*.244+clk*vec2(.019,-.046)).rgb-.50196;
  vec3 d=texture2D(slopeMap,rot*p*.0047+clk*vec2(.002,-.0067)).rgb-.50196;
  vec2 shoreline=texture2D(shelf,.5+p/2560.).rg*(1.-smoothstep(396.,767.,dst));
  float reef=shoreline.g;
  float shore=max(shoreline.r,mix(shoreline.r,.698+.222*reef,smoothstep(.0,.48,reef)));
  float shallow=smoothstep(.07,.9,shore+.075*d.z+.033*a.z);
  float wind=clamp(.671+.5*d.z+.24*a.z,.24,1.);
  vec2 slopes=longSlope*.52+(a.xy*.129+b.xy*rot*.108+c.xy*.085+d.xy*.087)*wind*(1.-nightfall*.23);
  vec2 toPixie=p-avatar.xz;
  float r=length(toPixie);
  float phase=6.74*r-clk*4.43+1.441*b.z+.844*a.z+.29*sin(1.87*clk+p.x*1.3);
  float ripple=(.661*sin(phase)+.339*cos(phase*1.53))*smoothstep(.085,.414,r)*exp(-r*.943)*(1.-smoothstep(1.39,3.05,avatar.y));
  slopes+=normalize(toPixie+.001)*ripple*.059;
  vec2 wakeUV=mat2(cos(boatSlip.z),sin(boatSlip.z),-sin(boatSlip.z),cos(boatSlip.z))*(p-boatSlip.xy);
  float nearKeel=length(wakeUV*vec2(.398,1.21));
  float ringlets=sin(10.3*nearKeel-3.11*clk+a.z*1.72)*exp(-1.33*abs(nearKeel-1.));
  slopes+=normalize(vec2(wakeUV.x*.194,wakeUV.y)+vec2(.0001))*ringlets*.072;
  vec3 normal=normalize(vec3(-slopes.x,1.,-slopes.y));
  float face=clamp(dot(normal,V),0.,1.);
  vec3 dir=reflect(-V,normal);
  float height=clamp(V.y,0.,1.);
  float grazing=pow(1.-face,5.);
  vec3 flatRay=vec3(-V.x,V.y,-V.z);
  vec3 ray=normalize(mix(flatRay,dir,.50+.34*height));
  vec4 ndc=mvpReflection*vec4(ray,0.);
  vec2 uv=.5+.5*ndc.xy/max(.01,ndc.w);
  vec4 m=texture2D(reflection,clamp(uv,.001,.999));
  vec2 border=smoothstep(vec2(0.),vec2(.025),min(uv,1.-uv));
  float weight=border.x*border.y;
  vec3 skyTint=atmosphere(normalize(vec3(dir.x,max(.007,abs(dir.y)),dir.z)));
  vec3 reflectance=skyTint*(1.-m.a*weight)+m.rgb*weight;
  vec3 deep=mix(vec3(.008,.049,.085),vec3(.0009,.0044,.019),nightfall);
  vec3 lagoon=mix(vec3(.014,.213,.234),vec3(.001,.050,.079),nightfall);
  float refractDepth=clamp(shallow*(.84+.39*b.z+.27*a.z+.17*d.z),0.,1.);
  vec3 beneath=mix(deep,lagoon,refractDepth);
  float shade=texture2D(noiseMap,p*.00002+vec2(.55,.226)+clk*.000024).r;
  beneath*=.69+.49*shade;
  float reach=shallow*shallow*(1.-smoothstep(116.,285.,dst));
  float lace=0.;
  if(reach>.001){
   // 波面折射使沙纹、礁石的阴影与聚光网发生不同程度的偏移。
   vec2 st=p+slopes*(1.86+3.14*(1.-shallow))+.24*a.xy+.13*b.yx;
   float bed=field2(st*.576)*.52+field2(st*1.75)*.32+field2(st*4.1)*.16;
   float fleck=smoothstep(.237,.728,bed+.23*d.z+.116*a.z);
   float sandbar=smoothstep(.452,.932,shore+.16*d.z+.14*(fleck-.5));
   vec3 sand=mix(vec3(.061,.269,.234),vec3(.223,.371,.299),fleck)*mix(vec3(1.,.96,.894),vec3(.041,.176,.24),nightfall);
   beneath=mix(beneath,sand,sandbar*.79*(1.-reef*.91)*reach);
   beneath*=1.-.37*reach*(1.-fleck)-.59*reef;
   float net=texture2D(slopeMap,st*.0637+vec2(.0046,.0076)*clk).a;
   float net2=texture2D(slopeMap,rot*st*.0824+vec2(-.0063,.0043)*clk-.161*a.xy).a;
   float caustic=(.45*net+.45*net2+.97*net*net2)*(.78+.68*b.z);
   beneath+=vec3(.086,.19,.124)*caustic*reach*(1.-nightfall*.83)*(1.-.67*reef);
   float swash=.5+.5*cos(shore*63.+a.z*1.87+.93*d.z-clk*1.36);
   beneath+=vec3(.031,.048,.032)*pow(swash,3.)*reach*(1.-.86*nightfall);
   lace=texture2D(slopeMap,p*.118+.103*a.xy+clk*vec2(-.0063,.0081)).a;
  }
  beneath*=max(.13,1.+.16*a.z+.159*b.z+.25*d.z);
  float fresnel=.079+.843*grazing;
  fresnel+=.23*(1.-grazing)*pow(max(.01,1.-height),1.85);
  vec3 col=mix(beneath,reflectance,fresnel);
  float sunshine=pathOfLight(normal,V,solar,dst);
  float silver=pathOfLight(normal,V,moon,dst);
  float sundown=1.-smoothstep(.19,.589,nightfall);
  float moonrise=smoothstep(.431,.849,nightfall);
  col+=(vec3(1.,.614,.244)*sunshine*sundown+vec3(.423,.749,1.)*silver*.43*moonrise)*(1.-.89*m.a*weight);
  float runup=sin(clk*1.36+1.92*d.z+.106*p.x+.134*p.y);
  float line=shore-.841+.018*runup+.016*a.z+.008*b.z+.004*c.z;
  float broken=smoothstep(-.193,.257,.71*b.z+.5*c.z+.39*a.z+.42*lace);
  float front=1.-smoothstep(.0017,.013,abs(line));
  float froth=(1.-smoothstep(.004,.039,abs(line+.009)))*(.22+.71*lace)*broken;
  float sheet=1.-smoothstep(.0,.011,abs(line+.063+.019*sin(clk*.67+.2*p.x)+.019*a.z));
  float rim=(.468*front*(.34+.66*broken)+froth*.86+sheet*.31*smoothstep(-.12,.27,c.z+a.z*.68))*(1.-smoothstep(190.,383.,dst));
  col=mix(col,mix(vec3(.79,.882,.891),vec3(.058,.232,.347),nightfall),min(.858,rim));
  col+=nightfall*vec3(.001,.233,.324)*rim*lace;
  col+=nightfall*(abs(ripple)*(.043+.141*smoothstep(.0,.274,b.z-d.z))+pow(max(.0,c.z*.64+b.z*.57),4.)*.45)*vec3(.038,.62,.93);
  col*=.46+.54*smoothstep(.37,1.78,nearKeel);
  float haze=1.-exp(-pow(dst*.00121,1.5));
  col=mix(col,horizonTint(-V),haze);
  if(dst>1850.) col=mix(col,atmosphere(-V),smoothstep(1850.,2450.,dst));
  gl_FragColor=vec4(col,1.);
 }`
})));
water.frustumCulled=false;
water.renderOrder=4;
function waterLevel(x,z,t){
 let y=0;
 for(let [a,b,k,h,q] of [[.39,.921,.59,.084,1.8],[-.74,.673,.91,.041,4.2],[.831,.556,1.8,.019,2.3],[-.13,.992,2.76,.012,1.2],[.632,.775,3.4,.005,5.]]){
  y+=h*sin(k*(x*a+z*b)-sqrt(9.81*k)*t*.74+q)
 }
 return y*(1-.19*night)
}
