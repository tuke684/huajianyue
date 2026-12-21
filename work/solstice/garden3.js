function limb(coords,rings=52,m=32){
 const path=new T.CatmullRomCurve3(coords.map(a=>V(...a)));
 const frame=path.computeFrenetFrames(rings,false);
 const p=[],c=[],idx=[],uv=[];
 for(let j=0;j<=rings;j++){
  let f=j/rings,b=f*(coords.length-1),k=min(coords.length-2,Math.floor(b)),r=mix(coords[k][3],coords[k+1][3],b-k);
  let axis=path.getPointAt(f);
  for(let i=0;i<=m;i++){
   const a=TAU*i/m,twist=a+f*.89+.056*sin(9*f+3*a),rib=.097*sin(8*twist)+.057*sin(17*twist+3*f)+.033*sin(27*twist+7*f)+.024*sin(56*twist);
   const dir=frame.normals[j].clone().multiplyScalar(cos(a)).addScaledVector(frame.binormals[j],sin(a));
   const q=axis.clone().addScaledVector(dir,r*(1+rib));
   const rim=clamp(dir.x*.93-dir.z*.65+dir.y*.54+rib*.63,0,1);
   let paint=color(0x785468).lerp(color(0xc58b6b),rim**3).lerp(color(0xffb968),rim**16*.76).multiplyScalar(.94+2.8*rib+.145*sin(26*twist+f*15));
   uv.push(i/m*2,f*path.getLength()/2.54);p.push(...q.toArray());c.push(...paint.toArray());
   let a0=j*(m+1)+i;if(j*i)idx.push(a0-m-2,a0-m-1,a0,a0,a0-1,a0-m-2)
  }
 }
 const g=geometry(p,c,idx);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();const treePart=add(new T.Mesh(g,trunkMat),groundGroup);treePart.castShadow=treePart.receiveShadow=true
}
function sakura(b){
 const h=top(b,-6,-5);
 limb([[-6.46,h-.8,-5,1.92],[-6.12,2.78,-5,1.12],[-6.05,3.9,-5,.96],[-5.54,5.33,-5,.89],[-5.62,6.8,-5.21,.67],[-6.48,8.45,-4.96,.61],[-5.8,10.5,-4.89,.42],[-5.5,12,-5,.15]],126,96);
 limb([[-5.89,4.19,-5,.677],[-5.35,5.51,-4.97,.638],[-4.21,6.4,-4.98,.48],[-3.38,7.02,-5.03,.346],[-2.5,7.14,-5,.291],[-1.34,7.29,-5,.21],[-.37,7.94,-5,.105],[.9,8.57,-5,.013]],86,54);
 limb([[-5.64,5.4,-5,.44],[-6.91,6.51,-5,.39],[-8.23,6.91,-5.3,.32],[-9.32,7.7,-4.97,.21],[-11.7,8.9,-5,.052]]);
 limb([[-4.14,6.46,-4.98,.22],[-3.84,7.19,-5,.17],[-4.32,8.16,-5,.15],[-4.21,9.2,-5,.048]]);
 for(let i=0;i<11;i++){
  const a=i*2.4;
  const bend=.34*sin(i*5);
  limb([[-6,3.07,-5,.39],[-6+cos(a)*.79,2.39,-5+sin(a)*.79,.32],[-6+cos(a+bend)*1.32,1.94,-5+sin(a+bend)*1.32,.226],[-6+cos(a)*2.27,1.57,-5+sin(a)*2.27,.18],[-6+cos(a-bend)*3.06,.71,-5+sin(a-bend)*3.06,.049]],33,24)
 }
 for(let i=0;i<23;i++){
  const a=i*2.4,l=random(3,7.4),x=-6+cos(a)*l,z=-5+sin(a)*l,y=random(8.55,12.91);
  limb([[-6,7.86,-5,.29],[mix(-6,x,.52),y-.91,mix(-5,z,.5),.156],[x,y,z,.041]],19,12);
  bush(0,x,y+1.27,z,4.63,4.79,a,0xffe9e8,.14*sin(a),-1.39+.177*sin(i*2));
  for(let j=0;j<6;j++)bush(0,x+random(-1.36,1.36),y+random(-.68,1.9),z+random(-1,1),random(3.6,5.48),random(2.8,4.5),j*pi/3,color(0xffefe8).multiplyScalar(random(.61,1.12)),random(-.37,.31),random(-.68,.65))
 }
 for(let i=0;i<11;i++){
  let x=-10+i*1.13,y=8.64+.57*cos(i*1.22),z=-5+sin(i);
  bush(0,x,y,z,4.12,3.6,.07,0xffe0ec,.27*cos(i));
  bush(1,x+.17,y-1.18,z+.17,i%2?1.81:-2.28,2.12,.05,0xffebe6,-.23*cos(i))
 }
 bush(1,-.32,6.8,-4.73,-2.29,2.23,0,0xffe7dc);
 bush(1,-7.55,5.81,-4.48,2.62,2.68,.17);
 bush(0,-5.68,8.02,-3.11,4.58,3.64,.18,0xecc4e2);
 bush(0,-3.43,8.19,-2.34,3.21,2.58,.21,0xfbc5d7);
 bush(1,-5.72,7.42,-3.12,2.53,2.48,0,0xffd4e5);
 cradle();
 littleBoat(detail,14.89,-17.86,.448,1.04,false,true);
 gulls(-13,-102,14.6,36,8,0);
 for(let j=0;j<7;j++)pendant([-8.1,-7.26,-5.12,-4.18,-2.67,-1.21,-.26][j],7.38,-5.13,random(.74,1.9),j%2?.154:.192);
 tree(11,top(b,11,1),1,10,0xffa5bd)
}
