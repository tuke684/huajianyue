const fs=require('fs'),{chromium}=require('playwright-core'),path=require('path'),url=require('url'),assert=require('node:assert/strict');
process.chdir(__dirname);
const root=path.resolve('../../outputs'),file=url.pathToFileURL(process.env.TESTSTAGE?path.resolve('stage.html'):path.join(root,'花间月·精灵之旅.html')).href;
const mode=process.argv[2]||'wide',phone=mode==='phone',photos=mode==='photos';
(async()=>{
let start=Date.now();
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-unsafe-swiftshader']});
try{
const W=photos?1680:phone?390:1248,H=photos?945:phone?844:780;
const context=await browser.newContext({offline:true,viewport:{width:W,height:H},hasTouch:phone,deviceScaleFactor:1});
const page=await context.newPage(),errors=[],warnings=[],connections=[];
page.setDefaultTimeout(50000);
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300));else if(m.type()==='warning')warnings.push(m.text().slice(0,175))});
page.on('pageerror',e=>{errors.push(e.stack);console.log(e.message)});
page.on('request',req=>{if(req.url().startsWith('http'))connections.push(req.url())});
const pause=ms=>page.waitForTimeout(ms);
const click=async(selector)=>{const obj=page.locator(selector);if(phone)await obj.tap();else await obj.click()};
const snap=async(name)=>page.screenshot({path:'check/'+name+'.png',timeout:60000});
const pressed=async(selector,value)=>assert.equal(await page.getAttribute(selector,'aria-pressed'),String(value));
await page.goto(file,{waitUntil:'domcontentloaded',timeout:90000});
await page.waitForSelector('#boot',{state:'hidden',timeout:70000});
await page.waitForFunction(()=>document.getElementById('count').textContent.includes('1 / 20'));
console.log(mode,'loaded',Date.now()-start,'ms');
const frameCount=async n=>page.evaluate(n=>new Promise(resolve=>{const step=()=>n--<1?resolve():requestAnimationFrame(step);requestAnimationFrame(step)}),n);
await frameCount(4);
await snap(mode+'Start');
let sizes=async()=>await page.evaluate(()=>{
 let buttons=[...document.querySelectorAll('button')].filter(x=>x.offsetWidth&&x.offsetHeight).map(x=>[x.id||x.innerText||x.getAttribute('aria-label'),x.getBoundingClientRect()]);
 let bad=[];for(let i=0;i<buttons.length;i++){
  let [name,a]=buttons[i];
  if(a.left<0||a.right>innerWidth||a.width<30||a.height<30)bad.push(name+' outside');
  for(let j=i+1;j<buttons.length;j++){
   const [other,b]=buttons[j];
   if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)bad.push(name+'/'+other)
  }
 }
 return bad
});
console.log('hud',await sizes());
if(photos){
 await click('#dusk');await pressed('#dusk',true);await pause(3910);await frameCount(5);
 await snap('photosNight');
 await click('#panorama');await pressed('#panorama',true);
 await pause(3370);await snap('photosNightClean');
 await click('#view');await pressed('#panorama',false);
 await page.keyboard.press('n');await pause(3540);await pressed('#dusk',false);
 await click('#panorama');await pause(3380);await snap('photosDayClean');
 await click('#view');await click('#loc');await click('#observe');
 await pressed('#panorama',true);await pressed('#dusk',true);
 await pause(4770);await snap('photosMeteor');
 await click('#view');await pressed('#panorama',false);
}else{
 await click('#sound');await pressed('#sound',true);await pause(409);
 await click('#sound');await pressed('#sound',false);
 await click('#dusk');await pressed('#dusk',true);
 await click('#panorama');await pressed('#panorama',true);
 await pause(3480);await snap(mode+'Pure');
 await click('#view');await pressed('#panorama',false);
 await click('#loc');assert(await page.isVisible('#map'));assert.equal(await page.locator('#map button').count(),20);console.log('map',await sizes());
 await snap(mode+'Map');
 const chosen=page.getByText('风车原',{exact:true});
 if(phone)await chosen.tap();else await chosen.click();
 await page.waitForFunction(()=>document.getElementById('target').textContent.includes('风车原'));
 console.log(mode,'target',await page.innerText('#target'));
 await pause(560);await click('#auto');assert(await page.isHidden('#target'));
 if(phone){
  await page.mouse.move(66,760);await page.mouse.down();await page.mouse.move(66,734);await pause(220);
  console.log('stick',await page.evaluate(()=>document.getElementById('nub').style.transform));
  await page.mouse.up();await pause(96);
  assert.equal(await page.evaluate(()=>document.getElementById('nub').style.transform),'none')
 }
 await page.keyboard.press('n');await pressed('#dusk',false);
 await click('#info');assert(await page.isVisible('#help'));await snap(mode+'Guide');
 await click('#home');assert(await page.isHidden('aside'));
 await click('#auto');await pressed('#auto',true);await pause(830);console.log('auto',await page.innerText('#target'));
 await page.keyboard.down('w');await pause(370);await page.keyboard.up('w');assert(await page.isHidden('#target'));
 await page.keyboard.press('h');await pressed('#panorama',true);await page.keyboard.press('Escape');await pressed('#panorama',false);
 await page.keyboard.press('m');assert(await page.isVisible('#map'));
 assert(await page.locator('main').isHidden());
 assert.equal(await page.evaluate(()=>document.activeElement.id),'close');
 await page.keyboard.press('Shift+Tab');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'observe');
 await page.keyboard.press('Tab');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'close');
 await click('#observe');await pressed('#dusk',true);await pressed('#panorama',true);
 await pause(4790);await snap(mode+'Meteor');await click('#view');await pressed('#panorama',false);
 await click('#dusk');await pressed('#dusk',false);
 await click('#loc');assert(await page.isVisible('#map'));await page.keyboard.press('Escape');
 if(await page.isVisible('#full')){
  await click('#full');await pause(290);console.log('fullscreen',await page.evaluate(()=>!!document.fullscreenElement));if(await page.evaluate(()=>!!document.fullscreenElement))await click('#full')
 }
 const variants=phone?[[320,568],[360,740],[674,322],[844,390],[428,926]]:[[1000,749],[938,590],[768,1024]];
 for(const [width,height] of variants){
  await page.setViewportSize({width,height});await frameCount(2);
  console.log(width,'hud',await sizes());await click('#loc');console.log(width,'atlas',await sizes());
  if(width===320||width===844||width===1000)await snap('map'+width);
  await click('#close');assert(await page.isHidden('aside'))
 }
 if(!phone){
  await page.setViewportSize({width:1280,height:720});
  await click('#info');await click('#home');await pause(360);await click('#auto');
  await pause(5600);await snap('actualOversea');console.log('flight',await page.innerText('#target'));
  await page.waitForFunction(()=>document.getElementById('count').textContent.includes('2 / 20'),null,{timeout:72000});
  console.log('arrived',await page.innerText('#name'),await page.innerText('#count'));
  await pause(865);await snap('actualFirst');
  await page.reload({timeout:90000});await page.waitForSelector('#boot',{state:'hidden',timeout:70000});
  assert((await page.innerText('#count')).includes('2 / 20'));console.log('persisted',await page.innerText('#count'))
 }
}
console.log('warnings',warnings.slice(0,3),'connections',connections.length,'errors',errors.slice(0,4));
assert.equal(connections.length,0);assert.deepEqual(errors,[]);
console.log(mode,'PASS',Date.now()-start)
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
