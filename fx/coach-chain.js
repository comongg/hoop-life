/* Coach chain tell (v1.6.7): Codex's chain-count cut-in, 演出改善提案/chain-count/chain.js copied as is (window.Chain), and a scene
   around it. The chain shows 2 or 3 coaches (owner's choice: 2 in 7 chains, 3 in 3, picked in index.html playYear from the
   people chosen as before); the first 1.23 s look the same as one coach, the count shows only once the next coach comes.
   The canvas keeps the 9:16 frame of the cut-in, fitted inside the screen over a dark backdrop. Short effects, less motion,
   the fast mode or a picture not decoded yet keep the old way (one coach panel after another). Load after coach-panel.js.
   Two changes from chain.js, so that the last colour stays readable as the README asks ("最終色を優先"): a level 5 coach gets
   the rainbow rim in any place (chain.js gave it only to the third), and a chain of 2 that ends gold or rainbow plays the chord
   on the second coach (chain.js played it only on the third), as the single coach tell does from level 4. */
/* Canvas cut-in. Time in seconds. No scene selection or game randomness here. */
(() => {
const W=720,H=1280,colors=['','#66bdff','#35f1b0','#ff5239','#ffd471','#ffedaa'];
const lines={c_notbad:['悪く','ないな'],c_keep:['その','調子だ'],c_good:['いい','動きだ'],c_changed:['少し','変わったな'],c_grab:['何か','掴んだか？'],c_more:['もっと','いけるぞ'],c_now:['ここからが','勝負だ'],c_believe:['自分を','信じろ'],legend_begin:['伝説の','始まり']};
const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>1-(1-clamp(v))**4;
const at=[0,1.23,2.56];
function duration(n){if(![1,2,3].includes(n))throw RangeError('staff length');return [0,1.6,2.9,4.1][n]}
function levels(last,count){
 if(!Number.isInteger(last)||last<1||last>5||!Number.isInteger(count)||count<1||count>3||count>last)throw RangeError('invalid levels');
 return Array.from({length:count},(_,i)=>last-count+1+i)
}
function sound(staff){
 const events=[[0,'whoosh',{d:.25,v:.32}],[.12,'impact',{v:.53}],[.9,'heart']];
 if(staff.length>=2)events.push([1.23,'whoosh',{d:.23}],[1.35,'impact',{v:.72}],[2.18,'heart']);
 if(staff.length===2&&staff[1].lv>=4)events.push([1.37,'chord',{kind:staff[1].lv===5?'rainbow':'gold',d:1.05}]);
 if(staff.length===3)events.push([2.56,'whoosh',{d:.19}],[2.68,'boom',{v:.83}],[2.72,'chord',{kind:staff[2].lv===5?'rainbow':staff[2].lv===4?'gold':'red',d:1.22}],[2.9,'crowd',{d:1.13,v:.42}]);
 return events
}
function paint(g,staff,t,opts={}){
 const calm=!!opts.reduce,flash=!calm&&!opts.flashSafe,n=staff.length,visible=Math.min(n,1+Number(t>=at[1])+Number(t>=at[2])),active=visible-1,level=staff[active].lv;
 const accent=colors[level],end=duration(n),fade=1-clamp((t-end+.2)/.2);
 const u=t-at[active],big=active===2?ease(u/.26):0,quiet=active<2?clamp((u-.87)/.32):0;
 const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 const grad=(x,y,u,v,list)=>{let q=g.createLinearGradient(x,y,u,v);for(const [s,c] of list)q.addColorStop(s,c);return q};
 const rim=(i,x,y,w)=>staff[i].lv===5?grad(x,y,x+w,y,[[0,'#ff5243'],[.22,'#ffdf53'],[.45,'#6afdd2'],[.68,'#72caff'],[.84,'#b191ff'],[1,'#ff96bb']]):colors[staff[i].lv];
 const text=(s,x,y,size,col,align='left')=>{g.font='900 '+size+'px "Yu Gothic","Meiryo",sans-serif';g.fillStyle=col;g.textAlign=align;g.fillText(s,x,y)};
 g.save();g.scale(g.canvas.width/W,g.canvas.height/H);g.clearRect(0,0,W,H);
 box(0,0,W,H,'#050811');
 const color=colors[staff[active].lv];
 const aura=g.createRadialGradient(305,646,5,305,646,736);aura.addColorStop(0,color+'54');aura.addColorStop(1,'#02040a00');box(0,0,W,H,aura);
 if(opts.arena){g.save();g.globalAlpha=.32;g.drawImage(opts.arena,0,0,W,H);g.restore()}
 const amount=calm||active<2?0:Math.max(0,t-2.65);
 if(amount>0){
  g.save();g.translate(300,641);g.globalCompositeOperation='lighter';
  for(let j=0;j<44;j++){g.rotate(.1428);g.globalAlpha=(.055+.06*Math.sin(j*178)**2)*(1-clamp(amount*.59));g.beginPath();g.moveTo(0,0);g.lineTo(950,-22);g.lineTo(950,22);g.closePath();g.fillStyle=level===5?colors[1+j%4]:accent;g.fill()}
  g.restore()
 }
 let sizes=[],heights=[];
 for(let i=0;i<visible;i++){
  const enter=calm?1:ease((t-at[i])/.23);
  const fold=i<active?(calm?1:ease((t-at[i+1])/.23)):0;
  const v=enter*(1-fold);
  sizes.push(enter*148+v*308+(i===2?big*76:0));
  heights.push(v)
 }
 let y=H*.485-(sizes.reduce((a,b)=>a+b)+9*(visible-1))/2;
 for(let i=0;i<visible;i++){
  const h=sizes[i],mid=y+h/2,v=heights[i],it=staff[i],C=colors[it.lv],delay=t-at[i],open=1;
  if(open>0){
   g.save();g.translate(360,mid);g.transform(1,-.094,0,1,0,0);
   g.beginPath();g.rect(-370,-h/2*open,740,h*open);g.clip();
   box(-362,-h/2,724,h,'#030915');
   const width=1210-(1210-890)*v+big*12,ih=width/1.5;
   let ix=-380+9*v,iy=-ih*((it.eye||({c57:.26,c39:.25,c54:.21,c2:.21,c49:.30,c30:.24,k3:.26,c20:.24,c15:.34}[it.id]||.28))*(1-v)+.32*v)-v*26;
   iy=Math.max(h/2-ih+34,Math.min(-h/2-34,iy));
   g.save();g.transform(1,.094,0,1,0,0);g.drawImage(it.image,ix,iy,width,ih);g.restore();
   box(-360,-h/2,720,h,grad(-360,0,360,0,[[0,'#06071a11'],[.37,'#070a1400'],[.67,'#040818b0'],[1,'#030714d9']]));
   if(v<1)box(-360,-h/2,720,h,'rgba(2,6,16,'+((.53+.24*quiet+.13*big)*(1-v))+')');
   
   const border=rim(i,-360,0,720);
   box(-362,-h*.5,724,3+v*3,border);box(-362,h*.5-3-v*3,724,3+v*3,border);
   if(flash&&delay>0&&delay<.18){let x=delay/.18*1100-560;box(x-98,-h/2,130,h,grad(x-98,0,x+32,0,[[0,'#ffffff00'],[.9,'#fffdee75'],[1,'#ffffff00']]))}
   if(delay>.08&&v>.32&&i===active){
    let a=ease((delay-.08)/.14),b=ease((delay-.15)/.17),words=lines[it.line],x=it.id==='c28'?63:15;
    let fs=Math.min(i===2?98:89,(322-x)/Math.max(words[1].length,words[0].length*.7));
    g.save();g.translate(x,0);g.transform(1,0,-.115,1,0,0);g.shadowColor='#01030b';g.shadowBlur=13;
    g.globalAlpha=a*v;text(words[0],calm?0:45*(1-a),-16,fs*.69,'#fff');
    g.globalAlpha=b*v;text(words[1],calm?0:72*(1-b),fs*.9,fs,'#fff');
    box(0,fs*1.15,(302-x)*b,7,rim(i,0,0,302-x));g.restore()
   }
   g.restore()
  }y+=h+9
 }
 if(active>0){
  g.save();g.translate(66,1110);g.transform(1,-.065,-.11,1,0,0);
  g.globalAlpha=ease(u/.18);
  text(visible+'連',0,0,43,'#fff');
  for(let j=0;j<visible;j++)box(103+j*152,-20,139,9,rim(j,103+j*152,0,139));
  g.restore()
 }
 if(active===2&&flash&&t>2.67&&t<2.94){g.globalAlpha=.36*Math.exp(-18*(t-2.67));box(0,0,W,H,'#fff1ca')}
 if(!calm){g.globalCompositeOperation='lighter';for(let j=0;j<93;j++){let px=(j*239.51)%W,py=H-((j*87.33+t*(68+j%13*10))%H);if(py>310&&py<946)continue;g.globalAlpha=(j%5)*.12;box(px,py,1+j%3,2+j%8,color)}}
 g.globalCompositeOperation="source-over";g.globalAlpha=1-fade;box(0,0,W,H,"#050811");g.restore()
}
window.Chain={paint,sound,duration,lines,levels}
})();

