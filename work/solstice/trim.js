// 以车削曲线构建塔檐、风铃、蘑菇、尖顶，所有尺寸以局部半径和高度为单位。
function lathe(profile,facets=28){
 return new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),facets)
}
Object.assign(shapes,{
 eave:lathe([[0,0],[.9,0],[1,.075],[1,.125],[.92,.114],[.78,.151],[.65,.26],[.48,.44],[.26,.77],[.21,.87],[0,.98]],12),
 cupola:lathe([[0,0],[1,0],[.98,.03],[.84,.07],[.72,.18],[.54,.39],[.3,.62],[.13,.79],[.074,.91],[0,1]],20),
 bell:lathe([[0,0],[.97,0],[1,.07],[.87,.103],[.74,.24],[.66,.71],[.57,.81],[.46,.91],[.1,1],[0,1]]),
 cap:lathe([[0,-.35],[.71,-.34],[.96,-.22],[1,-.02],[.91,.22],[.72,.54],[.51,.82],[.3,.94],[.1,.99],[0,1]]),
 base:lathe([[0,0],[1,0],[.63,.1],[.45,.26],[.4,.42],[.42,.7],[.53,.89],[.84,1],[0,1]]),
 disc:new T.CylinderGeometry(1,1,1,32),
 silkball:new T.SphereGeometry(1,26,16),
 line:new T.TorusGeometry(1,.005,6,92),
 smallRing:new T.TorusGeometry(1,.024,6,84),
 crown:lathe([[0,0],[.93,0],[1,.12],[1,.21],[.94,.3],[.85,.57],[.8,.93],[.8,1],[0,1]],32)
});
const petalGeom=new T.SphereGeometry(1,24,26),vp=petalGeom.attributes.position;
for(let i=0;i<vp.count;i++){
 const x=vp.getX(i),y=vp.getY(i),z=vp.getZ(i);
 vp.setXYZ(i,x*(1-.49*y),y,.24*z+.38*x*x-.27*y*y+.13*y)
}
petalGeom.computeVertexNormals();shapes.lotus=petalGeom;
const smooth=new T.MeshPhongMaterial({specular:0x382733,shininess:22,side:T.DoubleSide});
function gateOfStars(b){
 const {x,z,r}=b,y=b.h+19,isClock=b.type==='orbit';
 const gold=0xf6bd6d;
 for(let i=0;i<5;i++){
  const R=[14.4,15,16.7,17.64,19][i];
  part(i===2?'smallRing':i===1?'rail':'line',x,y,z,R,R,R,i%2?0xffea95:gold,isClock?i*.64:0,isClock?i*.37:0,0,i!==2)
 }
 if(isClock){part('silkball',x,y,z,4.166,4.166,4.166,0xffc360,0,0,0,true);halo(groundGroup,x,y,z,27,0xffa463)}
 for(let j=0;j<96;j++){
  let a=j*TAU/96,u=cos(a),v=sin(a);
  part('cube',x+u*18.13,y+v*18.13,z,.07,j%4===0?1.52:.54,.13,0xffdfa3,0,0,a+pi/2,true);
  if(j%8!==0)continue;
  let X=x+u*19.72,Y=y+v*19.72;
  part('gem',X,Y,z,.98,j%24===0?4:2.21,.6,0xffca83,0,0,a+pi/2);
  part('gem',X,Y,z,1.79,.39,.42,0xffeac1,0,0,a+pi/2,true);
  for(const s of [-1,1]){
   part('gem',X,Y,z+s*.58,.53,1.07,.31,0xbefff8,0,0,a+pi/2,true);
   const arc=new T.CatmullRomCurve3([V(X,Y,z),V(x+u*16.3+s*v*2.66,y+v*16.3-s*u*2.66,z),V(x+u*14.4,y+v*14.4,z)]);
   let start=arc.getPoint(0);
   for(let k=1;k<=7;k++){let end=arc.getPoint(k/7);branch(start,end,.078,0xffd685,'pole');start=end}
  }
  halo(groundGroup,X,Y,z,6.8,0xffba63,.74)
 }
 for(let s of [-1,1]){
  const X=x+s*15;
  for(let j=0;j<5;j++)part('disc',X,b.h+j*.86,z,5-.45*j,1,5-.45*j,j%2?0x776090:0xd3a775);
  part('gem',X,b.h+6,z,2.3,6,2.3,0x73bac6);
 }
}
function trims(b){
 const {x,z,type,r}=b,y=b.base+b.h;
 if(b.base)floatingRidge(b);
 if(type==='castle'||type==='gate'||type==='arch'){
  for(let i=0;i<36;i++){
   const a=i*TAU/36,X=x+cos(a)*r*.46,Z=z+sin(a)*r*.46,Y=top(b,X,Z);
   part('disc',X,Y+.97,Z,.14,2.37,.14,wood);
   part('pearl',X,Y+2.42,Z,.47,.74,.47,0xffda8c,0,0,0,true);
   part('eave',X,Y+3,Z,.67,.52,.67,wood);
   if(i%3===0)halo(detail,X,Y+2.43,Z,6,0xff863a)
  }
 }
 if(type==='crescent'||type==='lotus'||type==='rainbow'||type==='crystals'||type==='snow'||type==='whale'||type==='mushroom'){
  const v=[],c=[];for(let k=0;k<260;k++){
   let a=k*2.4,d=r*sqrt(random())*.73;
   v.push(x+d*cos(a),y+random(0,r*.41),z+d*sin(a));c.push(...color(k%2?0xffce84:0xdbfffe).toArray())
  }
  const dust=add(points(v,c,.87,glow,false),detail);animated.push(t=>dust.position.y=.72*sin(t))
 }
}

