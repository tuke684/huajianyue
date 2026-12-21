// 拱窗、檐瓦、旗帜、回廊和沿岸木栈道可在不同岛屿组合。
function outlineShape(p){
 const shape=new T.Shape();
 p.forEach(([x,y],j)=>{if(j)shape.lineTo(x,y);else shape.moveTo(x,y)});
 shape.closePath();
 return new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false}).translate(0,0,-.5)
}
function archedShape(){
 const sh=new T.Shape();sh.moveTo(-.5,0);sh.lineTo(.5,0);sh.lineTo(.5,.681);
 sh.quadraticCurveTo(.456,.868,0,1);sh.quadraticCurveTo(-.456,.868,-.5,.681);sh.closePath();
 return new T.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false,curveSegments:6}).translate(0,0,-.5)
}
addForm('lancet',archedShape(),smooth,outlineShape([[-.5,0],[.5,0],[.5,.686],[0,1],[-.5,.686]]));
addForm('gable',outlineShape([[-.5,0],[.5,0],[0,1]]),masonryMat);
addForm('conic',lathe([[0,0],[.996,0],[1,.027],[.943,.059],[.867,.088],[.64,.317],[.44,.503],[.27,.71],[.088,.938],[0,1]],28),tileMat,new T.ConeGeometry(1,1,12).translate(0,.5,0));
function tileRoof(n=16,N=10){
 const p=[],t=[],idx=[];
 for(let face=0;face<4;face++){
  const a=face*pi/2;
  for(let j=0;j<=N;j++)for(let i=0;i<=n;i++){
   const f=j/N,g=i/n,dist=(1.-f)*.91+.09,side=g*2.-1.;
   const edge=.146*(1.-f)**2*Math.abs(side)**3;
   const h=.058+.248*f+.694*f*f+edge+.008*cos(12*side*pi)*(1.-f);
   p.push((sin(a)+side*cos(a))*dist,h,(cos(a)-side*sin(a))*dist);
   t.push(g,f);
   const v=p.length/3-1;
   if(i*j)idx.push(v-n-2,v-n-1,v,v,v-1,v-n-2)
  }
 }
 const geom=geometry(p,null,idx);geom.setAttribute('uv',new T.Float32BufferAttribute(t,2));geom.computeVertexNormals();return geom
}
addForm('hip',tileRoof(28,11),tileMat,tileRoof(5,3));
const bannerFabric=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
bannerFabric.onBeforeCompile=s=>{
 s.uniforms.time=uniforms.clk;
 s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float u=uv.x;
   float breeze=instanceMatrix[3].x*.357-time*3.068;
   transformed.y+=sin(breeze+u*6.)*.116*u;
   transformed.z+=sin(breeze+u*8.)*.391*u;
 `)
};
function bannerGeometry(){
 const g=new T.PlaneGeometry(1,1,12,3).translate(.5,0,0),p=g.attributes.position,c=[];
 for(let i=0;i<p.count;i++){
  let f=p.getX(i),y=p.getY(i);
  p.setXYZ(i,f,(1.-.879*f*f)*y-.157*f,0);
  let l=.81+.19*cos(2.37*pi*f);c.push(l,l,l)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g
}
addForm('streamer',bannerGeometry(),bannerFabric);
function flag(x,y,z,h,c=0xc53550){
 spin('rod',x,y+h*.438,z,h*.0156,h*1.21,iron);
 sphere(x,y+h,z,h*.057,gild);
 part('streamer',x,y+h*.773,z,h*.87,h*.319,h*.58,c,0,.232,0)
}
function lancet(x,y,z,a,w,h,lightColor=honey,full=true){
 const {plank}=frame(x,z,a),T=.071*w;
 plank(0,y-.061*h,0,w*1.26,h*1.101,T*1.39,0x885c51,'lancet');
 plank(0,y-.036*h,T*.59,w*1.14,h*1.062,T,gild,'lancet');
 plank(0,y,T*1.116,w,h,T,0x42303c,'lancet');
 plank(0,y+.048*h,T*1.61,w*.832,h*.879,T*.434,lightColor,'lancet',true);
 if(full){
  plank(0,y+.412*h,T*1.91,w*.074,h*.79,T*.77,iron,'cube');
  for(let j=0;j<2;j++)plank(0,y+h*(.332+.289*j),T*1.91,w*.907,h*.036,T*.76,iron,'cube');
  plank(0,y-.032*h,0,w*1.45,.068*h,T*6.32,0xc3a88b,'wall')
 }
}
function roundWindows(x,z,y,r,n,w,h,phase,litEvery=3,full=true){
 for(let i=0;i<n;i++){
  let a=phase+i*TAU/n;
  const c=(i+Math.floor(y))%litEvery===0?0xb6683b:(i%2===1?0xffcd89:0xf79a54);
  lancet(x+r*sin(a),y,z+r*cos(a),a,w,h,c,full)
 }
}
function hipRoof(x,y,z,w,d,h,tone=tileBlue,turn=0,rich=true){
 const {pos,plank}=frame(x,z,turn);
 plank(0,y,0,w,h,d,tone,'hip');
 plank(0,y+h*.042,0,w*1.87,h*.112,d*1.87,cedar,'board');
 plank(0,y+h*.101,0,w*1.894,h*.038,d*1.894,gild,'cube');
 for(let u of [-1,1]){
  for(let v of [-1,1]){
   const q=(t)=>pos(u*w*(1.-t*.91),y+h*(.214+.032*t+.743*t*t),v*d*(1.-t*.91));
   const corner=q(0);
   if(rich){
    curved([corner,q(.34),q(.68),q(1)],.031*h,0xc28b59,'rod',7);
    sphere(corner.x,corner.y+.06*h,corner.z,.054*h,gild)
   }
   const post=pos(u*w*.827,y+.059*h,v*d*.827);
   spin('rod',post.x,post.y,post.z,.056*h,.267*h,cedar)
  }
  if(rich){
   const curve=(i,axis)=>pos((axis?w*i:u*w),y+h*(.075+.145*abs(i)**3),axis?u*d:i*d);
   for(let axis of [0,1])curved([-1,-.66,0,.66,1].map(i=>curve(i,axis)),.029*h,0x966754,'rod',9)
  }
 }
}
function cottage(x,y,z,s=1,angle=0,wintry=false,rose=false){
 const {plank,pos}=frame(x,z,angle);
 const b=(X,Y,Z,W,H,D,c,shape='board',glow=false,rx=0,rz=0)=>plank(X*s,y+Y*s,Z*s,W*s,H*s,D*s,c,shape,glow,rx,rz);
 const height=4.72,slate=wintry?0xe1e7fb:rose?0x853d43:0x35475c;
 b(0,-.73,0,9.13,2.02,6.53,0x8b8081,'wall');
 b(0,2.456,0,8.77,4.74,6.08,wintry?0x804b3c:0xffddb1,wintry?'board':'wall');
 b(0,.31,0,9.29,.46,6.56,0x5c4043);
 b(0,height,0,8.79,3.02,6.07,wintry?0x995938:0xf5cf99,'gable');
 b(0,height*.73,0,8.994,.18,6.29,cedar);
 for(let j of [-1,1]){
  b(j*2.57,6.19,0,6.06,.242,7.52,slate,'shingles',false,0,-j*.557);
  b(j*5.065,4.59,0,.232,.267,7.69,cedar);
  for(let f of [-1,1])b(j*2.57,6.137,3.72*f,6.13,.264,.224,cedar,'board',false,0,-j*.557);
  for(let k=-1;k<2;k++){
   b(j*4.384,2.51,k*2.98,.229,4.79,.242,cedar);
   b(k*4.313,2.51,j*3.038,.193,4.75,.216,cedar)
  }
  b(0,4.64,j*3.08,9.05,.275,.226,cedar);
  for(let side of [-1,1]){
   const X=2.826*side;
   b(X,2.54,j*3.084,1.96,2.291,.124,cedar);
   b(X,2.54,j*3.176,1.67,1.98,.091,j===-1?0xffb350:0xcc7742,'cube',true);
   for(let y1 of [2.17,2.88])b(X,y1,j*3.265,1.83,.068,.081,cedar);
   b(X,2.55,j*3.265,.086,2.15,.08,cedar);
   b(X,1.367,j*3.29,2.075,.163,.46,0x683431)
  }
  b(0,5.47,j*3.159,1.07,1.39,.181,gild,'lancet');
  b(0,5.59,j*3.268,.856,1.08,.087,0xffbf5c,'lancet',true);
  b(j*4.437,2.44,-1.26,.167,2.19,1.43,cedar);
  b(j*4.547,2.44,-1.26,.082,1.97,1.22,0xffaf52,'cube',true);
  b(j*4.633,2.44,-1.26,.062,.099,1.27,cedar)
 }
 b(0,7.84,0,.265,.292,7.774,gild);
 b(2.978,6.868,1.239,.987,4.18,1.143,0x997468,'wall');
 b(2.978,8.917,1.239,1.22,.24,1.362,0xc18961,'wall');
 b(0,1.89,-3.188,1.984,3.274,.237,0x472632);
 b(0,1.904,-3.32,1.593,3.016,.193,cedar);
 b(.57,1.65,-3.54,.139,.178,.25,gild);
 b(0,3.897,-3.682,3.453,.192,1.72,slate,'shingles',false,-.316);
 for(let j=0;j<3;j++)b(0,.356-j*.189,-3.36-.406*j,2.67,.348,1.021,0xa69084,'wall');
 const lamp=pos(-1.27*s,y+3.72*s,-3.668*s);
 pendant(lamp.x,lamp.y,lamp.z,.644*s,.285*s,true)
}
function promenade(b,angle,width,length,shift=0){
 const {x,z}=b;
 const {plank,pos}=frame(x,z,angle);
 const front=coastRadius(b,Math.atan2(-cos(angle),-sin(angle)))+shift;
 const n=Math.ceil(length/.578);
 for(let k=0;k<n;k++){
  const a=k/n,d=front-5.+length*a;
  const q=pos(0,0,-d),Y=max(.74,top(b,q.x,q.z)+.298);
  plank(0,Y,-d,width,.17,length/n*.966,k%2?0x9d6240:0xab724c);
  if(k%5===0){
   for(let s of [-1,1]){
    const pt=pos(width*.489*s,Y,-d);
    spin('pole',pt.x,Y*.479,pt.z,.093,Y+2.813,cedar);
    spin('pole',pt.x,Y+1.165,pt.z,.114,.136,gild);
    if(k%10===0){
     spin('paper',pt.x,Y+1.595,pt.z,.242,.364,honey,true);
     spin('spire',pt.x,Y+2.034,pt.z,.364,.346,tileBlue)
    }
    if(k>0){
     let D=d-5*length/n,end=pos(width*.489*s,0,-D);
     end.y=max(.74,top(b,end.x,end.z)+.298)+.956;
     pt.y+=.956;
     const mid=pt.clone().lerp(end,.5);mid.y-=.348;
     curved([pt,mid,end],.038,0xb07a50,'rod',6)
    }
   }
  }
 }
 return pos(0,0,-front-length+5.)
}
