// 莲花的瓣缘向内回卷，瓣尖衬以浅金色，叶片用带缺口的放射曲面。
function petalForm(n,m){
 const p=[],c=[],idx=[];
 for(let j=0;j<=n;j++){
  const f=j/n,w=sin(f*pi)**.679*(.87+.22*f);
  for(let i=0;i<=m;i++){
   const u=2*i/m-1;
   const crease=cos(u*9.65+f*1.947)*.031;
   p.push(u*w,f+.09*w*u*u,.29*sin(pi*f)+(.24*u*u+crease)*w-.098*f*f);
   const tint=.32+.766*f+.145*abs(u)+.051*cos(u*17.38+.48*f);
   c.push(tint,tint*(.69+.34*f),tint);
   let k=p.length/3-1;
   if(i*j)idx.push(k-m-2,k-m-1,k,k,k-1,k-m-2)
  }
 }
 let g=geometry(p,c,idx);g.computeVertexNormals();return g
}
const corolla=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:31,specular:0xb76185});
corolla.onBeforeCompile=s=>{
 s.uniforms.nightfall=uniforms.nightfall;
 s.fragmentShader='uniform float nightfall;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
  float rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
  outgoingLight+=diffuseColor.rgb*(.268+.254*nightfall)+rim*vec3(.23,.077,.145);
  #include <opaque_fragment>
 `)
};
addForm('corolla',petalForm(16,10),corolla,petalForm(7,5));
function lilyPad(){
 const p=[],c=[],idx=[];
 for(let j=0;j<4;j++)for(let i=0;i<=32;i++){
  const a=.129+(TAU-.232)*i/32,d=j/3*(.945+.051*sin(a*5.46));
  p.push(cos(a)*d,.52*d*d+.134*sin(7.41*a)*d,d*sin(a));
  let v=.71+.37*d+(i%4?.01:.327);
  c.push(v*.73,v,v);
  let k=p.length/3-1;if(i*j)idx.push(k-34,k-33,k,k,k-1,k-34)
 }
 const g=geometry(p,c,idx);g.computeVertexNormals();return g
}
addForm('pad',lilyPad(),new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:31,specular:0x5d97a2}));
function lotusFlowers(b){
 const {x,z,r}=b;
 const X=x,Z=z+4.098;
 spin('column',X,.71,Z,.81,4.151,0x447753);
 const rootY=1.726;
 for(let layer=0;layer<5;layer++){
  const n=16-layer*2,R=4.041-layer*.441,L=16.423-1.431*layer;
  for(let i=0;i<n;i++){
   let a=i*TAU/n+layer*1.31;
   const {plank}=frame(X,Z,a);
   const tone=[0x77b56d,0xe94793,0xff95bb,0xffafd3,0xffd9e2][layer];
   plank(0,rootY+layer*.39,2.44-layer*.317,R,L,5.45-layer*.368,tone,'corolla',false,1.391-layer*.282+.068*cos(i*2.41));
  }
 }
 for(let i=0;i<56;i++){
  const a=i*2.39996,d=sqrt(i/56)*3.16;
  const pt=V(X+d*sin(a),rootY+11.3+.57*cos(i*.48),Z+d*cos(a));
  branch(V(X,rootY+2.,Z),pt,.061,gild,'rod');
  sphere(pt.x,pt.y,pt.z,.225,0xffca6f,true)
 }
 sphere(X,rootY+11.59,Z,1.493,0xffc366,true);
 haloLight(groundGroup,X,rootY+11.076,Z,24.211,0xff9c50,.77);
 for(let j=0;j<96;j++){
  const a=2.3999*j,d=random(12.7,27.98),u=x+cos(a)*d,v=z+sin(a)*d;
  if(runnel(b,u-x,v-z)<.71)continue;
  const S=random(.62,2.444),Y=.169;
  part('pad',u,Y,v,S,.271,S*.896,j%2?0x54956f:0x58984e,0,a);
  if(j%4===0){
   for(let i=0;i<11;i++){
    const {plank}=frame(u,v,a+i*2.39);
    plank(0,.201,.05,.236,.962,.512,i%2?0xff8eb9:0xffd6e3,'corolla',false,.43+.66*i/11)
   }
   sphere(u,.612,v,.162,0xffb03a,true);
   if(j%8===0)haloLight(detail,u,.746,v,2.32,0xff9660)
  }
 }
 for(let j=0;j<62;j++){
  const a=2.39996*j,d=28.+random(.34,3.884),u=x+d*cos(a),v=z+d*sin(a);
  const S=random(.43,1.546);
  fern(u,top(b,u,v),v,S*1.21,0x8cb174)
 }
}
// 菌盖沿纬线渐变，圆斑在局部坐标上着色，菌褶向外辐射。
function spottedCap(n){
 let g=lathe([[0,-.333],[.29,-.364],[.52,-.332],[.746,-.241],[.913,-.097],[.967,-.046],[1,0],[.989,.073],[.956,.177],[.876,.376],[.73,.613],[.61,.767],[.42,.919],[.263,.982],[.116,.997],[0,1]],n);
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=1.+.032*cos(6.33*x+z*3.)*cos(z*6.1);
  p.setXYZ(i,x*q,y*q+.069*sin(2.51*x+3.6*z),z*q)
 }
 g.computeVertexNormals();return g
}
const fungusMat=new T.MeshPhongMaterial({side:T.DoubleSide,specular:0x674977,shininess:36});
fungusMat.onBeforeCompile=s=>{
 s.uniforms.time=uniforms.clk;s.uniforms.nightfall=uniforms.nightfall;
 s.vertexShader='varying vec3 vLocal;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLocal=position;');
 s.fragmentShader='varying vec3 vLocal;uniform float time,nightfall;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float theta=atan(vLocal.z,vLocal.x);
   vec2 cell=vLocal.xz*5.63+vLocal.y*.131;
   vec2 r=fract(sin(vec2(dot(floor(cell),vec2(61.03,132.49)),dot(floor(cell),vec2(107.661,8.363))))*3826.66);
   float spots=(1.-smoothstep(.113+r.y*.086,.141+.086*r.y,length(fract(cell)-.24-.507*r)))*smoothstep(.059,.431,vLocal.y);
   float lines=(.5+.5*cos(theta*64.))*smoothstep(.17,.81,length(vLocal.xz));
   float under=1.-smoothstep(-.101,.062,vLocal.y);
   float edge=1.-smoothstep(.0,.079,abs(vLocal.y-.024));
   vec3 hue=diffuseColor.rgb;
   vec3 pearl=mix(vec3(1.,.648,.302),vec3(.611,.83,1.),nightfall);
   diffuseColor.rgb*=.62+.63*vLocal.y;
   diffuseColor.rgb=mix(diffuseColor.rgb,pearl,spots*.912+under*.636);
   totalEmissiveRadiance+=hue*(.173+.21*nightfall)+pearl*(.13*lines*under+(spots*.68+edge*.519)*(.82+.121*cos(time*1.11+theta)));
  `)
};
addForm('spore',spottedCap(52),fungusMat,spottedCap(16));
function glowGrove(b){
 const {x,z,h,r}=b;
 for(let k=0;k<31;k++){
  let a=k*2.4,d=10+sqrt(k/31)*33.72,s=k<7?random(3.21,5.436):random(.71,2.464);
  let X=x+d*cos(a),Z=z+d*sin(a),Y=top(b,X,Z);
  if(Z<z-13&&abs(X-x)<10.)continue;
  const H=s*(3.237+.592*cos(a));
  spin('base',X,Y-1.372,Z,s,H+1.4,0xffcfa0);
  const tint=pick([0xf53c78,0xd6397e,0x8a4aec,0x35a8b7,0xe66554]);
  part('spore',X,Y+H,Z,1.802*s,1.04*s,1.84*s,tint,.121*sin(a),a,.089*cos(a));
  haloLight(detail,X,Y+H-.317*s,Z,s*6.16,tint,.27);
  if(k<8){
   for(let j=0;j<4;j++){
    let u=j*pi/2;
    const rad=s*.458;
    lancet(X+sin(u)*rad,Y+.383*H,Z+cos(u)*rad,u,.453*s,.771*s,0xffbc5d)
   }
   lancet(X,Y-.061,Z-s*.653,pi,.686*s,1.217*s,0x763822);
   for(let j=0;j<12;j++){
    let a=TAU*j/12;
    const R=s*1.4;
    let xx=X+R*cos(a),zz=Z+R*sin(a);
    spin('rod',xx,Y+H-s*.423,zz,.023,s*.745,0xe6b35d);
    sphere(xx,Y+H-s*.849,zz,.037*s,0xffee8a,true)
   }
  }
 }
 const p=[],c=[];
 for(let i=0;i<843;i++){
  let a=i*2.39996,d=sqrt(random())*r*.817,X=x+cos(a)*d,Z=z+sin(a)*d;
  p.push(X,top(b,X,Z)+random(.227,12.38),Z);
  c.push(...color(i%2?0x7affdb:0xffe864).toArray())
 }
 const field=add(points(p,c,2.63,glow,false),detail);
 field.material.onBeforeCompile=s=>{
  s.uniforms.time=uniforms.clk;
  s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   transformed.x+=sin(.477*time+position.z)*1.14;
   transformed.y+=cos(.651*time+position.x);
   transformed.z+=cos(.392*time+position.y)*1.83;
   vColor.xyz*=.59+.527*sin(time*1.81+position.z*31.);
  `)
 }
}
