// 流灯镇的莲花灯。绢纸、灯骨、莲瓣和浮座共用一份网格，动画直接采样海浪。
function riverLight(small=false){
 const p=[],c=[],idx=[],fiber=[];
 const at=(x,y,z,t,k)=>{
  p.push(x,y,z);c.push(...t.toArray());fiber.push(k);return p.length/3-1
 };
 const face=(n,m)=>idx.push(n-1-m,n-1,n,n-1-m,n,n-m);
 function spinLayers(rows,n,phase=0){
  rows.forEach(([r,h,t,k],j)=>{
   for(let i=0;i<=n;i++){
    const a=i/n*TAU+phase;
    const col=color(t).multiplyScalar((k?.946+.054*cos(a*24.):.77+.16*cos(2*a)));
    const q=at(r*cos(a),h,r*sin(a),col,k||0);
    if(i*j)face(q,n+1)
   }
  })
 }
 if(small){
  spinLayers([[.053,-.06,0x633034],[.548,.061,0x912427],[.454,.229,0xf89b4a,.611],[.311,.285,0xff7842,.891],[.391,.686,0xffff9a,1.454],[.306,1.044,0xffab43,1.036],[.056,1.192,0x7d3117]],8)
 }else{
 spinLayers([[.025,-.095,0x52273c],[.429,-.078,0x643146],[.56,.021,0x6c3834],[.56,.07,0xffb555],[.53,.121,0x992f27],[.021,.122,0x571230]],20);
 spinLayers([[.213,.114,0xae311c],[.274,.257,0xab4031],[.291,.309,0xfac366],[.302,.354,0xb43422]],24);
 // 中间亮，灯笼两极透出更深的橘红。每隔三褶加一条竹肋。
 spinLayers([[.263,.332,0xff772e,.76],[.339,.441,0xffaa46,1.],[.385,.66,0xfff8a3,1.38],[.375,.838,0xffec8c,1.35],[.339,.964,0xffb343,1.09],[.26,1.056,0xff6736,.84],[.01,1.054,0xffc485,1.23]],36);
 for(let j=0;j<12;j++){
  let a=j*TAU/12;
  [[.271,.335],[.348,.442],[.394,.66],[.385,.838],[.347,.965],[.269,1.055]].forEach(([r,y],k)=>{
   for(let i=0;i<2;i++){
    let s=a+(i?1:-1)*.021;
    const q=at(r*cos(s),y,r*sin(s),color(0x944126),0.);
    if(k*i)face(q,2)
   }
  })
 }
 spinLayers([[.041,1.029,0x822331],[.306,1.049,0xa7372f],[.321,1.081,0xffb453],[.24,1.126,0x871e26],[.045,1.176,0xa44727],[.049,1.227,0xffc861],[.003,1.254,0xffcb55]],20);
 for(let ring=0;ring<2;ring++)for(let j=0;j<9;j++){
  const a=TAU*(j+ring*.5)/9;
  for(let k=0;k<=4;k++)for(let m=0;m<=4;m++){
   const u=k/4,v=m/2-1,r=.119+(.398+.139*ring)*u-.053*v*v;
   const w=(.191+.019*ring)*v*sin(.18+2.91*u);
   const y=.133+.069*(1.-ring)+(.257-.079*ring)*u**2+.099*v*v*sin(pi*u)+.032*sin(2*a)*u;
   const tone=color(ring?0xdc3846:0xff835c).lerp(color(0xffdcab),u*.74-.266*v*v);
   const q=at(r*cos(a)+w*sin(a),y,r*sin(a)-w*cos(a),tone,.54);
   if(k*m)face(q,5)
  }
 }
 }
 const g=geometry(p,c,idx);g.setAttribute('fiber',new T.Float32BufferAttribute(fiber,1));
 return g
}
function driftingLanterns(b){
 const {x,z}=b,lamps=[];
 const rocks=[...batch.cliff||[],...batch.stone||[]].map(([mat])=>{
  const m=mat.elements;
  return [m[12],m[14],1.08*max(hypot(m[0],m[1],m[2]),hypot(m[8],m[9],m[10]))]
 });
 for(let j=0;j<62;j++){
  const a=random(-pi,pi),r=coastRadius(b,a)+random(3.,25.),X=x+cos(a)*r,Z=z+sin(a)*r,s=random(.533,1.056);
  if(abs(X-x)<6&&Z<z||rocks.some(([u,v,w])=>hypot(X-u,Z-v)<w+.63*s)||lamps.some(([u,v])=>hypot(X-u,Z-v)<1.43))continue;
  lamps.push([X,Z,s,a,j%3?0xffd396:0xff7459])
 }
 const mat=new T.ShaderMaterial({
  side:T.DoubleSide,vertexColors:true,uniforms,
  vertexShader:`uniform float clk,nightfall;
   varying vec3 shade;attribute float fiber;varying float dist;
   `+swellCode+`
   void main(){
    vec2 center=instanceMatrix[3].xz;
    float angle=dot(center,vec2(.718,1.376));
    vec2 offset=vec2(.386*cos(clk*.315+angle),.347*sin(clk*.411+angle));
    vec3 wave=waves(center+offset);
    vec3 pos=mat3(instanceMatrix)*position;
    pos.y+=dot(pos.xz,wave.xy)*.752;
    pos.xz-=pos.y*wave.xy*.798;
    pos+=vec3(center.x+offset.x,wave.z*(1.-.19*nightfall)+.043,center.y+offset.y);
    float candle=.922+.068*sin(clk*3.27+angle)+.036*sin(clk*5.74+angle);
    float amount=smoothstep(.63,1.076,fiber);
    shade=color*mix(vec3(1.),instanceColor,amount*.871)*mix(.45-.22*nightfall,candle*1.54+.36*nightfall,smoothstep(.0,1.2,fiber));
    shade+=vec3(.034,.009,.003);
    vec4 eye=viewMatrix*vec4(pos,1.);
    dist=-eye.z;gl_Position=projectionMatrix*eye;
   }`,
   fragmentShader:`uniform float nightfall;varying vec3 shade;varying float dist;
   void main(){
    float mist=smoothstep(132.,517.,dist);
    gl_FragColor=vec4(mix(shade,mix(vec3(.171,.134,.226),vec3(.019,.024,.064),nightfall),mist),1.);
   }`
 });
 const full=riverLight(),far=riverLight(true);
 const mesh=add(new T.InstancedMesh(full,mat,lamps.length),groundGroup);
 const pos=[],hues=[];
 lamps.forEach(([X,Z,s,a,col],k)=>{
  temp.position.set(X,0,Z);temp.rotation.set(0,a,0);temp.scale.setScalar(s);temp.updateMatrix();
  mesh.setMatrixAt(k,temp.matrix);mesh.setColorAt(k,color(col));
  pos.push(X,s*.687,Z);hues.push(1,.39,.079)
 });
 const aureoles=add(points(pos,hues,4.378,glow,false),groundGroup);
 const src=aureoles.geometry.attributes.position;
 animated.push(t=>{
  if(!b.group.visible)return;
  mesh.visible=aureoles.visible=b.distance<483;
  mesh.geometry=b.distance<b.r+73?full:far;
  if(!mesh.visible)return;
  aureoles.material.opacity=.43+.29*night;
  for(let k=0;k<lamps.length;k++){
   const [X,Z,s]=lamps[k],angle=.718*X+1.376*Z;
   src.setXYZ(k,X+.386*cos(t*.315+angle),s*.68+.07*sin(t*1.17+angle),Z+.347*sin(t*.411+angle))
  }
  src.needsUpdate=true
 })
}
