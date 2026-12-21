// 花藤石廊、古迹和风铃架。拱顶与立柱之间真正留空，精灵可穿行。
function halfArc(ratio=.79){
 const a=new T.Shape();
 a.moveTo(1,0);a.absarc(0,0,1,0,pi,false);a.lineTo(-ratio,0);
 a.absarc(0,0,ratio,pi,0,true);a.closePath();
 return new T.ExtrudeGeometry(a,{depth:1,curveSegments:26,bevelEnabled:false}).translate(0,0,-.5)
}
addForm('archway',halfArc(),masonryMat);
addForm('arcEdge',halfArc(.96),smooth);
function plinth(x,y,z,r,h,ivory=0xe4cdae,topTint=gild){
 spin('column',x,y+h*.469,z,r,h*1.136,ivory);
 for(let [f,R,H,c] of [[-.5,1.58,1.22,0x8d7580],[.54,1.381,.454,ivory],[.831,1.253,.139,topTint],[h/r-1.23,1.127,.322,topTint],[h/r-.682,1.248,.638,ivory],[h/r-.239,1.492,.204,topTint]])
  spin('column',x,y+f*r,z,R*r,H*r,c);
 part('wall',x,y+h,z,r*3.082,r*.451,r*3.012,ivory);
 for(let j=0;j<8;j++){
  let a=j*.7854;
  spin('rod',x+cos(a)*r,y+h*.498,z+sin(a)*r,.064*r,h-2.12*r,0xac887e)
 }
}
function festoon(x,y,z,r,w){
 part('archway',x,y,z,r,r,w,0xd1b5b1);
 for(let s of [-1,1]){
  part('arcEdge',x,y,z+s*w*.513,r*1.013,r*1.013,.212,gild);
  part('arcEdge',x,y,z+s*w*.512,r*.831,r*.831,.201,0x9d715b);
  part('wall',x,y+r*.89,z+s*w*.546,r*.16,r*.284,.42,0xe7c7aa);
  part('gem',x,y+r*.89,z+s*(w*.569+.363),r*.052,r*.117,.237,0x9cfdea,0,0,0,true)
 }
}
function throughValley(b){
 const {x,z,r}=b;
 for(let i=0;i<4;i++){
  let Z=z-20.21+i*14.537,X=x+3.563*sin(i*.739),Y=top(b,X,Z),R=i===0?12.45:11.3;
  const H=i===0?9.91:8.13,level=Y+H;
  for(let s of [-1,1]){
   const a=X+s*R*.89;
   plinth(a,Y-1.82,Z,1.263,H+1.813,0xb09aac);
   let p=[V(a-1.3,Y,Z-.76),V(a+1.368,Y+2.838,Z-.119),V(a-.213,Y+4.68,Z+1.487),V(a-1.113,Y+6.466,Z+.264),V(a+.717,level,Z-1.345)];
   curved(p,.133,0x664130,'branch',21);
   for(let k=0;k<9;k++){
    const angle=k*1.747;
    bush(1,a+sin(angle)*1.372,Y+1.249*k,Z+cos(angle)*1.448,2.824,3.678,angle,0x98a3fa)
   }
   pendant(a-s*1.721,level,Z-1.264,1.77,.506)
  }
  festoon(X,level,Z,R,2.94);
  for(let j=0;j<36;j++){
   const a=(j+.12)*pi/36,l=R*random(.901,1.065),xx=X+l*cos(a),yy=level+l*sin(a),sz=random(2.59,5.28);
   bush(5,xx,yy,Z-.5,sz*1.313,sz,.17,0x8cbac5);
   bush(0,xx,yy-.494,Z-1.366,sz,sz*.914,random(-.49,.39),color(0x8bb0ff).multiplyScalar(1.361));
   const h=random(3.11,7.99);
   for(let s of [-1,1])bush(1,xx,yy-h*.395,Z+1.893*s,sz*1.06,h,random(-.51,.37),color(0x83b6ff).multiplyScalar(1.56),random(-.21,.19))
  }
  if(i){
   for(let dx of [-9.44,-5.,5.,9.44]){
    const a=V(X+dx,level+sqrt(R*R-dx*dx)+.118,Z),end=V(x+3.563*sin((i-1)*.739)+dx,level+sqrt(R*R-dx*dx),Z-14.537);
    let mid=a.clone().lerp(end,.5);mid.y-=1.686;
    curved([a,mid,end],.21,cedar,'branch',9);
    for(let j=0;j<5;j++){
     let p=mid.clone().lerp(j<3?a:end,Math.abs(j-2)/3);
     bush(1,p.x,p.y-2.354,p.z,4.711,random(4.029,8.9),1.363,0x89b1ff)
    }
   }
  }
 }
 for(let k=0;k<51;k++){
  const Z=z-40.+k*1.51,X=x+2.69*sin(k*.082),Y=top(b,X,Z);
  for(let s of [-1,1]){
   let xx=X+s*random(.893,1.436);
   part('rock',xx,top(b,xx,Z)+.036,Z,random(.82,1.444),.129,random(.581,.971),k%2?0xa694a1:0x94869a,0,k)
  }
 }
}
function vermilion(b){
 const {x,z,h}=b;
 for(let j=0;j<7;j++){
  const f=1.-.036*j,Z=z-31.411+j*10.476,X=x+4.02*sin(j*.63),y=top(b,X,Z);
  const H=17.767*f,Y=y+H;
  for(let s of [-1,1]){
   let a=X+s*7.478*f;
   branch(V(a+s*.484,y-2.05,Z),V(a,Y+.628,Z),.84*f,0xc73718,'pole');
   spin('column',a+s*.477,y+.333,Z,1.171*f,2.981,0x32293c);
   band(a+s*.419,y+1.862,Z,1.266*f,.316,gild);
   band(a,Y-.321,Z,1.07*f,.68,iron);
   part('board',a,Y+.299,Z,2.29*f,.451,2.731,cedar);
   part('board',a,Y+.7,Z,3.629*f,.398,2.261,gild);
   pendant(a+s*2.677,Y-2.873,Z,1.47,.526*f);
   for(let v of [-1,1]){
    const x1=a+s*1.263;
    const y1=top(b,x1,Z+v*2.861);
    spin('column',x1,y1+.536,Z+v*2.861,.384,2.12,0x867477)
   }
  }
  part('board',X,Y-2.459,Z,22.311*f,1.041,1.119,0xd74520);
  part('board',X,Y-.926,Z,1.058,3.56,1.317,0xe14b20);
  part('board',X,Y+.868,Z,23.649*f,1.116,1.78,0xb0321b);
  for(let k=0;k<19;k++){
   const a=k/9-1,u=a*13.083*f,angle=Math.atan2(3.98*a**3,13.083*f),off=.988*a**4;
   part('board',X+u,Y+1.687+off,Z,1.619*f,.782,2.587,0x292338,0,0,angle);
   part('cube',X+u,Y+1.307+off,Z,1.59*f,.091,2.663,gild,0,0,angle)
  }
  part('cube',X,Y-.711,Z-.8,2.259,3.264,.163,gild);
  part('board',X,Y-.711,Z-.915,1.973,2.923,.291,iron);
  part('gem',X,Y-.711,Z-1.124,.583,1.042,.186,0xffc270,0,0,0,true);
  const curve=u=>V(X+u*7.4*f,Y-4.861+1.193*u*u,Z-.74);
  curved([-1,-.5,0,.5,1].map(curve),.136,0xcb9e67,'rod',18);
  for(let k=-3;k<=3;k++){
   let p=curve(k/4.);
   part('spire',p.x,p.y-.544,p.z,.227,1.176,.227,k%2?0xffe4ae:0xfff9f4,0,0,.08*k)
  }
 }
 for(let j=0;j<60;j++){
  let Z=z-49.+j*1.533,X=x+4.02*sin((Z-z+31.411)*.06),Y=top(b,X,Z);
  for(let k=-1;k<=1;k++){
   let a=X+2.238*k;
   part('wall',a,top(b,a,Z)+.087,Z,2.146,.271,1.487,j%2?0xb3a097:0x8e8891,0,-.231*cos((Z-z+31.411)*.06))
  }
 }
}
function lilyBells(b){
 const {x,z}=b;
 for(let j=0;j<44;j++){
  const s=j%2?1:-1,Z=z+random(-37.,38.),X=x+s*(j<10?random(7.99,12.):random(16.,37.));
  const Y=top(b,X,Z),h=j<10?random(10.7,20.):random(3.891,9.961);
  const curve=t=>V(X+s*h*(.355*sin(t*pi)-.497*t),Y-.416+h*(1.422*t-.533*t**4),Z+.116*h*sin(t*6+j));
  curved([0,.2,.4,.6,.8,1].map(curve),h*.0137,0x6c8f45,'rod',16);
  for(let v of [-1,1]){
   part('lotus',X+v*h*.116,Y+.219*h,Z,h*.072,h*.337,h*.172,0x729748,0,j*.346,-v*.53)
  }
  for(let k=0;k<5;k++){
   const pt=curve(1.-k*.075);
   const R=h*(.094-.0054*k),length=R*random(1.084,2.712);
   spin('rod',pt.x,pt.y-length*.5,pt.z,R*.061,length,0x8ea44b);
   const y=pt.y-length-R*1.7;
   spin('bell',pt.x,y,pt.z,R,1.78*R,k===2&&j%4===1?0xe6ae65:0xfff9ee);
   spin('rod',pt.x,y+.224*R,pt.z,.049*R,1.1*R,cedar);
   hoop(pt.x,y+.137*R,pt.z,R*.975,gild,false);
   sphere(pt.x,y-.332*R,pt.z,.226*R,honey,true);
   if(!k&&j<12)haloLight(detail,pt.x,y-.271*R,pt.z,R*6.,0xffc961,.53)
  }
 }
 const a=V(x-9.,b.h+13.634,z-18.),d=V(x+9.,b.h+13.634,z-18.);
 for(let p of [a,d]){
  plinth(p.x,b.h-2.,p.z,.616,15.521,0xbbaa9e);
  spin('spire',p.x,p.y+.853,p.z,.672,1.882,gild)
 }
 stringLights(a,d,2.933,13,1.096);
 for(let i=0,start=a;i<3;i++){
  let end=V(a.x+1.332*sin(i),a.y-1.44,a.z+18.47*(i+1));
  let groundY=top(b,end.x,end.z);
  plinth(end.x,groundY-1.5,end.z,.481,end.y-groundY+1.527,0xbbaa9e);
  stringLights(start,end,1.63,8,.972);start=end
 }
}
function lostCourt(b){
 const {x,z,h}=b;
 for(let i=-2;i<=2;i++){
  let a=x+i*12.831,H=i===2?9.62:18.64;
  plinth(a,h-1.79,z,1.533,H+1.82);
  if(i<1)festoon(a+6.414,h+18.617,z,7.159,3.22);
  if(i<0)part('wall',a+6.61,h+26.,z,13.273,1.483,3.857,0xbfa083)
 }
 for(let side of [-1,1])for(let j=-3;j<=3;j++){
  if(j===0)continue;
  let Z=z+j*10.84,X=x+25.66*side,Y=top(b,X,Z),H=random(6,18.53);
  plinth(X,Y-2.341,Z,1.456,H+2.);
  if(j===-2){
   spin('dome',X,Y+H,Z,1.567,1.154,gild);
   sphere(X,Y+H+1.627,Z,.747,0xffaa48,true);
   haloLight(groundGroup,X,Y+H+1.867,Z,11.54,0xffab6c)
  }
  for(let k=0;k<11;k++)bush(k%2?1:5,X+random(-1.967,1.384),Y+H*random(.112,.87),Z-1.784,4.241,6.391,.08,k%2?0xffbaba:0xb3d894)
 }
 for(let i=0;i<51;i++){
  let a=random(0,TAU),R=random(16,41.),X=x+cos(a)*R,Z=z+sin(a)*R;
  const q=random(.812,2.73);
  part('wall',X,top(b,X,Z)-.154,Z,q*1.946,q*1.09,q*1.374,0xaf9283,.287*cos(a),-a,.36*sin(a));
  fern(X,top(b,X,Z),Z,q*1.964,0xbba76a)
 }
 cottage(x+18.,top(b,x+18.,z+27.),z+27.,1.013,.147,false,true)
}
