/* HOOP LIFE / Multi Growth — premium multi-stat upgrade reveal. */
((root) => {
  'use strict';
  const W = 540, H = 960, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const palette = {
    gold: { main: '#ffd15a', bright: '#fff4bd', deep: '#8b4d14', bg: '#100d18', hues: ['#fff0a6', '#ffc53d', '#ff8f25'] },
    rain: { main: '#d9c8ff', bright: '#ffffff', deep: '#4931a1', bg: '#090d20', hues: ['#ff648d', '#ffca53', '#55e7c5', '#55a7ff', '#bd74ff'] }
  };
  const timings = { gold: { key: 1.42, duration: 5.4 }, rain: { key: 1.62, duration: 5.8 } };
  const validKind = k => k === 'rain' ? 'rain' : 'gold';
  function timing(kind) { const x = timings[validKind(kind)]; return { key: x.key, duration: x.duration }; }
  function cues(kind, p = {}) {
    const { key } = timing(kind), n = Math.max(1, Math.min(8, Array.isArray(p.items) ? p.items.length : 1));
    const q = [[0, 'riser', { d: key }], [.18, 'crowd', { d: timing(kind).duration - .2, v: .42 }]];
    for (let i = 0; i < n; i++) {
      const at=key+.16+i*.14;
      q.push([at, 'stop', { p: 1.05 + .06 * (i % 4) }]);
      if(kind!=='rain') q.push([at+.015, 'impact', { v: .24 }]);
    }
    q.push([key, 'boom', { v: .9 }], [key + .04, 'chord', { kind: kind === 'rain' ? 'rainbow' : 'gold', d: 1.65 }], [key + .32, 'shimmer', { n: 14 }]);
    if(kind==='rain'){
      const finale=key+.16+(n-1)*.14+.26+.34;
      q.push([finale-.34, 'silence', { d: .3 }], [finale, 'boom', { v: 1.15 }], [finale+.025, 'chord', { kind: 'rainbow', d: 1.8 }], [finale+.08, 'shimmer', { n: 16 }]);
    }
    return q.sort((a, b) => a[0] - b[0]);
  }
  const pair = typeof Image==='function' && typeof document!=='undefined' ? new Image() : null;
  /* v1.6.22 (Codex's advice): 768 px in place of 1254 px (it is drawn at most 659 px wide), fetched at low priority so the start of the game comes first */
  const load=()=>{ if(pair&&!pair.src){ pair.fetchPriority='low'; pair.src = 'img/encore/gold-pair.webp?v=2'; } }; // called with the other pictures of the old scenes (fx/hl-live.js)
  function pairReveal(g,items,d,still){
    const t=still?2:d, kick=t<0?0:Math.exp(-8*t);
    const grad=(y,h,colors)=>{
      const paint=g.createLinearGradient(0,y,0,y+h);
      colors.forEach(([u,c])=>paint.addColorStop(u,c));
      return paint;
    };
    const metal=h=>grad(-h*.52,h,[[0,'#fff'],[.21,'#ffffcb'],[.48,'#ffda53'],[.5,'#ee8505'],[.8,'#ffcc32'],[1,'#fff5bc']]);
    function shape(fill,...pts){
      g.fillStyle=fill; g.beginPath();
      for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
      g.closePath();g.fill();
    }
    g.fillStyle='#080812';g.fillRect(0,0,W,H);
    const z=t<0?1.22-.16*ease(1+t/1.42):1+.12*kick;
    g.drawImage(pair,270*(1-z),210*(1-z),540*z,540*z);
    g.fillStyle=grad(365,595,[[0,'#11060500'],[.29,'#321409'],[.75,'#140b0d'],[1,'#080812']]);
    g.fillRect(0,365,W,595);
    for(let i=1;i<=54;i++){
      const x=(i*157+80)%560-10,y=940-((i*73+(t+2)*(60+i%7*22))%780);
      const a=i%5+1;
      shape(i%2?'#ffbf3688':'#ffe581bb',x,y,x+a,y-a*2,x+a*1.6,y-a*2,x+a*.7,y);
    }
    if(t<0){
      g.fillStyle='rgba(7,4,9,'+(.24+.65*ease(-t)+.62*ease(1+t/.14))+')';
      g.fillRect(0,0,W,H);return;
    }
    g.save();g.translate(270,443);g.transform(1,-.075,-.14,1,0,0);
    g.scale(1+.23*kick,1+.23*kick);
    shape('#ed7506',-290,47,205,-76,300,-67,-174,79);
    shape('#100805ed',-300,-29,-147,-64,-210,-44,298,-60,235,-27,320,42,-12,59,49,48,-300,67,-231,32);
    shape('#fff193',-296,75,115,52,252,54);
    g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
    g.font='1000 107px "Noto Sans JP","Yu Gothic","Hiragino Sans",sans-serif';
    for(const [width,y,color] of [[21,6,'#080509'],[14,5,'#ad4b06'],[10,0,'#180901'],[3,0,'#fff4af']]){
      g.strokeStyle=color;g.lineWidth=width;g.strokeText('同時成長',0,y,452);
    }
    g.fillStyle=metal(102);g.fillText('同時成長',0,0,452);
    g.restore();
    const h=Math.min(116,Math.floor(400/items.length)), y0=items.length<=3?558:532;
    items.forEach((row,i)=>{
      const u=ease((t-.16-.14*i)/.16);
      if(!u)return;
      const [name='',amount='',rank='金']=Array.isArray(row)?row:[];
      const r=h*.435;
      g.save();g.globalAlpha=u;g.translate((1-u)*(i%2?110:-110),y0+h*(i+.5));g.rotate(-.025);
      shape(metal(h),16,r,40,-r,524,-r,500,r);
      shape(grad(-r,h,[[0,'#4a2814'],[.45,'#211415'],[1,'#090912']]),28,r-2,51,-r+2,520,-r+2,497,r-2);
      shape('#ffb720',7,r,31,-r,36,-r,12,r);
      g.textBaseline='middle';g.textAlign='left';
      g.font='900 '+Math.min(41,h*.57)+'px "Noto Sans JP","Yu Gothic","Hiragino Sans",sans-serif';
      g.fillStyle='white';g.fillText(name,59,1,195);
      g.textAlign='center';g.font='900 '+Math.min(26,h*.45)+'px sans-serif';
      g.fillStyle=rank==='赤'?'#ff6666':rank==='虹'?'#91fffb':'#ffdc6e';g.fillText(rank,284,1,42);
      g.textAlign='right';g.transform(1,0,-.09,1,0,0);
      const size=Math.min(85,h*.88);
      g.font='900 '+size+'px Impact,"Arial Black",sans-serif';
      g.fillStyle=metal(size*.79);g.fillText('+'+amount,479,3,161);
      g.restore();
    });
    g.fillStyle='rgba(255,239,157,'+(.74*kick)+')';g.fillRect(0,0,W,H);
  }
  function draw(canvas, kind, t, p = {}, image) {
    if (!canvas || typeof canvas.getContext !== 'function') throw new TypeError('canvas is required');
    const k = validKind(kind), c = palette[k], { key } = timing(k), g = canvas.getContext('2d');
    if (!g) throw new TypeError('2D canvas context is required');
    const items = Array.isArray(p.items) ? p.items.slice(0, 8) : [], still = !!p.still;
    const time = Math.max(0, Number(t) || 0), d = time - key, impact = still ? 0 : d < 0 ? 0 : Math.exp(-6 * d);
    const scaleX = canvas.width / W, scaleY = canvas.height / H;
    g.setTransform(scaleX, 0, 0, scaleY, 0, 0); g.clearRect(0, 0, W, H); g.save();
    if(kind==='gold' && items.length>=2 && (!p.title || p.title==='同時成長') && pair?.complete && pair.naturalWidth){
      pairReveal(g,items,d,still);g.restore();return;
    }
    const rect = (x, y, w, h, fill, alpha = 1) => { g.globalAlpha = clamp(alpha); g.fillStyle = fill; g.fillRect(x, y, w, h); };
    const glow = (x, y, r, color, alpha) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, color); gr.addColorStop(1, color + '00'); rect(x-r, y-r, 2*r, 2*r, gr, alpha); };
    const line = (x1,y1,x2,y2,color,width,alpha=1) => { g.globalAlpha=clamp(alpha); g.strokeStyle=color; g.lineWidth=width; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke(); };
    const text = (s,x,y,size,color,weight='800',align='center',maxWidth=450,opacity=1) => { g.globalAlpha=clamp(opacity); g.textAlign=align; g.textBaseline='middle'; g.font=weight+' '+size+'px "Yu Gothic","Hiragino Sans","Noto Sans JP",sans-serif'; g.lineJoin='round'; g.strokeStyle='#090918'; g.lineWidth=5; g.strokeText(String(s),x,y,maxWidth); g.fillStyle=color; g.fillText(String(s),x,y,maxWidth); };
    rect(0,0,W,H,c.bg);
    const bg = g.createLinearGradient(0,0,0,H); bg.addColorStop(0,'#101a38'); bg.addColorStop(.55,c.bg); bg.addColorStop(1,'#070912'); rect(0,0,W,H,bg);
    glow(270,264,280,c.main,.2 + impact*.35);
    // The supplied player art fills the upper square and is cropped to center.
    g.globalAlpha=1;
    if(image && Number(image.width)>0 && Number(image.height)>0){
      const sw=image.width, sh=image.height, srcRatio=sw/sh;
      const sx=srcRatio>1?(sw-sh)/2:0, sy=srcRatio<1?(sh-sw)/2:0, side=Math.min(sw,sh);
      g.drawImage(image,sx,sy,side,side,0,0,W,540);
    }
    const top=g.createLinearGradient(0,0,0,54);top.addColorStop(0,'#050611');top.addColorStop(1,'#05061100');rect(0,0,W,55,top);const fade=g.createLinearGradient(0,260,0,540); fade.addColorStop(0,'#080b1800'); fade.addColorStop(.48,'#080b1814'); fade.addColorStop(1,'#080b18ff'); rect(0,0,W,540,fade);
    g.save(); g.globalAlpha=.36; g.strokeStyle=c.main; g.lineWidth=2; g.beginPath(); g.ellipse(270,270,245,225,0,Math.PI,Math.PI*2); g.stroke(); g.restore();
    for(let i=0;i<8;i++){ const a=-Math.PI*.92+i*Math.PI*.84/7, pulse=still?0:Math.sin(time*2+i)*4; line(270+Math.cos(a)*210,270+Math.sin(a)*190,270+Math.cos(a)*(260+pulse),270+Math.sin(a)*245,c.hues[i%c.hues.length],2,.25); }
    if(!still && d<0){
      const u=time/key;
      rect(0,0,W,H,'#030518',u>.88?.98:.95-u*.64);
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6+u*.74, r=45+430*(1-u);
        line(270+r*Math.cos(a),267+r*Math.sin(a),270+(r+87)*Math.cos(a),267+(r+87)*Math.sin(a),c.hues[j%c.hues.length],3,.81)
      }
      glow(270,267,38+u*57,c.bright,.9)
    }
    // A short central flash and outward fragments mark the reveal key.
    if(!still && d>=0){
      glow(270,440,360,c.bright,.72*impact); glow(270,440,470,c.main,.36*impact);
      if(d<1.05) for(let i=0;i<52;i++){
        const a=i*2.399963, speed=95+(i%9)*29, dist=22+d*speed*3, x=270+Math.cos(a)*dist, y=440+Math.sin(a)*dist*.76;
        if(x<0||x>W||y<130||y>H) continue;
        const len=5+(i%5)*2, alpha=Math.exp(-2.1*d);
        line(x,y,x+Math.cos(a+.22)*len,y+Math.sin(a+.22)*len,c.hues[i%c.hues.length],1+(i%3),alpha);
      }
    }
    const count=items.length, rowH=count>=7?45:count>=5?51:count<=3?88:68;
    const finaleAt=key+.16+Math.max(0,count-1)*.14+.26+.34;
    const finaleFlash=!still&&k==='rain'&&time>=finaleAt?Math.max(0,1-(time-finaleAt)/.38):0;
    const listH=count*rowH+20, listY=Math.max(490, Math.min(554, 960-96-listH));
    const resultVisible=time>=key;
    if(count && resultVisible){
      const panel=g.createLinearGradient(55,listY,485,listY+listH); panel.addColorStop(0,'#131a31ed'); panel.addColorStop(.5,'#101326f2'); panel.addColorStop(1,'#17122bed');
      g.save(); g.shadowColor=c.main; g.shadowBlur=22; rect(45,listY,450,listH,panel,.96); g.restore();
      line(57,listY,483,listY,c.main,2,.8); line(57,listY+listH,483,listY+listH,c.main,2,.45);
      items.forEach((item,i)=>{
        const row=Array.isArray(item)?item:[], label=String(row[0]??''), amount=row[1]??'', colorName=String(row[2]??(k==='rain'?'虹':'金'));
        const color=colorName==='赤'?'#ff6d77':colorName==='虹'?c.hues[(i+2)%c.hues.length]:colorName==='金'?palette.gold.main:c.hues[i%c.hues.length];
        const start=key+.16+i*.14, reveal=still?1:ease((time-start)/.18), y=listY+12+i*rowH+rowH/2+12*(1-reveal);
        if(!still && reveal<=0) return;
        g.save(); g.globalAlpha=reveal; rect(60,y-rowH/2+3,420,rowH-5,i%2?'#ffffff08':'#ffffff03');
        if(finaleFlash){ rect(60,y-rowH/2+3,420,rowH-5,'#fff',finaleFlash*.82); glow(270,y,36,'#ffffff',finaleFlash*.8); }
        // left marker, stat name, and value remain within a fixed safe area
        glow(78,y,18,color,.38); rect(74,y-4,8,8,color);
        text(label,98,y,Math.min(34,rowH*.53), '#fff','800','left',260,reveal);
        text(colorName,345,y,18,color,'900','center',44,reveal);
        text('+'+String(amount),470,y,Math.min(43,rowH*.65),color,'900','right',102,reveal);
        if(!still && reveal>0 && reveal<1){
          const land=Math.exp(-16*Math.max(0,time-start));
          line(92,y+rowH/2-2,475,y+rowH/2-2,'#fff',2,land*.95);
          glow(465,y,29,palette.gold.main,land*.8);
        }
        line(91,y+rowH/2-1,476,y+rowH/2-1,'#ffffff',1,.12); g.restore();
      });
    }
    if(!still){
      for(let i=0;i<28;i++){
        const seed=i*12.9898, a=(seed%100)/100*Math.PI*2, phase=(time*.22+(i*.137))%1;
        const r=28+phase*245, x=270+Math.cos(a)*r, y=265+Math.sin(a)*r*.72;
        if(x>8&&x<532&&y>140&&y<470) glow(x,y,2+(i%3),c.hues[i%c.hues.length],(1-phase)*.8);
      }
    }
    if(resultVisible){
      const defaultTitle=k==='rain'?(count===1?'覚醒':'同時覚醒'):(count===1?'急成長':'同時成長');
      const title=String(p.title||defaultTitle), titleGradient=g.createLinearGradient(100,420,440,456);
      if(k==='rain'){ titleGradient.addColorStop(0,'#ff709d'); titleGradient.addColorStop(.25,'#ffd15f'); titleGradient.addColorStop(.5,'#6cebd1'); titleGradient.addColorStop(.75,'#70aaff'); titleGradient.addColorStop(1,'#d287ff'); }
      else { titleGradient.addColorStop(0,'#fff5bd'); titleGradient.addColorStop(.5,'#ffc83e'); titleGradient.addColorStop(1,'#fff0a3'); }
      if (title==='大逆転') {
        g.save();
        g.globalAlpha=1;
        g.translate(270,416);
        g.transform(1,-.065,-.18,1,0,0);
        const scale=still?1:1+.18*impact;
        g.scale(scale,scale);
        g.font='900 115px "Noto Sans JP","Yu Gothic","Hiragino Sans",sans-serif';
        g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
        const rim=g.createLinearGradient(0,-60,0,60);
        const hues=k==='rain'?['#fff','#fff7a6','#ff95e1','#9056fc','#68faff','#efffff']:['#fff','#fffec7','#ffda59','#ee8918','#ffd243','#fff6bd'];
        [0,.23,.47,.51,.77,1].forEach((at,i)=>rim.addColorStop(at,hues[i]));
        for(const [width,dy,color] of [[20,6,'#090515'],[13,5,c.deep],[11,0,'#160c20'],[3,0,'#ffffdb']]){
          g.lineWidth=width;g.strokeStyle=color;g.strokeText(title,0,dy,380);
        }
        g.fillStyle=rim;g.fillText(title,0,0,380);
        g.restore();
      } else
      text(title,270,440,still?70:70+Math.round(impact*38),titleGradient,'900','center',440);
    }
    g.restore();
  }
  root.MultiGrowth={draw,timing,cues,load};
})(globalThis);


