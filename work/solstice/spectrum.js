function seaSpectrum(){
 const n=512,h=new Float32Array(n*n),data=new Uint8Array(n*n*4);
 const save=seed;seed=5861;
 const cs=Array.from({length:n},(_,i)=>cos(i*TAU/n));
 for(let j=0;j<142;j++){
  const angle=random(-1.13,1.13)+.18,freq=6*2**random(0,4.27);
  const u=Math.round(freq*sin(angle)),v=Math.round(freq*cos(angle)),amplitude=1/freq,phase=Math.floor(random(0,n));
  for(let i=0,k=0;i<n;i++){
   let q=i*v+phase;
   for(let x=0;x<n;x++)h[k++]+=cs[(q+x*u)&511]*amplitude
  }
 }
 // 留出透明通道给水下光斑。平铺的焦散网格沿波面流动。
 const cell=Array.from({length:16*16},()=>[random(.08,.92),random(.08,.92)]);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const k=y*n+x,i=k*4;
  data[i]=clamp(128+236*(h[y*n+((x+1)&511)]-h[y*n+((x-1)&511)]),0,255);
  data[i+1]=clamp(128+178*(h[((y+1)&511)*n+x]-h[((y-1)&511)*n+x]),0,255);
  data[i+2]=clamp(128+164*h[k],0,255);
  let d0=4,d1=4;
  const u=x/32+.098*cos(y*TAU/64)+.192*sin((x-y)*TAU/128),v=y/32+.146*sin((x+y)*TAU/128)+.118*cos(x*TAU/64);
  const I=Math.floor(u),J=Math.floor(v);
  for(let a=I-1;a<=I+1;a++)for(let b=J-1;b<=J+1;b++){
   const pt=cell[(a&15)+16*(b&15)],d=(a+pt[0]-u)**2+(b+pt[1]-v)**2;
   if(d<d0){d1=d0;d0=d}else d1=min(d,d1)
  }
  const diff=sqrt(d1)-sqrt(d0);
  data[i+3]=Math.round(255*(.61*Math.exp(-432*diff*diff)+.39*Math.exp(-49*diff*diff)))
 }
 const a=new T.DataTexture(data,n,n);a.wrapS=a.wrapT=T.RepeatWrapping;a.magFilter=T.LinearFilter;
 a.generateMipmaps=true;a.minFilter=T.LinearMipmapLinearFilter;a.anisotropy=4;a.needsUpdate=true;seed=save;return a
}
function surfaceMesh(){
 const g=new T.PlaneGeometry(2,2,182,182).rotateX(-pi/2),p=g.attributes.position;
 const expand=v=>v*(29+58*v**2+175*v**4+3480*v**10);
 for(let i=0;i<p.count;i++)p.setXYZ(i,expand(p.getX(i)),0,expand(p.getZ(i)));
 return g
}
const swellCode=`
void swell(vec2 q,vec2 dir,float k,float height,float phase,inout vec3 sum){
 float a=k*dot(q,dir)-sqrt(9.81*k)*clk*.74+phase;
 sum+=height*vec3(k*dir*cos(a),sin(a));
}
vec3 waves(vec2 p){
 vec3 s=vec3(0.);
 swell(p,vec2(.39,.921),.59,.084,1.8,s);
 swell(p,vec2(-.74,.673),.91,.041,4.2,s);
 swell(p,vec2(.831,.556),1.8,.019,2.3,s);
 swell(p,vec2(-.13,.992),2.76,.012,1.2,s);
 swell(p,vec2(.632,.775),3.4,.005,5.,s);
 return s;
}
`;
