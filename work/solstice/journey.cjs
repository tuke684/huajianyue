// 离线浏览器连续飞行。只加快帧时钟，场景、入口按钮及页面代码保持与成品完全相同。
const {chromium}=require('playwright-core'),url=require('url'),path=require('path'),assert=require('node:assert/strict'),fs=require('fs');
process.chdir(__dirname);
(async()=>{
 const t0=Date.now(),browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({offline:true,viewport:{width:768,height:432}});
  const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.stack));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,512))});
  page.on('request',req=>{if(req.url().startsWith('http'))requests.push(req.url().slice(0,100))});
  await page.addInitScript(()=>{
   const frame=requestAnimationFrame.bind(window);
   let tick=0,prev=-1;
   window.requestAnimationFrame=fn=>frame(stamp=>{
    if(stamp!==prev){tick+=95;prev=stamp}
    fn(tick)
   });
   window.sceneTime=()=>tick
  });
  await page.goto(url.pathToFileURL(path.resolve('../../outputs/花间月·精灵之旅.html')).href,{timeout:99000});
  await page.waitForSelector('#boot',{state:'hidden',timeout:85000});
  const itinerary=await page.locator('#map button').allTextContents();
  itinerary.push(itinerary.shift());
  await page.evaluate(()=>{
   const target=document.querySelector('#target');
   window.logbook=[];window.startTime=sceneTime();
   new MutationObserver(()=>{
    if(target.hidden&&document.querySelector('#auto').getAttribute('aria-pressed')==='true'){
     logbook.push([target.textContent.split(/\s+/)[1],(sceneTime()-startTime)/1000,document.querySelector('#count').innerText])
    }
   }).observe(target,{attributes:true,attributeFilter:['hidden']})
  });
  await page.locator('#auto').click();
  console.log('tour started',itinerary.length,Date.now()-t0);
  const snap=async n=>page.screenshot({path:'check/trip-'+n+'.png',timeout:45000});
  for(let i=0;i<itinerary.length;i++){
   await page.waitForFunction(i=>window.logbook.length>i||window.inAlbum||document.querySelector('#postcards'),i,{timeout:95000});
   assert.equal(await page.locator('#postcards').count(),0);
   const item=await page.evaluate(i=>window.logbook[i],i);
   console.log('arrival',i+1,JSON.stringify(item),'elapsed',Math.round((Date.now()-t0)/1000),'s');
   assert.equal(item[0],itinerary[i]);assert.deepEqual(errors,[]);
   await snap(i);
   if([0,3,5,9,11,14,16,18].includes(i))await page.locator('#dusk').evaluate(b=>b.click());
  }
  await page.waitForFunction(()=>!document.querySelector('#target').hidden&&document.querySelector('#target').textContent.includes('月环屿'),null,{timeout:40000});
  await page.locator('#auto').evaluate(b=>b.click());
  const count=await page.locator('#count').innerText();assert(count.includes('20 / 20'));
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  const result={count,stops:await page.evaluate(()=>window.logbook),errors,requests};
  fs.writeFileSync('check/trip.json',JSON.stringify(result,null,2));
  console.log('round trip PASS',Date.now()-t0,'ms',count,'no network or browser errors');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
