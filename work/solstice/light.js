
// 灯光与成像。先以线性颜色渲染世界，柔和地扩散灯火，再映射到屏幕。
const picPlane=new T.PlaneGeometry(2,2);
const postCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
const sceneFrame=framebuffer(smallDevice?0:2);
sceneFrame.depthTexture=new T.DepthTexture(16,16,T.UnsignedIntType);
const bloomSteps=Array.from({length:4},()=>framebuffer(0,false));
const passVtx='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const fullQuad=addToPass();
function addToPass(){
 const m=new T.Mesh(picPlane);m.frustumCulled=false;return m
}
const downsample=new T.ShaderMaterial({
 uniforms:{src:{value:null},stepUV:{value:new T.Vector2()},firstStep:{value:1},nightfall:uniforms.nightfall},
 vertexShader:passVtx,depthTest:false,depthWrite:false,
 fragmentShader:`varying vec2 v;uniform vec2 stepUV;uniform sampler2D src;uniform float firstStep,nightfall;
 vec3 sampleLight(vec2 delta){
  vec3 pixel=texture2D(src,v+stepUV*delta).rgb;
  float brightness=dot(pixel,vec3(.249,.64,.111));
  float cutoff=mix(.51,.32,nightfall);
  return pixel*mix(1.,smoothstep(cutoff*.75,cutoff*1.84,brightness),firstStep);
 }
 void main(){
  vec3 c=sampleLight(vec2(.0))*.25;
  c+=(sampleLight(vec2(-1.,0.))+sampleLight(vec2(1.,0.))+sampleLight(vec2(0.,-1.))+sampleLight(vec2(0.,1.)))*.125;
  c+=(sampleLight(vec2(-1.,-1.))+sampleLight(vec2(1.,-1.))+sampleLight(vec2(1.,1.))+sampleLight(vec2(-1.,1.)))*.0625;
  gl_FragColor=vec4(c,1.);
 }`});
const film=new T.ShaderMaterial({
 uniforms:{mainTex:{value:sceneFrame.texture},zbuf:{value:sceneFrame.depthTexture},px:{value:new T.Vector2()},glow0:{value:bloomSteps[0].texture},glow1:{value:bloomSteps[1].texture},glow2:{value:bloomSteps[2].texture},glow3:{value:bloomSteps[3].texture},nightfall:uniforms.nightfall},
 vertexShader:passVtx,depthTest:false,depthWrite:false,
 fragmentShader:`
 varying vec2 v;uniform vec2 px;uniform sampler2D mainTex,zbuf,glow0,glow1,glow2,glow3;
 uniform float nightfall;
 float depth(vec2 pos){return .11/(1.00001804-texture2D(zbuf,pos).x);}
 float contact(float center, vec2 axis){
   float a=(center-depth(v+axis*px))/center;
   float b=(center-depth(v-axis*px))/center;
   float da=smoothstep(.001,.018,a)*(1.-smoothstep(.036,.114,a));
   float db=smoothstep(.001,.018,b)*(1.-smoothstep(.036,.114,b));
   return (da+db)*smoothstep(.001,.012,a+b);
 }
 void main(){
  vec3 c=texture2D(mainTex,v).rgb;
  float d=depth(v);
  if(d<170.){
   float occ=contact(d,vec2(2.4,0.))+contact(d,vec2(0.,2.4))+contact(d,vec2(4.,4.))+contact(d,vec2(4.,-4.));
   c*=1.-min(.26,.069*occ)*(1.-smoothstep(54.,170.,d));
  }
  vec3 radiance=texture2D(glow0,v).rgb*.075+texture2D(glow1,v).rgb*.109+texture2D(glow2,v).rgb*.164+texture2D(glow3,v).rgb*.215;
  c+=radiance*(1.+nightfall*.51);
  float center=dot(v-.5,v-.5);
  c*=1.-.44*center;
  vec3 hi=max(vec3(0.),c-.60);
  c=min(c,vec3(.6))+hi/(1.+hi*2.49);
  c=clamp(c*1.064,0.,1.);
  c=max(c,vec3(0.));
  vec3 s=mix(12.92*c,1.055*pow(c,vec3(.41666667))-.055,step(vec3(.0031308),c));
  float n=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
  gl_FragColor=vec4(s+n*.0034,1.);
 }`});

