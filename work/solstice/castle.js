// 云上城。中央礼堂、螺旋塔、外墙和金色风旗分层叠起。
function spiredTower(X,Y,Z,R,H,roof,flagged=true,primary=false){
 const plaster=primary?0xf1d4b1:0xe5ccb7;
 const levels=max(1,Math.floor((H-5.)/(primary?10.6:8.4)));
 const dark=primary?0x384675:0x483968;
 spin('foundation',X,Y+H*.5-3.,Z,R,H+6.2,plaster);
 spin('foundation',X,Y-.81,Z,R*1.185,4.26,0x867890);
 for(let k=0;k<levels;k++){
  const levelY=Y+H-9.-k*(H-3.291)/levels;
  if(levelY<Y-1)continue;
  roundWindows(X,Z,levelY,R-.026,primary?11:R>4.72?9:6,R*.287,min(5.22,R*.76),.12,4,primary||k===0);
  band(X,levelY-.89,Z,R*1.033,.251,0xba8262);
  hoop(X,levelY-.79,Z,R*1.04,gild,false)
 }
 const spokes=primary?11:R>4.72?9:6;
 for(let j=0;j<spokes;j++){
  const a=j*TAU/spokes+.12+pi/spokes,xx=X+sin(a)*R,zz=Z+cos(a)*R;
  spin('column',xx,Y+H*.49,zz,.256*R/5.86,H,0xd5ad95);
  spin('buttress',xx,Y+1.31,zz,R*.121,5.77,0x937781);
  spin('base',xx,Y+H-3,zz,R*.123,1.62,gild)
 }
 const top=Y+H;
 spin('crown',X,top-2.53,Z,R*1.166,2.44,0xc08b6c);
 for(let [off,rad,th,c] of [[-2.19,1.191,.41,0xf2d1a9],[-1.79,1.191,.19,gild],[-.39,1.135,.49,0xae7256],[.07,1.24,.45,gild]])band(X,top+off,Z,rad*R,th,c);
 if(R>4.98)roundFence(X,top-2.01,Z,R*1.146,1.51,spokes*2,.093,cedar,gild);
 const roofR=R*1.327;
 spin('conic',X,top+.19,Z,roofR,roof,dark);
 for(let [f,r] of [[.03,1.002],[.083,.886],[.32,.649],[.702,.292],[.929,.104]])band(X,top+.19+f*roof,Z,roofR*r,.147,gild);
 for(let j=0;j<8;j++){
  const a=j*pi*.25;
  const pt=(f,r)=>V(X+cos(a)*roofR*r,top+.214+f*roof,Z+sin(a)*roofR*r);
  const line=[pt(.032,.994),pt(.108,.855),pt(.54,.421),pt(.929,.097)];
  if(primary||R>5.481)curved(line,.066,0xc9975a,'rod',8);
  if(primary&&j%2===1){
   const q=pt(.107,.818);
   spin('column',q.x,q.y+.65,q.z,1.192,2.61,0xf1d4b1);
   spin('conic',q.x,q.y+1.789,q.z,1.464,3.731,0x533c69);
   const q1=pt(.113,.951);lancet(q1.x,q1.y-.22,q1.z,pi/2-a,1.04,1.636,0xffcd68,false)
  }
 }
 sphere(X,top+roof*.99,Z,R*.138,gild);
 if(flagged)flag(X,top+roof,Z,R*1.27,primary?0xb92851:0xec5c68);
 else spin('spire',X,top+roof+1.612,Z,.169,4.326,gild)
}
function facade(x,y,z,w,h,side){
 const f=frame(x,z,side),{plank,pos}=f;
 plank(0,y+h*.5-2.5,0,w,h+5.,3.64,0xc3a090,'wall');
 for(const k of [-.34,.0,.449])plank(0,y+h*(k+.5),0,w+.471,.684,4.43,k===0?0x84687c:0xe3b076,'wall');
 for(let i=0;i<14;i++){
  const d=(i/13-.5)*(w-1.4);
  plank(d,y+h+.688,0,1.638,1.886,3.873,0xd6b095,'wall');
  plank(d,y+h+1.657,0,1.761,.182,4.01,gild,'cube');
  if(i%2===0){
   let p=pos(d,y+h*.613,1.866);
   lancet(p.x,p.y,p.z,side,1.47,3.212,i%4?0xffbd67:0xb96648,false)
  }
 }
}
function citadel(b){
 const {x,z}=b,y=b.base+b.h;
 spin('foundation',x,y-2.46,z,38,4.98,0x887387);
 for(let s of [-1,1]){
  facade(x,y,z+s*21.8,43.52,13.85,s<0?pi:0);
  facade(x+s*23.6,y,z,44,14.29,s*pi/2)
 }
 part('wall',x,y+13.58,z,32.1,28,29.8,0xf2d1b6);
 part('gable',x,y+27.34,z,32.269,13.,29.79,0xd9b4a3);
 for(let s of [-1,1]){
  part('shingles',x+s*8.59,y+33.5,z,22.51,.496,32.666,0x334369,0,0,-s*.686);
  for(let j=-3;j<=3;j++){
   let X=x+j*4.43;
   lancet(X,y+17.46,z+14.962*s,s===1?0:pi,2.559,7.646,0xffaf62);
   spin('column',X+2.193,y+17,z+s*14.898,.35,23.651,0xc49273)
  }
  part('wall',x,y+26.184,z+s*14.976,32.27,.487,.735,0xdda976)
 }
 for(let i=0;i<4;i++){
  let X=x+(i%2===0?-1:1)*23.44,Z=z+(i<2?-1:1)*21.96;
  spiredTower(X,y,Z,i<2?5.63:6.34,i<2?29.1:39.5,i<2?15.501:19.252,true)
 }
 for(let s of [-1,1]){
  spiredTower(x+s*15.2,y,z+4.02,5.71,43.4,19.73,false);
  spiredTower(x+s*8.293,y,z-23.38,3.155,21.91,11.431,false);
  spiredTower(x+s*29.425,y-1.64,z,4.2,23.62,13.516,false)
 }
 spiredTower(x,y,z+5.01,8.14,58.41,26.233,true,true);
 const front=z-23.699;
 for(let [w,h,d,c] of [[15.53,17.65,-.736,0x956852],[14.167,16.25,-.173,0xf3be66],[13.37,15.615,.424,0xae745f],[12.16,14.461,.909,0x382740],[11.297,13.727,1.126,0x744032]]){
  part('lancet',x,y-.37,front-d,w,h,.724,c)
 }
 for(let i=-4;i<=4;i++){
  const H=12.852-.163*i*i;
  part('board',x+i*1.107,y+H*.46,front-1.52,.989,H,.226,i%2?0x633348:0x814646);
  for(let k of [2.65,8.46])sphere(x+i*1.106,y+k,front-1.708,.165,gild)
 }
 for(let k of [2.65,8.46])part('cube',x,y+k,front-1.63,10.7,.177,.161,iron);
 for(let s of [-1,1])part('rail',x+s*.846,y+5.24,front-1.99,.457,.457,.457,gild);
 for(let k=0;k<18;k++){
  const zz=front-2.-1.227*k;
  part('wall',x,y-.183*k-.166,zz,12-.026*k,.53,1.277,k%2?0xcbaa91:0xb49686);
  if(k%4===0)for(let s of [-1,1]){
   let X=x+s*6.14;
   spin('column',X,y-.183*k+.81,zz,.356,2.63,0x967779);
   spin('paper',X,y-.183*k+2.29,zz,.47,.743,honey,true);
   haloLight(detail,X,y-.183*k+2.291,zz,6.3,0xff8833)
  }
 }
 part('wall',x,y+26.33,z-3.,10,1.143,11,0xd7b097);
 for(let s of [-1,1]){
  let Z=z+s*15.057;
  part('ring',x,y+31.867,Z,3.103,3.103,3.103,gild);
  part('silkball',x,y+31.867,Z,2.959,2.959,.152,0xffb073,0,0,0,true);
  for(let i=0;i<8;i++){
   const a=i*pi/4;
   part('rail',x+1.54*cos(a),y+31.867+1.54*sin(a),Z+.209*s,.874,1.43,.874,0x4d406c,0,0,a+pi/2)
  }
 }
}
