// 静态建筑、木作与远近层次。构件按岛屿和材质合并绘制。
const gild=0xe7b461,patina=0x33606a,cedar=0x67393a,tileBlue=0x303557,stucco=0xffe2be,iron=0x303045,honey=0xffc874;
Object.assign(shapes,{
 board:shapes.cube,shingles:shapes.cube,wall:shapes.cube,foundation:shapes.disc,
 column:new T.CylinderGeometry(1,1,1,16),rod:new T.CylinderGeometry(1,1,1,7),
 taper:new T.CylinderGeometry(.92,1,1,40),buttress:new T.CylinderGeometry(.61,1,1,22),
 pearl:new T.SphereGeometry(1,12,8),
 paper:lathe([[0,-1],[.54,-.99],[.74,-.91],[.88,-.73],[.997,-.33],[1,.33],[.88,.73],[.74,.91],[.54,.99],[0,1]],24),
 dome:lathe([[0,0],[1,0],[.98,.22],[.857,.49],[.67,.744],[.34,.943],[.13,.99],[0,1]],24)
});
const littleCylinder=(a=1,b=1,n=8)=>new T.CylinderGeometry(a,b,1,n);
const smallForms={
 silkball:new T.IcosahedronGeometry(1,0),pearl:new T.IcosahedronGeometry(1,0),ball:new T.IcosahedronGeometry(1,0),paper:new T.IcosahedronGeometry(1,0),
 stone:granite(6,0),rock:shapes.stone,pole:littleCylinder(1,1,7),rod:littleCylinder(1,1,4),column:littleCylinder(),foundation:littleCylinder(1,1,12),
 disc:littleCylinder(1,1,10),branch:new T.CylinderGeometry(.55,1,1,4,1,true),
 taper:littleCylinder(.92,1,16),buttress:littleCylinder(.61),cap:lathe([[0,-.34],[1,-.13],[.74,.54],[.35,.87],[0,1]],10),
 bell:lathe([[0,0],[1,0],[.83,.13],[.6,.8],[.22,1],[0,1]],8),
 cupola:lathe([[0,0],[1,0],[.69,.18],[.29,.6],[0,1]],10),
 eave:lathe([[0,0],[1,.11],[.65,.24],[0,.97]],8),
 ring:new T.TorusGeometry(1,.056,4,28),line:new T.TorusGeometry(1,.006,3,48),rail:new T.TorusGeometry(1,.015,3,36),smallRing:new T.TorusGeometry(1,.024,4,44)
};
const woodDetail=new T.MeshLambertMaterial({color:0xb97045});
const farMat=new T.MeshLambertMaterial({side:T.DoubleSide});
const farEarth=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
Object.assign(smallForms,{dome:new T.SphereGeometry(1,8,5,0,TAU,0,pi/2),base:lathe([[0,0],[1,0],[.39,.222],[.444,.827],[.74,1],[0,1]],9),lotus:new T.SphereGeometry(1,9,7)});
const distantShapes={};let currentSite;
function switchDetail(b,d){
 const range=d>b.r+357?3:d>b.r*1.42+120?2:d>b.r+59?1:0;if(range===b.range)return;
 b.range=range;
 for(let [obj,near,far,mat,matFar] of b.lod){
  if(far)obj.geometry=range&&(!obj.isInstancedMesh?range>1:true)?far:near;
  if(obj.userData.counts){
   obj.count=obj.userData.counts[range];
   obj.visible=obj.count>0;
   if(obj.visible&&obj.boundingSphere===null){
    const prev=obj.count;obj.count=obj.userData.total;obj.computeBoundingSphere();obj.count=prev
   }
  }
  if(matFar){
   const landform=mat===rockMat||mat===earthMat;
   obj.material=range>(landform?2:1)?matFar:mat
  }
  obj.castShadow=range===0&&mat!==bright&&(obj.isInstancedMesh||b.base>0)
 }
}
function batchTo(parent,callback){
 const orig=batch;batch={};callback();finish(parent);batch=orig
}
function addForm(key,g,material,far){
 shapes[key]=g;
 if(material)distantShapes[key]=material;
 if(far)smallForms[key]=far
}
function curved(pts,r,c=wood,k='rod',n=12){
 const line=new T.CatmullRomCurve3(pts);let a=pts[0];
 for(let i=1;i<=n;i++){const b=line.getPoint(i/n);branch(a,b,r,c,k);a=b}
}
function spin(partName,x,y,z,r,h,c,glow=false){
 part(partName,x,y,z,r,h,r,c,0,0,0,glow)
}
function sphere(x,y,z,r,c,glow=false){
 spin('pearl',x,y,z,r,r,c,glow)
}
function band(x,y,z,r,h,c=gild){spin('disc',x,y,z,r,h,c)}
function hoop(x,y,z,r,c=gild,thin=true,glow=false){
 part(thin?'line':'rail',x,y,z,r,r,r,c,pi/2,0,0,glow)
}
function roundFence(x,y,z,r,h,n,post=.076,c=iron,rail=gild){
 for(let i=0;i<n;i++){
  const a=i*TAU/n;
  spin('rod',x+cos(a)*r,y+h*.5,z+sin(a)*r,post,h,c);
  if(i%3===0)sphere(x+cos(a)*r,y+h,z+sin(a)*r,post*1.54,rail)
 }
 for(let f of [.41,.985])hoop(x,y+h*f,z,r,rail,r>8.6)
}
function frame(x,z,turn){
 const u=cos(turn),v=sin(turn);
 return {
  pos:(a,b,d)=>V(x+u*a+v*d,b,z-v*a+u*d),
  plank:(a,b,d,W,H,D,c,kind='board',shine=false,rx=0,rz=0)=>{
   const q=V(x+u*a+v*d,b,z-v*a+u*d);
   temp.position.copy(q);temp.rotation.set(rx,turn,rz,'YXZ');temp.scale.set(W,H,D);temp.updateMatrix();
   (batch[kind+(shine?'!':'')]??=[]).push([temp.matrix.clone(),color(c)])
  }
 }
}
function haloLight(parent,x,y,z,r,tone,power=.45){
 const q=halo(parent,x,y,z,r,tone,power);q.frustumCulled=true;return q
}
// 木制灯笼的上下金属圈和细骨。远景只保留明亮的灯纸。
function pendant(x,y,z,length,r=.24,subtle=false,anchor=detail){
 spin('rod',x,y-length*.5,z,.012+min(r*.023,.036),length,cedar);
 y-=length;
 spin('paper',x,y,z,r,1.17*r,subtle?0xff9d49:0xffc469,true);
 for(let s of [-1,1]){
  spin('pole',x,y+1.17*r*s,z,.63*r,.246*r,0x793e34);
  spin('pole',x,y+1.04*r*s,z,.784*r,r*.11,gild)
 }
 for(let i=0;i<10;i++){
  let a=i*TAU/10;
  let q=(d,h)=>V(x+cos(a)*r*d,y+h*r,z+sin(a)*r*d);
  if(!subtle)curved([q(.684,-1.07),q(.952,-.684),q(1.02,0),q(.952,.684),q(.684,1.07)],.021*r,0xb55032,'rod',5);
 }
 spin('pole',x,y-1.52*r,z,r*.052,r*.64,cedar);sphere(x,y-1.87*r,z,r*.159,gild);
 spin('spire',x,y-2.47*r,z,r*.19,r*1.04,0xda4a28);
 haloLight(anchor,x,y,z,7.7*r,0xff883a,.62)
}
function cradle(){
 const pivot=group(groundGroup);pivot.position.set(-2.82,7.1,-5.02);
 const len=4.43;
 batchTo(pivot,()=>{
  for(let s of [-1,1]){
   let x=s*.671;
   for(let j=0;j<4;j++)part('ring',x-.065+j*.043,0,0,.364,.364,.364,0xb3723b,0,pi/2);
   const pt=(d,a)=>V(x+.0144*cos(a),-len*d,.0144*sin(a));
   spin('pole',x,-len*.5,0,.021,len,0xdda362);
   for(let j=0;j<2;j++)for(let k=0;k<158;k++)branch(pt(k/158,k*.986+j*pi),pt((k+1)/158,(k+1)*.986+j*pi),.011,j?0xd7974c:0xffcf89,'rod');
   for(let j=0;j<9;j++)spin('pole',x,-len+.026*j,0,.047,.024,j%3===0?gild:cedar);
   part('board',x,-len-.128,0,.148,.105,.63,cedar);
   for(let z of [-.26,.26])sphere(x,-len+.014,z,.027,gild)
  }
  for(let j=0;j<4;j++)part('board',0,-len-.04,(j-1.5)*.158,1.82,.082,.15,j%2?0xc57e4d:0xd6935d);
  part('board',0,-len-.08,.313,1.84,.024,.027,gild)
 });
 animated.push(t=>{pivot.rotation.x=.083*sin(t*1.06)+.021*sin(t*.606);pivot.rotation.z=.01*sin(t*.83)})
}
