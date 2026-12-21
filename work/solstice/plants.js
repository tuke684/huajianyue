// 植被使用两套四色叶片图集。矮草、树梢和藤蔓各自有不同的摆动幅度。
const leavesTex=picture('bloom'),forestTex=picture('flora');
const canopyMaterial=(map,kind)=>{
 const m=new T.MeshBasicMaterial({map,alphaTest:kind===1?.47:.39,side:T.DoubleSide,vertexColors:true});
 m.customProgramCacheKey=()=>'plant:'+kind;
 m.onBeforeCompile=s=>{
  s.uniforms.nightfall=uniforms.nightfall;s.uniforms.clockTime=uniforms.clk;s.uniforms.avatar=uniforms.avatar;
  s.vertexShader='varying float groundCard;varying float blade;varying vec3 leafPos;\nuniform float clockTime;\n'+s.vertexShader.replace('#include <project_vertex>',`
    vec4 cp=instanceMatrix*vec4(transformed,1.);
    float tip=clamp(position.y+.5,.0,1.);
    blade=tip;
    groundCard=step(uv.y,.498);
    float flex=FLEX;
    float w=sin(cp.x*.71+cp.z*.57+clockTime*1.73)+.58*sin(cp.z*2.94-clockTime*1.23);
    cp.x+=flex*w;
    cp.z+=flex*.56*sin(clockTime+cp.x);
    if(groundCard>.5){
     vec3 eyeDir=normalize(vec3(cameraPosition.x-instanceMatrix[3].x,0.,cameraPosition.z-instanceMatrix[3].z));
     vec3 side=normalize(vec3(eyeDir.z,0.,-eyeDir.x));
     vec3 right=normalize(instanceMatrix[0].xyz);float facing=dot(right,side);
     if(facing<0.)side=-side;
     float bend=1.-smoothstep(.19,.59,abs(facing));
     cp.xyz+=(side-right)*length(instanceMatrix[0].xyz)*position.x*bend*.713;
    }
    vec4 wp=modelMatrix*cp;
    leafPos=wp.xyz;
    vec4 mvPosition=viewMatrix*wp;
    gl_Position=projectionMatrix*mvPosition;
   `.replace('FLEX',kind===0?'(.021+.04*tip)':kind===1?'.023*tip':'.016*tip'));
  s.fragmentShader='varying float groundCard;varying float blade;uniform float nightfall;uniform vec3 avatar;varying vec3 leafPos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 offset=leafPos-cameraPosition;
    float viewDistance=length(offset);
    // 掠过枝头时柔和地移开近在镜头前的花叶，镜头和精灵之间留出视线。
    if(viewDistance<12.){
     vec3 arm=avatar-cameraPosition;
     float u=clamp(dot(offset,arm)/dot(arm,arm),0.,1.);
     float gap=length(offset-u*arm);
     float thin=smoothstep(1.18,2.91,viewDistance);
     if(dot(arm,arm)<177.)thin*=smoothstep(.68,1.42,gap+.87*smoothstep(.85,1.,u));
     float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     if(thin<grain)discard;
    }
    float pixieLight=exp(-.61*length(leafPos-avatar));
    float mood=sin(leafPos.z*.6+leafPos.x*.29)*cos(leafPos.x*.44-leafPos.z*.38);
    vec3 palette=mix(vec3(1.,.926,.957),vec3(.137,.231,.47),nightfall);
    if(groundCard>.5){
     float distanceFade=smoothstep(6.,27.,distance(cameraPosition,leafPos));
     vec3 floorColor=mix(vec3(.039,.07,.034),vec3(.083,.089,.034),smoothstep(.11,.23,vColor.r-vColor.b));
     outgoingLight=mix(outgoingLight,outgoingLight*1.136+floorColor*(1.-blade*.24),distanceFade*.836);
    }
    outgoingLight*=palette*(.91+.116*mood);
    float local=exp(-.37*length(leafPos-vec3(-3.3,6.,-4.98)));
    outgoingLight+=diffuseColor.rgb*(vec3(.43,.76,.91)*pixieLight*(.51+nightfall*2.)+vec3(1.,.393,.109)*local*(.7+nightfall*.76));
    #include <opaque_fragment>
   `)
 };
 return m
};
const foliageMaterials=[canopyMaterial(leavesTex,0),canopyMaterial(leavesTex,1),canopyMaterial(forestTex,2),canopyMaterial(forestTex,1)];
const cards=Array.from({length:8},(_,i)=>{
 const q=i%4,tree=q<2,seg=i===4?2:tree?3:1;
 const plane=new T.PlaneGeometry(1,1,seg,i===4?3:tree?3:1),uv=plane.attributes.uv,p=plane.attributes.position,c=[];
 for(let j=0;j<uv.count;j++){
  const u=uv.getX(j),v=uv.getY(j);
  let edge=i===4?.5:i>=4?.502:.502;
  uv.setXY(j,.008+(q%2)*.5+.484*u,(q<2?edge:i>=4?.031:.019)+v*(q<2?.495:i>=4?.464:.469));
  if(tree){
   const bulge=i===4?.278*(1.-v):.327*sin(v*pi);
   p.setZ(j,bulge*sin(u*pi)-.024*sin(u*TAU+v*2.));
  }else{
   const lean=(i%2===0?.238:-.234)*v;
   p.setZ(j,lean*(u===0?.39:1.07))
  }
  let l=tree?.58+.48*v:.29+.86*v;
  c.push(l,l,l)
 }
 plane.setAttribute('color',new T.Float32BufferAttribute(c,3));
 return plane
});
const plantSet=Array.from({length:8},()=>[]);
function bush(i,x,y,z,w,h,angle=0,tint=0xffffff,tilt=0,bend=0){
 temp.position.set(x,y,z);temp.scale.set(w,h,Math.abs(w));temp.rotation.set(bend,angle,tilt,'YXZ');temp.updateMatrix();
 plantSet[i].push([temp.matrix.clone(),color(tint)])
}
function plantAll(){
 for(let i=0;i<8;i++){
  const items=plantSet[i];if(!items.length)continue;
  const canopy=i%4<2;
  const m=add(new T.InstancedMesh(cards[i],foliageMaterials[i>>1],items.length),canopy?groundGroup:detail);
  m.castShadow=canopy;
  if(!canopy)m.userData.near=true;
  items.forEach(([mat,c],n)=>{m.setMatrixAt(n,mat);m.setColorAt(n,c)});items.length=0
 }
}
function fern(X,Y,Z,w,tint){
 for(let j=0;j<2;j++)bush(6,X,Y+w*.32,Z,w*1.21,w,random(-.38,.38)+j*pi/2,tint,random(-.08,.08))
}
function forest(b){
 for(let j=0;j<pineList.length;j++){
  const [x,y,z,h,snow]=pineList[j],angle=j*1.132;
  const tint=color(snow?0xc5e5ff:0x99c6cc).multiplyScalar(snow?1.71:random(.61,1.18));
  for(let a=0;a<3;a++)bush(4,x,y+.422*h,z,h*(.71+.108*sin(a)),h,angle+pi*a/3,tint,0,random(-.065,.073));
  if(!b.bare&&j%2===0&&!snow)fern(x+.8,y-.28,z,h*.31,tint);
 }
 canopyShade(b);
 if(b.type==='wild'&&b.r>16&&!b.bare&&!b.chill){
  for(let i=0;i<206;i++){
   const a=i*2.399961,d=coastRadius(b,a)*sqrt(random())*.92,X=b.x+d*cos(a),Z=b.z+d*sin(a),Y=top(b,X,Z),h=random(.4,1.707);
   if(Y<.67)continue;
   bush(i%11===0?7:i%3===1?6:3,X,Y+.353*h,Z,h*1.371,h,a,color(i%11?0xa4d098:0xfdefdf).multiplyScalar(random(.71,1.126)))
  }
 }
 pineList.length=0;
 plantAll()
}
const pineList=[];
function field(b){
 const home=!b.i,{x,z,r,hue}=b;
 for(let i=0;i<(home?5100:2780);i++){
  let a=i*2.39996,d=coastRadius(b,a)*sqrt(random())*.946,X=x+cos(a)*d,Z=z+sin(a)*d;
  if(home&&i>1350){
   X=random(-12,12);Z=random(-10,5);
   if(hypot(X-x,Z-z)>r*.952)continue
  }
  const Y=top(b,X,Z);
  if(fromStream(b,X,Z)<1.24)continue;
  if(Y<.15||(!home&&footpath(b,X,Z)<1.61&&d<r*.635&&i%19))continue;
  const m=sin(X*.62+Z*.57)*cos(Z*.328-X*.283)+.38*sin(X*.173-Z*.96);
  let s=home?random(.19,.78):random(.5,2.25);
  if(home&&i>1350&&abs(X)<1.72&&Z>2.28)s*=.76;
  if(home&&i%53===0)s*=1.43;
  const blossom=random()<.155+.141*m;
  const species=b.chill?7:blossom?(m>.29?2:7):(i%6===0?6:3);
  const light=home?.43+.31*random()+.18*m:random(.49,1.02);
  const base=b.chill?0xb8cdea:b.gold?0xffc485:blossom?0xfff1ee:0x8ac4d5;
  const col=color(base).multiplyScalar(light*(blossom?1.65:.82));
  if(b.chill||!home&&Y<b.base+.636||!home&&d>b.r*.804&&i%3!==1)continue;
  bush(species,X,Y+.338*s,Z,s*random(.91,1.42),s,random(-pi*.45,pi*.45),col,random(-.19,.19));
  if(s>.91&&(blossom||i%2===1))bush(species,X,Y+.345*s,Z,s*1.3,s,pi/2,col);
 }
 if(home){
  for(let i=0;i<26;i++){
   const X=random(-8.65,-3.6),Z=random(-6,-3.21),Y=top(b,X,Z);fern(X,Y,Z,random(.43,1.28),0x98caae)
  }
 }
}
