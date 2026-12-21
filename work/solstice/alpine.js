// 真实的雪脊加入地形高度场，飞行碰撞、落雪、林线由同一套山形控制。
const peaks=[[.089,.31,.483,68],[-.241,.246,.365,42],[.37,.253,.342,39],[.476,-.024,.289,24],[-.47,-.15,.248,28],[.112,.47,.446,40]];
function snowRise(u,v){
 let h=0,sum=0;
 for(let i=0;i<peaks.length;i++){
  const [a,b,R,H]=peaks[i],x=u-a,z=v-b;
  const t=Math.atan2(z,x),d=hypot(x,z)/R,k=4.592*i;
  const ridge=1.+.141*cos(3*t+k)+.112*sin(7*t-k+.93*d)+.032*cos(t*19-5.31*d)+.029*sin(36*z+46*x);
  const q=max(0,1.-d*ridge);
  let y=H*q**1.36;
  h=max(h,y);sum+=y
 }
 return h*.9+sum*.1
}
const snowVeil=new T.ShaderMaterial({
 vertexColors:true,side:T.DoubleSide,uniforms:{...uniforms,bedding:{value:groundAtlas}},
 vertexShader:`attribute float occlusion;varying vec3 q;varying vec3 shade;varying vec3 n;
 void main(){
  q=position;n=normal;shade=vec3(1.-occlusion*.44);
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`varying vec3 q;varying vec3 shade;varying vec3 n;
 uniform sampler2D bedding,noiseMap;uniform float nightfall;
 void main(){
  vec3 N=normalize(n);
  vec2 uv=vec2(q.z*.646+q.x,q.y)*.106;
  float g=texture2D(bedding,vec2(.516,.516)+(.5-abs(fract(uv*.5)-.5))*.947).r;
  float f=texture2D(noiseMap,q.xz*.0029+q.y*.0012).r;
  float fleck=texture2D(noiseMap,q.xz*.032).g;
  float rock=1.-smoothstep(.303,.654,N.y+(g-.56)*.37+(f-.5)*.413);
  float gold=max(.0,dot(N,normalize(vec3(.51,.37,-1.))));
  vec3 iced=mix(vec3(.37,.413,.69),vec3(.945,.807,.792),gold);
  vec3 snow=iced*(.91+.139*f+.061*fleck)*mix(.7,1.,smoothstep(2.,41.,q.y));
  vec3 crag=vec3(.244,.246,.328)*(.49+g*1.26);
  vec3 outCol=mix(snow,crag,rock)*shade;
  outCol*=mix(vec3(1.),vec3(.116,.209,.43),nightfall);
  float fog=1.-exp(-pow(.00191*length(cameraPosition-q),2.));
  outCol=mix(outCol,mix(vec3(.29,.26,.393),vec3(.014,.031,.106),nightfall),fog);
  gl_FragColor=vec4(outCol,1.);
 }`
});
function snowyForest(b){
 const {x,z,r}=b;
 for(let [a,d,S,turn] of [[13,-33,1.54,.44],[-22,-26,1.1,-.198],[-32,-19,.964,.15]]){
  cottage(x+a,top(b,x+a,z+d),z+d,S,turn,true)
 }
 for(let j=0;j<291;j++){
  const a=j*2.39996,d=r*random(.247,.761),X=x+cos(a)*d,Z=z+sin(a)*d,Y=top(b,X,Z);
  if(Y>49||Y<12||abs(X-x)<16&&Z<z||hypot(X-x-9,Z-z+24)<11)continue;
  if(Y>29&&j%4){
   const size=random(1.23,5.78);
   part('stone',X,Y-size*.68,Z,size*1.26,size*1.19,size,color(0xb2c3df).multiplyScalar(random(.59,1.27)),.31,-a,.468);
  }else fir(X,Y-.76,Z,random(4.16,11.28),true)
 }
 const pos=[],col=[];
 for(let j=0;j<1160;j++){
  const a=j*2.39996,d=r*sqrt(random());
  pos.push(x+cos(a)*d,random(1.,71.),z+sin(a)*d);col.push(.93,.96,1.)
 }
 const dust=add(points(pos,col,.411,glow,false),detail);
 dust.material.onBeforeCompile=s=>{
  s.uniforms.t=uniforms.clk;
  s.vertexShader='uniform float t;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    vec3 transformed=position;
    transformed.x+=sin(t*.52+position.y*.66);
    transformed.z+=sin(t*.81+position.x);
    transformed.y=mod(position.y-t*1.68,70.)+8.;
  `)
 };
 dust.material.opacity=.83
}
// 按实际折面改变水晶的天光与内含物。芯部偏蓝，棱边为透光的浅金与淡紫。
function gemstoneGeometry(){
 const pts=[],idx=[],uv=[];
 const tip=V(.192,1,-.077);
 for(let i=0;i<6;i++){
  const a=i*TAU/6,b=(i+1)*TAU/6;
  const pt=(t,f)=>V(cos(t)*(.67+.38*f),f,sin(t)*(.67+.38*f));
  const y=t=>.773+.051*sin(t*2.+.16);
  const poly=[pt(a,0),pt(b,0),pt(b,y(b)),pt(a,y(a)),pt(a,y(a)),pt(b,y(b)),tip];
  const k=pts.length/3;
  for(let j=0;j<poly.length;j++){
   const p=poly[j];pts.push(...p.toArray());uv.push([0,1,1,0,0,1,.5][j],p.y)
  }
  idx.push(k,k+3,k+2,k,k+2,k+1,k+4,k+6,k+5)
 }
 const g=geometry(pts,null,idx);
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g
}
const quartzMat=new T.ShaderMaterial({
 uniforms,side:T.DoubleSide,
 vertexShader:`varying vec3 tint,norm,q;varying vec2 pane;
 void main(){
  mat3 m=mat3(instanceMatrix);
  vec3 d=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
  norm=normalize(m*(normal/d));
  q=(instanceMatrix*vec4(position,1.)).xyz;
  tint=instanceColor;pane=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
 }`,fragmentShader:dome+`varying vec3 tint,norm,q;varying vec2 pane;
 void main(){
  vec3 V=normalize(cameraPosition-q),N=normalize(norm);
  vec3 R=reflect(-V,N);
  vec3 sky=atmosphere(normalize(vec3(R.x,.06+.49*abs(R.y),R.z)));
  float glancing=pow(1.-abs(dot(N,V)),3.);
  float shines=pow(max(0.,dot(R,mix(solar,moon,nightfall))),37.);
  float bands=smoothstep(.44,.93,rough(vec2(pane.x*.99+q.y*.16,pane.y*9.+N.x*.718)));
  float rim=1.-smoothstep(.0,.044,min(pane.x,1.-pane.x));
  float base=sin(pane.y*3.14159);
  float facets=.5+.5*N.x*.74+.41*N.z;
  vec3 glass=tint*(.086+.47*facets+.241*bands)*(.623+.417*base);
  glass+=vec3(.123,.168,.192)*pow(pane.y,3.)+tint*(.111+.207*nightfall)*(.79+.182*sin(clk*1.39+q.y*.3));
  glass+=vec3(.81,.973,1.)*(rim*.271+.069*bands+shines*.521);
  glass=mix(glass,sky,.119+.34*glancing);
  float mist=1.-exp(-pow(length(cameraPosition-q)*.00189,2.));
  gl_FragColor=vec4(mix(glass,mix(vec3(.29,.26,.393),vec3(.014,.031,.106),nightfall),mist),1.);
 }`
});
addForm('crystal',gemstoneGeometry(),quartzMat);
function crystals(b){
 let {x,z,r,h}=b;
 for(let k=0;k<11;k++){
  const a=k*2.39,d=k?random(.243,.59)*r:0,X=x+cos(a)*d,Z=z+sin(a)*d;
  const scale=k===0?1:k===1?.87:random(.247,.602);
  const lifts=k===0?19:10;
  for(let i=0;i<lifts;i++){
   let phi=2.4*i,f=i/lifts,L=i?6.1*sqrt(i)*scale:0;
   let X1=X+L*cos(phi),Z1=Z+L*sin(phi);
   const height=scale*(1.-f*.74)*random(31.,52.),radius=height*random(.091,.179),Y=top(b,X1,Z1);
   if(Y<b.base+1.)continue;
   const lean=.038+f*.86;
   const c=color(pick([0x63e0fc,0x69c3fd,0xa994fe,0x589eee,0xa9f6f7,0xc8a7ff])).multiplyScalar(.93+.21*cos(phi));
   part('crystal',X1,Y-height*.139,Z1,radius,height,radius,c,lean*sin(phi),random(0,1.13),-lean*cos(phi));
   if(i%3===0)part('rock',X1,Y-.23*radius,Z1,radius*1.66,radius*1.41,radius*1.33,0x797896,.141,phi,-.127);
   if(i<3&&k<5)haloLight(detail,X1,Y+height*.463,Z1,height*.751,0x57ddff,.383)
  }
 }
 for(let i=0;i<67;i++){
  const a=i*2.4,d=r*random(.56,.88),X=x+cos(a)*d,Z=z+sin(a)*d,Y=top(b,X,Z),s=random(2.21,7.43);
  if(Y<.3)continue;
  part('crystal',X,Y-s*.27,Z,s*.158,s,s*.158,i%2?0x73cef5:0xcfa3ff,.32*sin(a),a,.487*cos(a))
 }
}
