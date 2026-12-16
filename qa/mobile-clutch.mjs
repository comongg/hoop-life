// node qa/mobile-clutch.mjs [webkit]; PLAYWRIGHT_CORE_PATH, WEBKIT_EXECUTABLE_PATH.
// A real matchup in a new, synthetic profile. Only the first (margin) draw
// is selected; no calling the renderer, no rewriting a match in progress.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtemp} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,sep,extname} from 'node:path';
import {pathToFileURL} from 'node:url';

const {PLAYWRIGHT_CORE_PATH,WEBKIT_EXECUTABLE_PATH}=process.env;
// HOOP_FULL_MATCH=1 also watches the opening matchup at the native game speed.
const full=process.env.HOOP_FULL_MATCH==='1';
const {chromium,webkit}=await import(PLAYWRIGHT_CORE_PATH?pathToFileURL(resolve(PLAYWRIGHT_CORE_PATH)).href:'playwright-core');
const web=process.argv[2]==='webkit';
const browser=await (web?webkit.launch({executablePath:WEBKIT_EXECUTABLE_PATH}):chromium.launch({channel:'chrome'}));
const dir=await mkdtemp(join(tmpdir(),'HoopClutch-'));
const root=process.cwd(),types={'.js':'text/javascript','.html':'text/html; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.webp':'image/webp','.mp4':'video/mp4','.css':'text/css','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=createServer((req,res)=>{
  const {pathname}=new URL(req.url,'http://127.0.0.1');
  const file=resolve('.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+sep)||!types[extname(file)])return res.writeHead(404).end();
  res.setHeader('Content-Type',types[extname(file)]);
  createReadStream(file).on('error',()=>res.writeHead(404).end()).pipe(res);
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
try{
  const target=new URL(process.env.HOOP_QA_URL||'http://127.0.0.1:'+server.address().port+'/');
  assert(!target.username&&!target.password&&target.pathname==='/'&&!target.search&&!target.hash&&
    (target.hostname==='127.0.0.1'&&target.protocol==='http:'||
     target.protocol==='https:'&&/^[a-z0-9-]+\.[a-z0-9-]+\.ts\.net$/i.test(target.hostname)&&target.port==='10446'),'Unexpected test target');
  const origin=target.href;
  console.log(web?'WebKit':'Chrome',target.hostname==='127.0.0.1'?'local':'private',dir);
  if(!process.argv.includes("--demo"))for(const [width,height,margin,mode] of [[320,568,1,'live'],[390,844,-3,'live'],[568,320,2,'live'],[320,568,4,'lead'],[390,844,7,'normal'],[320,568,-1,'short'],[390,844,2,'reduce'],[320,568,3,'flash'],[390,844,-1,'calm'],[320,568,-2,'skip']]){
    const ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'ja-JP',reducedMotion:mode==='reduce'?'reduce':'no-preference'});
    const page=await ctx.newPage(),errors=[];
    await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    page.setDefaultTimeout(9000);
    page.on('pageerror',e=>errors.push(e.message));
    await ctx.addInitScript(mode=>{
      const set=window.setTimeout;
      // Fast-forward unrelated quarters only. The clutch timing is always real.
      window.setTimeout=(fn,ms,...args)=>set(fn,window.fastQA&&ms<3000&&!document.querySelector('.lastShot')?Math.min(ms,8):ms,...args);
      const players=['PG','SG','SF','PF','C'].map((pos,i)=>({id:'player-'+i,pos,name:['アーロン・北村','ケビン・石田','ジェイソン・新井','カイル・井上','ジャマール・伊藤'][i],ovr:82-i,face:3+i*5,h:190+i*7,title:'PRO PLAYER'}));
      localStorage.setItem('hooplife_team_v1',JSON.stringify({name:'月代バスケ部',lives:5,best:82,slots:Object.fromEntries(players.map(c=>[c.pos,c])),coll:players,bt:4}));
      localStorage.setItem('hooplife_fx_v1',JSON.stringify({vol:0,short:mode==='short',flash:mode==='flash',calm:mode==='calm'}));
    },mode);
    const q=s=>page.locator(s).first(),snap=n=>page.screenshot({path:join(dir,width+'-'+mode+'-'+n+'.png')});
    await page.goto(origin);
    await q('#tab_bat').tap();
    await q('.op[data-i="1"] .fc5').tap();
    await q('#opG').waitFor();
    await page.evaluate(({margin,fast})=>{
      const [own,other]=[...document.querySelectorAll('.ovt>div')].map(e=>Number(e.lastElementChild.textContent.match(/\d+/)[0]));
      const z=(margin-(own-other)/5*1.6)/10;
      window.fastQA=fast;
      const sound=HL_QA.logo.sfx(),old=sound.buzzer;
      window.buzzes=[];
      sound.buzzer=()=>{
        const get=s=>document.querySelector(s)?.textContent;
        buzzes.push({t:performance.now(),a:+get('#mA'),b:+get('#mB'),clock:get('.lastShot .lsClock'),note:get('.lastShot .lsCall')});
        old()
      };
      window.shots=0;
      new MutationObserver(records=>{
        for(const m of records) for(const el of m.addedNodes){
          if(!el.matches?.('.lastShot'))continue;
          window.shots++;
          window.shotStart=performance.now();
          const clock=el.querySelector('.lsClock');
          new MutationObserver(()=>{
            if(clock.textContent==='0.1'&&!window.holdStart)window.holdStart=performance.now();
          }).observe(clock,{childList:true});
        }
      }).observe(document.body,{childList:true,subtree:true});
      document.querySelector('#opG').addEventListener('click',()=>{
        const real=Math.random,numbers=[1-Math.exp(-z*z/2),z<0?.5:0];
        Math.random=()=>{const v=numbers.shift();if(!numbers.length)Math.random=real;return v};
      },{capture:true,once:true});
    },{margin,fast:!full||margin!==1});
    await q('#opG').tap();
    const saved=()=>page.evaluate(()=>localStorage.getItem('hooplife_team_v1'));
    const raw=await saved(),team=JSON.parse(raw),[a,b]=team.rec.h[0].s;
    assert.equal(a-b,margin,'the requested fixture should use the real simulator');
    assert.equal(team.bt,3);assert.equal(team.rec.w+team.rec.l,1);
    if(Math.abs(margin)<=3){
      const stage=q('.lastShot'),digits=()=>page.locator('.lsScore').allTextContents();
      await stage.waitFor({timeout:full?60000:12000});
      const start=await page.evaluate(()=>window.shotStart);
      const value=Math.abs(margin)===3?3:2;
      const prev=[a-(margin>0?value:0),b-(margin<0?value:0)];
      assert.deepEqual((await digits()).map(Number),prev,'do not spoil the final score');
      assert.match(await q('.lsCall').innerText(),Math.abs(margin)===1?/1点差/:/同点/);
      const beforeText=await stage.innerText();
      assert.doesNotMatch(beforeText,/逆転|勝ち越し/);
      assert.equal((await page.evaluate(()=>buzzes.length)),3,'no early buzzer');
      assert.equal(await q('#fxc').evaluate(el=>getComputedStyle(el).visibility),'hidden','do not reveal old confetti on a tied clock');
      assert.match(await q('.lsClock').innerText(),/^[0-5]\.[0-9]$/);
      if(mode!=='short'&&mode!=='skip'){
        await page.waitForTimeout(350);
        for(const selector of ['.lsBoard','.lsCall','.lsHoop','.lsClock','#msb']){
          const b=await q(selector).boundingBox();
          assert(b&&b.x>=0&&b.x+b.width<=width+1&&b.y>=0&&b.y+b.height<=height+1,selector+' out of view: '+JSON.stringify(b));
        }
        await snap('before');
        if(mode==='live'){await page.waitForTimeout(520);await snap('flight')}
        else assert.equal(await stage.evaluate(el=>el.getAnimations({subtree:true}).length),0,'reduced motion');
      }
      if(mode==='skip'){
        await page.waitForTimeout(300);
        await page.touchscreen.tap(width/2,height/2);
        await stage.waitFor({state:'detached',timeout:650});
      }
      else{
        await q('.lastShot.made').waitFor();
        const buzzes=await page.evaluate(()=>window.buzzes);
        assert.equal(buzzes.length,4);
        const hit=buzzes[3];
        assert.equal(hit.clock,'0.0','clock and sound must hit zero together');
        assert.deepEqual([hit.a,hit.b],[a,b],'points and sound must land together');
        assert.match(hit.note,Math.abs(margin)===1?/逆転/:/勝ち越し/);
        assert.equal(await q('.lastShot').getAttribute('data-side'),margin>0?'0':'1');
        assert.deepEqual((await digits()).map(Number),[a,b]);
        assert(hit.t-start<(mode==='short'?1150:2100),'wind-up is too long');
        assert(hit.t-start>(mode==='short'?570:1420),'a beat is missing');
        if(mode==='live'||mode==='short'){
          const hold=hit.t-await page.evaluate(()=>window.holdStart);
          assert(hold>(mode==='short'?55:155),'no visible pause at 0.1');
        }
        assert.equal(await q('.lsCredit em').innerText(),'+'+value,'actual basket value');
        assert.equal(raw,await saved(),'presentation cannot alter the recorded score or reward');
        await page.waitForTimeout(260);
        await snap('made');
      }
    }
    await q('.mres').waitFor({timeout:12000});
    assert.equal(await q('.lastShot').count(),0);
    assert.equal(await q('#fxc').evaluate(el=>getComputedStyle(el).visibility),'visible','restore normal FX');
    assert.equal(await page.evaluate(()=>window.shots),Math.abs(margin)<=3?1:0,'no false clutch for a team already ahead');
    assert.equal(await page.evaluate(()=>window.buzzes.length),4,'exactly one horn per quarter');
    assert.equal((await q('.fs').textContent()).replace(/\s/g,''),[a,b].join('-'));
    assert.equal(raw,await saved(),'single charge, no duplicate reward');
    assert.deepEqual(errors,[]);
    await ctx.close();console.log(width+'x'+height,margin,mode,'passed');
  }
  // Existing hidden settings menu; this runs only the highlight, never a match.
  for(const width of [320,390]){
    const ctx=await browser.newContext({viewport:{width,height:width===320?568:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'ja-JP'});
    const page=await ctx.newPage(),errors=[];
    await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    page.setDefaultTimeout(7500);
    page.on('pageerror',e=>errors.push(e.message));
    await ctx.addInitScript(width=>{
      localStorage.setItem('hooplife_fx_v1',JSON.stringify({vol:0,admin:width===390}));
      if(width===390){
        const p={id:'starting-sg',pos:'SG',name:'木村・ケント',ovr:88,face:8,h:193,title:'PRO PLAYER'};
        localStorage.setItem('hooplife_team_v1',JSON.stringify({name:'月代バスケ部',slots:{SG:p},coll:[p],bt:0}));
      }
    },width);
    await page.goto(origin);
    const q=s=>page.locator(s).first(),read=()=>page.evaluate(()=>JSON.stringify({...localStorage}));
    await q('#hset').tap();
    if(width===320)for(let n=0;n<5;n++)await q('#setH').tap();
    await q('#adm .demo summary').tap();
    const demo=q('#adm .demo [data-d=clutch]');
    assert.equal(await demo.count(),1,'the settings menu should have a deterministic last-shot preview');
    const before=await read();
    await demo.tap();
    await q('.lastShot').waitFor();
    assert.match(await q('.lsFlag').textContent(),/デモ/);
    const points=async()=>(await page.locator('.lsScore').allTextContents()).map(Number);
    const [a,b]=await points();
    assert.equal(b-a,1);
    await q('.lastShot.made').waitFor();
    assert.deepEqual(await points(),[a+2,b]);
    assert.equal(await q('.lsCall').textContent(),'逆転');
    if(width===390)assert.match(await q('.lsCredit').textContent(),/木村・ケント/);
    await page.screenshot({path:join(dir,width+'-demo.png')});
    await q('.lastShot').waitFor({state:'detached'});
    assert.equal(before,await read(),'demo must not consume a match, give rewards, or save any data');
    assert.deepEqual(errors,[]);
    await q('#hset').waitFor();
    await ctx.close();console.log(width+' settings demo passed');
  }
}finally{await browser.close();server.close()}
