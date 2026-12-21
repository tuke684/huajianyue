// 地表材质。三向投影使悬崖和盆地共用岩层纹理，同时保留各自的坡度与风化变化。
const groundAtlas=picture('surfaces',false);
function surfaceMaterial(id){
 const m=new T.MeshLambertMaterial({vertexColors:id==='earth'||id==='bark',side:T.DoubleSide});
 m.customProgramCacheKey=()=>id;
 const pieces={
  bark:`
   vec2 st=vec2(woodCoord.x+sin(woodCoord.y*2.61)*.03,woodCoord.y);
   vec3 grain=weave(st,vec2(.0,.5));
   bumpVal=grain.g*.49;
   diffuseColor.rgb*=mix(vec3(.38),grain*grain*7.36+.23,.88);
   float moss=smoothstep(.4,.75,texture2D(grainNoise,spot.xz*.13).r+max(0.,nm.y)*.29)*(1.-smoothstep(1.2,3.3,spot.y));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.044,.105,.034)*(.5+.7*grain.r),moss*.94);
   diffuseColor.rgb+=vec3(.026,.014,.019);
   float glow=exp(-1.1*length(spot-vec3(-4.17,5.58,-4.52)))+.68*exp(-1.11*length(spot-vec3(-7.35,5.51,-4.98)));
   totalEmissiveRadiance+=vec3(.42,.142,.039)*glow*grain.r*2.05;
  `,
  earth:`
   vec3 grassCol=weave(spot.xz*.255,vec2(0.));
   vec3 cliff=stoneTri((spot+sin(spot.yzx*.283)*2.82)*.147,vec2(.5,.5));
   vec3 small=texture2D(grainNoise,spot.xz*.00064).rgb;
   float shade=dot(grassCol,vec3(.2,.58,.22));
   float crag=smoothstep(.22,.67,1.-nm.y+(small.r-.5)*.34);
   vec3 turf=diffuseColor.rgb*(.35+shade*2.9);
   vec3 rockTint=vec3(.6,.57,.59)*cliff*cliff;
   diffuseColor.rgb=mix(turf,rockTint,crag);
   diffuseColor.rgb*=.78+.47*small.b;
   bumpVal=mix(shade,cliff.r,crag)*.32;
   // 海岸的湿沙和盐渍贴着真实高度变化。
   if(spot.y<1.8){
    vec3 grain=texture2D(grainNoise,spot.xz*.109).rgb;
    float washed=1.-smoothstep(.31,1.28,spot.y+.46*small.r-.24);
    float wet=1.-smoothstep(.064,.396,spot.y+.113*small.g-.061);
    vec3 sand=vec3(.469,.311,.207)*(.61+.42*small.b+.27*grain.b);
    float dirt=smoothstep(.42,.869,nm.y);
    diffuseColor.rgb=mix(diffuseColor.rgb,sand,washed*dirt*.731);
    diffuseColor.rgb*=1.-.334*wet;
    totalEmissiveRadiance+=wet*vec3(.006,.008,.013);
    bumpVal+=.054*(grain.g-.5)*dirt;
   }
  `,
  slate:`
   vec3 tiled=spot+1.34*sin(spot.yzx*.61+spot.zxy*.244);
   vec3 strat=stoneTri(tiled*.113,vec2(.5,.5))*.69+stoneTri(tiled.zxy*.332,vec2(.5,.5))*.31;
   strat*=.874+.234*texture2D(grainNoise,spot.xz*.000342+spot.y*.000124).g;
   float sand=texture2D(grainNoise,spot.xz*.00114).r;
   vec3 grassCol=weave(spot.xz*.38,vec2(0.));
   float growth=smoothstep(.761,1.17,nm.y+.23*sand+.261*(strat.r-.46))*(1.-smoothstep(.39,.77,diffuseColor.b))*smoothstep(.47,2.56,spot.y);
   float bedding=spot.y*3.816+.724*spot.x-.481*spot.z+.376*sin(spot.x+spot.z*.461)+.728*strat.r;
   float seam=smoothstep(.85,.983,sin(bedding*5.31))*(1.-smoothstep(.075,.5,fwidth(bedding)));
   strat*=1.+.073*cos(bedding)-.17*seam;
   vec3 stone=diffuseColor.rgb*(.16+strat*strat*4.68);
   diffuseColor.rgb=mix(stone,vec3(.1,.18,.075)*(.33+grassCol.g*1.8),growth);
   diffuseColor.rgb*=.47+.53*smoothstep(.0,.58,spot.y+strat.r*.197);
   float salt=(1.-smoothstep(.0,.157,abs(spot.y-.317+strat.r*.226)))*(1.-smoothstep(.5,.99,nm.y));
   diffuseColor.rgb+=vec3(.019,.021,.022)*salt;
   bumpVal=strat.r*.57;
  `,
  masonry:`
   vec3 block=stoneTri(spot*.198,vec2(.5,0.));
   float age=.6*block.r+.3*block.g+.1*block.b;
   diffuseColor.rgb*=.33+age*1.11;
   bumpVal=age*.39;
  `,
  timber:`
   vec3 bark=stoneTri(spot*vec3(.39,.085,.42),vec2(.0,.5));
   diffuseColor.rgb*=.59+bark.r*1.24;
   bumpVal=bark.g*.24;
  `,
  roof:`
   vec3 pattern=texture2D(grainNoise,spot.xz*.031).rgb;
   float g=fract(spot.y*2.46+pattern.g*.046);
   float rim=1.-smoothstep(.025,.182,g);
   diffuseColor.rgb*=(.82+pattern.x*.45)*(.72+.38*g);
   diffuseColor.rgb+=rim*vec3(.026,.019,.014);
   bumpVal=g*.154;
  `
 };
 m.onBeforeCompile=s=>{
  s.uniforms.groundAtlas={value:groundAtlas};s.uniforms.grainNoise={value:noise};
  s.vertexShader='varying vec3 spot;varying vec3 orientation;varying vec2 woodCoord;\n'+s.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 obj=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    obj=instanceMatrix*obj;
   #endif
   spot=(modelMatrix*obj).xyz;
   orientation=(vec4(transformedNormal,0.)*viewMatrix).xyz;
   woodCoord=uv;
  `);
  s.fragmentShader=`varying vec3 spot;varying vec3 orientation;varying vec2 woodCoord;
   uniform sampler2D groundAtlas,grainNoise;
   vec3 weave(vec2 st,vec2 offset){
    st+=.068*sin(st.yx*3.72+sin(st.xy*2.21));
    vec2 p=1.-abs(mod(st,2.)-1.);
    return texture2D(groundAtlas,offset+.013+p*.474).rgb;
   }
   vec3 stoneTri(vec3 q,vec2 cell){
    vec3 a=pow(abs(normalize(orientation)),vec3(5.));
    a/=dot(a,vec3(1.));
    return a.x*weave(q.zy,cell)+a.y*weave(q.xz,cell)+a.z*weave(q.xy,cell);
   }
   `+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec3 nm=normalize(orientation); float bumpVal=0.;\n'+pieces[id]).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   float fx=dFdx(bumpVal),fy=dFdy(bumpVal);
   vec3 tx=normalize(dFdx(-vViewPosition)+vec3(1.e-8)),ty=normalize(dFdy(-vViewPosition)+vec3(1.e-8));
   vec3 x1=cross(ty,normal),y1=cross(normal,tx);
   normal=normalize(normal-(x1*fx+y1*fy)*sign(dot(tx,x1))*1.37);
  `)
 };
 return m
}
const rockMat=surfaceMaterial('slate'),earthMat=surfaceMaterial('earth'),masonryMat=surfaceMaterial('masonry'),woodMat=surfaceMaterial('timber'),tileMat=surfaceMaterial('roof'),trunkMat=surfaceMaterial('bark');
function granite(id,detail=2){
 const g=new T.IcosahedronGeometry(1,detail),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const q=1+.091*sin(x*4.5+id+y*3.17)*cos(z*7.36+y*4)+.076*cos(y*9.25-z*6.2+id);
  const ex=.68+.12*sin(id);
  const f=v=>Math.sign(v)*Math.abs(v)**ex;
  p.setXYZ(i,f(x)*q+y*.12,f(y)*q-.08*z,f(z)*q-.14*y)
 }
 g.computeVertexNormals();
 const normals=g.attributes.normal;
 for(let i=0;i<p.count;i++){
  const point=V().fromBufferAttribute(p,i).normalize(),n=V().fromBufferAttribute(normals,i).lerp(point,.62).normalize();
  normals.setXYZ(i,n.x,n.y,n.z)
 }
 return g
}
