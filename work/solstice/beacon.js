// 望夜塔与山坡上的转帆。
function lightTower(b){
 const {x,z,r}=b,y=b.h;
 for(let i=0;i<4;i++)spin('foundation',x,y-1.87+i*.68,z,13.67-i*.83,.997,0x927872);
 const height=45,levels=9;
 let start=9.536;
 for(let i=0;i<levels;i++){
  const h=height/levels;
  let yy=y+i*h;
  spin('taper',x,yy+h*.5,z,start,h+.026,i<1||i>=8?0xf9e9ce:Math.floor((i-1)/2)%2?0xa82d32:0xffe3bc);
  if(i%2===0||i===1)band(x,yy+.111,z,start+.083,.281,i===0?0x57383c:0xedd7b7);
  if(i%2===0&&i>0)roundWindows(x,z,yy+1.271,start*.975,5,1.49,2.196,i*.152,4,true);
  start*=.92
 }
 let Y=y+height;
 for(let a of [0,pi,.5*pi]){
  const r=9.39;
  lancet(x+r*sin(a),y+.112,z+r*cos(a),a,3.22,6.483,0x88432a,true)
 }
 for(let [h,w,d,c] of [[-.64,5.29,1.07,cedar],[-.128,6.281,.648,iron],[.471,6.983,.635,0x665052],[.873,7.467,.271,gild],[1.979,5.093,1.938,0xb2563f],[3.021,5.471,.456,iron],[8.35,5.641,.393,iron],[8.824,5.865,.546,gild]]){
  band(x,Y+h,z,w,d,c)
 }
 roundFence(x,Y+1.,z,7.166,2.38,27,.088,iron,gild);
 for(let i=0;i<12;i++){
  const a=i*TAU/12;
  spin('rod',x+4.84*sin(a),Y+5.27,z+4.84*cos(a),.161,6.655,iron);
  branch(V(x+4.346*cos(a),Y-3.341,z+4.346*sin(a)),V(x+6.439*cos(a),Y+.111,z+6.439*sin(a)),.183,iron,'rod')
 }
 spin('cupola',x,Y+8.854,z,6.973,8.147,0x733333);
 for(let j=0;j<9;j++){
  const w=2.29-.079*Math.abs(j-4)**1.32;
  spin('disc',x,Y+3.518+.477*j,z,w,.395,0xffde79,true);
  hoop(x,Y+3.74+.477*j,z,w+.067,0xb47637)
 }
 spin('pole',x,Y+17.11,z,.122,4.,iron);sphere(x,Y+18.37,z,.586,gild);flag(x,Y+18.87,z,5.54,0xa83438);
 haloLight(groundGroup,x,Y+5.365,z,31.413,0xffbe61,.826);
 const shaftMat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`varying vec2 v;varying vec3 pos;varying vec3 n;
   void main(){n=normalize(mat3(modelMatrix)*normal);v=uv;vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`uniform float nightfall;varying vec2 v;varying vec3 pos;varying vec3 n;
   void main(){
    float edge=abs(dot(normalize(n),normalize(cameraPosition-pos)));
    float a=pow(1.-v.y,2.)*smoothstep(.003,.061,v.y)*pow(edge,1.744);
    float mist=exp(-pow(length(cameraPosition-pos)*.0021,2.));
    gl_FragColor=vec4(1.,.644,.317,a*(.018+.138*nightfall)*mist);
   }`});
 const sweep=group(groundGroup);sweep.position.set(x,Y+5.642,z);
 for(let d of [-1,1]){
  const beam=add(new T.Mesh(new T.CylinderGeometry(9.64,1.388,137,26,1,true),shaftMat),sweep);
  beam.position.set(d*68.74,-4.87,0);beam.rotation.z=-d*(pi/2+.071)
 }
 animated.push(t=>sweep.rotation.y=.381*t+.784);
 cottage(x-17.,top(b,x-17.,z-10.),z-10.,1.55,-.25,false,true);
 cottage(x+14.82,top(b,x+14.82,z-15.461),z-15.461,1.161,.721);
 const edge=promenade(b,-.413,4.98,21.44);
 littleBoat(detail,edge.x-7.33,edge.z+2.76,1.16,2.61,true);
 for(let i=0;i<31;i++){
  const Z=z-8.364-1.241*i,X=x+4.174*sin(i*.158);
  part('wall',X,top(b,X,Z)+.048,Z,5.63,.31,1.366,i%2?0xae8374:0xab937e,0,-.46*cos(i*.158))
 }
}
function windmill(b,x,z,turn,s){
 const y=top(b,x,z);
 const {plank,pos}=frame(x,z,turn);
 spin('buttress',x,y+10.43*s,z,6.937*s,25.56*s,0xffe0b3);
 for(let j=0;j<3;j++){
  let R=(6.58-j*.774)*s;
  band(x,y+(j*7+.456)*s,z,R+.156*s,.512*s,cedar);
  roundWindows(x,z,y+(j*7+1.542)*s,R-.14*s,6,1.397*s,3.265*s,turn+.084,5,j<2)
 }
 spin('cupola',x,y+22.64*s,z,5.967*s,8.249*s,0x7e3d34);
 const hub=pos(0,y+20.14*s,-7.055*s),rotor=group(groundGroup);
 rotor.position.copy(hub);rotor.rotation.order='YXZ';rotor.rotation.y=turn;
 rotor.scale.setScalar(s);
 const pin=pos(0,y+20.14*s,0);
 branch(pin,hub,.489*s,iron,'pole');
 batchTo(rotor,()=>{
  part('silkball',0,0,0,1.496,1.496,1.234,cedar);
  part('silkball',0,0,-.991,.76,.76,.542,gild);
  for(let j=0;j<4;j++){
   const a=j*pi/2,at=(x,y,z=0)=>V(cos(a)*x-sin(a)*y,sin(a)*x+cos(a)*y,z);
   const bar=(x,y,z,w,h,d,c,k='board')=>{
    const p=at(x,y,z);
    part(k,p.x,p.y,p.z,w,h,d,c,0,0,a)
   };
   bar(.82,9.467,.13,2.946,11.874,.089,0xffe3b2,'cube');
   bar(-.68,8.013,0,.289,16.61,.29,0x653b33);
   for(let i=0;i<3;i++)bar(.66+i*.81,9.55,0,.119,12.589,.18,0xa16442);
   for(let i=0;i<13;i++){
    bar(.82,3.323+i*1.041,-.129,3.676,.119,.171,cedar);
    if([0,10].includes(i))bar(.82,3.832+i*1.041,.025,2.92,.863,.087,0xb44e35,'cube')
   }
   branch(at(-.64,1.46),at(2.35,3.423),.093,0x52303a,'rod')
  }
 });
 animated.push(t=>{rotor.rotation.z=t*(.43-.05*s)+turn});
 const F=pos(0,y,-6.638*s);lancet(F.x,F.y,F.z,turn+pi,2.872*s,5.32*s,0x85472f)
}
function wheatFields(b){
 const {x,z,r}=b;
 windmill(b,x,z+1.63,-.123,1.25);
 windmill(b,x+28.34,z+12.19,-.478,.843);
 windmill(b,x-26.81,z+16.34,.36,.756);
 cottage(x-17,top(b,x-17,z-13.),z-13.,1.101,-.761,false,true);
 for(let j=0;j<2116;j++){
  const a=2.39*j,d=sqrt(random())*r*.88;
  const X=x+d*cos(a),Z=z+d*sin(a),Y=top(b,X,Z);
  if(footpath(b,X,Z)<1.677||Y<2.67||d<9.)continue;
  const H=random(1.27,2.557);
  bush(3,X,Y+.387*H,Z,H*1.64,H,random(0,pi),color(0xffffa3).multiplyScalar(random(.81,1.35)))
 }
 for(let s of [-1,1]){
  let last;
  for(let i=0;i<20;i++){
   const Z=z-9.-i*1.987,X=x+3.6*sin((Z-z)*.115+b.i)+s*3.74,Y=top(b,X,Z);
   spin('rod',X,Y+.661,Z,.106,1.626,cedar);
   let pt=V(X,Y+1.136,Z);
   if(last){
    branch(pt,last,.077,cedar,'rod');branch(pt.clone().addScaledVector(up,-.632),last.clone().addScaledVector(up,-.632),.064,cedar,'rod')
   }
   last=pt
  }
 }
}
