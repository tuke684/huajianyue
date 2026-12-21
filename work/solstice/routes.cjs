const fs=require('fs'),T=require('three'),read=n=>fs.readFileSync(n+'.js','utf8');
const section=(f,a,b)=>read(f).split(a)[1].split(b)[0];
const base=read('base').split('let renderer;')[0],land=read('land').split('const shapes=')[0];
const geo=read('geography').split('function footpath')[0];
const code=base+'\n'+land+'\n'+geo+'\n'+read('alpine').split('const snowVeil')[0]+'\n'+read('rainbow').split('function archBridge')[0]+'\n'+read('vista')+'\n'+read('route')+'\n'+String.raw`
const p=V(0,3.5,0),homeYaw=()=>0;
const approach=(a,b,k)=>a+Math.atan2(sin(b-a),cos(b-a))*k;
const discover=()=>{},say=()=>{},guide=()=>{},manual=()=>{};
let tour=true,notice=0;
let t=0,wait=0,goal=null,pitch=-.056,yaw=0;
function simulate(j,i,regular){
 p.copy(sites[j].beacon);pitch=sites[j].lookPitch;yaw=pictureAngle(sites[j]);goal=sites[i];passage=buildPassage(goal,regular);wait=0;
 let prev=p.clone(),v=V(),maxV=0,clamped=0,minD=1000,maxTurn=0,spins=0,prevTurn=0,worst=[],l=passage.length,jump=0;
 let dt=.05;const now=t;
 for(let tick=0;tick<2000&&!wait;tick++){
  const phi=yaw;prev.copy(p);t+=dt;
  traverse(dt);const groundY=ground(p.x,p.z)+1.35;
  minD=min(minD,p.y-groundY);
  if(p.y<groundY)clamped++;
  p.y=max(p.y,groundY);let turn=(yaw-phi)/dt;
  const speed=p.distanceTo(prev)/dt;
  maxV=max(maxV,speed);
  maxTurn=max(maxTurn,abs(turn));
  if(abs(turn)>1.&&abs(prevTurn)>1.&&turn*prevTurn<0)spins++;
  jump=max(jump,abs(p.y-prev.y));prevTurn=turn;
  if(!Number.isFinite(speed))throw Error('nonfinite '+j+' '+i);
 }
 if(!wait)throw Error('incomplete '+j+' '+i);
 return [j,i,Math.round(l),Math.round(t-now),passage.regular,Math.round(maxV),+minD.toFixed(1),clamped,spins,+jump.toFixed(2)]
}
for(let b of sites)vista(b);
let tris=[];
for(let j=0;j<20;j++)tris.push(simulate(j,(j+1)%20,true));
console.log("loop",JSON.stringify(tris));
let paths=[];tour=false;
for(let b of sites)for(let a of sites)if(b!==a){
 let data=simulate(a.i,b.i,false);paths.push(data);
}
console.log("clampCount",paths.filter(a=>a[7]).length,"encounter",JSON.stringify(paths.sort((a,b)=>a[6]-b[6]).slice(0,6)));console.log('travel tests',paths.length,'max speed',max(...paths.map(a=>a[5])),'sudden turns',paths.filter(a=>a[8]).length,'worst 6 jumps',JSON.stringify(paths.sort((a,b)=>b[9]-a[9]).slice(0,6)));
`;
const document={querySelector:s=>({hidden:false,textContent:''})},ease=(a,b,t)=>{const f=Math.max(0,Math.min(1,(t-a)/(b-a)));return f*f*(3-2*f)};
new Function('T','document','ease','innerWidth','innerHeight',code)(T,document,ease,1280,720);
