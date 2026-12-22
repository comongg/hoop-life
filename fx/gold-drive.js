/* Load after scenes.js. Opt in with FX.play('goldDrive', {sub, logo}).
   Claude's copy for Codex to compare with gold-drive.js: a warm-up build while idle, the -webkit- clip for the score,
   a fallback when container queries are missing, and the ball moved with transforms instead of top. */
(() => {
  'use strict';
  const FX = window.FX;
  const style = document.createElement('style');
  style.textContent = `
.gd-stage{position:absolute;inset:0;overflow:hidden;background:#090a10;container-type:size;color:white;isolation:isolate;pointer-events:none}
.gd-frame{position:absolute;left:50%;top:50%;width:min(100cqw,61cqh);height:min(100cqh,217cqw);transform:translate(-50%,-50%);container-type:size;font:900 4cqw/1 "Noto Sans JP","Yu Gothic",sans-serif}
.gd-frame *{box-sizing:border-box;margin:0;padding:0}
.gd-bg,.gd-shade,.gd-light,.gd-court{position:absolute;inset:-12%;width:124%;height:124%;object-fit:cover}
.gd-bg{filter:saturate(.45) brightness(.54)}
.gd-light{background:radial-gradient(ellipse at 35% 39%,#fff7ca 0,#ffbf48a8 16%,#ed7d1638 34%,transparent 56%);mix-blend-mode:screen}
.gd-court{opacity:.54;transform:rotate(-17deg);color:#ffd979}
.gd-slash{position:absolute;left:-40%;width:180%;top:34%;height:31%;transform:skewY(-24deg);background:linear-gradient(165deg,#ffe79c,#ffb329 23%,#eb650400 68%);border-top:2px solid #fff4c9;box-shadow:0 -5px #ffb02c,0 -12px #201808,0 -13px #ffc650}
.gd-hero{position:absolute;left:-2%;top:15%;width:105%;height:60%;object-fit:contain;object-position:center top;filter:drop-shadow(-2px 0 0 #ffebaf) drop-shadow(5px 7px 6px #05040a77);will-change:transform}
.gd-shade{background:linear-gradient(173deg,#05060bd9 5%,transparent 29%,transparent 49%,#08090ed9 66%,#07080c 85%)}
.gd-dust{position:absolute;inset:0}
.gd-dust i{position:absolute;background:#ffe295;box-shadow:0 0 5px #ff9000}
.gd-copy{position:absolute;inset:57% 0 auto;text-align:center;transform:rotate(-5deg) skewX(-8deg)}
.gd-copy b{display:block;font-size:min(10cqw,5.6cqh);line-height:1.25;text-shadow:0 3px 10px #000;letter-spacing:.04em}
.gd-score{display:block;font:400 min(39cqw,20cqh)/1.09 Anton,Impact,"Arial Black",sans-serif;letter-spacing:-.02em;background:linear-gradient(117deg,transparent 39%,#fff 49%,transparent 59%) 100% 0/280% 100%,linear-gradient(#fffceb 13%,#ffe79d 40%,#ffbe32 70%,#f99718);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;filter:drop-shadow(0 3px #7a3702) drop-shadow(0 8px 10px #0008);font-variant-numeric:tabular-nums}
.gd-more{display:block;margin-top:1.6cqh;font-size:min(6.4cqw,3.6cqh);line-height:1.35;white-space:pre-line;letter-spacing:.04em;text-shadow:0 2px 8px #000,0 0 3px #000}
.gd-badge{display:inline-block;padding:1.3cqh 6cqw;background:#ffc44f;color:#100c09;font-size:min(5cqw,2.8cqh);letter-spacing:.14em;clip-path:polygon(5% 0,100% 0,95% 100%,0 100%)}
.gd-kicker{position:absolute;top:7%;left:7%;right:7%;display:flex;gap:3cqw;align-items:center;font:italic 900 3.3cqw Arial;letter-spacing:.15em;color:#ffdf98}
.gd-kicker:after{content:"";flex:1;height:1px;background:linear-gradient(90deg,#ffcd6b,transparent)}
.gd-still{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 42%;opacity:0}
.gd-dim{position:absolute;inset:0;background:#03070e;opacity:0}
.gd-ball{position:absolute;width:48%;left:10%;top:0;filter:drop-shadow(0 12px 30px #f0902244);will-change:transform}
.gd-wipe{position:absolute;inset:-30%;background:linear-gradient(154deg,transparent 39%,#ffbc31 46%,#fffde0 50%,#fdb531 52%,transparent 58%)}
`;
  document.head.append(style);
  const labels = {rapid:'急成長',big_growth:'大成長',amazing:'驚異の成長'};
  /* the play matches the skill (owner's choice, 2026-12-12): 3P = シュート, board layup = 決定力, dunk = 身体能力 */
  const plays = {ドリブル:'pl_drib',シュート:'pl_shot',決定力:'pl_layup',パス:'pl_pas',守備:'pl_def',リバウンド:'pl_reb',身体能力:'pl_dunk',IQ:'pl_iq'};
  /* v1.6.6: Codex's gold-kit clips (media/gold/, 1.10 s, silent) take the place of the picture, the ball and the slash when the
     clip of the skill is ready. At the key (1.1 s) its last frame stays as a still, a dark veil comes up, and the copy, the dust
     and the hit sounds of the picture scene follow. prepare(name) starts loading the clip of the year's skill once the year is
     decided (index.html playYear); a clip not ready by the cut, less motion or short effects keep the picture scene, and a play()
     refused in the scene shows the still from then. [file, time of the play's own sound, that sound] from gold-kit/clips.json */
  const CLIPS = {決定力:['layup',.61,'bounce'],シュート:['shot',.45,'swish'],ドリブル:['drive',.36,'bounce'],パス:['pas',.43,'swish'],
    守備:['def',.43,'boom'],リバウンド:['reb',.267,'metal'],身体能力:['dunk',.45,'whoosh'],IQ:['iq',.63,'glint']};
  const clipOf = new Map(), KEEP_CLIPS = 2;
  function prepare(name) {
    const k = CLIPS[name]?.[0]; if (!k || !FX.scenes.clip?.make) return false;
    let e = clipOf.get(name);
    if (e) { clipOf.delete(name); clipOf.set(name, e); return true; }
    e = { c: FX.scenes.clip.make('media/gold/gold-' + k + '-intro.mp4', 'gold-' + k), still: new Image(), ready: false };
    e.still.decoding = 'async'; e.still.src = (FX.opts.base || '') + 'media/gold/gold-' + k + '-hold.webp';
    e.still.decode().then(() => { e.ready = true; }, () => { });
    e.c.load(); clipOf.set(name, e);
    /* a loaded video keeps its frames in memory: only the last 2 skills stay */
    while (clipOf.size > KEEP_CLIPS) { const [n, o] = clipOf.entries().next().value; clipOf.delete(n); o.c.v.removeAttribute('src'); o.c.v.load(); }
    return true;
  }
  const clipReady = name => { const e = clipOf.get(name); return e && e.ready && e.c.ok && !e.c.bad ? e : null; }; /* less motion (v1.6.17) and short effects (v1.6.18) no longer stop the clip */
  function parse(p) {
    /* v1.6.12: the first line is the skill of the scene; the other gold or rainbow lines of the year are shown under the badge */
    const ls = (p.sub || '').trim().split('\n').map(l => l.trim()).filter(Boolean), m = /^金\s+([^\s]+) \+(\d{1,2})$/.exec(ls[0] || '');
    const more = ls.slice(1);
    return m && Object.hasOwn(plays,m[1]) && Object.hasOwn(labels,p.logo) && more.length <= 3 && more.every(l => /^(金|虹)\s+\S+ \+\d{1,2}$/.test(l))
      ? {name:m[1],gain:m[2],art:plays[m[1]],more} : null;
  }
  // Keep decoded sources alive. Never wait on the network in a live cut.
  const asset = k => (FX.opts.extraPlays && /^pl_(pas|def|reb|ath|iq)$/.test(k) ? FX.opts.extraPlays : 'img/ui/')+k+'.webp';
  const cache = new Map();
  function preload(base = FX.opts.base || '') {
    const files = ['img/bg_final.jpg','img/ball.webp',...Object.values(plays).map(asset)];
    return Promise.all(files.map(path=>{
      const url = base + path;
      if (!cache.has(url)) {
        const image = new Image();
        image.src = url;
        const entry = {image,ready:false};
        entry.promise = image.decode().then(()=>entry.ready=true,()=>false);
        cache.set(url,entry);
      }
      return cache.get(url).promise;
    })).then(results=>results.every(Boolean));
  }
  const loaded = (hit,p) => ['img/bg_final.jpg','img/ball.webp',asset(p.compareDunk?'pl_dunk':hit.art)]
    .every(path=>cache.get((FX.opts.base || '')+path)?.ready);
  // sizes are container-query units (Safari 16, Chrome 105); without them the old gold cut-in plays
  const cq = !!(window.CSS && CSS.supports && CSS.supports('container-type','size'));
  FX.scenes.goldDrive = {
    preload, prepare, clipReady: name => !!clipReady(name),
    accepts(p) { const hit=parse(p); return cq && !!hit && loaded(hit,p); },
    build(sc,p) {
      const hit = parse(p);
      if (!hit || (FX.scenes.gold && !loaded(hit,p))) return FX.scenes.gold.build(sc,p);
      const base = FX.opts.base || '';
      const art = p.compareDunk ? 'pl_dunk' : hit.art;
      const clipE = !p.compareDunk && !p.noClip && sc.kill ? clipReady(hit.name) : null;
      const reduced = FX.opts.reduce;
      const safe = reduced || FX.opts.flashSafe;
      const stage = document.createElement('div');
      stage.className = 'gd-stage';
      stage.innerHTML = `<div class="gd-frame">
        <img alt="" class="gd-bg"><svg class="gd-court" viewBox="0 0 390 844" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M-20 118H410V695H-20Z M110 118V360H280V118 M195 118V85"/>
        <circle cx="195" cy="360" r="85"/><path d="M-33 118V312a228 228 0 0 0 456 0V118"/><circle cx="195" cy="695" r="85"/></svg>
        <div class="gd-light"></div><div class="gd-slash"></div><img class="gd-hero" alt="">
        <div class="gd-shade"></div><div class="gd-dust"></div><div class="gd-kicker">HOOP LIFE</div>
        <div class="gd-copy"><b></b><strong class="gd-score"></strong><span class="gd-badge"></span><span class="gd-more"></span></div>
        <img class="gd-ball" alt=""><div class="gd-wipe"></div></div>`;
      const q = s => stage.querySelector('.gd-'+s);
      q('hero').src = base+asset(art); if(art==='pl_ath') Object.assign(q('hero').style,{width:'93%',left:'3%',top:'18%'}); if(art==='pl_shot') Object.assign(q('hero').style,{height:'77%',top:'12%'});
      q('ball').src = base+'img/ball.webp';
      q('bg').src = base+'img/bg_final.jpg';
      const name = stage.querySelector('b');
      name.textContent = hit.name;
      q('score').textContent = '+'+hit.gain;
      q('badge').textContent = labels[p.logo];
      q('more').textContent = hit.more.join('\n'); if (!hit.more.length) q('more').hidden = true;
      sc.dom.append(stage);
      const tl = sc.tl;
      sc.key(1.1);
      if (clipE) {
        for (const s of ['bg','court','light','slash','hero','ball','wipe']) q(s).style.display = 'none';
        const still = clipE.still.cloneNode(), dim = document.createElement('div');
        still.className = 'gd-still'; still.alt = ''; dim.className = 'gd-dim';
        q('frame').insertBefore(still, q('shade')); q('frame').insertBefore(dim, q('shade'));
        FX.scenes.clip.use(sc, clipE.c, { until: 1.1, parent: q('frame'), before: dim, fail: t => tl.set(still, {opacity:1}, t) });
        tl.set(still, {opacity:1}, 1.1).to(dim, {opacity:.58, duration:.25}, 1.1);
        const [, at2, snd] = CLIPS[hit.name];
        sc.sfx(0,'whoosh',{d:.3}); sc.sfx(at2, snd, {v:1.1}); sc.sfx(.61,'riser',{d:.46});
      }
      if (!reduced) {
        // The horizontal velocity stays constant through both parabolic flight arcs.
        if (!clipE) {
        const ball = q('ball'), fh = k => () => q('frame').clientHeight * k;
        tl.fromTo(ball,{xPercent:-65,rotation:-90},{xPercent:90,rotation:155,duration:.76,ease:'none'},0)
          .fromTo(ball,{y:fh(-.28)},{y:fh(.49),duration:.36,ease:'power1.in'},0)
          .to(ball,{y:fh(.16),duration:.28,ease:'power1.out'},.36)
          .to(ball,{y:fh(.22),duration:.12,ease:'power1.in'},.64)
          .to(ball,{scaleY:.88,transformOrigin:'50% 100%',duration:.025,yoyo:true,repeat:1},.345)
          .to(ball,{opacity:0,duration:.09},.66);
        sc.sfx(.36,'bounce',{v:1.1});
        sc.sfx(.58,'whoosh',{d:.38});
        tl.from(q('bg'),{scale:1.28,duration:1.2,ease:'power2.out'},0)
          .from(q('court'),{yPercent:30,rotation:12,duration:1.5},.43)
          .from(q('slash'),{xPercent:-105,duration:.38,ease:'expo.out'},.63)
          .fromTo(q('hero'),{xPercent:-42,yPercent:18,scale:1.45},{xPercent:0,yPercent:0,scale:1,duration:.44,ease:'expo.out'},.68)
          .to(q('hero'),{scale:1.055,xPercent:1,duration:1.4,ease:'sine.out'},1.12);
        if(!safe) tl.fromTo(q('wipe'),{yPercent:90},{yPercent:-90,duration:.42,ease:'power1.inOut'},.5);
        }
        for(let i=0;i<44;i++){
          const el = document.createElement('i'), a = i*2.4, d = 110+(i*79%240);
          el.style.cssText = 'left:47%;top:56%;width:'+(1+i%3)+'px;height:'+(2+i%7)+'px';
          q('dust').append(el);
          gsap.set(el,{x:0,y:0,rotation:0,opacity:0}); // read the transform now, not in the frame where all 44 start moving
          tl.fromTo(el,{opacity:0},{opacity:.92,duration:.04},1.1)
            .to(el,{x:d*Math.cos(a),y:d*Math.sin(a)-75,rotation:i*53,duration:1.36,ease:'power3.out'},1.1)
            .to(el,{opacity:0,duration:.6},1.32+i%6*.08);
        }
      } else q('ball').hidden=true;
      if(safe) q('wipe').hidden=true;
      tl.from(q('bg'),{opacity:0,duration:.65},0)
        .from([q('hero'),q('light'),q('court'),q('slash')],{opacity:0,duration:reduced ? .4 : .13},.68)
        .from([q('kicker'),name],{opacity:0,xPercent:reduced?0:12,duration:.24},clipE ? 1.12 : .83)
        .from(q('score'),{opacity:0,scale:reduced?1:1.7,duration:.15,ease:'expo.out'},clipE ? 1.14 : 1.06)
        .from(q('badge'),{opacity:0,yPercent:reduced?0:40,duration:.23},clipE ? 1.3 : 1.23)
        .from(q('more'),{opacity:0,duration:.25},clipE ? 1.42 : 1.35)
        .to({}, {duration:2.55},0);
      if(!safe) tl.to(q('score'),{backgroundPosition:'0% 0%, 0% 0%',duration:.62,ease:'sine.inOut'},1.36);
      sc.sfx(1.1,'impact',{v:.85});
      sc.sfx(1.13,'chord',{kind:'gold',d:1.1,v:.6});
      sc.sfx(1.26,'crowd',{d:1.18,v:.45});
    }
  };
  // The first live play of a DOM cut stalled about 0.65 s (layers, filters and images drawn for the first time). Build each art once,
  // invisible, while the home screen is idle; FX.init does the same for the Pixi scenes.
  const idle = f => (window.requestIdleCallback ? requestIdleCallback(f, {timeout: 1500}) : setTimeout(f, 200));
  const frames = n => new Promise(r => { const t = () => (--n <= 0 ? r() : requestAnimationFrame(t)); requestAnimationFrame(t); });
  FX.scenes.goldDrive.warmed = false;
  FX.scenes.goldDrive.warm = async function () {
    if (!cq || !(await preload())) return false;
    for (const name of Object.keys(plays)) {
      await new Promise(r => idle(r));
      const d = document.createElement('div');
      d.style.cssText = 'position:fixed;inset:0;opacity:.01;pointer-events:none;z-index:-1';
      document.body.append(d);
      const tl = gsap.timeline({paused: true});
      try {
        FX.scenes.goldDrive.build({dom: d, tl, key() {}, sfx() {}}, {sub: '金 ' + name + ' +13', logo: 'amazing', noClip: true});
        // draw the moments in between too (the wipe, the slash and the enlarged player are drawn there first), and every digit
        for (const t of [.25, .55, .7, .85, 1.1, 1.5]) { tl.seek(t, true); await frames(1); }
        d.querySelector('.gd-score').textContent = '+0123456789'; d.querySelector('.gd-badge').textContent = Object.values(labels).join('');
        await frames(2);
      }
      finally { tl.kill(); d.remove(); }
    }
    return (FX.scenes.goldDrive.warmed = true);
  };
  // preload() and warm() are called by the page (index.html fxOld, fxlab.html)
})();




