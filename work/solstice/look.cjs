const {chromium}=require('playwright-core'),fs=require('fs');process.chdir(__dirname);
const ready='addEventListener(\'resize\',resize);resize();update();requestAnimationFrame(draw);';
let cooked=fs.readFileSync('stage.html','utf8').replace(ready,`resize();update();
renderer.info.autoReset=false;
window.illustrate=(arr,n=0)=>{
 let [x,y,z,heading,tilt,time]=Array.isArray(arr)?arr:[];
 if(Number.isInteger(arr)){
  const b=sites[arr];({x,y,z}=b.beacon);heading=pictureAngle(b);tilt=b.lookPitch??(arr?-.035:-.056);time=9;
 }
 p.set(x,y,z);yaw=heading;pitch=tilt;t=time;tracks.length=0;counter=0;nightTarget=night=n;renderer.info.reset();vel.set(0,0,0);guide(null,false);
 for(let b of sites){found.add(b.i);b.jewel.visible=false}
 fly(0);illumination(0);renderScene();$('#boot').hidden=true;$('#toast').hidden=true;
 return [renderer.info.render.calls,renderer.info.render.triangles,hdr,p.toArray().map(v=>v.toFixed(1))];
};window.testPassage=(id,k,n=0)=>{
 found.clear();found.add(0);let prev=sites[(id+19)%20];p.copy(prev.beacon);yaw=pictureAngle(prev);pitch=prev.lookPitch;t=0;night=nightTarget=n;
 if(id===1)yaw=homeYaw();guide(sites[id],true);counter=0;tracks.length=0;
 renderer.info.reset();fly(0);let len=passage.length;
 const step=.075;
 for(let j=0;j<1800;j++){t+=step;fly(step);if((k<=1&&passage.distance>=k*len)||(k>1&&wait&&t>=wait-7.33+k-1))break}
 illumination(0);renderScene();$('#boot').hidden=true;
 return [len,t,p.toArray(),yaw,pitch].flat().map(n=>+n.toFixed(2))
};window.inspectTour=()=>{found.clear();found.add(0);nearestIndex=0;p.set(0,3.5,0);t=0;guide(sites[1],true);let stops=[],prev=0;for(let j=0;j<16000;j++){t+=.075;fly(.075);if(wait&&goal.i!==prev){prev=goal.i;stops.push([prev,nearestIndex,Math.round(t)]);if(stops.length===21)break}}return [stops,found.size,islands.length,t]};`);
if(!cooked.includes('window.illustrate='))throw Error('No entry');
fs.writeFileSync('check/diagnostic.html',cooked);
const looks={
 paper:[-98,1.39,-118,.417,-.285,12],drift:[-96.8,1.47,-111,-.057,-.087,15],twenty:[-117,5.13,-118,.74,-.18,18],
 skyhigh:[-8,2.31,-76,-.338,.611,13],cloudrise:[12,4.46,-61,.552,.565,6],
 lookback:[22,5,-78,2.79,.236,8.59],angle:[3.5,4,1,1.29,.348,7.4],
 moonlight:[-91,1.37,-107,-.424,.029,12],foreshore:[11,2.85,-6,-.18,-.491,5.72],
 crest:[0,27.5,-3,1.41,-1.02,4],strand:[-2.9,2.4,-10,2.51,-.41,4.65],bank:[-301,12,241,1.43,-.081,8.5],
 phone:[0,3.5,0,-.038,-.056,3.38],tail:[766,45,-448,3.29,.048,4.15],rainbow:[-283,2.91,160,3.09,.098,5],wharf:[-162,9,-252,2.957,-.036,7],lamp:[293,53,-508,3.92,.19,14],palace:[-650,112,-414,3.28,.00,8],house:[537,27,-783,3.94,-.14,6],royal:[-648,122,-380,3.49,.086,15],stream:[-349,45,-665,2.49,-.06,11],fallstop:[-414,101,-619,3.53,-.39,15],boat:[10,2.4,-15,-.95,-.13,7],summit:[-8,22,-92,-.413,.49,4],upper:[12,45,-39,1.38,.59,13],far:[-240,13,-663,3.16,-.12,4],shore:[0,3.5,0,0,-.056,3],home:[0,3.5,0,0,-.056,9.15],low:[-22,1.45,-54,-.433,-.142,7],high:[-91,138,-98,-.25,-.34,21],coast:[102,4,-75,2.45,-.24,13],aerial:[43,54,-358,1.24,-.13,30],sun:[-5,7,-26,-.75,.06,12],extreme:[420,244,790,2.41,-.41,26],bare:[0,1.6,-48,-1.57,-.09,8.3],plunge:[12,23,0,0,-1,5],side:[0,4,0,1.35,-.05,15],behind:[3,4,-22,2.91,-.038,4.3],sea:[7,2.7,-16,-.11,-.078,13.5]
};
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-unsafe-swiftshader']});
try{
const width=+(process.env.W||1200),height=+(process.env.H||Math.round(width*.5625));const page=await browser.newPage({offline:true,viewport:{width,height}});
let errors=[];page.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(m.type()!=='warning'||!m.text().includes('ReadPixels'))console.log(m.type(),m.text().slice(0,3000))});
page.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});
await page.goto(require('url').pathToFileURL(require('path').resolve('check/diagnostic.html')).href);
await page.waitForFunction(()=>window.illustrate!==undefined,undefined,{timeout:15000});
if(process.env.PURE)await page.addStyleTag({content:'main>*,#hiddenTip{visibility:hidden}'});
if(process.env.CLEAN)await page.locator('#panorama').evaluate(o=>o.click());
for(let key of process.argv.slice(2)){
 if(key==='tour'){console.log(JSON.stringify(await page.evaluate(()=>inspectTour())));continue}
 const night=key.startsWith('n')?1:/^t[0-9]/.test(key)?Number(key.slice(1,3))/100:0;const id=key.startsWith('n')?key.slice(1):/^t[0-9]/.test(key)?key.slice(3):key;
 const arg=looks[id]||Number(id);
 if(id.includes('_')){
  const [i,k]=id.split('_').map(Number);
  console.log(key,await page.evaluate(([i,k,n])=>testPassage(i,k,n),[i,k,+night]));
 }else console.log(key,await page.evaluate(([a,n])=>window.illustrate(a,n),[arg,+night]));
 if(process.env.CARDS){
  fs.mkdirSync('art/cards',{recursive:true});
  await page.screenshot({path:'art/cards/'+key+'.jpg',type:'jpeg',quality:92})
 }else await page.screenshot({path:'check/'+(process.env.PREFIX||'')+key+'.png'});
 if(errors.length>0)throw Error('Browser errors')
}
}finally{await browser.close()}
})()
