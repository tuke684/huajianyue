const fairy=group(),body=group(fairy),flaps=[],dress=group(body),locks=group(body),arms=[],tails=[];
const couture=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:19,specular:0x2c2738});
// 月光落在发梢、裙摆和花冠上，翅面只保留一层薄光。
couture.onBeforeCompile=s=>{
 s.uniforms.nightfall=uniforms.nightfall;
 s.fragmentShader='uniform float nightfall;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
  float contour=(1.-abs(dot(normal,normalize(vViewPosition))));
  outgoingLight+=diffuseColor.rgb*(mix(vec3(.212,.178,.159),vec3(.294,.299,.442),nightfall)+contour*contour*vec3(.087,.28,.32));
  #include <opaque_fragment>
 `);
};
const silk=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const embroidery=new T.MeshPhongMaterial({color:0xffbd55,shininess:52,specular:0xfff3af,emissive:0x924216});
const ivory=0xffecde,skin=0xffbd98,amber=0xffc957,aqua=0x4ed5c7,orchid=0xb576bb;
function sculpt(root,rows,around,sample,mat=couture){
 const pos=[],col=[],faces=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=around;i++){
  const [p,c]=sample(j/rows,TAU*i/around);
  pos.push(...p.toArray());col.push(...color(c).toArray());
  const k=j*(around+1)+i;
  if(j*i)faces.push(k-around-2,k-around-1,k,k,k-1,k-around-2)
 }
 const g=geometry(pos,col,faces);g.computeVertexNormals();
 return add(new T.Mesh(g,mat),root)
}
function lock(parent,arr,shade,flat=1,mat=couture,N=16,M=8){
 const path=new T.CatmullRomCurve3(arr.map(p=>V(...p))),rad=new T.CatmullRomCurve3(arr.map(p=>V(p[3],0,0)));
 let ref=V(0,0,1),pt,tan,u,v,width;
 return sculpt(parent,N,M,(f,a)=>{
  if(a===0){
   pt=path.getPoint(f);tan=path.getTangent(f);
   if(abs(ref.dot(tan))>.992)ref=V(1,0,0);
   u=V().crossVectors(tan,ref).normalize();v=V().crossVectors(u,tan).normalize();ref=v;width=rad.getPoint(f).x
  }
  const c=typeof shade==='function'?shade(f,a):shade;
  return [pt.clone().addScaledVector(u,width*cos(a)).addScaledVector(v,width*sin(a)*flat),c]
 },mat)
}
function bead(parent,x,y,z,w,h,d,c,tilt=0,mat=couture){
 const a=sculpt(parent,10,14,(f,t)=>[V(w*sin(pi*f)*sin(t),h*cos(pi*f),d*sin(pi*f)*cos(t)),c],mat);
 a.position.set(x,y,z);a.rotation.z=tilt;return a
}
// 绸缎沿下摆形成有厚度的波褶，织带、珠饰沿曲线铺开。
lock(body,[[0,.496,0,.067],[0,.344,0,.071],[0,.293,0,.13],[0,.193,0,.133],[0,.045,0,.095],[0,-.091,0,.141]],(u,a)=>u<.38?skin:color(0x265887).lerp(color(0x50e7cc),.35+.31*cos(a*6)),.78,couture,31,24);
for(let j=0;j<3;j++){
 const k=j*.064;
 let ruffle=(f,a)=>{
  const r=.108+.232*(1-j*.08)*pow2(f,.78)+(.025*cos(a*11+.6*j+f*.73)+.013*sin(a*6))*f+.007*j;
  const h=.073-f*(.52-k)+f*f*(.044*cos(a*6+j*.4)+.02*cos(a*11)+.023*sin(a*3));
  return V(r*sin(a),h,r*cos(a)+.052*f*f)
 };
 const from=[0x9557ad,0xf69dc8,0x28bbb9][j],to=[0xffbee4,0xffe9e3,0xdeffef][j];
 sculpt(dress,14,110,(f,a)=>[ruffle(f,a),color(from).lerp(color(to),f*f).multiplyScalar(.77+.23*cos(a*11+f))]);
 sculpt(dress,1,110,(f,a)=>[ruffle(1-f*.042,a).multiply(V(1.014,1,1.014)),amber],embroidery);
 if(j===2)for(let i=0;i<12;i++){
  let a=i*TAU/12;
  const at=ruffle(.98,a);bead(dress,at.x,at.y-.023,at.z,.011,.025,.011,0xfff1b1,0,silk);
  lock(dress,Array.from({length:8},(_,i)=>[...ruffle(i/7,a).multiply(V(1.035,1,1.035)).toArray(),.004]),amber,1,embroidery,12,4)
 }
}
function pow2(f,k){return Math.pow(f,k)}
for(const s of [-1,1]){
 const limb=group(body);limb.position.set(s*.13,.292,0);arms.push([limb,s]);
 lock(limb,[[0,0,0,.061],[s*.072,-.11,0,.046],[s*.117,-.181,.026,.037],[s*.203,-.242,.009,.03],[s*.276,-.282,0,.021]],skin,.9);
 lock(limb,[[s*.237,-.26,0,.025],[s*.27,-.28,0,.029],[s*.312,-.29,-.005,.024],[s*.35,-.298,-.007,.002]],skin,.76);
 bead(limb,s*.234,-.263,.002,.034,.013,.033,amber,s*.94,embroidery);
 bead(limb,s*.024,-.024,0,.069,.083,.079,ivory,s*.46);
 const k=s===1?.055:0;
 lock(body,[[s*.072,-.19,0,.079],[s*.077,-.442+k,.028,.058],[s*.064,-.557+k,.058,.045],[s*.068,-.649+k,.081+k*2,.043],[s*.051,-.77+k,.123+k*2,.027]],ivory,.87);
 lock(body,[[s*.052,-.743+k,.115+k*2,.03],[s*.054,-.796+k,.13+k*2,.039],[s*.058,-.873+k,.078+k*2,.034],[s*.052,-.89+k,.038+k*2,.006]],aqua,.87);
 bead(body,.054*s,-.764+k,.116+k*2,.036,.012,.035,amber,0,embroidery);
 const tail=group(body);tail.position.set(.083*s,.06,.094);tails.push([tail,s]);
 for(let i=0;i<2;i++){
  const fun=f=>V(s*(.45*f+.083*sin(f*8+i-.2)),-(.76-.18*i)*f,.06+.31*f+.08*sin(6*f));
  sculpt(tail,32,8,(f,a)=>{
   const v=fun(f),u=.057*cos(a)*(.8+.2*sin(pi*f))*(1-.83*f**9);
   return [v.add(V(u,.34*u*s,.004*sin(a)+u*cos(8*f))),color(i?0xe589bc:0x18aca8).lerp(color(0xffecd8),f)]
  });
  lock(tail,Array.from({length:19},(_,n)=>[...fun(n/18).toArray(),.004]),amber,1,embroidery)
 }
}
// 编发、侧发和花冠
const head=group(body);head.position.y=.522;
bead(head,0,0,-.022,.187,.205,.181,skin);
bead(head,0,.056,.013,.212,.212,.205,0xf5c387);
for(let side of [-1,1]){
 const s=side;
 bead(head,.069*s,-.012,-.188,.02,.033,.016,0x283550);
 lock(head,[[.132*s,-.016,0,.043],[.214*s,.026,.02,.032],[.295*s,.088,.074,.001]],skin,.56);
 for(let i=0;i<6;i++){
  lock(head,[[0,.259,0,.018],[s*.123,.208,-.093,.062],[s*(.194-i*.022),.115,-.103-i*.018,.055],[s*(.196-.021*i),.009+i*.018,-.103-i*.017,.001]],0xffdb9f,.6)
 }
}
locks.position.y=.522;
const hairPaint=(f,a)=>color(0xe08761).lerp(color(0xffedb6),.44+.25*sin(a)+.26*sin(f*15+.43)).multiplyScalar(.98-.26*f);
for(let i=-12;i<=12;i++){
 let a=i*.123,s=sin(a),c=cos(a);
 lock(locks,[[0,.259,0,.012],[.145*s,.214,.151*c,.04],[.204*s,.11,.213*c,.041],[.204*s,-.023,.214*c,.04],[.158*s,-.139,.193*c,.044],[.161*s+.052,-.262,.137*c+.059,.043],[.118*s+.024,-.347-c*.05,.232,.042],[.141*s-.042,-.412-c*.067,.297,.02],[.18*s-.078,-.46-c*.061+.035*sin(i),.26,.001]],hairPaint,.79,couture,31,7)
}
for(let j=0;j<3;j++){
 const arr=Array.from({length:24},(_,i)=>{
  const f=i/23,a=f*TAU*3.5+j*TAU/3;
  return [.04*cos(a)-.076*f*f+.056*sin(6*f),-.071-.487*f,.233+.034*sin(a)+.129*f,.03*(1-.52*f)]
 });
 lock(locks,arr,0xffdfa1,.92,couture,48)
}
function flower(root,x,y,z,r,c){
 for(let k=0;k<5;k++){let a=k*TAU/5;
  bead(root,x+r*.47*cos(a),y+r*.47*sin(a),z,r*.52,r*.4,.016,c,a)
 }
 bead(root,x,y,z+.021,r*.27,r*.27,r*.21,0xffd76c,0,embroidery)
}
for(let i=-6;i<=6;i++){
 let a=i*.222;flower(head,sin(a)*.222,.108+.053*sin(a)**2,.225*cos(a)+.017,i%3?.033:.051,[0xff6c9e,0xffc5ce,0xfff8ef][(i+6)%3])
}
for(let s of [-1,1]){
 for(let i=0;i<4;i++)bead(head,s*(.166+i*.021),.189-.024*i,.13,.02,.073,.016,i%2?0xffdf8a:0x6ec9b8,-s*(.24+i*.36),embroidery);
 flower(head,s*.194,.117,.177,.063,0xff749b);
 lock(head,[[s*.185,.099,.183,.004],[s*.134,.022,.254,.004],[0,-.026,.277,.004]],amber,1,embroidery)
}
bead(head,0,-.041,.282,.021,.044,.022,0x4effdf,0,silk);
flower(locks,-.082,-.53,.363,.044,0xfc7ca4);
// 蝶翅有独立曲面、叶脉、斑纹和金色透光边缘
function membrane(lower){
 const wing=tex(768,(c,n)=>{
  c.scale(1.5,1.5);
  const path=new Path2D(lower?'M4 490Q51 225 270 141Q338 125 360 55Q411 131 376 187Q503 187 481 277Q512 358 388 374Q296 470 4 490Z':'M6 497C18 295 98 89 298 75Q431 66 498 8Q484 101 457 153Q480 206 410 253Q427 322 342 339Q350 381 247 392Q205 450 6 497Z');
  const g=c.createLinearGradient(10,490,401,41);
  ['#ffedb3','#8ffff0','#3acfeeab','#887effbc','#ffc4f1','#ffeed2'].forEach((v,i)=>g.addColorStop(i/5,v));
  c.fillStyle=g;c.fill(path);c.shadowColor='#fffccc';c.shadowBlur=23;c.lineWidth=12;c.strokeStyle='#fffabc';c.stroke(path);c.shadowBlur=0;c.clip(path);
  c.strokeStyle='#b67ee780';c.lineWidth=22;c.stroke(path);
  c.lineWidth=6;c.strokeStyle='#ffffe5';c.stroke(path);
  for(let i=0;i<12;i++){
   c.beginPath();c.moveTo(0,493);c.bezierCurveTo(93,274+i*13,151+i*24,110+i*38,60+60*i,-57+43*i);c.strokeStyle='#fffce997';c.lineWidth=i%3===0?4:1.7;c.stroke()
  }
  for(let i=0;i<135;i++){
   const x=255+232*sin(i*17.4),y=250+230*cos(i*33.87);
   c.fillStyle='#fffdd7';c.beginPath();c.arc(x,y,1+(i%7===0?3:1),0,TAU);c.fill()
  }
  for(let i=0;i<7;i++){
   const a=i*pi/13;c.strokeStyle='#fff2ca';c.lineWidth=3;c.fillStyle='#8366d5a6';c.beginPath();
   c.ellipse(362*cos(a)+43,362*sin(a)+65,18-i,40-i*3,.83,0,TAU);c.fill();c.stroke();
   c.fillStyle='white';c.beginPath();c.arc(362*cos(a)+43,362*sin(a)+65,6,0,TAU);c.fill()
  }
 });
 wing.colorSpace=T.SRGBColorSpace;
 return new T.MeshBasicMaterial({map:wing,side:T.DoubleSide,transparent:true,color:0xe3e7f1,opacity:.83,depthWrite:false})
}
const wingMats=[membrane(false),membrane(true)];
for(let s of [-1,1]){
 const joint=group(body);joint.position.set(s*.064,.211,-.098);flaps.push([joint,s]);
 for(let i=0;i<2;i++){
  const w=i?.94:1.33,h=i?.78:1.02,g=new T.PlaneGeometry(w,h,26,18).translate(w*.5,h*.5,0);
  const pos=g.attributes.position;
  for(let j=0;j<pos.count;j++)pos.setZ(j,-.24*(pos.getX(j)/w)**2+.038*sin(pos.getY(j)*8));
  const m=add(new T.Mesh(g,wingMats[i]),joint);m.scale.set(s,i?-1:1,1);m.rotation.z=s*(i?.02:-.055);m.renderOrder=64-i;
 }
}
halo(body,0,.26,-.36,2.69,0xffdf8d,.29);
halo(locks,-.08,-.51,.39,.42,0xffd371,.49);
for(const q of [body,locks,dress,head,...arms.map(a=>a[0]),...tails.map(a=>a[0])])joinParts(q);
function sway(t,speed){
 locks.rotation.x=-.052-.055*sin(t*2.6)-speed*.025;locks.rotation.z=.104*sin(t*2.4);
 dress.rotation.y=.09*sin(t*2);dress.rotation.x=-.056-.03*sin(4*t);
 head.rotation.y=.18*sin(t*.84);head.rotation.z=.06*sin(t*1.7);
 for(let [a,s] of arms)a.rotation.z=s*(.12+.18*sin(2.74*t)+speed*.019);
 for(let [a,s] of tails){a.rotation.z=s*(.06+.16*cos(t*2.57+s));a.rotation.x=-.022*speed+.09*cos(t*2.4+s)}
}

