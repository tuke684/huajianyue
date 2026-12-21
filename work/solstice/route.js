// 有向航线。每一段给出几处途经的世界坐标；高度曲线避开地形和高塔。
const passages={
 1:[[3,4.52,-42],[9.,6.47,-104],[-4.29,10.531,-163],[-8.4,16.7,-218],[7.11,20.84,-260.]],
 2:[[-19,14.2,-318],[-104,18,-323],[-166,25,-305]],
 3:[[-232,20,-254],[-283,12,-181],[-341,18,-158]],
 4:[[-450,22,-183],[-501,44,-242],[-520,85,-337],[-537,119,-427]],
 5:[[-492,101,-497],[-469,81,-562],[-496,58,-652],[-487,51,-718]],
 6:[[-321,24,-746],[-203,14,-752],[-139,20,-834],[-86,30,-862]],
 7:[[47,23,-814],[135,15,-759],[163,17,-674],[195,26,-621]],
 8:[[306,31,-609],[375,21,-680],[406,31,-778],[434,48,-848]],
 9:[[584,59,-870],[683,40,-817],[724,30,-703],[802,30,-606]],
 10:[[714,17,-503],[621,10,-469],[513,13,-405],[462,17,-318]],
 11:[[336,22,-240],[251,11,-181],[187,7,-77],[189,10,-3.7]],
 12:[[307,14,21],[391,11,81],[475,18,114],[549,23,125]],
 13:[[660,20,162],[727,17,241],[762,20,356],[795,28,445]],
 14:[[722,26,508],[638,17,530],[548,20,602],[453,28,604]],
 15:[[309,24,541],[259,16,439],[225,18,378],[175,25,362]],
 16:[[57,24,361],[-20,20,394],[-71,19,479],[-83,32,553]],
 17:[[-236,35,606],[-355,23,576],[-439,15,529],[-463,22,444]],
 18:[[-623,23,417],[-666,18,319],[-659,21,204],[-667,36,109]],
 19:[[-635,26,42],[-523,14,25],[-421,7,85],[-355,11,104]],
 0:[[-284.84,8.3,132],[-279.234,4.08,162],[-279.,4.86,188],[-278.7,5.12,217],[-266,7.92,237],[-201,15.4,210],[-69.,19.6,116],[26,17.,47],[31,10.983,8.34],[14.,5.04,-3.02],[5.,3.74,-2.394]]
};
const crests={castle:109,pagoda:85,falls:21,town:44,tower:77,whale:64,ring:48,orbit:54,arch:31,crystals:52,snow:74,mill:54,lotus:24,gate:29,mushroom:35,crescent:54,bells:24,ruins:34,rainbow:24};
let passage=null,flightSpeed=0,lastPort=0;
const forwardRay=(yaw,pitch=0)=>V(-sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch));
function buildPassage(b,cycle){
 const from=p.clone(),end=b.beacon.clone(),dist=end.distanceTo(from),previous=sites[(b.i-1+sites.length)%sites.length];
 const regular=passages[b.i]&&previous.beacon.distanceTo(from)<20;
 const stations=[from];
 if(regular){
  for(const a of passages[b.i])stations.push(V(...a))
 }else if(dist>32){
  const center=from.clone().lerp(end,.5);
  center.y=min(74,max(17,center.y+8));center.x+=min(48,dist*.136)*(from.z-end.z)/dist;
  center.z-=min(48,dist*.136)*(from.x-end.x)/dist;stations.push(center)
 }
 stations.push(end);
 if(dist<1.)return {distance:0,elapsed:0,remaining:0,length:0,regular};
 const raw=new T.CatmullRomCurve3(stations),L=raw.getLength(),count=clamp(Math.ceil(L/4.2),7,690),pts=raw.getSpacedPoints(count);
 const heights=pts.map(pt=>pt.y);
 for(let j=1;j<count;j++){
  const q=pts[j],f=j/count,along=L*f,left=L-along;
  const underBridge=regular&&b.i===0&&q.z>=118&&q.z<240&&abs(q.x+279)<14.;
  let target=max(q.y,ground(q.x,q.z)+(regular?2.1:12.15));
  for(let a of islands){
   if(abs(a.x-q.x)>a.r*1.49||abs(a.z-q.z)>a.r*1.49)continue;
   const D=hypot(q.x-a.x,q.z-a.z);
   if(underBridge&&a.type==='rainbow')continue;
   if(a.type==='wild'){
    if(D<a.r*1.21)target=max(target,ground(q.x,q.z)+min(19.71,5.61+.38*a.r));
   }else if(a.i){
    const ridge=a.base+a.h,reach=crests[a.type]||38;
    let crowd=1.-ease(.456,1.11,D/a.r);
    let safety=ridge+reach*crowd;
    if(a.type==='falls'&&D>1.28*a.r)continue;
    if(D<a.r*1.16)target=max(target,safety);
   }else if(b.i===0&&D<39.1)target=max(target,q.y);
  }
  const damp=ease(1.,max(8.,min(36.,L*.14)),along)*ease(1.,max(7.,min(31.,L*.122)),left);
  heights[j]=min(233,mix(q.y,target,damp));
 }
 // 松弛陡坡。既要提前抬升，又要保持终点不变。
 const slope=regular?.512:.559;
 for(let i=count-2;i>0;i--)heights[i]=max(heights[i],heights[i+1]-slope*L/count);
 for(let i=2;i<count;i++)heights[i]=max(heights[i],heights[i-1]-slope*L/count);
 for(let j=0;j<=count;j++){
  const k=L*j/count,m=L-k;
  heights[j]=min(heights[j],max(pts[j].y,from.y+k*.916),max(pts[j].y,end.y+m*.887))
 }
 for(let rep=0;rep<5;rep++){
  const copy=heights.slice();
  for(let i=1;i<count;i++)heights[i]=copy[i]*.5+.25*(copy[i-1]+copy[i+1])
 }
 for(let i=0;i<=count;i++)pts[i].y=heights[i];
 const course=new T.CatmullRomCurve3(pts);
 course.arcLengthDivisions=max(200,count*4);course.updateArcLengths();
 const length=course.getLength();
 return {course,length,distance:0,elapsed:0,remaining:length,regular}
}
function bearing(a,b){return Math.atan2(a.x-b.x,a.z-b.z)}
function aimAt(desired,tilt,dt){
 const turn=Math.atan2(sin(desired-yaw),cos(desired-yaw));
 yaw+=clamp(turn*(1.-Math.exp(-2.287*dt)),-1.19*dt,1.19*dt);
 pitch+=clamp((tilt-pitch)*(1.-Math.exp(-1.89*dt)),-.477*dt,.477*dt)
}
function traverse(dt){
 const path=passage;
 const facing=pictureAngle(goal);
 const cruise=tour?17.:42.;
 path.elapsed+=dt;
 if(path.remaining>.34&&!wait){
  // 起飞与接近目的地时减速。
  const easeOut=ease(0,2.34,path.elapsed);
  flightSpeed=min(cruise*(.097+.903*easeOut),sqrt(2.68*cruise*path.remaining),2.11*path.remaining);
  path.distance=min(path.length,path.distance+flightSpeed*dt);
  path.remaining=path.length-path.distance;
  const f=path.distance/path.length;
  p.copy(path.course.getPointAt(f));
  const look=path.course.getPointAt(min(1.,f+max(15.,cruise*1.37)/path.length));
  const desired=bearing(p,look),dy=look.y-p.y;
  const vertical=Math.atan2(dy,max(.25,hypot(look.x-p.x,look.z-p.z)));
  const far=min(158.,max(34.,path.length*.472));
  let turn=ease(far,goal.i===0?7.2:11.2,path.remaining);
  if(!goal.i&&path.regular)turn=ease(42.,9.,path.remaining);
  if(goal.i===1&&path.regular)turn=ease(187.,29.,path.remaining);
  let endView=facing,finishPitch=goal.lookPitch;
  if(goal.i){
   const d=hypot(goal.x-p.x,goal.z-p.z),viewpoint=goal.base+goal.h+(vistas[goal.type]?.[3]||12);
   const ramp=ease(.35*far,3.,path.remaining);
   endView=approach(bearing(p,goal),facing,ramp);
   finishPitch=mix(clamp(Math.atan2(viewpoint-p.y,d)-.115,-.492,.31),goal.lookPitch,ramp)
  }
  let tilt=clamp(-.113+.463*vertical,-.514,.181);
  if(goal.i===1&&path.regular)tilt=mix(-.062,tilt,ease(0.,114.,path.distance));
  if(goal.i===0&&path.regular&&p.z>137&&p.z<213&&abs(p.x+279)<9.)tilt=.045;
  aimAt(approach(desired,endView,turn),mix(tilt,finishPitch,turn),dt);
  const caption='✦  '+goal.name+'　'+Math.round(path.remaining)+' 米';
  if($('#target').textContent!==caption)$('#target').textContent=caption;
  return
 }
 flightSpeed=0;
 if(!wait){
  discover(goal);wait=t+(tour?7.33:3.864);lastPort=goal.i;
  $('#target').hidden=true;
  if(notice<t&&tour)say(goal.name,goal.poem)
 }
 p.copy(goal.beacon);
 const still=clamp(1.-(wait-t)/(tour?7.33:3.864),0,1);
 let drift=goal.i&&tour?.049*sin(pi*still):0;
 aimAt(facing+drift,goal.lookPitch-.012*sin(pi*still),dt);
 if(t>wait){if(tour)guide(sites[(lastPort+1)%sites.length],true);else manual()}
}
