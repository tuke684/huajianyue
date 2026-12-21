const {chromium}=require('playwright-core'),fs=require('fs'),url=require('url'),path=require('path'),assert=require('node:assert/strict');
process.chdir(__dirname);
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--disable-webgl']});
 try{
  const page=await browser.newPage({offline:true,viewport:{width:1190,height:691}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url.pathToFileURL(path.resolve(process.env.TESTSTAGE?'stage.html':'../../outputs/花间月·精灵之旅.html')).href);
  const show=()=>page.locator('#postcards img').evaluate(async img=>{await img.decode();return [img.alt,img.naturalWidth,img.naturalHeight]});
  await page.waitForSelector('#postcards img',{timeout:9000});
  assert.equal(await page.isVisible('main'),false);
  console.log(await show());await page.screenshot({path:'check/fallback.png'});
  await page.setViewportSize({width:390,height:844});
  for(let i=1;i<=6;i++){
   await page.getByRole('button',{name:'下一张'}).click();
   let [name,w,h]=await show();assert(w>1000&&h>=720);
   await page.screenshot({path:'check/fallback'+i+'.png'});console.log(i,name,w,h)
  }
  await page.keyboard.press('ArrowLeft');assert.equal((await show())[0],'月下秋千');
  await page.click('#postcards img');assert(await page.isHidden('#postTools'));await page.click('#postcards img');assert(await page.isVisible('#postTools'));
  await page.getByRole('button',{name:'上一张'}).click();assert.equal((await show())[0],'彩虹桥');
  assert.deepEqual(errors,[]);console.log('Gallery PASS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
