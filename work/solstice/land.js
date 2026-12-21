// 新岛屿只需填写名称、东西坐标、南北坐标、半径、高度、地标、主色、星语。
const sites=[
 ['初樱岸',-10,19,31,2.4,'sakura',0xff82b4,'第一片花瓣，记得你出发的地方。'],
 ['月环屿',48,-214,37,4,'ring',0x9bafff,'月亮在水面藏了一扇门。'],
 ['流灯镇',-165,-187,65,7,'town',0xffad74,'万家灯火，等一阵晚风。'],
 ['紫藤谷',-405,-98,74,14,'arch',0xbe80fc,'花藤垂落，像一场紫色的雨。'],
 ['云上城',-641,-332,77,17,'castle',0xffb7e2,'云朵替你保管了一个梦。'],
 ['星瀑台',-377,-547,81,22,'falls',0x72ebff,'水从星空来，又回到湖里。'],
 ['琉璃湾',-58,-740,87,10,'crystals',0x70eafa,'每一面水晶，都照见一片天空。'],
 ['望夜塔',310,-489,61,13,'tower',0xff9c69,'橘色的灯，为远行者亮着。'],
 ['银雪林',540,-736,99,22,'snow',0xcfdeff,'一片雪花，也能拥抱远山。'],
 ['鲸歌港',775,-382,72,9,'whale',0x7ccaff,'听，云海里有鲸在唱歌。'],
 ['风车原',450,-161,77,12,'mill',0xffcf6a,'风把麦田吹成金色的浪。'],
 ['莲花渡',223,99,45,4,'lotus',0xff96c8,'莲花开时，湖面也在微笑。'],
 ['千羽庭',582,232,75,12,'gate',0xff674d,'从一扇红门，飞往下一扇。'],
 ['萤火森',765,599,94,16,'mushroom',0x6bffce,'小小萤光，也能点亮整座森林。'],
 ['弦月宫',402,693,70,11,'crescent',0xfdca81,'弯月是星星的摇篮。'],
 ['星轨岛',112,452,60,9,'orbit',0xc197ff,'每颗星星都有自己的旅行。'],
 ['晚霞寺',-193,733,84,19,'pagoda',0xff978f,'晚霞把最后一抹红留在塔尖。'],
 ['铃兰径',-503,493,70,11,'bells',0xf3eaff,'风经过时，山谷轻轻响。'],
 ['暮光丘',-770,165,98,21,'ruins',0xe6bc7c,'岁月走过，石柱间开满了花。'],
 ['彩虹桥',-279,188,57,8,'rainbow',0x8de3b9,'跨过彩虹，花还在原地等你。']
].map(([name,x,z,r,h,type,hue,poem],i)=>({name,x,z,r,h,type,hue,poem,i,base:type==='castle'?78:type==='falls'?47:0}));
const shapes={stone:granite(6,1),rock:granite(1,2),ball:new T.IcosahedronGeometry(1,1),cube:new T.BoxGeometry(),pole:new T.CylinderGeometry(1,1,1,20),branch:new T.CylinderGeometry(.61,1,1,7,1,true),spire:new T.ConeGeometry(1,1,8),gem:new T.OctahedronGeometry(),ring:new T.TorusGeometry(1,.056,6,56),rail:new T.TorusGeometry(1,.015,5,52)};
const lit=new T.MeshLambertMaterial({flatShading:true}),bright=new T.MeshBasicMaterial({color:new T.Color(1.76,1.57,1.43)}),white=0xfff1bc,wood=0x673b54,rock=0x626084;
const haloMat=new Map();
function halo(parent,x,y,z,r,c=0xffad53,opacity=.8){
 const k=c+'-'+opacity;
 if(!haloMat.has(k))haloMat.set(k,new T.SpriteMaterial({map:glow,color:c,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}));
 const a=add(new T.Sprite(haloMat.get(k)),parent);a.position.set(x,y,z);a.scale.setScalar(r);return a
}
const temp=new T.Object3D(),up=V(0,1,0);
let batch={},groundGroup,detail,blossoms=[],animated=[];
function part(k,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,shine=false){
 temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz);
 temp.updateMatrix();(batch[k+(shine?'!':'')]??=[]).push([temp.matrix.clone(),color(c)])
}
function branch(a,b,r,c=wood,k='branch'){
 let v=b.clone().sub(a);temp.position.copy(a).lerp(b,.5);temp.scale.set(r,v.length()+r*.18,r);
 temp.quaternion.setFromUnitVectors(up,v.normalize());temp.updateMatrix();
 (batch[k]??=[]).push([temp.matrix.clone(),color(c)])
}
function finish(parent){
 for(let [key,list] of Object.entries(batch)){
  const shape=key.replace('!','');
  let shader=key.endsWith('!')?bright:distantShapes[shape]|| (shape==='gem'?lit:['rock','stone'].includes(shape)?rockMat:['eave','cupola','hip','shingles'].includes(shape)?tileMat:['branch','board'].includes(shape)?woodMat:['column','wall','foundation','taper','buttress','archway','lintel'].includes(shape)?masonryMat:smooth);
  let m=add(new T.InstancedMesh(shapes[shape],shader,list.length),parent);
  m.castShadow=m.receiveShadow=shader!==bright;
  const cheap=[masonryMat,tileMat,woodMat,rockMat].includes(shader)?farMat:null;
  if(currentSite)currentSite.lod.push([m,shapes[shape],smallForms[shape],shader,cheap]);
  stageParts(m,shape,list,shader)
 }
 batch={}
}
const petalTex=tex(64,(c,n)=>{c.fillStyle='white';for(let i=0;i<5;i++){let a=i*1.256;c.beginPath();c.arc(32+15*cos(a),32+15*sin(a),14,0,TAU);c.fill()}});
function points(p,c,size,map=petalTex,opaque=true){
 let mat=new T.PointsMaterial({size,vertexColors:true,map,transparent:!opaque,alphaTest:opaque?.48:.015,depthWrite:opaque,blending:opaque?T.NormalBlending:T.AdditiveBlending});
 return new T.Points(geometry(p,c),mat)
}
function tree(x,y,z,h,hue,hero=false,green=false){
 const bark=hero?0x51314b:0x443457;
 let root=V(x,y-.4,z),fork=V(x-h*.065,y+h*.28,z),tip=V(x+h*.047,y+h*.5,z+.02*h);
 branch(root,fork,h*.066,bark);branch(fork,tip,h*.049,bark);
 if(hero)for(let i=0;i<10;i++)branch(V(x,y+1,z),V(x+cos(i)*2.6,y-.42,z+sin(i)*2.6),.49,bark);
 const n=green?4:7;
 for(let i=0;i<n;i++){
  let a=i*2.4,l=h*random(.22,.58),v=V(cos(a),0,sin(a)),start=i%3?tip:fork;
  let k=start.clone().addScaledVector(v,l*.55);k.y+=h*random(.08,.18);
  let end=k.clone().addScaledVector(v,l*.57);end.y+=h*random(.07,.22);
  branch(start,k,h*.025,bark);branch(k,end,h*.017,bark);
  const r=random(.167,.258)*h;
  if(hero&&end.x>-3.5)end.y+=2.4;
  const shadow=green?color(0x98c4ac).multiplyScalar(.79):color(hue).lerp(color(0xffffff),.51);
  for(let k=0;k<(green?2:3);k++)bush(green?5:0,end.x,end.y,end.z,2.91*r,r*2.37,k*pi/3,shadow,random(-.43,.38),random(-.51,.5));
  bush(green?5:0,end.x,end.y+.267*r,end.z,2.63*r,2.68*r,a,shadow,.15*cos(i),-1.43+.113*sin(3*i));
  if(i%2===0&&!green)bush(1,end.x,end.y-r*.77,end.z,r*1.67,r*1.7,a,shadow)
 }
}
function lantern(x,y,z,len,r=.25){
 part('pole',x,y-len/2,z,.017,len,.017,wood);
 y-=len;part('ball',x,y,z,r,r*1.29,r,0xffcd84,0,0,0,true);
 for(const d of [-1,1])part('pole',x,y+d*r*1.16,z,r*.63,r*.22,r*.63,0x8d433d);
 part('pole',x,y-r*1.92,z,.04,r*1.35,.04,0xeb503a);halo(detail,x,y,z,r*10)
}
function fir(x,y,z,h,snow){
 pineList.push([x,y,z,h,snow])
}
