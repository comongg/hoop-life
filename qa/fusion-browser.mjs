// Phone-viewport production smoke test. Uses a new browser context with synthetic cards.
// Set HOOP_QA_URL to the local/owner preview; HOOP_PLAYWRIGHT points to playwright-core/index.mjs if not installed.
import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const {chromium,webkit,devices} = await import(process.env.HOOP_PLAYWRIGHT?pathToFileURL(process.env.HOOP_PLAYWRIGHT).href:'playwright');
const engine=process.argv[2]||'chromium';
assert(['chromium','webkit'].includes(engine));
const url=new URL(process.env.HOOP_QA_URL||'http://127.0.0.1:8743/');
assert(url.hostname==='127.0.0.1'||/^[a-z0-9-]+\.[a-z0-9-]+\.ts\.net$/i.test(url.hostname)&&url.port==='10446','Unexpected test target');
const browser=await (engine==='webkit'?webkit.launch({headless:true,executablePath:process.env.HOOP_WEBKIT_EXE}):chromium.launch({channel:'chrome',headless:true}));
const out=await mkdtemp(join(tmpdir(),'hoop-fusion-qa-'));
const TK='hooplife_team_v1';
const keys=['fin','sht','hdl','pas','def','reb','ath','iq'];
function card(id,name,pos,h,face,values){
 return {id,name,pos,h,face,ovr:Math.round(values.reduce((a,b)=>a+b,0)/8),title:'PRO PLAYER',
 st:Object.fromEntries(keys.map((k,i)=>[k,values[i]])),path:[],tour:[],awards:[],talent:3,type:'普通'};
}
const a=card('qa-arch','アーチャー','SG',194,1,[64,90,71,65,60,54,71,65]);
const b=card('qa-wall','ウォール','SF',201,2,[69,64,62,67,89,77,73,69]);
const c=card('qa-guard','ロウ','PG',186,3,[64,71,77,79,65,48,68,75]);
const d=card('qa-center','ベネット','C',210,4,[65,50,58,57,74,82,70,65]);
const s=card('qa-starter','スタメン・エヴァンズ','PG',185,5,[77,78,92,88,78,58,80,89]);
const seed={name:'青葉ネッツ',lives:5,best:s.ovr,bt:4,coll:[a,b,c,d,s],slots:{PG:s},inv:{b:4,s:1,g:2,t:1},eq:{[s.id]:1},rec:{w:2,l:1}};
const make=async (opts={},fast=true)=>{
 const ctx=await browser.newContext({...devices['iPhone 13'],reducedMotion:'reduce',...opts});
 await ctx.addInitScript(({TK,seed,fast})=>{
  if(!localStorage.getItem(TK))localStorage.setItem(TK,JSON.stringify(seed));
  if(!localStorage.getItem('hooplife_fx_v1'))localStorage.setItem('hooplife_fx_v1',JSON.stringify({short:fast,vol:0}));
 },{TK,seed,fast});
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>{errors.push(e.message);if(process.env.HOOP_QA_TRACE)console.error('[pageerror]',Date.now(),e.stack)});
 if(process.env.HOOP_QA_TRACE){page.on('framenavigated',()=>console.log('[navigation]',Date.now(),page.url()));page.on('requestfailed',r=>{if(r.url().includes('/img/coach/'))console.log('[asset]',Date.now(),r.url(),r.failure())})}
 const response=await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:25_000});assert.equal(response.status(),200);
 await page.locator('#tab_col').waitFor({state:'visible'});
 return {ctx,page,errors};
};
const loc=(page,id)=>page.locator(id);
const read=page=>page.evaluate(k=>localStorage.getItem(k),TK);
const pick=(page,id)=>loc(page,'.fusionPick[data-id="'+id+'"]');
const tap=(page,id)=>loc(page,id).tap();
const toReview=async page=>{
 await tap(page,'#tab_col');
 await tap(page,'#fusionOpen');
 assert.equal(await pick(page,s.id).filter({visible:true}).count(),0,'starting player appears as a usable donor');
 await pick(page,a.id).tap();
 await pick(page,b.id).tap();
 await tap(page,'#fusionReview');
 await loc(page,'#fusionCommit').waitFor();
};
try{
 const {ctx,page,errors}=await make();
 const before=await read(page);
 await toReview(page);
 await page.screenshot({path:join(out,'portrait-confirm.png')});
 await tap(page,'#fusionCancel');assert.equal(await read(page),before,'Cancel consumed or rewrote a card');
 await page.reload({waitUntil:'domcontentloaded'});await toReview(page);
 await page.evaluate(key=>{
  const set=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){if(this===localStorage&&k===key)throw new DOMException('QA quota','QuotaExceededError');return set.call(this,k,v)};
 },TK);
 await tap(page,'#fusionCommit');await page.waitForTimeout(300);
 assert.equal(await read(page),before,'Save failure consumed a card');
 assert.equal(await loc(page,'#fusionResult:visible').count(),0,'Save failure displayed a successful reveal');
 await page.reload({waitUntil:'domcontentloaded'});await toReview(page);
 // A concurrent tab changed the persisted team while this confirmation screen was open.
 const modified=await page.evaluate(key=>{const live=JSON.parse(localStorage.getItem(key));live.bt=2;localStorage.setItem(key,JSON.stringify(live));return localStorage.getItem(key)},TK);
 await tap(page,'#fusionCommit');await page.waitForTimeout(300);
 assert.equal(await read(page),modified,'Stale confirmation overwrote a newer team');
 await page.reload({waitUntil:'domcontentloaded'});await toReview(page);
 await page.evaluate(()=>{const b=document.querySelector('#fusionCommit');b.click();b.click()});
 if(await loc(page,'#fusionSkip:visible').count())await tap(page,'#fusionSkip');
 await loc(page,'#fusionResult').waitFor({state:'visible',timeout:12_000});
 const saved=JSON.parse(await read(page)),fused=saved.coll[0];
 assert.equal(saved.coll.length,seed.coll.length-1);
 assert.deepEqual([...fused.fusion.parents].length,2);
 assert(!seed.coll.some(x=>x.id===fused.id||x.name===fused.name));
 assert(!saved.coll.some(x=>[a.id,b.id].includes(x.id)));
 assert(saved.coll.some(x=>x.id===s.id)&&saved.slots.PG?.id===s.id);
 assert.equal(saved.eq[s.id],1);assert.equal(saved.lives,seed.lives);assert.equal(saved.best,seed.best);assert.equal(saved.bt,2);
 for(const k of keys)assert(Number.isFinite(fused.st[k])&&fused.st[k]>=0&&fused.st[k]<=99,k);
 await page.screenshot({path:join(out,'portrait-reveal.png')});
 await tap(page,'#fusionDone');await page.reload({waitUntil:'domcontentloaded'});await tap(page,'#tab_col');
 assert(JSON.parse(await read(page)).coll.some(x=>x.id===fused.id),'Fused save was not persisted after reload');
 const row=page.locator('.crow').filter({hasText:fused.name}).first();
 try {await row.waitFor({state:'visible',timeout:5000})} catch(e) {throw Error('Fused card absent from rendered collection: '+JSON.stringify(await page.locator('.crow').allTextContents()),{cause:e})}
 const starterButton=row.locator('.cin');
 await starterButton.tap();
 assert.equal(JSON.parse(await read(page)).slots[fused.pos]?.id,fused.id,'New card is not usable in the lineup');
 assert.deepEqual(errors,[]);
 await ctx.close();
 const lane=await make(devices['iPhone 13 landscape']);await toReview(lane.page);
 assert.equal(await lane.page.evaluate(()=>innerWidth>innerHeight),true);
 await lane.page.screenshot({path:join(out,'landscape-confirm.png')});
 const metrics=await lane.page.evaluate(()=>({innerWidth,bodyWidth:document.body.scrollWidth,header:document.querySelector('#fusionCommit')?.textContent?.trim()}));
 assert(metrics.bodyWidth<=metrics.innerWidth+2);
 assert.deepEqual(lane.errors,[]);
 const motion=await make({reducedMotion:'no-preference'},false);
 assert.equal((await motion.page.request.get(new URL('fx/hl-fusion.css',url).href)).status(),200,'Fusion style missing');
 await toReview(motion.page);
 await tap(motion.page,'#fusionCommit');
 const skip=loc(motion.page,'#fusionSkip');
 await skip.waitFor({state:'visible',timeout:2500});
 const skipBounds=await skip.boundingBox({timeout:200});
 if(skipBounds)await motion.page.touchscreen.tap(skipBounds.x+skipBounds.width/2,skipBounds.y+skipBounds.height/2);
 await loc(motion.page,'#fusionResult').waitFor({state:'visible',timeout:5000});
 assert.equal(JSON.parse(await read(motion.page)).coll.length,seed.coll.length-1);
 assert.deepEqual(motion.errors,[]);
 await motion.ctx.close();
 const launcherContext=await browser.newContext({...devices['iPhone 13']});
 const launcherPage=await launcherContext.newPage();
 const launcher=new URL('preview-start.html',url);
 const hasLauncher=(await launcherPage.goto(launcher.href,{waitUntil:'domcontentloaded'})).ok();
 if(hasLauncher){
  assert.equal(await read(launcherPage),null,'Opening the launcher must not create a save');
  await tap(launcherPage,'#sample');
  await launcherPage.waitForURL(url.origin+'/');
  const sample=JSON.parse(await read(launcherPage));
  assert.equal(sample.coll.length,5);assert.equal(Object.keys(sample.slots).length,1);
  await launcherPage.goto(launcher.href,{waitUntil:'domcontentloaded'});
  assert.equal(await loc(launcherPage,'#sample').isVisible(),false);
  assert.deepEqual(JSON.parse(await read(launcherPage)),sample,'Launcher must not overwrite an existing preview save');
 }
 console.log(JSON.stringify({ok:true,engine,remote:url.hostname!=='127.0.0.1',out,metrics,hasLauncher,fused:{pos:fused.pos,ovr:fused.ovr}}));
}finally{await browser.close()}
