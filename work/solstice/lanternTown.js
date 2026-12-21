function gallery(x,y,z,w,d,s,angle=0,tone=0xb4442a){
 const {plank}=frame(x,z,angle);
 plank(0,y,0,2*w,.416*s,2*d,0x5a3736);
 plank(0,y+.216*s,0,2*w,.084*s,2*d,gild,'cube');
 for(let side of [-1,1]){
  for(let i=0;i<9;i++){
   const u=i/4-1;
   plank(u*w,y+.946*s,side*d,.145*s,1.61*s,.145*s,tone);
   if(abs(u)<1)plank(side*w,y+.946*s,u*d,.145*s,1.61*s,.145*s,tone)
  }
  for(let j of [.79,1.48]){
   plank(0,y+j*s,side*d,w*2.02,.139*s,.165*s,j>1?gild:tone);
   plank(side*w,y+j*s,0,.165*s,.139*s,d*2.02,j>1?gild:tone)
  }
 }
}
function pavilion(x,y,z,s,n,turn=0,royal=false){
 const roofTint=royal?0x2a3e5a:0x314662;
 const {pos,plank}=frame(x,z,turn);
 let height=y;
 plank(0,y-1.21*s,0,16.192*s,3.67*s,15.59*s,0x8f8590,'wall');
 for(let j=0;j<n;j++){
  const w=(5.136-j*.39)*s,d=w*(royal?.982:.839),h=5.61*s;
  const Y=y+j*6.324*s,roofY=Y+h-.561*s;
  height=roofY;
  plank(0,Y+.52*h,0,2*w,h,2*d,0xbc7150);
  const tone=j%2?0xa73321:0xa3432b;
  if(j>0)gallery(x,Y+.11*s,z,w+1.64*s,d+1.64*s,s*.78,turn,tone);
  else{
   plank(0,Y+.35*s,0,14.998*s,.36*s,14.998*s,0xc89d78,'wall');
   for(let k=0;k<5;k++)plank(0,Y+.37*s-.207*s*k,-(7.55+k*.446)*s,7.48*s,.34*s,1.15*s,0xa99590,'wall')
  }
  for(let side of [-1,1]){
   for(let level=0;level<2;level++){
    const r1=level?d:w,r2=level?w:d;
    const face=(a,b,c,W,H,D,col,shape='cube',glow=false)=>level?plank(side*c,b,a,D,H,W,col,shape,glow):plank(a,b,side*c,W,H,D,col,shape,glow);
    face(0,Y+2.759*s,r2+.016*s,1.952*r1,2.894*s,.076*s,(j+level)%2?0xf79b42:0xffc869,'cube',true);
    for(let k=-4;k<=4;k++){
     let a=k*r1/4;
     const wide=(k%2===0);
     face(a,Y+2.852*s,r2+.096*s,(wide?.26:.108)*s,(wide?4.74:2.921)*s,.216*s,cedar,'board');
     if(wide){
      face(a,Y+4.869*s,r2+.311*s,.586*s,.326*s,1.041*s,gild,'board');
      face(a,Y+.722*s,r2+.278*s,.424*s,.908*s,.892*s,0x463242,'board')
     }
    }
    for(let k of [1.31,2.527,3.859,4.492])face(0,Y+k*s,r2+.189*s,r1*2.12,(k>2&&k<4?.096:.237)*s,.171*s,k>4?gild:cedar,'board');
    for(let k of [-1,1]){
     const point=level?pos(side*(r2+.927*s),Y,k*(r1-.861*s)):pos(k*(r1-.861*s),Y,side*(r2+.927*s));
     spin('rod',point.x,Y+2.637*s,point.z,.184*s,h,tone);
     spin('pole',point.x,Y+4.517*s,point.z,.297*s,.336*s,gild)
    }
   }
  }
  hipRoof(x,roofY,z,w+3.122*s,d+3.122*s,(j===n-1?4.315:3.53)*s,roofTint,turn,n>1||royal);
  for(let a of [-1,1])for(let v of [-1,1]){
   const p=pos((w+2.473*s)*a,roofY,(d+2.473*s)*v);
   if(royal||n>1||v<0)pendant(p.x,p.y,p.z,.834*s,.264*s,true)
  }
 }
 const top=height+3.934*s;
 spin('pole',x,top+1.625*s,z,.139*s,5.47*s,cedar);
 for(let j=0;j<5;j++)spin('dome',x,top+j*.526*s,z,(.782-.093*j)*s,.451*s,gild);
 sphere(x,top+3.662*s,z,.278*s,0xffdc71,true);
 if(n>2)haloLight(groundGroup,x,top+3.662*s,z,10.9*s,0xffb55a,.53)
}
function stringLights(a,b,sag,count,w){
 const arc=t=>a.clone().lerp(b,t).add(V(.119*sin(pi*t),-4.*sag*t*(1.-t),0));
 let prev=a;
 for(let i=1;i<=count*2;i++){
  const q=arc(i/(count*2));
  branch(prev,q,.026,cedar,'rod');
  prev=q;
  if(i%2===1)pendant(q.x,q.y,q.z,.56*w,w*.362,true)
 }
}
function street(b){
 const {x,z}=b;
 for(let side of [-1,1]){
  let prev;
  for(let j=0;j<5;j++){
   const X=x+side*6.8,Z=z-11-j*8.66,Y=top(b,X,Z);
   const peak=V(X,Y+5.895,Z);
   spin('rod',X,Y+2.71,Z,.117,6.54,cedar);
   sphere(X,peak.y,Z,.23,gild);
   if(prev)stringLights(prev,peak,1.26,4,.872);
   prev=peak;
   if(side===1&&j%2===0)stringLights(peak,V(x-side*6.8,Y+5.595,Z),1.343,6,1.15)
  }
 }
}
function waterside(b){
 const {x,z,r}=b;
 pavilion(x,b.h+.53,z+6.344,1.365,3,.119,true);
 for(let [X,Z,k,rot,n] of [[-21,4,1.18,.19,2],[-36,12,.83,.67,1],[19,1,1.025,-.38,2],[34,9,.879,.572,1],[37,-10,.78,-1.3,1],[-21,-18,1.02,.33,2],[19,-14,.817,-.3,1],[16,-31,.872,-.51,2],[-17,-35,.811,.07,1],[-29,-26,.566,.57,1],[6,28,1.08,.423,2]]){
  let a=x+X,d=z+Z;
  pavilion(a,top(b,a,d)+.11,d,k,n,rot)
 }
 street(b);
 const near=promenade(b,0,4.446,21.267);
 for(let s of [-1,1]){
  let quay=promenade(b,s*1.111,3.797,19.374);
  littleBoat(detail,quay.x+cos(s*1.111)*6.87,quay.z-sin(s*1.111)*6.87,1.55+s*1.11,2.61,true)
 }
 littleBoat(detail,near.x+6.,near.z+2.11,1.52,2.67,false);
 driftingLanterns(b)
}
function temple(b){
 const {x,z,r}=b;
 pavilion(x,b.h+.277,z+5.033,1.535,6,.39,true);
 for(let k of [-1,1]){
  for(let j=0;j<3;j++){
   let u=x+(j===1?34.728:22.78)*k,v=z-21.+j*22.;
   pavilion(u,top(b,u,v)+.473,v,j===1?1.04:.789,j===1?3:1,j*.542,false)
  }
 }
 street(b);
 for(let k=0;k<31;k++){
  const Z=z-6.132-k*1.386,Y=top(b,x,Z);
  part('wall',x,Y+.111,Z,7.76,.351,1.235,k%2?0xbc967e:0xa18781)
 }
}
