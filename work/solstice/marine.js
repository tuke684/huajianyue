// 小船的龙骨、侧板和舷边都沿同一条曲线成形，船身随两端的水位起伏。
const hullPaint=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:16,specular:0x29203a});
function littleBoat(parent,x,z,turn,size=1,sail=false,hero=false){
 const boat=group(parent);boat.position.set(x,0,z);boat.scale.setScalar(size);
 const ends=[[-1,.46],[0,0],[1,.66]];
 function rib(t,j){
  let bow=t**4,base=.67*max(0.,1.-t*t)**.76;
  const [w,h]=[[0,-.26],[.61,-.197],[.856,.027],[.956,.219],[1,.438],[.906,.443],[.833,.222],[.661,-.003],[0,-.006]][j];
  return V((2.64+.2*h)*t,h+bow*(.41+.145*t),w*base+.024*(w>0))
 }
 const P=[],C=[],F=[];
 for(const sign of [-1,1])for(let j=0;j<8;j++){
  const paint=[0x40242b,0x552f32,0x9a3c2d,0x713337,0xe6a25c,0x89432d,0x68372f,0x492c30][j];
  for(let k=0;k<=48;k++){
   let t=k/24-1;
   for(let a=0;a<2;a++){
    const v=rib(t,j+a);v.z*=sign;
    P.push(...v.toArray());C.push(...color(paint).multiplyScalar(.85+.18*a+.09*cos(k*.4)).toArray());
    const f=P.length/3-1;if(k&&a)F.push(f-3,f-2,f,f,f-1,f-3)
   }
  }
 }
 const hull=geometry(P,C,F);hull.computeVertexNormals();
 const basin=add(new T.Mesh(hull,hullPaint),boat);basin.castShadow=basin.receiveShadow=true;
 batchTo(boat,()=>{
  for(let s of [-1,1]){
   for(let j of [3,4]){
    let line=[];
    for(let i=0;i<13;i++){
     let q=rib(i/6-1,j);q.z*=s*1.009;line.push(q)
    }
    curved(line,j===4?.044:.018,j===4?0xae6734:gild,'rod',32)
   }
   for(let i=-4;i<=4;i++){
    const q=rib(i*.201,6);
    part('board',q.x,q.y,q.z*s,.065,.386,.078,cedar,(s>0?1:-1)*.165,0,.144*i/4);
    sphere(q.x,q.y+.194,q.z*s,.036,gild)
   }
  }
  for(let i=-4;i<=4;i++){
   const X=i*.389;
   part('board',X,.056+.089*(i/4)**4,0,.363,.048,.914-.34*(i/4)**2,i%2?0xb17649:0x966244,0,0,.22*(i/4)**3)
  }
  for(let i of [-1,0,1])part('board',i*1.34,.351,0,.37,.075,1.21-i*i*.284,0xbf8451);
  branch(V(-1.83,.612,-.36),V(.635,.338,.44),.032,0xca8851,'rod');
  part('board',-1.92,.626,-.39,.56,.049,.155,0xa0673b,0,-.3,-.12);
  const postX=1.876;
  branch(V(postX,.31,0),V(postX,1.68,0),.046,cedar,'rod');
  branch(V(postX-.41,1.55,0),V(postX+.29,1.63,0),.041,cedar,'rod');
  branch(V(postX,1.29,0),V(postX-.23,1.565,0),.024,gild,'rod');
  pendant(postX-.307,1.55,0,.324,.18,true,boat);
  for(let i=-2;i<=2;i++){
   let a=.96*i;
   sphere(-1.743+.129*cos(a),.393+.11*cos(a),.165*sin(a),.128,i%2?0xff82af:0xffc8ce)
  }
  if(sail){
   branch(V(-.43,.08,0),V(-.43,4.36,0),.058,cedar,'rod');
   branch(V(-1.917,.993,0),V(1.916,.993,0),.039,cedar,'rod');
   for(let s of [-1,1])branch(V(-.43,4.08,0),V(s*2.38,.678,0),.014,0xf4de97,'rod');
   sphere(-.43,4.35,0,.097,gild)
  }
 });
 if(sail){
  const pts=[],cols=[],idx=[];
  for(let i=0;i<=14;i++)for(let j=0;j<=20;j++){
   const f=i/14,u=j/20;
   pts.push(-.427+u*(1-f)*2.24,.99+f*3.02+.125*u*u*(1-f),.044+.52*sin(u*pi)*(1.-f)**.4);
   const n=pts.length/3-1;
   cols.push(...color(j===1||j===19||i===1?0xd78452:0xffebc9).toArray());if(i*j)idx.push(n-22,n-21,n,n,n-1,n-22)
  }
  const g=geometry(pts,cols,idx);g.computeVertexNormals();add(new T.Mesh(g,hullPaint),boat)
 }
 const phase=.016*x+.087*z;
 animated.push(t=>{
  if(parent.visible===false)return;
  const th=turn+.057*sin(.386*t+phase);
  let X=x+.31*sin(t*.39+phase),Z=z+.36*cos(.304*t+phase);
  const a=waterLevel(X+cos(th)*2.19*size,Z-sin(th)*2.19*size,t),b=waterLevel(X-cos(th)*2.19*size,Z+sin(th)*2.19*size,t);
  boat.position.set(X,.041*size+.24*(a+b)+.41*waterLevel(X,Z,t),Z);
  boat.rotation.set(.049*sin(t*1.48+phase),th,Math.atan2(a-b,size*4.36),'YXZ');
  if(hero)uniforms.boatSlip.value.set(X,Z,th)
 });
 return boat
}
// 弧形翼剖面与两段扑翼动作，共享顶点着色而无需逐只更新关节。
function gulls(cx,cz,height,span,count=8,seedNo=0){
 const p=[],info=[],uvs=[],faces=[],tints=[];
 for(let i=0;i<count;i++)for(let side of [-1,1]){
  const w=.81+.28*sin(7.5*i),index=i+seedNo;
  for(let j=0;j<=14;j++)for(let k=0;k<=3;k++){
   let u=j/14,v=k/3,q=sin(pi*u);
   const z=(v-.48)*(.329*(1.-u**3)+.03)+.117*u+.165*u**4-.147*q;
   p.push(side*u*w,(.203*sin(1.14*pi*u)-.057*u+.031*sin(pi*v))*w,z*w);
   uvs.push(u,v);info.push(index,i-count*.5,seedNo);
   tints.push(...color(j>11?0x383f4e:0xffefe1).multiplyScalar(.55+.24*v).toArray());
   let n=p.length/3-1;
   if(j*k)faces.push(n-5,n-4,n,n,n-1,n-5)
  }
 }
 const g=geometry(p,tints,faces);
 g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setAttribute('perBird',new T.Float32BufferAttribute(info,3));
 g.boundingSphere=new T.Sphere(V(),span+count*6);
 const m=new T.ShaderMaterial({uniforms:{...uniforms,span:{value:span}},side:T.DoubleSide,vertexColors:true,
 vertexShader:`uniform float clk,span;attribute vec3 perBird;varying vec3 shade;
 void main(){
  vec3 q=position;
  float j=perBird.x;
  float a=clk*.047+perBird.z+.055*perBird.y;
  float flap=sin(5.75*clk+1.193*j+cos(j+clk*1.631));
  float glide=smoothstep(.0,.65,sin(clk*.824+j*.737));
  q.y+=mix(.03,.337,glide)*flap*uv.x;
  q.x*=1.-.087*glide*flap*flap;
  q.y+=.84*sin(j*7.61)+.59*perBird.y+2.21*cos(.491*clk+j*.51);
  float rad=span+perBird.y*2.5+.79*cos(3.728*j+clk);
  vec2 v=vec2(cos(a),sin(a));
  q.xz=v*(q.x+rad)+vec2(v.y,-v.x)*q.z;
  vec4 mv=modelViewMatrix*vec4(q,1.);
  shade=color*(.462+.21*glide*flap+.22*uv.y);
  gl_Position=projectionMatrix*mv;
 }`,
 fragmentShader:`uniform float nightfall;varying vec3 shade;
 void main(){gl_FragColor=vec4(shade*mix(vec3(.67,.585,.553),vec3(.287,.357,.62),nightfall),1.);}`
 });
 const flock=add(new T.Mesh(g,m));
 flock.position.set(cx,height,cz);
 animated.push(()=>{flock.visible=hypot(uniforms.avatar.value.x-cx,uniforms.avatar.value.z-cz)<span+368})
}
