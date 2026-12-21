shelfMap();
const p=V(0,3.5,0),vel=V(),keys=new Set(),map=$('#map'),modal=$('aside');
const homeYaw=()=>innerWidth/innerHeight<.87?-.038:0;
let nearestIndex=0,yaw=homeYaw(),pitch=-.056,t=0,last=0,tour=false,goal=null,wait=0,notice=0,jx=0,jy=0,lift=0,drag=null;
const found=new Set([0]);
try{for(const i of JSON.parse(localStorage.getItem('moon-journey-1')||'[]'))if(sites[i])found.add(i)}catch{}
function mapAt(b){
 const k=1+.62*Math.exp(-(b.x*b.x+b.z*b.z)/106000);
 return [50+b.x*k/18.9,50+b.z*k/17.8]
}
map.innerHTML='<svg viewBox="0 0 100 100"><polyline stroke-dasharray="1 1" stroke-width=".25" points="'+sites.map(b=>mapAt(b).join(',')).join(' ')+'"/></svg><span id="me">▲</span>';
for(const b of sites){
 let [x,z]=mapAt(b),btn=b.btn=document.createElement('button');btn.style.left=x+'%';btn.style.top=z+'%';btn.textContent=b.name;
 btn.onclick=()=>{closePanels();guide(b,false)};map.append(btn);
}
function update(){
 $('#count').textContent='星图 · '+found.size+' / '+sites.length;
 $('#progress').textContent='已点亮 '+found.size+' / '+sites.length+' 颗星';
 for(const b of sites){b.btn.classList.toggle('found',found.has(b.i));b.jewel.visible=!viewing&&!found.has(b.i)}
}
function say(heading,line){
 $('#toast').innerHTML=heading+'<small>'+line+'</small>';$('#toast').style.opacity=1;notice=t+4.6
}
function discover(b){
 if(found.has(b.i))return;
 found.add(b.i);update();
 try{localStorage.setItem('moon-journey-1',JSON.stringify([...found]))}catch{}
 say('✦ '+b.name,found.size===sites.length?'群星已亮，旅途仍在继续。':b.poem);
 if(music)[74,78,81,86].forEach((n,i)=>chime(n,ac.currentTime+i*.2,3,.068))
}
let returnControl=null;
function closePanels(){
 if(modal.hidden)return;
 modal.hidden=true;$('main').hidden=false;keys.clear();last=0;
 if(returnControl)returnControl.focus({preventScroll:true});
 returnControl=null
}
function panel(help){
 if(viewing)landscape(false);
 if(!modal.hidden){closePanels();return}
 returnControl=document.activeElement?.matches('main button')?document.activeElement:null;
 $('main').hidden=true;modal.hidden=false;$('#atlas').hidden=help;$('#help').hidden=!help;
 modal.setAttribute('aria-label',help?'怎么玩':'花间月 · 星图');
 $('section').scrollTop=0;$('#close').focus({preventScroll:true});
 keys.clear();drag=startTap=null;jx=jy=lift=0;$('#nub').style.transform='none';
 let [x,z]=mapAt(p);$('#me').style.cssText='left:'+clamp(x,0,100)+'%;top:'+clamp(z,0,100)+'%;transform:translate(-50%,-50%) rotate('+(-yaw)+'rad)'
}
function guide(b,cycle){
 tour=cycle;goal=b;wait=0;vel.set(0,0,0);
 passage=b?buildPassage(b,cycle):null;flightSpeed=0;
 if(b){keys.clear();jx=jy=lift=0;notice=t-.1}
 $('#auto span').textContent=b?'停止飞行':'自动漫游';$('#auto').setAttribute('aria-pressed',!!b);
 $('#target').hidden=!b;
}
function manual(){if(goal)guide(null,false)}
function nextSite(){
 return sites[(nearestIndex+1)%sites.length]
}
$('#auto').onclick=()=>goal?manual():guide(nextSite(),true);
$('#loc').onclick=()=>panel(false);$('#info').onclick=()=>panel(true);$('#close').onclick=closePanels;
$('#home').onclick=()=>{closePanels();manual();p.set(0,3.5,0);vel.setScalar(0);yaw=homeYaw();pitch=-.056;tracks.length=0;notice=0};
// 星图里的海上观景点。第一颗流星会在提示消失后经过月亮右边。
$('#observe').onclick=()=>{
 closePanels();manual();keys.clear();vel.setScalar(0);lift=jx=jy=0;
 p.set(-91,1.37,-107);pitch=innerWidth<innerHeight?.067:.029;yaw=-.424;
 tracks.length=0;notice=0;
 if(!nightTarget)$('#dusk').click();
 night=nightTarget;counter=0;
 landscape(true);sky.material.uniforms.watchFrom.value=t
};
modal.onclick=e=>{if(e.target===modal)closePanels()};
full.hidden=!document.fullscreenEnabled;
full.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>full.hidden=true);
document.addEventListener('fullscreenchange',()=>label(full,!!document.fullscreenElement,'全屏','退出全屏'));
addEventListener('keydown',e=>{
 if(e.code==='KeyH'&&!e.repeat&&modal.hidden)landscape(!viewing);
 if(e.code==='Escape'&&viewing)landscape(false);
 if(e.code==='Escape')closePanels();
 if(e.code==='KeyM'&&!e.repeat)panel(false);
 if(!modal.hidden){
  if(e.code==='Tab'){
   const first=$('#close'),lastButton=$('#help').hidden?$('#observe'):$('#home');
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();lastButton.focus()}
   else if(!e.shiftKey&&document.activeElement===lastButton){e.preventDefault();first.focus()}
  }
  return
 }
 if(e.code==='KeyN'&&!e.repeat)$('#dusk').click();
 if(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){
  e.preventDefault();manual();keys.add(e.code)
 }
 if(e.key==='Shift')keys.add('fast')
});
addEventListener('keyup',e=>keys.delete(e.key==='Shift'?'fast':e.code));
addEventListener('blur',()=>{keys.clear();jx=jy=lift=0;drag=null;$('#nub').style.transform='none'});
document.addEventListener('visibilitychange',()=>{last=0;if(music){if(document.hidden)ac.suspend();else ac.resume()}});
canvas.onpointerdown=e=>{if(viewing)startTap=[e.clientX,e.clientY,e.pointerId];else manual();canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,e.pointerId]};
canvas.onpointermove=e=>{
 if(!drag||drag[2]!==e.pointerId)return;
 if(startTap){if(hypot(e.clientX-startTap[0],e.clientY-startTap[1])<6)return;startTap=null;manual()}
 yaw-=(e.clientX-drag[0])*.005;pitch=clamp(pitch-(e.clientY-drag[1])*.004,-1.05,.64);
 drag=[e.clientX,e.clientY,e.pointerId]
};
canvas.onlostpointercapture=()=>drag=null;
const stick=$('#stick'),nub=$('#nub');
stick.onpointerdown=e=>{manual();stick.setPointerCapture(e.pointerId);stick.onpointermove(e)};
stick.onpointermove=e=>{
 if(!stick.hasPointerCapture(e.pointerId))return;
 let rect=stick.getBoundingClientRect(),x=e.clientX-rect.left-rect.width*.5,y=e.clientY-rect.top-rect.height*.5,s=max(33,hypot(x,y));
 jx=x/s;jy=-y/s;nub.style.transform='translate('+jx*33+'px,'+-jy*33+'px)'
};
stick.onlostpointercapture=()=>{jx=jy=0;nub.style.transform='none'};
document.querySelectorAll('#rise button').forEach((btn,i)=>{
 btn.onpointerdown=e=>{manual();lift=i?-1:1;btn.setPointerCapture(e.pointerId)};
 btn.onlostpointercapture=()=>lift=0
});
const held=k=>+keys.has(k),approach=(a,b,k)=>a+Math.atan2(sin(b-a),cos(b-a))*k;
function ranged(b){return b.r*1.3+115}
function fly(dt){
 const f=1-Math.exp(-dt*4);
 let nearest=Infinity;
 for(const b of islands){
  const d=hypot(b.x-p.x,b.z-p.z);
  b.distance=d;b.group.visible=d<(b.type==='wild'?822:1040);b.detail.visible=d<ranged(b);if(b.tufts)b.tufts.visible=d<b.r+76;if(b.group.visible)switchDetail(b,d);
  if(!b.beacon)continue;
  if(d<nearest){nearest=d;nearestIndex=b.i}
  if((!goal||goal!==b)&&(b.beacon.distanceTo(p)<15||d<b.r*.78&&abs(p.y-b.base-b.h)<65))discover(b)
 }
 const near=sites[nearestIndex];
 const locationName=wait&&goal?goal.name:(nearest<near.r+24||near.beacon.distanceTo(p)<33)?near.name:'星月湖';
 if($('#name').textContent!==locationName)$('#name').textContent=locationName;
 if(goal)traverse(dt);
 else{
  yaw+=(held('ArrowLeft')-held('ArrowRight'))*dt*1.54;
  const forward=held('KeyW')+held('ArrowUp')-held('KeyS')-held('ArrowDown')+jy,side=held('KeyD')-held('KeyA')+jx;
  const vertical=held('Space')+held('KeyE')-held('KeyQ')+lift;
  const move=V(side*cos(yaw)-forward*sin(yaw),vertical,-forward*cos(yaw)-side*sin(yaw)).clampLength(0,1);
  vel.lerp(move.multiplyScalar(held('fast')?44:16),f);
  p.addScaledVector(vel,dt)
 }
 p.x=clamp(p.x,-1160,1160);p.z=clamp(p.z,-1160,1160);
 p.y=clamp(p.y,ground(p.x,p.z)+1.35,245);
 fairy.position.copy(p);fairy.rotation.y=yaw;
 const speed=goal?min(flightSpeed*.73,15):min(vel.length(),17);
 const len=(innerWidth<innerHeight?9.96:6.6)+.083*speed;
 camera.rotation.set(pitch,yaw,0,'YXZ');
 camera.position.copy(p).add(V(0,1.14,len).applyQuaternion(camera.quaternion));
 camera.position.y=max(camera.position.y,ground(camera.position.x,camera.position.z)+.65,1.1);
 flutter(t,dt,p,speed);
 sky.position.copy(camera.position);mountains.position.set(p.x,0,p.z);water.position.set(Math.round(camera.position.x*4)/4,0,Math.round(camera.position.z*4)/4);
 $('#needle').setAttribute('transform','rotate('+yaw*180/pi+' 20 20)');
 if(t>notice)$('#toast').style.opacity=0;
 for(const fn of animated)fn(t);
 uniforms.clk.value=t
}

$('#dusk').onclick=()=>{
 nightTarget=1-nightTarget;label($('#dusk'),nightTarget,'切换到星夜','切换到晚霞');
 $('#dusk').title=nightTarget?'切换到晚霞':'切换到星夜';
 $('#dusk').setAttribute('aria-pressed',!!nightTarget);
};
addEventListener('resize',resize);resize();update();requestAnimationFrame(draw);
