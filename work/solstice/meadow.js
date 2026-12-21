// 离地很近时能分辨出随风弯曲的草丛。草脚、叶尖和花瓣分别上色。
const grassMat=new T.ShaderMaterial({
 uniforms,side:T.DoubleSide,vertexColors:true,
 vertexShader:`uniform float clk,nightfall;
 varying vec3 paint;
 void main(){
  vec4 p=instanceMatrix*vec4(position,1.);
  float wind=sin(clk*2.14+p.z*1.42+p.x*.26)+.38*cos(p.x*2.471-clk*1.645);
  p.x+=position.y*position.y*wind*.081;
  p.z+=position.y*wind*.022;
  float shade=.86+.108*sin(p.x*.711+p.z*.329);
  paint=color*instanceColor*mix(vec3(.91,.924,.897),vec3(.164,.189,.356),nightfall)*shade;
  gl_Position=projectionMatrix*viewMatrix*p;
 }`,
 fragmentShader:`varying vec3 paint;uniform float nightfall;
 void main(){float v=1./gl_FragCoord.w;float z=1.-exp(-pow(v*.00186,2.));
 gl_FragColor=vec4(mix(paint,mix(vec3(.29,.26,.393),vec3(.014,.031,.106),nightfall),z),1.);}`
});
function grassMesh(){
 const p=[],col=[];
 for(let i=0;i<12;i++){
  const a=i*2.399963,d=.049+.029*i;
  const h=.94-d+.21*cos(a*3.617),x=d*sin(a),z=d*cos(a);
  const f=.045*(1.+.36*cos(a));
  const u=cos(a+.83)*f,v=sin(a+.83)*f;
  p.push(x-u,-.12,z+v,x+u,-.12,z-v,x+.19*sin(a),h,z+.25*cos(a));
  col.push(.21,.26,.23,.32,.37,.28,1.22,1.13,.847)
 }
 return geometry(p,col)
}
const tufts=grassMesh();
function meadow(b){
 if(b.chill||b.bare)return;
 const {x,z,r}=b,sakura=b.type==='sakura',count=sakura?2148:Math.round(clamp(1.84*r*r,2011,9400));
 const plants=add(new T.InstancedMesh(tufts,grassMat,count),detail);
 const spring=color(0x77a249),summer=color(0xd1c668),dust=color(0xf7bd52),forestGreen=color(0x487765);
 const palette=b.gold?0xffd971:0xb0d89b;
 let n=0;
 for(let i=0;i<count;i++){
  let a=i*2.39996,d=coastRadius(b,a)*.936*sqrt(random()),X=x+cos(a)*d,Z=z+sin(a)*d;
  const path=footpath(b,X,Z);
  if(path<1.48&&d<r*.7||fromStream(b,X,Z)<1.91)continue;
  let Y=top(b,X,Z);if(Y<b.base+.313)continue;
  const zone=.42+.36*sin(X*.143+Z*.065)*cos(Z*.354)+.18*sin(X*.594-Z*.464);
  const tuft=sakura?random(.26,.87):random(.369,1.33);
  let w=tuft*(sakura?1.26:1.62);
  temp.position.set(X,Y-.094,Z);temp.rotation.set(.026*random(-1,1),random(0,TAU),.046*random(-1,1));temp.scale.set(w,tuft*.917,w);temp.updateMatrix();
  let tint=b.gold?dust.clone().lerp(summer,zone):forestGreen.clone().lerp(spring,zone).lerp(summer,zone*zone*.27);
  plants.setMatrixAt(n,temp.matrix);plants.setColorAt(n++,tint.multiplyScalar(random(.49,.93)));
  if(!sakura&&i%4===0&&zone>.277&&d<r*.878){
   const H=random(1.06,2.633);
   const flower=zone>.535||i%24===0;
   let k=flower?i%12?7:2:3;
   const tone=color(flower?0xffe4ef:palette).multiplyScalar(flower?1.474:1.02);
   for(let j=0;j<2;j++)bush(k,X,Y+.337*H,Z,H*1.265,H,random(-.411,.411)+j*pi/2,tone,random(-.04,.04))
  }
 }
 plants.count=n;
 b.tufts=plants
}
function canopyShade(b){
 const mesh=b.lod[0][0],geo=mesh.geometry;
 const pos=geo.attributes.position,col=geo.attributes.color;
 const pines=plantSet[4],greens=plantSet[5],patches=[];
 for(let i=0;i<pines.length;i+=3){
  const m=pines[i][0].elements;
  const w=hypot(m[0],m[1],m[2]);
  patches.push([m[12]-w*.08,m[14]+w*.14,w*.51])
 }
 for(let i=0;i<greens.length;i+=5){
  const m=greens[i][0].elements;
  patches.push([m[12],m[14],Math.abs(m[5])*.69])
 }
 if(!b.i)return;
 const shadow=new Float32Array(pos.count);
 for(let [X,Z,W] of patches){
  const W2=W*W;
  for(let i=0;i<pos.count;i++){
   const a=pos.getX(i)-X;if(a>W||a<-W)continue;
   const d=pos.getZ(i)-Z,sq=a*a+d*d;
   if(sq<W2)shadow[i]=max(shadow[i],(1.-sq/W2)**2)
  }
 }
 if(b.type==='snow'){
  geo.setAttribute('occlusion',new T.BufferAttribute(shadow,1));
 }else{
  for(let i=0;i<pos.count;i++){
   const f=.99-.56*shadow[i];
   col.setXYZ(i,col.getX(i)*f,col.getY(i)*f,col.getZ(i)*f)
  }
  const far=b.lod[0][2];
  if(far)far.userData.samples.forEach((j,i)=>far.attributes.color.copyAt(i,col,j))
 }
}
