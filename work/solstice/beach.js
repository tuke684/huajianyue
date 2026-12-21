// 海风侵蚀出斜向薄层和窄沟，岩脚与沙滩上分布大小不一的鹅卵石。
function sandstone(){
 const g=new T.IcosahedronGeometry(1,3),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  let u=p.getX(i),v=p.getY(i),w=p.getZ(i);
  const f=x=>Math.sign(x)*abs(x)**.786;
  const s=v+.254*u-.078*w;
  const notch=(.076+.039*cos(u*9.4))*Math.exp(-5.8*(.5+sin(13.*s))**2);
  const k=1.+.098*sin(6.46*u-2.89*w+3.662*v)+.074*cos(w*7.+v*2.2)*sin(3.7*u-v*2.77);
  const l=k-notch+.038*sin(23.*s);
  p.setXYZ(i,f(u)*l+.162*v,f(v)*k-.191*u+.063*sin(w*6.71+2.1*u),f(w)*l-.131*v)
 }
 g.computeVertexNormals();
 const n=g.attributes.normal;
 for(let i=0;i<p.count;i++){
  const a=V().fromBufferAttribute(p,i).normalize();
  const N=V().fromBufferAttribute(n,i).lerp(a,.512).normalize();
  n.setXYZ(i,N.x,N.y,N.z)
 }
 return g
}
addForm('cliff',sandstone(),rockMat,shapes.stone);
addForm('pebble',granite(2,1),rockMat,smallForms.stone);
function shingle(b){
 if(b.base)return;
 const {x,z,r}=b,home=!b.i,quiet=b.type==='wild';
 const old=seed;
 seed=(Math.imul(99177219,b.i)+2913053)>>>0;
 const gravel=b.chill?[0xacb5de,0xd9dae8,0x9ba9c1]:[0x87706a,0xa27d64,0x63575b,0xc4976c,0x817c89,0x987974];
 const n=home?231:quiet?Math.ceil(r*.93):Math.ceil(r*1.42);
 batchTo(detail,()=>{
  for(let k=0;k<n;k++){
   const a=k*2.39996;
   const patch=.64*cos(8*a+b.turn)+.33*cos(31*a-b.turn)+.23*sin(21*a);
   const space=home&&sin(a)<-.59?.57:1;
   if(patch<-.69)continue;
   const delta=random(-.056,.091),height=random(.086,.43)*space*(quiet?1.55:1.12);
   const L=height*(1.+(.5+patch*.5)*2.06);
   const count=k%3?4:8;
   for(let i=0;i<count;i++){
    const q=a+delta+random(-1,1)*height*5.1/r,d=coastRadius(b,q);
    const s=i?height*random(.146,.764):L;
    const D=d+(i?random(-1.96,1.06):random(-.87,2.19))*s;
    const X=x+cos(q)*D,Z=z+sin(q)*D;
    if(runnel(b,X-x,Z-z)>-1.17)continue;
    const Y=D>d?max(-.196*s,(d-D)*.39):top(b,X,Z);
    if(!Number.isFinite(Y)||Y<-.32||Y>max(2.41,3.*s))continue;
    const H=s*random(.38,.89);
    part('pebble',X,Y-H*.213,Z,s*random(.72,1.47),H,s*random(.53,1.13),
      color(pick(gravel)).multiplyScalar(random(.79,1.26)),random(-.36,.36),-q+random(-.713,.713),random(-.27,.36))
   }
  }
 });
 seed=old
}
