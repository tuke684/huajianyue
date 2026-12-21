// 星瀑台。山溪由地势决定高度，崖边离开岩石后按抛物线下落。
const riverMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,uniforms,
 vertexShader:`varying vec2 st;varying vec3 wp;varying float froth;
 void main(){
  st=uv;froth=normal.x;wp=position;
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }`,
 fragmentShader:`varying vec2 st;varying vec3 wp;varying float froth;
 uniform float clk,nightfall;uniform sampler2D noiseMap;
 float fb(vec2 p){
  vec2 f=fract(p);return texture2D(noiseMap,(floor(p)+.5+f*f*(3.-2.*f))/512.).g;
 }
 void main(){
  float x=st.x+(fb(vec2(6.9*st.x,st.y*.127-clk*.71))-.5)*(.071+.093*max(0.,froth));
  float z=st.y-8.72*clk;
  float a=fb(vec2(x*10.,z*.147));
  float b=fb(vec2(x*41.,z*.291));
  float c=fb(vec2(x*118.,z*.898));
  float sliver=fb(vec2(x*243.,z*.96));
  float bands=.23*a+.25*b+.26*c+.26*sliver;
  float streak=smoothstep(.38,.72,.42*bands+.58*fb(vec2(x*38.,z*.126)));
  float side=smoothstep(.02,.22,min(x,1.-x));
  float cascade=smoothstep(-.16,.053,froth); 
  float edge=smoothstep(.7,.941,abs(x*2.-1.)+.066*c);
  float white=smoothstep(.38,.86,bands+.19*streak+.093*edge);
  float dust=1.-smoothstep(.0,12.,wp.y);
  vec3 cold=mix(vec3(.018,.123,.169),vec3(.005,.081,.165),nightfall);
  vec3 bright=mix(vec3(.62,.762,.846),vec3(.137,.455,.634),nightfall);
  vec3 col=mix(cold,bright,.09+white*.65+streak*.23+dust*.12);
  float wave=fb(vec2(40.*st.x,st.y*2.77-clk*2.18));
  col=mix(cold*(.81+.26*a+.23*c+.24*wave)+vec3(.23,.24,.281)*smoothstep(.62,.87,.51*bands+.49*wave),col,cascade);
  col*=.64+.52*smoothstep(.0,.37,froth)+.29*streak*cascade;
  col+=vec3(.071,.141,.173)*pow(streak,3.)*cascade;
  float mist=1.-exp(-pow(.00191*length(cameraPosition-wp),2.));
  col=mix(col,mix(vec3(.29,.26,.393),vec3(.014,.031,.106),nightfall),mist);
  float alpha=(.29+.91*bands+.16*streak)*(1.-smoothstep(.82,1.018,abs(2.*x-1.)+.153*(c-.5)));
  alpha*=mix(1.03,.83-.36*froth,cascade);
  gl_FragColor=vec4(col,alpha);
 }`
});
const breakingWater=new T.ShaderMaterial({
 uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 st;uniform sampler2D noiseMap;uniform float clk,nightfall;
 void main(){
  vec2 p=st-.5;
  float spray=texture2D(noiseMap,p*.168+vec2(.5,.5+clk*.008)).g;
  float n=texture2D(noiseMap,p*.044+vec2(.48,.7-clk*.004)).b;
  float q=length(p)*2.+.079*(spray-.5)+.11*(n-.5);
  float crest=pow(.5+.5*sin(q*38.-clk*3.+spray*.94),6.);
  float w=(1.-smoothstep(.22,.982,q))*(.16+.513*spray+.31*n+crest*.61);
  gl_FragColor=vec4(mix(vec3(.855,.949,1.),vec3(.32,.55,.84),nightfall),w);
 }`
});
const sprayPatch=new T.PlaneGeometry(1,1).rotateX(-pi/2);
function sprayAt(X,Y,Z,size,angle,b){
 const pool=add(new T.Mesh(sprayPatch,breakingWater),groundGroup);
 pool.position.set(X,Y,Z);pool.scale.set(size*2.33,1,size*1.69);pool.rotation.y=-angle+pi/2;
 pool.renderOrder=7;
 const p=[],c=[],info=[];
 for(let i=0;i<Math.floor(size*9);i++){
  let nx=random(-1.,1.),nz=random(-.49,.49),s=random(.26,1.);
  p.push(X+size*(nx*.58*sin(angle)+nz*cos(angle)),Y,Z+size*(-nx*.58*cos(angle)+nz*sin(angle)));
  info.push(random(0,TAU),s,random(0,1));
  c.push(.75,.93,1.)
 }
 const g=geometry(p,c);
 g.setAttribute('vapor',new T.Float32BufferAttribute(info,3));
 const mat=new T.ShaderMaterial({
  uniforms:{...uniforms,soft:{value:glow},magnitude:{value:size},pixel:{value:1}},
  depthWrite:false,transparent:true,
  vertexShader:`attribute vec3 vapor;uniform float clk,magnitude,pixel;varying float strength;
   void main(){
    float f=fract(vapor.x+clk*(.34+.26*vapor.z));vec3 q=position;
    q.xz+=vec2(cos(vapor.x),sin(vapor.x))*(.042+.45*f)*magnitude*vapor.y;
    q.y+=magnitude*((.22+.68*vapor.y)*f*(1.-f)*1.92);
    vec4 v=modelViewMatrix*vec4(q,1.);
    float r=vapor.z>.31?.46:.054;
    gl_PointSize=clamp(pixel*r*magnitude*(.31+f*1.28)/max(1.,-v.z),1.,225.);
    strength=sin(3.14159*f)*(vapor.z>.31?.175:.917);
    gl_Position=projectionMatrix*v;
   }`,
  fragmentShader:`varying float strength;uniform sampler2D soft;uniform float nightfall;
  void main(){
   vec4 d=texture2D(soft,gl_PointCoord);
   gl_FragColor=vec4(mix(vec3(.83,.942,1.),vec3(.27,.631,.888),nightfall),strength*sqrt(d.a));
  }`
 });
 const mist=add(new T.Points(g,mat),detail);mist.renderOrder=8;
 animated.push(()=>mat.uniforms.pixel.value=canvas.height)
}
function cliffStream(b,a,width,phase){
 const {x,z,r}=b;
 const R=coastRadius(b,a);
 const lip=.934*R;
 const lipY=b.h+b.base-2.944;
 const widthAt=(f,u)=>width*(1.+.146*cos(f*9.2+phase)+.18*f*f)*u;
 const e=(d,o,y)=>V(x+cos(a)*d-sin(a)*o,y,z+sin(a)*d+cos(a)*o);
 // 谷底、石阶和瀑口垫石。
 for(let i=0;i<15;i++){
  const side=i%2?1:-1,s=random(1.65,4.57);
  const pos=e(lip+random(-6.,1.8),side*width*random(.486,.743),lipY-1.33);
  part('rock',pos.x,pos.y-s*.86,pos.z,s,random(.89,1.7)*s,s*1.09,0x756e83,.37,-a,side*.11)
 }
 for(let i=0;i<7;i++){
  const pt=e(lip-3.,width*(i/6-.5),lipY-4.3);
  part('stone',pt.x,pt.y,pt.z,5.49,4.16,3.14,0x53586c,.04,-a,.16)
 }
 const start=R*.17,travel=R*.139,maxDist=lip+travel+4.454;
 for(let pass=0;pass<3;pass++){
  let pos=[],st=[],ff=[],idx=[],nx=28,ny=54;
  for(let j=0;j<=ny;j++){
   let f=(j-21)/33;
   for(let k=0;k<=nx;k++){
    const g=k/nx,off=(g-.5),d=f<0?mix(start,lip,j/21):lip+travel*f+4.454*f;
    const q=e(d,widthAt(Math.max(0.,f),off)+.96*sin(j*.326+phase)+pass*.036,0);
    let Y;
    if(f<0){
     Y=b.h+b.base-.65-2.38*(d/R)**2;
     Y=mix(Y,lipY,ease(17,21,j));
    }else{
     Y=lipY-(lipY+1.75)*f*f+f*(.443+.88*sin(g*14.+f*4.+phase));
     const depth=pass*(.448+f*.48)+.43*sin(phase+g*17.92+f*2.2)+.92*sin(g*7.+.4)*f;
     q.x+=depth*cos(a);q.z+=depth*sin(a)
    }
    q.y=Y+pass*.026;
    pos.push(...q.toArray());st.push(g+.025*pass,j<21?d:lip+f*31.8+pass*7.16);
    ff.push(f,0,0);
    const n=pos.length/3-1;
    if(k*j&&(pass===0||j>=22))idx.push(n-nx-2,n-nx-1,n,n,n-1,n-nx-2)
   }
  }
  const g=geometry(pos,null,idx);g.setAttribute('uv',new T.Float32BufferAttribute(st,2));g.setAttribute('normal',new T.Float32BufferAttribute(ff,3));
  const m=add(new T.Mesh(g,riverMat),groundGroup);m.renderOrder=4+pass
 }
 const target=e(maxDist,0,.16);
 sprayAt(target.x,.163,target.z,width*1.14,a,b)
}
function waterfallIsland(b){
 for(const [a,w] of spillways)cliffStream(b,a,w,b.i+a);
 const {x,z,r}=b,y=b.base+b.h;
 // 环绕泉眼的碎石和湿润的苔藓。
 const g=new T.CircleGeometry(r*.265,96).rotateX(-pi/2);
 const pond=new T.ShaderMaterial({uniforms:{...uniforms,slopeMap:water.material.uniforms.slopeMap},vertexShader:`varying vec3 q;void main(){
  q=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
  fragmentShader:dome+`varying vec3 q;uniform sampler2D slopeMap;
  void main(){
   vec2 slope=(texture2D(slopeMap,.033*q.xz+vec2(.006,-.014)*clk).xy-.5)*.18;
   slope+=(texture2D(slopeMap,.198*q.xz+vec2(-.02,.017)*clk).xy-.5)*.064;
   vec3 V=normalize(cameraPosition-q);
   vec3 R=reflect(-V,normalize(vec3(slope.x,1.,slope.y)));
   vec3 under=mix(vec3(.013,.126,.172),vec3(.003,.056,.112),nightfall);
   gl_FragColor=vec4(mix(under,atmosphere(R),clamp(.64-V.y*.61,.17,.78)),1.);
  }`});
 const spring=add(new T.Mesh(g,pond),groundGroup);spring.position.set(x,y-.784,z);
 for(let i=0;i<55;i++){
  const a=2.39996*i,d=random(.24,.38)*r,s=random(.55,4.12);
  let X=x+cos(a)*d,Z=z+sin(a)*d,Y=top(b,X,Z);
  part('stone',X,Y-.47*s,Z,s,s*.94,s*1.12,color(0x817894).multiplyScalar(random(.60,1.02)),.24,-a,.2);
  if(i%3===0)fern(X+.25,Y,Z-.14,s*1.06,0x83c5ad)
 }
}
function floatingRidge(b){
 const {x,z,r,base}=b;
 for(let i=0;i<88;i++){
  const a=i*2.399963,d=random(.24,.893),R=coastRadius(b,a)*d;
  const depth=1.-d,H=r*random(.105,.195)*(1.+depth*.637);
  const X=x+cos(a)*R,Z=z+sin(a)*R,Y=base-depth*r*(b.type==='falls'?.381:.553);
  const paint=color(0x65596e).lerp(color(0x363548),depth);
  part('rock',X,Y,Z,H*.842,H,H*.578,paint,.268*sin(a),-a,-.476*cos(a))
 }
 for(let i=0;i<126;i++){
  const a=i*2.39996,R=coastRadius(b,a)*1.061,X=x+cos(a)*R,Z=z+sin(a)*R,Y=base+2.;
  if(fromStream(b,X,Z)<4.3)continue;
  const v=random(6,21);
  bush(1,X,Y-2.46,Z,v*.69,v,pi/2-a,color(i%6?0x65b97e:0xa479e6).multiplyScalar(.74),random(-.21,.22));
  if(i%3===0)fern(X,Y,Z,7.09,0x83bb90);
 }
}