renderer.shadowMap.enabled=true;
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.type=T.PCFSoftShadowMap;
sun.castShadow=true;sun.shadow.mapSize.setScalar(smallDevice?1024:2048);
Object.assign(sun.shadow.camera,{near:8,far:536,left:-98,right:98,top:98,bottom:-98});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias=-.00017;sun.shadow.normalBias=.125;
const shadowAnchor=V(3e5,0,0);
const dayDir=V(.47,.71,-1).normalize();
const warmHemi=color(0xd9e2ff),coolHemi=color(0x86afff),warmGround=color(0xa27888),coolGround=color(0x493965);
const warmKey=color(0xffc181),coolKey=color(0x9abfff),warmBounce=color(0xffe4cc),coolBounce=color(0xc3d2ff);
// 切换时让太阳落到山后，再让月亮升起。海上高光使用完全相同的天体位置。
const twilight={moonX:.41,moonY:.253,sunX:.428,sunY:.113};
function illumination(dt){
 night+=clamp(nightTarget-night,-dt*.412,dt*.412);
 if(abs(night-nightTarget)<.001)night=nightTarget;
 const lunarRise=ease(.353,.975,night),sunset=ease(.018,.638,night);
 uniforms.moon.value.set(twilight.moonX,mix(.057,twilight.moonY,lunarRise),-1).normalize();
 uniforms.solar.value.set(twilight.sunX,mix(twilight.sunY,.027,sunset),-1).normalize();
 uniforms.nightfall.value=night;uniforms.cameraAlt.value=camera.position.y;uniforms.avatar.value.copy(p);
 if(viewing)uniforms.avatar.value.y=1e4;
 const alignment=max(0.,-sin(yaw)*.392+cos(yaw)*.92)**5;
 world.fog.color.setRGB(mix(.101,.311,alignment),mix(.126,.206,alignment),mix(.203,.237,alignment));
 world.fog.color.lerp(colors.fogNight,night);world.fog.density=.001641+.000172*night;
 hemi.color.copy(warmHemi).lerp(coolHemi,night);hemi.groundColor.copy(warmGround).lerp(coolGround,night);
 hemi.intensity=mix(1.29,.61,night);
 sun.color.copy(warmKey).lerp(coolKey,night);sun.intensity=mix(2.65,.76,night);
 fill.color.copy(warmBounce).lerp(coolBounce,night);fill.intensity=mix(.67,.22,night);
 if(shadowAnchor.distanceTo(p)>25){
  shadowAnchor.copy(p);
  sun.target.position.copy(shadowAnchor);sun.target.position.y=min(121,p.y);
  sun.position.copy(sun.target.position).addScaledVector(dayDir,267);renderer.shadowMap.needsUpdate=true;
 }
}
function compSize(w,h){
 sceneFrame.setSize(w,h);film.uniforms.px.value.set(1/w,1/h);
 mirror.setSize(Math.max(8,Math.round(w*.526)),Math.max(8,Math.round(h*.526)));
 for(let i=0;i<bloomSteps.length;i++)bloomSteps[i].setSize(Math.ceil(w/2**(i+1)),Math.ceil(h/2**(i+1)))
}
let counter=0;
function renderScene(){
 // 不反射精灵、飘花和近处的屏幕粒子；远处云霞由反射向量在水面逐点计算。
 if(counter++%(goal&&!wait||keys.size||vel.lengthSq()>.1?2:3)===0||drag||renderer.shadowMap.needsUpdate||abs(reflected.rotation.y-yaw)>.056){
  reflected.copy(camera);reflected.position.y*=-1;reflected.rotation.set(-pitch,yaw,0,'YXZ');
  reflected.updateMatrixWorld();waterFrustum(reflected);mirrorMatrix.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse);
  const restore=mirrorLod();
  const drawShadow=renderer.shadowMap.needsUpdate;renderer.shadowMap.needsUpdate=false;
  renderer.setClearColor(0,0);renderer.setRenderTarget(mirror);renderer.render(world,reflected);
  renderer.shadowMap.needsUpdate=drawShadow;
  restore();
 }
 renderer.setRenderTarget(sceneFrame);renderer.render(world,camera);
 fullQuad.material=downsample;
 let prev=sceneFrame;
 for(let i=0;i<bloomSteps.length;i++){
  const b=bloomSteps[i];downsample.uniforms.src.value=prev.texture;
  downsample.uniforms.stepUV.value.set(1.58/prev.width,1.58/prev.height);downsample.uniforms.firstStep.value=+(i===0);
  renderer.setRenderTarget(b);renderer.render(fullQuad,postCamera);prev=b
 }
 fullQuad.material=film;renderer.setRenderTarget(null);renderer.render(fullQuad,postCamera)
}
function resize(){
 const W=innerWidth,H=innerHeight,isTall=W/H<.87;
 renderer.setPixelRatio(min(devicePixelRatio,1.72,sqrt((smallDevice?1420000:2410000)/W/H)));
 renderer.setSize(W,H,false);camera.aspect=W/H;camera.fov=isTall?76:55;camera.updateProjectionMatrix();
 const portraitX=clamp(.028+camera.aspect*.681,.302,.348);
 twilight.moonX=isTall?portraitX:.41;twilight.moonY=isTall?.275:.253;
 twilight.sunX=isTall?portraitX:.428;twilight.sunY=isTall?.128:.113;
 compSize(canvas.width,canvas.height);counter=0;
}
function draw(now){
 if(inAlbum)return;
 // 超高刷新率的屏幕可以跳过多余帧，动画始终以实际秒数计时。
 if(last&&now-last<10.6){requestAnimationFrame(draw);return}
 const dt=last?min((now-last)/1000,.096):.016;last=now;
 if(modal.hidden&&!document.hidden){
  t+=dt;fly(dt);illumination(dt);renderScene();
  $('#boot').hidden=true;
 }
 requestAnimationFrame(draw)
}
