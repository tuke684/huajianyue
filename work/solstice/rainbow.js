// 彩虹桥下的潮汐水道直接连通外海，桥的两端扎入岸石。
function runnel(b,u,v){
 if(b.type==='rainbow')return 9.72+1.72*cos(v*.097)-abs(u+1.65*sin(v*.085));
 if(b.type==='lotus')return b.r*.608-hypot(u,v)+1.37*sin(.256*u+.32*v);
 return -1e4
}
function archBridge(b){
 const {x,z,h}=b;
 const deck=u=>h+1.494+10.631*(1.-u*u);
 const n=48,L=28.52,w=4.346;
 for(let i=0;i<n;i++){
  let u=(i+.5)*2/n-1,X=x+u*L,Y=deck(u),a=-Math.atan(21.262*u/L);
  const a1=1.21/cos(a);
  part('board',X,Y,z,a1,.276,w*2.11,i%3?0xc2643d:0xaf503a,0,0,a);
  part('wall',X,Y-1.027,z,a1*1.016,1.96,w*1.941,i%2?0x987d86:0xb49a94,0,0,a);
  for(let s of [-1,1]){
   const Z=z+w*s;
   part('board',X,Y-.35,Z,a1*1.086,.509,.36,0xbd3220,0,0,a);
   for(let v of [.981,2.13])part('board',X,Y+v,Z,a1*1.062,.217,.243,v>2?0xb43622:0xb74927,0,0,a);
   if(i%2===0){
    spin('rod',X,Y+1.047,Z,.141,2.742,0xa73021);
    spin('dome',X,Y+2.439,Z,.179,.16,gild)
   }
   if(i%8===0){
    spin('pole',X,Y+1.784,Z,.219,3.347,cedar);
    spin('paper',X,Y+3.539,Z,.428,.631,honey,true);
    spin('eave',X,Y+3.941,Z,.727,.646,iron);
    haloLight(detail,X,Y+3.539,Z,6.341,0xff9f34,.532)
   }
  }
 }
 part('archway',x,h-1.849,z,22.276,12.01,w*1.746,0xb9958a);
 for(let s of [-1,1]){
  let X=x+20.33*s;
  part('wall',X,h*.5-.116,z,5.717,h+1.892,9.241,0x847481);
  for(let j=0;j<6;j++){
   let a=x+(28.952+j*.921)*s;
   part('wall',a,h+.64-j*.394,z,.949,.672,8.841,0xbda284)
  }
  for(let j=0;j<30;j++){
   const a=pi*(j+.5)/30,X=x+20.585*cos(a),Y=h-1.941+10.98*sin(a);
   const rot=Math.atan2(-10.89*cos(a),20.61*sin(a));
   part('wall',X,Y,z+s*3.751,.113*hypot(20.61*sin(a),10.94*cos(a)),2.631,.674,j%3?0xae8e82:0xd3b79d,0,0,rot)
  }
 }
 const spectral=new T.ShaderMaterial({
  transparent:true,side:T.DoubleSide,uniforms,depthWrite:false,
  vertexShader:`varying vec2 st;varying vec3 wp;
   void main(){st=uv;vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`uniform float clk,nightfall;varying vec2 st;varying vec3 wp;
   void main(){
    float d=length(cameraPosition-wp);
    float q=length((st-.5)*2.);
    float f=(q-.654)/.207;
    vec3 col=vec3(.68,.306,1.);
    col=mix(col,vec3(.22,.44,.98),smoothstep(.021,.331,f));
    col=mix(col,vec3(.14,.967,.817),smoothstep(.237,.437,f));
    col=mix(col,vec3(.61,1.,.34),smoothstep(.392,.584,f));
    col=mix(col,vec3(1.,.866,.316),smoothstep(.523,.747,f));
    col=mix(col,vec3(1.,.222,.197),smoothstep(.649,.96,f));
    col+=.08*cos(3.14159*f*2.1+clk*.273);
    float fog=exp(-pow(d*.00184,2.));
    float pass=smoothstep(-.193,.142,f)*(1.-smoothstep(.778,1.214,f));
    float halo=.111*exp(-12.*abs(q-.74))+.143*exp(-87.*abs(q-.928));
    float alpha=(pass*.519+halo)*smoothstep(.432,.793,st.y)*fog;
    gl_FragColor=vec4(col*(1.05-.21*nightfall),alpha);
   }`
 });
 const colors=add(new T.Mesh(new T.PlaneGeometry(102,102),spectral),groundGroup);
 colors.position.set(x,h-.58,z+19.663);colors.renderOrder=1;
 for(let i=0;i<89;i++){
  const a=random(.1,pi-.1),R=random(32.8,40.81);
  let size=random(.054,.19);
  sphere(x+R*cos(a),h+R*sin(a),z+19.34,size,i%2?0xffd3fd:0xbafaff,true)
 }
 littleBoat(detail,x+1.08,z-16.497,1.692,1.32)
}