(() => {
  const S = FX.scenes, C = window.Chain;
  if (!C || !S) return;
  const st = document.createElement('style');
  st.textContent = `.fxchain{position:absolute;inset:0;background:#050811;pointer-events:none}#fxlayer .fxchain canvas{position:absolute;inset:auto;left:50%;top:50%;transform:translate(-50%,-50%)}`;
  document.head.append(st);
  const KEY = [0, .45, 1.68, 3.01]; /* the last coach's line, from the chain-count README */
  S.chain = {
    accepts(p) {
      return !!(p && p.staff && (p.staff.length === 2 || p.staff.length === 3) && !FX.opts.short && !FX.opts.reduce && FX.layer
        && p.staff.every(s => C.lines[s.line] && S.coachPanel?.pic?.(s.id)));
    },
    build(sc, p) {
      const staff = p.staff.map(s => ({ id: s.id, lv: s.lv, line: s.line, image: S.coachPanel.pic(s.id) }));
      const n = staff.length, end = C.duration(n);
      const wrap = document.createElement('div'), cv = document.createElement('canvas'), g = cv.getContext('2d');
      wrap.className = 'fxchain'; wrap.append(cv); sc.dom.append(wrap);
      const W0 = FX.layer.clientWidth || innerWidth, H0 = FX.layer.clientHeight || innerHeight, k = 9 / 16;
      const w = Math.min(W0, H0 * k), h = w / k, dpr = Math.min(2, devicePixelRatio || 1);
      cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.width = Math.round(w * dpr); cv.height = Math.round(w * dpr / k);
      const o = { flashSafe: !!FX.opts.flashSafe };
      const paint = () => C.paint(g, staff, Math.min(end, sc.tl.time()), o);
      paint(); sc.kill.push({ u: paint });
      for (const [t, name, opt] of C.sound(staff)) sc.sfx(t, name, opt || {});
      sc.key(KEY[n]);
      sc.tl.to(wrap, { opacity: 0, duration: .22 }, end).to({}, { duration: end + .22 }, 0);
    }
  };
})();
