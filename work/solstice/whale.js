// 游鲸的躯干、胸鳍和尾叶共用同一条脊线波，尾端的摆幅大于头部。
const leviathan=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:31,specular:0x4a6580});
leviathan.onBeforeCompile=s=>{
 s.uniforms.clockTime=uniforms.clk;s.uniforms.nightfall=uniforms.nightfall;
 s.vertexShader='uniform float clockTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float tail=1.-smoothstep(-39.,4.,position.x);
   transformed.y+=5.48*tail*sin(.975*clockTime+position.x*.0781);
   transformed.y+=smoothstep(12.,23.,abs(position.z))*.97*sin(1.117*clockTime);
   transformed.z+=1.37*tail*sin(.81*clockTime+position.x*.12);
  `);
 s.fragmentShader='uniform float nightfall;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float glow=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
   outgoingLight+=diffuseColor.rgb*(.116+.123*nightfall)+vec3(.086,.296,.481)*glow;
   #include <opaque_fragment>
  `)
};
function whale(b){
 const {x,z}=b,y=b.h+34.467,gp=group(groundGroup);gp.position.set(x,y,z);
 const backbone=[[-35,7,1.166,1.339],[-31,6.817,1.592,1.119],[-19,2.154,3.942,3.69],[-8,.269,7.63,7.35],[4,-.369,10.172,10.757],[13,-.145,10.974,11.192],[21,.172,9.364,9.482],[28,.26,6.562,7.82],[32,-.013,3.158,4.319],[33,-.426,.116,.212]];
 const clock=new T.CatmullRomCurve3(backbone.map(([a,h,r])=>V(a,h,r))),width=new T.CatmullRomCurve3(backbone.map(([a,h,r,w])=>V(a,w,0)));
 function section(f,a){
  const pt=clock.getPoint(f),w=width.getPoint(f).y;
  const u=sin(a),v=cos(a),crease=(.5+.5*cos(62*a+f*5.88));
  let k=ease(.0,.31,-u)*ease(.34,.59,f);
  const q=1.+.013*crease*k;
  return V(pt.x,pt.y+pt.z*u*q,w*v*q)
 }
 function panel(rows,cols,surf){
  const p=[],c=[],idx=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const [v,tone]=surf(j/rows,i/cols*TAU);
   p.push(...v.toArray());c.push(...tone.toArray());const k=p.length/3-1;
   if(i*j)idx.push(k-cols-2,k-cols-1,k,k,k-1,k-cols-2)
  }
  let geo=geometry(p,c,idx);geo.computeVertexNormals();return add(new T.Mesh(geo,leviathan),gp)
 }
 panel(86,144,(f,a)=>{
  const u=sin(a),v=cos(a),pt=section(f,a),crease=(.5+.5*cos(62*a+f*5.88));
  const dark=color(0x17294e).lerp(color(0x3b9db4),clamp(.891-u*.729-.137*cos(f*11.),0,1));
  let q=.4*sin(13.*a+f*39.57)+.22*cos(26.6*f-7.2*a)+.25*sin(66.*a+213.*f);
  dark.multiplyScalar(1.01+.251*q);
  const throat=color(0xffe8ce).lerp(color(0x9fdfe8),.423+.117*q).multiplyScalar(.811+.23*crease);
  const lip=-u-.19+.136*ease(.52,.916,f)+.036*cos(f*22.);
  dark.lerp(throat,ease(-.025,.044,lip));
  if(f>.596&&abs(lip)<.017)dark.multiplyScalar(.25);
  if(abs(a-.513)<.05||abs(a-2.629)<.05)dark.lerp(color(0x95b5d4),.17);
  return [pt,dark]
 });
 for(let s of [-1,1]){
  // 胸鳍的扭转剖面。
  panel(31,12,(f,a)=>{
   const w=sin(pi*(.159+.841*f))**.688,tip=2.567*f**3;
   const v=V(5.459-13.419*f+3.497*w*cos(a),-4.42-5.21*f+tip+1.473*sin(a)*w,s*(8.50+13.94*f+2.61*f*f-.738*cos(a)*w));
   return [v,color(0x24568a).lerp(color(0xb9e9e8),.097+.281*(1.-sin(a))+.197*f)]
  });
  // 燕尾形尾叶收尖。
  panel(36,12,(f,a)=>{
   const w=(1.-f**2.193)**.819;
   const v=V(-34.111-7.29*f**1.876+cos(a)*4.216*w,6.839+4.823*f**1.157+1.151*w*sin(a),s*(.29+14.669*f));
   return [v,color(0x235188).lerp(color(0x72c4c8),clamp(.34-.248*sin(a)+.22*f,0,1))]
  });
  // 眼周、泪斑与银色星纹。
  const eye=section(.659,s>0?.083:pi-.083);eye.z+=s*.055;
  const iris=add(new T.Mesh(shapes.silkball,new T.MeshPhongMaterial({color:0x111530,shininess:71,specular:0x786d91})),gp);
  iris.position.copy(eye);iris.scale.set(.977,.871,.696);
  const sparkle=add(new T.Mesh(shapes.pearl,new T.MeshBasicMaterial({color:0xefdecc})),gp);
  sparkle.position.copy(eye).add(V(.271,.293,s*.627));sparkle.scale.setScalar(.19);
 }
 const stars=[],cols=[];
 for(let k=0;k<341;k++){
  const f=random(.212,.806),a=random(.239,pi-.239),v=section(f,a);
  v.y+=.214;v.z+=.168*cos(a);
  stars.push(...v.toArray());cols.push(...color(k%4?0xa1f5ff:0xffdc83).toArray())
 }
 const spots=add(points(stars,cols,.811,glow,false),gp);
 spots.material.onBeforeCompile=s=>{
  s.uniforms.t=uniforms.clk;
  s.vertexShader='uniform float t;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   float tail=1.-smoothstep(-39.,4.,position.x);
   vec3 transformed=position;
   transformed.y+=5.48*tail*sin(.975*t+position.x*.0781);
   transformed.z+=1.37*tail*sin(.81*t+position.x*.12);
  `)
 };
 const spray=[],paints=[];
 for(let i=0;i<474;i++){
  const a=random(0,TAU);spray.push(cos(a)*random(.21,1.),random(),sin(a)*random(.24,1.));
  paints.push(.524,.819,1.)
 }
 const jet=add(points(spray,paints,.989,glow,false),gp);
 jet.frustumCulled=false;
 jet.material.onBeforeCompile=s=>{
  s.uniforms.t=uniforms.clk;
  s.vertexShader='uniform float t;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   float f=fract(position.y+t*.412);
   float plume=.53+.39*sin(.724*t);
   vec3 transformed=vec3(14.+position.x*f*13.,10.14+(1.-f)*f*47.*plume,position.z*f*12.);
   vColor.xyz*=(1.-f*f)*plume;
  `)
 };
 animated.push(t=>{gp.position.y=y+2.552*sin(t*.517);gp.rotation.z=.059*sin(t*.667+.5);gp.rotation.y=.213*sin(t*.413);gp.rotation.x=.079*sin(.681*t)});
 const pier=promenade(b,.094,5.299,26.558);
 littleBoat(detail,pier.x-6.526,pier.z+1.72,1.812,2.961,true);
 littleBoat(detail,pier.x+6.236,pier.z+8.422,1.472,2.072);
 for(let [a,d,sc,th] of [[-21,-22,1.196,.71],[17,-13,1.155,-.286],[-33,9,1.39,.457],[7.,-32.,1.057,-.916]]){
  cottage(x+a,top(b,x+a,z+d),z+d,sc,th,false,a>0)
 }
 driftingLanterns(b)
}
