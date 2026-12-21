const motes=points(new Float32Array(300*3),Array.from({length:300},()=>color(pick([0xffcf59,0xfff4ac,0xffffdd])).toArray()).flat(),.28,glow,false);
motes.frustumCulled=false;add(motes);
const trail=points(new Float32Array(90*3),new Float32Array(90*3),.18,glow,false);trail.frustumCulled=false;add(trail);
// 真实弯曲的花瓣，瓣缘有缺口，两侧向内卷起。花瓣在世界坐标中随风飘落。
function fallenPetal(){
 const g=new T.PlaneGeometry(2,2,8,6),p=g.attributes.position,c=[];
 for(let j=0;j<p.count;j++){
  const u=.5+.5*p.getX(j),v=p.getY(j),a=abs(v);
  const width=(.055+.9*max(0,sin(pi*u))**.61)*(.59+.65*u);
  const x=2*u-1+(.053-.225*Math.exp(-v*v*12.)-.11*v*v)*u**4;
  const hue=.71+.59*u-.27*a+.14*(1.-a)**3;
  p.setXYZ(j,x,v*width,.46*v*v*width+.33*x*x+.203*x*v);
  c.push(hue+.31,hue*(.72+.39*u+.116*a),hue*(.92+.13*u))
 }
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));
 return g
}
const petals=add(new T.InstancedMesh(fallenPetal(),new T.MeshBasicMaterial({color:0xffb4cc,side:T.DoubleSide,vertexColors:true}),180));
petals.frustumCulled=false;
const dots=Array.from({length:300},()=>[random(-14,14),random(-7,8),random(-17,17),random()]);
const tracks=[],lastParticleSource=V();let trailClock=0;
const sparkStep=1/114;
function flutter(t,dt,p,speed){
 const onLand=ground(p.x,p.z);
 motes.material.opacity=(.034+(.28+.31*night)*clamp(1-(p.y-onLand)/10,0,1))*(onLand>.1?.93:viewing?.13:.51);
 sway(t,speed);body.position.y=sin(t*2.5)*.108;body.rotation.x=-.09-speed*.022;body.rotation.z=sin(t*1.55)*.035;
 for(let [pivot,s] of flaps)pivot.rotation.y=-s*(.26+sin(t*5.5)*.49);
 const origin=sites[nearestIndex],petalZone=[0,3,8,11,12].includes(nearestIndex);
 const strength=petalZone?(1.-ease(origin.r*.82,origin.r+12,hypot(origin.x-p.x,origin.z-p.z)))*(1.-ease(14,26,abs(p.y-origin.h))):0;
 petals.visible=strength>.015;
 const wrap=(x,r)=>x-Math.floor((x+r)/(2*r))*2*r;
 for(let i=0;i<dots.length;i++){
  let [x,y,z,v]=dots[i];
  const dx=wrap(x+t*(.31+.27*v)+.93*cos(t*.71+i)-p.x,14);
  const dy=wrap(y+sin(t*.55+i)-p.y,8),dz=wrap(z+.74*sin(i+t*.75)-p.z,17);
  const fade=ease(1,.764,max(abs(dx)/14,abs(dy)/8,abs(dz)/17))*ease(1,3.4,hypot(dx,dy,dz));
  const gap=hypot(p.x+dx-camera.position.x,p.y+dy-camera.position.y,p.z+dz-camera.position.z);
  const pulse=(.66+.32*cos(t*(.87+v)+x+z))*ease(.825,3.43,gap);
  motes.geometry.attributes.position.setXYZ(i,p.x+dx,p.y+dy,p.z+dz);
  motes.geometry.attributes.color.setXYZ(i,fade*pulse*1.5,fade*pulse*(.49+.52*v),fade*pulse*(.18+v*.54));
  if(i<180&&petals.visible){
   const Y=wrap(y+cos(i+t*.73)*.26-t*(.47+v*.66)-p.y,8);
   temp.position.set(p.x+dx,p.y+Y,p.z+dz);
   const dist=temp.position.distanceTo(camera.position);
   const s=(.57+.51*v)*strength*ease(.95,5.8,dist)*ease(1,.71,max(abs(dx)/14,abs(Y)/8,abs(dz)/17))*ease(.04,.38,temp.position.y);
   temp.rotation.set(.91+sin(t*.82+i)*.95,i*.4+t*(.8+v),t*(.62+.51*v)+i);
   temp.scale.set(.069,.046,.044).multiplyScalar(s);temp.updateMatrix();petals.setMatrixAt(i,temp.matrix)
  }
 }
 motes.geometry.attributes.position.needsUpdate=motes.geometry.attributes.color.needsUpdate=true;
 if(petals.visible){
  petals.instanceMatrix.needsUpdate=true;
  petals.material.color.set(nearestIndex===8?0xf1ffff:nearestIndex===3?0xd7b3ff:0xffbbd5).multiplyScalar(1.-.51*night)
 }
 // 以秒为间隔释放星尘。快速屏幕和低帧率设备上的轨迹长度一致。
 if(!tracks.length){lastParticleSource.copy(p);trailClock=t-max(dt,sparkStep)}
 trailClock=max(trailClock,t-.135);
 while(trailClock+sparkStep<t+1e-8){
  trailClock+=sparkStep;
  const birth=V().lerpVectors(lastParticleSource,p,clamp(1-(t-trailClock)/max(.0001,dt),0,1));
  const angle=random(0,TAU),spread=random(.06,.31);
  birth.add(V(spread*cos(angle),random(-.49,.067),.134*sin(angle)));
  tracks.unshift([birth,trailClock,angle,random(.22,.87)])
 }
 lastParticleSource.copy(p);tracks.length=min(tracks.length,90);
 for(let i=0;i<90;i++){
  if(!tracks[i]){
   trail.geometry.attributes.position.setXYZ(i,p.x,p.y,p.z);
   trail.geometry.attributes.color.setXYZ(i,0,0,0);
   continue
  }
  const [a,b,phase,power]=tracks[i],q=t-b;
  const x=a.x+.47*q*sin(phase+q*1.4),y=a.y-q*(.49+q*.94),z=a.z+q*.29*cos(phase);
  const range=hypot(x-camera.position.x,y-camera.position.y,z-camera.position.z);
  const twinkle=.81+.19*cos(q*12.31+phase);
  const f=power*twinkle*ease(.75,.074,q)*ease(.54,2.76,range);
  trail.geometry.attributes.position.setXYZ(i,x,y,z);
  trail.geometry.attributes.color.setXYZ(i,f*1.27,f*.91,f*(.61+.21*sin(phase)))
 }
 trail.geometry.attributes.position.needsUpdate=true;trail.geometry.attributes.color.needsUpdate=true
}

