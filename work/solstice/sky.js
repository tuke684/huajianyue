// 围绕湖心的天穹。影像远山的水平线与水域边缘相交，云和星光只在天穹上方漂移。
const dome=`
uniform sampler2D sunsetMap, nightMap, noiseMap;
uniform float clk,nightfall,cameraAlt;
uniform vec3 moon,solar;
const float PI=3.14159265359;
float field2(vec2 pos){
 vec2 s=fract(pos);
 return texture2D(noiseMap,(floor(pos)+s*s*(3.-2.*s)+.5)/512.).x;
}
float rough(vec2 p){
 return .52*field2(p)+.262*field2(p*2.173)+.131*field2(p*4.61)+.061*field2(p*9.38)+.03*field2(p*19.32);
}

vec3 gammaIn(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
vec3 horizonTint(vec3 ray){
 float facing=pow(max(0.,dot(normalize(ray.xz+vec2(.00001)),normalize(solar.xz))),6.);
 return mix(mix(vec3(.101,.149,.233),vec3(.395,.263,.265),facing),mix(vec3(.005,.019,.057),vec3(.027,.062,.139),facing),nightfall);
}
vec3 sampleFirmament(vec2 skyUV,float above){
 vec2 xy=skyUV;
 float layer=smoothstep(.14,.5,skyUV.y);
 xy.x+=layer*(sin(clk*.013+skyUV.y*2.)*.024+cos(clk*.029)*.005);
 vec3 evening=texture2D(sunsetMap,xy).rgb;
 vec3 cold=texture2D(nightMap,vec2(skyUV.x+(xy.x-skyUV.x)*.25,skyUV.y)).rgb;
 vec3 pic=mix(evening,cold,nightfall);
 float zen=smoothstep(.834,1.065,above);
 return mix(pic,mix(vec3(.162,.325,.626),vec3(.035,.063,.168),nightfall),zen);
}
vec3 atmosphere(vec3 dir){
 // 球面投影，背向太阳的一面保留更冷的天光。
 float az=atan(dir.x,-dir.z);
 float yaw0=atan(solar.x,-solar.z);
 float rel=atan(sin(az-yaw0),cos(az-yaw0));
 float altitude=asin(clamp(dir.y,-1.,1.));
 float skyHeight=altitude+atan(cameraAlt/2420.)*(1.-smoothstep(.01,.82,altitude));
 float v=.027+max(0.,skyHeight)*(1.29+.59*nightfall);
 float u=.528+rel*.344;
 vec3 col=sampleFirmament(vec2(u,clamp(v,.028,.998)),v);
 if(abs(rel)>1.06){
  float b=.5+atan(-sin(rel),-cos(rel))*.219;
  vec3 back=sampleFirmament(vec2(clamp(b,.01,.99),clamp(v*.91+.003,.027,.995)),v*.91);
  // 背光方向保留蓝紫色的层云，抑制另一侧的太阳色斑。
  float blue=.17+.32*exp(-10.*abs(b-.537))*(1.-smoothstep(.12,.67,v));
  vec3 violet=mix(vec3(.566,.419,.612),vec3(.267,.428,.737),smoothstep(.045,.612,v));
  float antiSun=smoothstep(.12,.66,back.g-back.b+.237);
  back=mix(back,violet,(blue+.139*antiSun)*(1.-nightfall));
  back*=mix(vec3(.849,.827,.998),vec3(.64,.71,.92),nightfall);
  col=mix(col,back,smoothstep(1.06,1.343,abs(rel)));
 }
 // 借助体积薄雾软化雪山与近处群岛的交界。
 float ad=1.-smoothstep(.006,.122,skyHeight);
 vec3 base=mix(gammaIn(col),horizonTint(dir),.48*ad);
 if(dir.y>.36){
  vec2 uv=dir.xz/dir.y;
  vec2 eddy=uv+vec2(clk*.0021,clk*.0011);
  float curls=rough(eddy*vec2(3.1,5.7));
  float filaments=rough(eddy*vec2(6.2,13.)+vec2(curls*2.,.0));
  float veil=smoothstep(.489,.793,filaments*.62+curls*.38)*smoothstep(.36,.713,dir.y);
  vec3 highCloud=mix(vec3(.793,.596,.601),vec3(.038,.081,.196),nightfall);
  highCloud*=.681+.64*filaments;
  vec3 zenith=mix(vec3(.045,.128,.386),vec3(.0014,.0036,.0189),nightfall);
  base=mix(base,zenith,.66*smoothstep(.44,.994,dir.y));
  base=mix(base,highCloud,veil*(.302-.153*nightfall));
 }
 float sd=distance(dir,solar),md=distance(dir,moon);
 base+=(1.-nightfall)*vec3(1.,.42,.095)*(.52*exp(-17.*sd)+.224*exp(-4.6*sd));
 base+=nightfall*vec3(.54,.74,1.)*(.085*exp(-8.*md)+.363*exp(-53.*md));
 return mix(horizonTint(dir),base,smoothstep(-.009,.017,skyHeight));
}
`;
const sky=add(new T.Mesh(new T.SphereGeometry(4950,48,32),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,fog:false,uniforms:{...uniforms,watchFrom:{value:-1}},
 vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:dome+`
 uniform float watchFrom;
 varying vec3 dir;
 void main(){
  vec3 d=normalize(dir);
  vec3 col=atmosphere(d);
  float sd=distance(d,solar),md=distance(d,moon);
  float radius=.017;
  float dusk=(1.-smoothstep(.131,.511,nightfall));
  col+=vec3(1.,.628,.235)*dusk*(.96*exp(-50.*sd)+.91*exp(-108.*sd));
  // 太阳上方的云隙光随薄云缓慢变化，远离落日后自然隐去。
  if(dusk>.03&&sd<.718&&d.y>solar.y){
   vec3 rightSun=normalize(cross(solar,vec3(0.,1.,0.)));
   vec2 gap=vec2(dot(d,rightSun),dot(d,cross(rightSun,solar)));
   float axis=atan(gap.x,gap.y);
   float wisps=field2(vec2(18.*axis+clk*.026,11.54))*.67+field2(vec2(32.*axis+clk*.059,42.86))*.33;
   float shafts=smoothstep(.158,.945,wisps)*smoothstep(.004,.144,gap.y);
   col+=dusk*vec3(.088,.046,.017)*shafts*exp(-sd*3.05)*(1.-smoothstep(.44,.711,sd));
  }
  col=mix(col,vec3(6.75,4.68,2.91),dusk*(1.-smoothstep(radius-.0013,radius+.0012,sd)));
  // 银色月盘和柔和的环形散射。
  float q=md/.0236;
  if(q<1.11){
   vec3 tangent=normalize(cross(vec3(0.,1.,0.),moon));
   vec2 at=vec2(dot(d,tangent),dot(d,cross(moon,tangent)))/.0236;
   vec2 uv=at*3.51+vec2(5.,53.);
   float relief=rough(uv)+.16*rough(uv*2.83);
   float basalt=smoothstep(.512,.741,relief);
   float rim=sqrt(max(0.,1.-q*q));
   vec2 l=at+.184*vec2(field2(uv*2.82)-.5,field2(uv*6.17)-.5);
   float ocean=1.-smoothstep(.136,.44,min(length((l-vec2(-.413,.146))*vec2(1.03,.87)),length(l-vec2(-.225,.417))));
   ocean=max(ocean,1.-smoothstep(.108,.274,min(length(l-vec2(.282,.371)),length(l-vec2(.514,.121)))));
   float ray=length(at-vec2(.057,-.633));
   float crater=.071*exp(-13.*ray)+.082*exp(-32.*abs(ray-.076));
   float shade=.487+.282*rim-.233*basalt-.187*ocean+.214*(relief-.51)+crater;
   col=mix(col,shade*vec3(.974,1.04,1.133),smoothstep(.491,.83,nightfall)*(1.-smoothstep(.962,1.021,q)));
  }
  if(d.y>.11&&nightfall>.005){
   // 星等、色温与视尺寸各异。按像素覆盖范围软化星光，缓慢转向时不会忽隐忽现。
   vec2 sphere=d.xz/(1.+d.y)*302.;
   vec3 star=texture2D(noiseMap,(floor(sphere)+.5)/512.).rgb;
   vec2 delta=fract(sphere)-star.yz*.61-.194;
   float ds=length(delta);
   float factor=smoothstep(.885,1.,star.x);
   float pulse=.783+.218*cos(6.28*star.y+clk*(.74+star.z*1.47));
   float mag=pow(star.x,59.);
   float width=clamp(length(fwidth(sphere))*.38,.018,.196);
   float radius=.029+.052*mag;
   float kernel=max(width,radius);
   vec3 starColor=mix(vec3(.532,.74,1.),vec3(1.,.923,.728),star.z);
   float core=exp(-ds*ds/(kernel*kernel))*pow(radius/kernel,1.37);
   float soft=exp(-11.*ds)*mag*mag*.18;
   col+=starColor*pulse*smoothstep(.134,.641,d.y)*factor*nightfall*(core+soft);
   bool watching=watchFrom>=0.;
   float tick=watching?clk-watchFrom-3.67:clk+19.;
   float period=watching?8.37:29.;
   float start=floor(tick/period);
   float progress=mod(tick,period)*.452;
   if(progress<1.&&tick>=0.){
    float ra=watching?.38+.236*sin(2.626*start):2.32*start-1.94;
    float high=watching?.347+.077*sin(1.245*start):.31+.09*sin(ra);
    vec3 axis=normalize(vec3(sin(ra),high,-cos(ra)));
    vec3 flight=vec3(cos(ra),-.52,sin(ra));
    vec3 trailDir=normalize(flight-dot(flight,axis)*axis);
    vec3 center=normalize(axis+.52*(progress-.5)*trailDir);
    vec3 off=d-center;
    trailDir=normalize(trailDir-dot(trailDir,center)*center);
    float along=dot(off,trailDir);
    float separation=length(off-along*trailDir);
    float trail=exp(-abs(along)*23.)*(1.-smoothstep(.0002,.0026,separation))*step(along,.0);
    float head=exp(-length(off)*205.);
    col+=nightfall*vec3(.8,.88,1.)*(trail+head*(watching?2.21:1.))*sin(progress*PI);
   }
  }
  gl_FragColor=vec4(col,1.);
 }
 `
})));
sky.renderOrder=44;
const mirror=framebuffer(0,true,false),reflected=camera.clone();
const mirrorMatrix=new T.Matrix4();
