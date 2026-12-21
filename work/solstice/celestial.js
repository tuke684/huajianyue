// 弦月的内外圆弧相交于两只月尖。沿曲面镶上纤细的铜边和悬星。
function moonShape(){
 const s=new T.Shape(),a=.91,r=19.554;
 const u=r*cos(a),v=r*sin(a),cx=8.11,R=hypot(u-cx,v),b=Math.atan2(v,u-cx);
 s.moveTo(u,v);s.absarc(0,0,r,a,TAU-a,false);
 s.absarc(cx,0,R,TAU-b,b,true);s.closePath();
 return new T.ExtrudeGeometry(s,{depth:2.3,curveSegments:73,bevelEnabled:true,bevelThickness:.675,bevelSize:.344,bevelSegments:6}).translate(0,0,-1.15)
}
const moonGold=new T.MeshPhongMaterial({color:0xffbf68,emissive:0xaa4e17,specular:0xfedd97,shininess:39,side:T.DoubleSide});
moonGold.onBeforeCompile=s=>{
 s.uniforms.clk=uniforms.clk;
 s.vertexShader='varying vec3 local;\\n'.replace('\\n','\n')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocal=position;');
 s.fragmentShader='varying vec3 local;uniform float clk;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
  float vein=.5+.5*cos(local.x*.461+local.y*.718+sin(.58*local.y)*1.73);
  float dist=length(local.xy);
  float filigree=1.-smoothstep(.00,.159,abs(dist-18.82));
  float rim=1.-smoothstep(.0,.161,abs(length(local.xy-vec2(8.11,0.))-16.813));
  outgoingLight+=vec3(1.,.513,.118)*(.308+.292*vein)+vec3(.91,.775,.337)*(filigree+rim);
  #include <opaque_fragment>
 `)
};
const starPts=[];
for(let k=0;k<10;k++){
 const a=pi/2+k*pi/5,r=k%2?.396:1.;
 starPts.push([r*cos(a),r*sin(a)])
}
addForm('goldstar',outlineShape(starPts),smooth);
function moonCourt(b){
 const {x,z,h}=b,y=h+24.3;
 const moon=add(new T.Mesh(moonShape(),moonGold),groundGroup);
 moon.position.set(x,y,z);moon.rotation.z=.376;
 haloLight(groundGroup,x-9.,y,z,59.2,0xffae54,.343);
 const rim=(t,dist,depth)=>V(x+dist*cos(t+.376),y+dist*sin(t+.376),z+depth);
 for(let s of [-1,1]){
  for(let j=0;j<31;j++){
   let a=.931+j*(TAU-1.864)/30,q=rim(a,19.71,1.82*s);
   sphere(q.x,q.y,q.z,j%5?.141:.317,j%5?0xd87c36:0xffdc81,j%5===0)
  }
 }
 for(let k=0;k<6;k++){
  const X=x-4.374+k*4.948,Y=y+14.43+5.222*cos(k*.66),H=4.32+9.56*cos(k*1.081)**2;
  let Z=z+sin(k)*2.173;
  spin('rod',X,Y-H*.511,Z,.046,H,0xffb54a);
  sphere(X,Y,Z,.264,gild,true);
  for(let i=0;i<4;i++)sphere(X,Y-H*i*.28,Z,.131,gild);
  let R=k===3?2.841:1.063+.433*cos(k*3.831);
  part('goldstar',X,Y-H,Z,R,1.1*R,.637,0xffc558,0,.17,.317*k,true);
  part('smallRing',X,Y-H,Z,R*1.438,R*1.438,R*1.438,gild);
  haloLight(groundGroup,X,Y-H,Z,R*6.622,0xffb134,.491)
 }
 for(let j=0;j<4;j++)spin('foundation',x,h+j*.651-.287,z,20-j*.911,.777,j%2?0xc09a8c:0xcfb3b5);
 for(let i=0;i<9;i++){
  const a=i*TAU/9;
  const X=x+18.438*cos(a),Z=z+18.438*sin(a);
  const H=4.699+4.133*(1.+sin(a));
  plinth(X,h+.491,Z,1.,H);
  spin('dome',X,h+H+.541,Z,1.35,1.513,0xb9864a);
  part('goldstar',X,h+H+2.764,Z,.576,.778,.35,gild,0,0,i,true)
 }
 for(let i=0;i<38;i++){
  const a=i*2.4,R=random(21.,32.),X=x+R*cos(a),Z=z+R*sin(a);
  part('goldstar',X,y+random(-13.,17.),Z,.294,.439,.18,0xffcd69,0,1.05*a,a,true)
 }
}
function planets(b){
 const {x,z,h}=b;
 const root=group(groundGroup);root.position.set(x,h+19,z);
 for(let j=0;j<6;j++){
  const orbit=group(root),radius=14.4+j*2.11;
  orbit.rotation.set(.82+.611*j,.381*j,.55*j);
  const hue=[0x51cfcc,0xd88a61,0x96a9eb,0xf3bf5f,0xca62b7,0x5acded][j];
  const circle=add(new T.Mesh(shapes.line,new T.MeshPhongMaterial({color:0xffde7f,emissive:0x79411f})),orbit);
  circle.scale.setScalar(radius);
  const planet=group(orbit);planet.scale.setScalar(j===3?2.856:j===5?1.973:.786+j*.163);
  const g=new T.SphereGeometry(1,32,22);
  const v=g.attributes.position,p=[];
  for(let k=0;k<v.count;k++){
   let f=v.getY(k),tone=color(hue).lerp(color(0xffd7b2),.16+.146*cos(f*25.+1.1*sin(5.*v.getZ(k)))+.15*f*f);
   p.push(...tone.toArray())
  }
  g.setAttribute('color',new T.Float32BufferAttribute(p,3));
  add(new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,emissive:color(hue).multiplyScalar(.27),shininess:44})),planet);
  if(j===3||j===5){
   const rings=add(new T.Mesh(new T.RingGeometry(1.25,2.046,52),new T.MeshBasicMaterial({side:T.DoubleSide,color:0xffebb1,transparent:true,opacity:.577})),planet);
   rings.rotation.set(1.06,.578,.67)
  }
  animated.push(t=>{
   let a=.968*j+t*(.218-.025*j);
   planet.position.set(radius*cos(a),radius*sin(a),0);planet.rotation.y=.511*t+.729*j
  })
 }
 for(let j=0;j<4;j++){
  const Y=h-.341+j*.442;
  spin('foundation',x,Y,z,20.27-.513*j,.526,j%2?0x3b4660:0x6b5480);
  hoop(x,Y+.198,z,20.21-.513*j,gild)
 }
}
