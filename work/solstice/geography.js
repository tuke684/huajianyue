
// 轮廓由角向谐波塑形，海床、植被、镜头避让共用同一高度函数。
const islands=sites.slice();
seed=721745;
for(let attempts=0;islands.length<160&&attempts<2500;attempts++){
 const x=random(-1140,1140),z=random(-1140,1140),r=random(9,44);
 if(hypot(x,z)<134||islands.some(b=>hypot(x-b.x,z-b.z)<(r+b.r)*1.21+26))continue;
 if(z<0&&z>-520&&abs(x+.427*z)<46+r)continue;
 islands.push({x,z,r,h:random(.12,.61)*r,type:'wild',hue:pick([0x508574,0x609c98,0x658778,0x669478]),base:0,i:islands.length});
}
// 在画面两侧保留树木茂盛的低岛，中心给阳光和水面留出空间。
for(const b of islands){
 b.turn=b.i*2.916;
 b.strength=b.type==='wild'?1.18:b.i===0?.44:b.base?.62:.91;
 b.gentle=b.type==='sakura'||b.type==='lotus'||b.type==='ring'||b.type==='mill';
 b.bare=b.type==='wild'&&b.i%7===1;
 b.chill=b.type==='snow'||(b.type==='wild'&&b.z<-515&&b.x>130);
 b.gold=b.type==='mill'||b.type==='ruins'||b.type==='pagoda';
}
const spillways=[[-1.638,17.8],[-.935,8.7],[-2.21,9.24],[.22,13.89],[1.075,11.52],[2.341,14.63]];
function fromStream(b,X,Z){
 if(b.type!=='falls')return 990;
 let u=X-b.x,v=Z-b.z,dist=hypot(u,v),edge=dist-b.r*.241;
 for(let [a,w] of spillways)if(u*cos(a)+v*sin(a)>0)edge=min(edge,abs(-u*sin(a)+v*cos(a))-w*.596);
 return edge
}
function coastRadius(b,a){
 const k=b.turn;
 const base=1+b.strength*(.125*cos(2*a+k)+.098*sin(3*a-2*k)+.063*cos(5*a+k*.9)+.053*sin(8*a+1.62*k)+.024*cos(14*a+3*k)+.018*sin(21*a+k));
 if(!b.i)return b.r*mix(base,.996,.96*ease(.44,.87,-sin(a)));
 return b.r*base
}
function localTop(b,a,d,u,v){
 let R=b.r;
 const k=b.turn,wrinkle=sin(11.6*u+9.41*v+k)*cos(v*9.2-u*4.2)+.53*sin(20*v+5*u+k*1.71)+.26*sin(42*u-19*v+k);
 const A=.5+.5*sin(4*a+k);
 if(b.type==='wild'){
  const h=b.h*(.87+.27*sin(3.15*u+k)*cos(4.11*v)+.099*wrinkle+sin(a*6+k)*d*.19);
  return h*(1.-Math.pow(d,1.32+1.81*A))+.127*sin(22*d+wrinkle)*ease(0,.24,1-d)
 }
 if(!b.i)return b.h*(1-d**3.45)+wrinkle*.091*ease(.08,.32,1-d);
 const path=1-ease(.22,.93,abs(u)*3.65);
 const winding=clamp(.076+.13*(1.-path)+.057*sin(k),.07,.23);
 const roughness=ease(.21,.61,d)*ease(1,.72,d);
 const ridge=(wrinkle*.053+sin(a*3.+k+.46*d)*winding+.125)*roughness;
 let H=b.h*(1.-d**(b.gentle?2.81:3.73)+ridge)+wrinkle*.13*ease(.97,.6,d);
 if(b.type==='snow')H+=snowRise(u,v)*ease(1.,.73,d);
 if(b.type==='arch'||b.type==='ruins'){
  H+=ease(.32,.60,abs(u))*ease(1.,.67,d)*R*(.177+.06*wrinkle+.09*A);
 }
 if(b.base>0)H=b.h*(1.-d**5.38)+ridge*R*.29;
 if(b.type==='falls'){
  const bank=fromStream(b,b.x+u*R,b.z+v*R);
  const stream=b.h-1.1-2.48*d*d;
  let land=b.h+wrinkle*.77+.11*R*(cos(a*5.+k)*.5+.5)*ease(.43,.62,d);
  H=mix(stream,land,ease(-.85,5.83,bank));
  H=H*(1.-ease(.904,1.,d))
 }
 if(b.type==='rainbow'||b.type==='lotus')H=mix(H,-1.63,ease(-5.416,1.422,runnel(b,u*R,v*R)));
 return H
}
function top(b,x,z){
 let X=x-b.x,Z=z-b.z,a=Math.atan2(Z,X),r=coastRadius(b,a);
 return b.base+localTop(b,a,hypot(X,Z)/r,X/b.r,Z/b.r)
}
function ground(x,z){
 let y=0;
 for(const b of islands){
  if(abs(b.x-x)>b.r*1.54||abs(b.z-z)>b.r*1.54)continue;
  const a=Math.atan2(z-b.z,x-b.x),r=coastRadius(b,a),d=hypot(x-b.x,z-b.z);
  if(d>r)continue;
  y=max(y,b.base+localTop(b,a,d/r,(x-b.x)/b.r,(z-b.z)/b.r))
 }
 return y
}
function footpath(b,x,z){
 const u=x-b.x,v=z-b.z;
 if(b.type==='wild')return 1e3;
 if(!b.i)return abs(u-10-1.69*sin(v*.41)+.08*v)*1.29;
 const path=abs(u-3.6*sin(v*.115+b.i));
 return min(path,abs(hypot(u,v)-b.r*.46)*1.6)
}
function terrain(b){
 const {x,z,r,h,type,hue}=b,home=!b.i,wild=type==='wild',snow=b.chill;
 const seg=b.type==='snow'?192:home?176:wild?62:132,N=b.type==='snow'?87:home?39:wild?16:36,under=b.base?6:1;
 const p=[],c=[],idx=[];
 const meadowBase=color(snow?0xd6e6f3:b.gold?0xb3984d:b.bare?0x686457:home?0x436d57:0x567249);
 const dirtBase=color(snow?0x989fbc:0xbe9b78),stone=color(0x5e6171),beach=color(0xd3b999);
 for(let j=0;j<=N+under;j++)for(let i=0;i<=seg;i++){
  const a=i*TAU/seg,k=b.turn;
  let d=j/N;if(j>N)d=b.base?[.941,.847,.624,.389,.16,0.][j-N-1]:1.066;
  const rad=coastRadius(b,a)*d;
  let X=x+cos(a)*rad,Z=z+sin(a)*rad;
  let Y=b.base+localTop(b,a,d,(X-x)/r,(Z-z)/r);
  const mottled=cos(X*.23+Z*.117)*sin(Z*.19-X*.071)+.63*cos(.59*X+.4*Z)+.49*sin(X*2.83+Z*4.36);
  let tint=meadowBase.clone().multiplyScalar(.67+.171*mottled+.12*cos(a*5+k)*d);
  if(!wild&&!home&&!snow&&!b.base)tint.lerp(dirtBase,(1-ease(.95,2.36,footpath(b,X,Z)+mottled*.19))*.71*(1-ease(.52,.87,d)));
  if(d>.8){
   const rockBlend=b.base?1.:ease(.37,.69,sin(a*4+k)+.13*mottled);
   tint.lerp(beach.clone().lerp(stone,rockBlend),ease(.823,.998,d+.033*mottled))
  }
  if(j>N){
   const step=(j-N)/under;
   if(b.base)Y=b.base-(.077+step*(b.type==='falls'?.34:.48))*r+(1.-step)*mottled*2.94;
   else Y=-max(1.45,h*.33);
   tint.copy(stone).multiplyScalar(.56+.086*mottled)
  }
  if(home)tint.multiplyScalar(.92-.54*Math.exp(-((X+6)**2+(Z+5)**2)/17));
  p.push(X,Y,Z);c.push(...tint.toArray());
  const q=j*(seg+1)+i;
  if(i*j)idx.push(q-seg-2,q,q-1,q-seg-2,q-seg-1,q)
 }
 const g=geometry(p,c,idx);g.computeVertexNormals();
 const faceMat=b.type==='snow'?snowVeil:earthMat;
 const earth=add(new T.Mesh(g,faceMat),groundGroup);earth.receiveShadow=true;earth.castShadow=b.base>0;
 b.lod.push([earth,g,b.type==='snow'?null:simpleEarth(g,seg,N,under,wild?2:3),faceMat,b.type==='snow'?null:farEarth]);
 // 层理岩石簇、砂砾岸与岩脚。
 const clusters=b.base?59:wild?11:21;
 for(let i=0;i<clusters;i++){
  let a=TAU*i/clusters+random(-.066,.066),height=random(.55,1.62);
  if(home&&sin(a)<-.55&&cos(a)>.08)continue;
  if(!b.base&&i%4===2)continue;
  const R=coastRadius(b,a),size=clamp(r*(b.base?.081:.083)*height,.54,14);
  for(let j=0;j<(wild?3:b.base?5:7);j++){
   const f=j===0?0:random(-.126,.126),zeta=a+f;
   const offset=j===0?.97:random(.842,1.067),D=offset*coastRadius(b,zeta),X=x+cos(zeta)*D,Z=z+sin(zeta)*D;
   let S=size*(j===0?1:random(.137,.691));
   if(b.type==='rainbow'&&abs(X-x)<17.381)continue;
   if(b.type==='falls'&&fromStream(b,X,Z)<S*1.55+1.29)continue;
   let yy=top(b,X,Z)-.41*S;
   if(b.base)yy=b.base+random(-.084,.036)*r;
   const elevation=b.base?random(.072,.176)*r:S*random(.55,1.67);
   if(j&&offset>1&&!b.base)yy=-.55*S;
   part(!b.base&&S>1.65?'cliff':'stone',X,yy,Z,S*random(.72,1.24),elevation,S*1.21,color(snow?0xc8d9e4:0x85808a).multiplyScalar(random(.58,1.06)),random(-.4,.4),-zeta,random(-.36,.25))
  }
 }
 // 密植林沿海湾分布，让山脊、树梢和天际线有不同的轮廓。
 const density=wild?clamp(Math.round(r*1.9),17,81):home?38:b.chill?178:107;
 for(let i=0;i<density;i++){
  const a=i*2.399963,k=wild?sqrt(random())*.974:random(.52,.948),D=coastRadius(b,a)*k;
  const X=x+cos(a)*D,Z=z+sin(a)*D,Y=top(b,X,Z);
  if(fromStream(b,X,Z)<4)continue;
  if(home&&Z<10&&X>-22||b.bare&&k>.39||!wild&&abs(X-x)<r*.285&&Z<z)continue;
  if(!wild&&!b.base&&D<.42*r&&i%3)continue;
  if(Y<b.base+.14||cos(4*a+b.turn)+sin(8*a-b.turn)<-1.17)continue;
  const size=(wild?r*.225:clamp(r*.143,4.3,12))*random(.41,1.36)+1.64;
  if(!wild&&!snow&&i%6===0)tree(X,Y,Z,size*1.19,hue);
  else if(i%3===0&&!snow)tree(X,Y,Z,size,0x94bd77,false,true);
  else fir(X,Y,Z,size*1.4,snow)
 }
}
