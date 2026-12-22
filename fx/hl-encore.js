((root)=>{
'use strict';
// [illustration, sample label, intensity 0..5, motion preset]
const scenes={
 uba:['cup','UBA優勝',5,'jackpot'], gold:['gold','同時成長',4,'multi'],rain:['rain','同時覚醒',5,'multi'],
 growth_sign:['orb','成長の予感',2,'charge'],something:['orb','何かが起こる',3,'charge'],talent_glimpse:['orb','才能の片鱗',4,'charge'],awaken_sign:['orb','覚醒の予感',5,'charge'],
 fast:['fast','速攻',3,'rush'],rush_end:['exit','RUSH終了',0,'quiet'],gekiatsu:['swish','激アツ',3,'rush'],freeze:['freeze','虹確定',5,'break'],allspin:['spin','全回転',5,'spin'],
 rivalTell:['court','ライバル',1,'charge'],blue:['blue','因縁の相手',1,'duel'],versus:['versus','頂上決戦',4,'duel'],
 bd1:['bench','ベンチ入り',1,'cut'],bd4:['stars','全国区',4,'cut'],varsity:['first','1軍入り',3,'cut'],second:['bench','2軍から',1,'quiet'],
 five:['stars','5-STAR',5,'jackpot'],stars:['stars','4-STAR',4,'cut'],gm:['gm','GM',0,'cut'],nopick:['nopick','指名なし',0,'quiet'],
 qualify:['tunnel','全米大会',3,'cut'],state_champ:['banner','州大会制覇',4,'cut'],four:['finals','全米ベスト4',3,'cut'],ubaFinal:['finals','UBAファイナル',4,'cut'],
 allstar:['allstar','ALL-STAR',1,'cut'],superstar:['superstar','SUPERSTAR',3,'duel'],legend:['legend','LEGEND',4,'jackpot'],goat:['goat','GOAT',5,'jackpot'],
 bossIntro:['versus','ボス戦',3,'duel'],lastBoss:['versus','最後のボス',5,'duel'],buzzer:['buzzer','ブザービーター',3,'rush'],comeback:['comeback','逆転',4,'rush'],perfect_win:['team','完勝',4,'rush'],
 win:['team','WIN',3,'cut'],boss:['boss','ボス撃破',4,'break'],clear:['boss','全ボス制覇',5,'break'],semi:['tunnel','準決勝進出',3,'cut'],final:['finals','決勝進出',4,'cut'],champ:['banner','優勝',4,'jackpot'],third:['medal','3位',0,'cut'],award:['medal','得点王',4,'cut'],notyet:['fast','まだだ！',3,'rush'],miracle:['swish','奇跡の逆転',5,'rush'],success:['swish','成功！',4,'rush'],chain:['spin','連続予告',3,'spin'],nat_watch:['stars','4-STAR',1,'cut']
};
const imgs={},loads={},colors=['#e5efff','#53caff','#65ff87','#ff4731','#ffca34','#ff91e0'],W=540,H=960;
const {PI,sin,cos,exp,min,max,abs}=Math,TAU=2*PI;
const clamp=x=>min(1,max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),fast=x=>1-(1-clamp(x))**3;
const fract=x=>x-Math.floor(x),rnd=n=>fract(955.37*sin(81.77*n+25));
const bits=Array.from({length:210},(_,i)=>Array.from({length:6},(_,j)=>rnd(i*6+j)));
function file(k){return scenes[k][0]}
function load(k,base='art/'){
 const f=file(k);if(!loads[f]){
 const im=new Image();im.src=base+f+'.webp';
 loads[f]=im.decode().then(()=>{imgs[f]=im;return true},()=>{delete loads[f];return false})}
 return loads[f]
}
function timing(k,p={}){
 const m=scenes[k][3];
 if(m==='multi')return MultiGrowth.timing(k,p);
 const [key,duration]=({jackpot:[.86,3.6],break:[.72,2.65],spin:[.55,2.35],duel:[.4,1.9],cut:[.26,1.7],quiet:[.15,1.65],charge:[.24,1.12],rush:[.2,1.24]})[m];
 return {key,duration}
}
function cues(k,p={}){
 const [,,lv,m]=scenes[k],{key:t}=timing(k,p);
 if(m==='multi')return MultiGrowth.cues(k,p);
 /* v1.6.20 (owner: 速攻, 激アツ and the freeze had little sound): their own cues, with the sound files */
 if(k==='freeze')return [[0,'silence',{d:.42}],[.42,'riser',{d:.3}],[t,'boom'],[t,'glass'],[t+.02,'kakutei'],[t+.08,'chord',{kind:'rainbow',d:1.8}],[t+.2,'shimmer'],[t+.25,'crowd',{d:1.6}]];
 if(k==='gekiatsu')return [[0,'kyuin'],[0,'riser',{d:t}],[t,'boom'],[t,'fire',{d:.9}],[t+.04,'chord',{kind:'red',d:1}],[t+.1,'crowd',{d:.9}]];
 if(k==='fast')return [[0,'whoosh'],[0,'riser',{d:t}],[t,'impact'],[t,'hint'],[t+.02,'swish'],[t+.05,'crowd',{d:1}]];
 if(m==='quiet')return [[0,'drop',{v:.4}]];
 if(m==='charge')return [[0,'swish'],[t,'stop',{p:1+.1*lv}]];
 const q=[[0,'riser',{d:t}],[t,'impact']];
 if(m==='duel')q.push([t,'zap']);
 if(m==='break')q.push([t,'glass']);
 if(m==='jackpot')q.push([.08,'stop'],[.29,'stop',{p:1.28}],[.5,'stop',{p:1.59}],[.58,'silence',{d:.2}],[t,'boom'],[t+.07,'chord',{kind:lv===5?'rainbow':'gold',d:1.9}],[t+.41,'shimmer'],[t+.5,'crowd',{d:1.9}]);
 else if(lv>=4)q.push([t+.15,'glint']);
 /* v1.6.20: the wins, the boss and the 確定 pictures had only a riser and a thud; they get a fanfare file and the crowd */
 if((m==='rush'||m==='cut')&&lv>=3)q.push([t+.05,'chord',{kind:lv>=5?'rainbow':'gold',d:1.3}],[t+.1,'crowd',{d:1.3}]);
 if(m==='duel'&&lv>=3)q.push([t+.04,'chord',{kind:lv>=5?'rainbow':lv>=4?'gold':'red',d:1.1}]);
 if(m==='break')q.push([t+.02,'kakutei'],[t+.06,'chord',{kind:lv>=5?'rainbow':'gold',d:1.6}],[t+.2,'crowd',{d:1.6}]);
 if(m==='spin')q.push(...(lv>=5?[[t,'boom'],[t+.02,'kakutei'],[t+.06,'chord',{kind:'rainbow',d:1.8}],[t+.25,'crowd',{d:1.6}]]:[[t,'hint']]));
 return q
}
function draw(canvas,k,t,p={},mode='full'){
 const [f,title,lv,m]=scenes[k],im=imgs[f];
 if(m==='multi')return MultiGrowth.draw(canvas,k,t,p,im);
 const {key,duration}=timing(k,p),still=!!p.still,g=canvas.getContext('2d');
 if(still)t=min(duration-.04,key+.97);
 const d=t-key,impact=still||d<0?0:exp(-7*d),level=k==='rivalTell'?p.level??lv:lv;
 const color=k==='uba'?'#ffcd41':colors[level]||colors[0],id=level<=2?0:4;
 g.save();g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);g.clearRect(0,0,W,H);
 const rect=(x,y,w,h,c,a=1)=>{g.globalAlpha=clamp(a);g.fillStyle=c;g.fillRect(x,y,w,h)};
 function grad(x,y,u,v,...cs){let f=g.createLinearGradient(x,y,u,v);cs.forEach((c,i)=>f.addColorStop(i/(cs.length-1),c));return f}
 function path(a,c,w=0,o=1){g.globalAlpha=clamp(o);g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}}
 function glow(x,y,r,c,a=1,scale=1){g.save();g.translate(x,y);g.scale(1,scale);let f=g.createRadialGradient(0,0,0,0,0,r);f.addColorStop(0,c);f.addColorStop(.25,c+'65');f.addColorStop(1,c+'00');rect(-r,-r,r*2,r*2,f,a);g.restore()}
 function glint(x,y,r,c,a){glow(x,y,r*1.7,c,a);path([x-r,y,x-2,y-2,x,y-r*.65,x+2,y-2,x+r,y,x+2,y+2,x,y+r*.65,x-2,y+2],'#fff',0,a)}
 function ring(x,y,r,tilt,a,c,o,w=1.6){g.beginPath();g.ellipse(x,y,r,r*tilt,a,0,TAU);g.globalAlpha=clamp(o);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function lettering(text,x,y,size,maxWidth,fill,alpha=1,face='900',stroke=0){
   g.font=face+' '+size+'px '+(face==='italic 400'?'Impact,Arial,sans-serif':'"Yu Gothic","Hiragino Sans","Noto Sans JP",sans-serif');
   g.textAlign='center';g.textBaseline='middle';g.globalAlpha=clamp(alpha);g.lineJoin='round';
   if(stroke){g.strokeStyle='#06091c';g.lineWidth=stroke;g.strokeText(text,x,y+2,maxWidth)}
   g.fillStyle=fill;g.fillText(text,x,y,maxWidth)
 }
 function medal(text,y,size,cap,age){
   if(age<0)return;
   g.save();const z=1+.36*exp(-11*age)*cos(18*age);
   g.translate(270,y);g.scale(z,z);g.transform(1,-.042,-.09,1,0,0);
   const a=fast(age/.1),s=size*.48,ice=id===0||id===5||id===7||id===9;
   let f=grad(0,-s,0,s,'#fff',ice?'#e0ffff':'#fffbc7',ice?color:'#ffc837','#fff',ice?'#aad9ff':'#ffe698',ice?color:'#ff9f1f');
   let latin=/^[A-Z0-9 +.a-z]+$/.test(text),font=latin?'italic 400':'900';
   lettering(text,0,7,size,cap,'#160d1b',a,font,13);
   lettering(text,0,3,size,cap,color,a,font,8);
   lettering(text,0,0,size,cap,f,a,font,5);g.restore()
 }
 function shards(time,c,count=92,origin=350){
  if(time<0)return;
  for(const [u,v,w,l,b,h] of bits.slice(0,count)){
    let a=u*TAU,dist=(35+time*(260+840*v)),z=1+time*(h-.48)*1.3;
    if(z<=.16)continue;
    let x=270+dist*cos(a)/z,y=origin+(dist*sin(a)+180*time*time)/z;
    if(x< -60||x>600||y< -60||y>1020)continue;
    g.save();g.translate(x,y);g.rotate(a+time*w*7);g.scale((.4+l)/z,(.3+b)/z);
    path([-24,0,2,-9,23,1,-5,6],c,0,.86);path([-24,0,2,-9,3,1],'#fff',0,.9);path([-24,0,3,1,-5,6],'#130e2b',0,.7);g.restore()
  }
 }
 function confetti(s){
  if(s<0)return;
  for(const [a,b,z,l,u,v] of bits){
   let time=s-.51*v,side=b>.5?1:-1;
   if(time<0)continue;
   const X=side*(305-(80+270*z)*time)+21*sin(time*4+l*10),Y=705-(785+422*a)*time+370*time*time;
   const depth=1.5+sin(6.28*l)-.14*time;
   if(depth<.3)continue;
   const x=270+X/depth,y=380+(Y-380)/depth;
   if(x<0||x>540||y<0||y>960)continue;
   g.save();g.translate(x,y);g.rotate(u*6+time*(4+l*8));let w=(2+5*z)*cos(time*13+b*9)/depth;
   rect(-w,-6/depth,w*2,12/depth,u>.68?'#fff4d5':u>.28?'#ffc536':color,.92);
   rect(0,-6/depth,w,7/depth,'#fff',.6);g.restore()
  }
 }
 function bolt(x,y,endX,endY,seed){
  let pts=[x,y];for(let i=1;i<15;i++){let s=i/15;pts.push(x+(endX-x)*s+(rnd(seed+i)-.5)*92,y+(endY-y)*s+(rnd(6*seed+i)-.5)*68)}
  pts.push(endX,endY);
  for(const w of [20,7,2.4])path(pts,w<3?'#fff':color,w,w>10?.17:.76)
 }
 function firework(x,y,s,c){
  if(s<0||s>1.35)return;
  for(const [a,b,w,l] of bits.slice(0,62)){let r=(60+111*b)*(1-exp(-3*s)),v=a*TAU;
   let X=x+cos(v)*r,Y=y+sin(v)*r+70*s*s;
   path([X,Y,X-cos(v)*14,Y-sin(v)*14-6*s],l>.4?c:'#fff',w*3,1-s/1.35)
  }
 }

 const jackpot=m==='jackpot',quiet=m==='quiet',rain=level===5;
 const hue=i=>rain?['#ff1944','#ff8c11','#fff22c','#45ff9e','#33ceff','#7664ff','#ff4ed6'][(i+Math.floor(t*8))%7]:color;
 if(mode!=='text'){
 rect(0,0,W,H,'#030614');
 const shake=impact*(quiet?0:13)*sin(68*d);
 g.drawImage(im,-2,53+shake,544,544);
 rect(0,0,W,H,grad(0,52,0,118,'#030614','#03061400'));
 rect(0,0,W,H,grad(0,425,0,598,'#04051700','#04051775','#040517'));
 if(m==='charge'&&k!=='rivalTell'){g.globalCompositeOperation='color';rect(0,56,W,540,color,.88);g.globalCompositeOperation='source-over'}
 if(!quiet){
 const veil=1-smooth((d+.02)/.17);
 if(jackpot&&d<0){
   for(let i=0;i<3;i++){
    const u=fast((t-.08-.21*i)/.108),x=180*i;
    rect(x,0,180,H,'#02040b',1-u*.8);
    glow(x+90,570*u,160,hue(i),1,.08);
    rect(x,0,2,570*u,hue(i),.86)
   }
   if(t>.58)rect(0,0,W,H,'#010107',.96)
 }else rect(0,0,W,H,'#050718',veil*.74);
 g.globalCompositeOperation='lighter';
 if(jackpot&&d>0){for(let i=0;i<3;i++)firework(55+215*i,145+100*(i%2),d-.24-i*.24,hue(i));confetti(d)}
 if(m==='break'||jackpot)shards(d,color,104,330);
 if(m==='duel'&&!still)bolt(270,70,251,544,Math.floor(t*9));
 if(m==='spin'||m==='charge')for(let i=0;i<5;i++)ring(270,324,203+i*12,.35,i*1.7+t*4,hue(i),.66,3);
 if(m==='rush'||m==='duel'||jackpot||m==='break'){
  for(const [a,b,z,u] of bits.slice(0,83)){
   const angle=a*TAU,r=175+fract(b+t*(1+z))*420,s=r+u*230;
   path([270+r*cos(angle),330+r*sin(angle),270+s*cos(angle),330+s*sin(angle)],hue(Math.floor(z*7)),u*4,.17+impact*.67)
  }
 }
 for(const [a,b,z,u] of bits.slice(0,76))glint(a*540,900*fract(b-t*.25*z),2+5*u,hue(Math.floor(b*7)),.78*abs(sin(z*8+t*5)));
 glow(270,365,490,'#fffce8',impact,.7);
 glow(270,552,510,color,.36+.3*impact,.105);
 if(rain&&d>=0)for(let i=0;i<7;i++)ring(270,336,164+i*10+max(0,d)*370,1,0,hue(i),clamp(1-d*1.65),6)
 g.globalCompositeOperation='source-over'
 }
 }
 if(mode!=='bg'&&d>=0){
 const label=p.title||title;
 if(!quiet){
  for(let i=0;i<7;i++)path([30+i*69,504,96+i*69,500],hue(i),3,fast(d*9));
  glow(270,671,273,color,.51,.035)
 }
 medal(label,591,quiet?72:jackpot?125:96,468,d);
 if(!quiet&&d<.7)glint(20+d*725,630,53,'#fffde7',sin(d*4.4));
 const lines=(p.sub||'').split('\n').filter(Boolean);
 lines.forEach((l,i)=>lettering(l,270,733+i*min(42,166/lines.length),min(33,152/lines.length),465,'white',fast((d-.1)/.18),'900',5))
 }
 g.restore()
}
function attach(sc,k,p={}){
 if(!Object.hasOwn(scenes,k)||!imgs[file(k)])return false;
 if(scenes[k][3]==='multi'&&(!p.items?.length||p.items.length>8))return false;
 const c=document.createElement('canvas'),{key,duration}=timing(k,p),x={t:0};
 c.width=540;c.height=960;c.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;background:'+(root.HLBackdrop?'transparent':'#030614');
 const bd=root.HLBackdrop?.(sc.dom,c); /* v1.6.22: the bars of an iPad or iPhone screen show this picture blurred */
 const still=p.still||root.FX?.opts?.calm||root.FX?.opts?.flashSafe; /* v1.6.20: the game's own settings, not the device's reduce motion */
 const paint=()=>{draw(c,k,x.t,p);bd?.()};
 if(still){draw(c,k,duration-.05,{...p,still:true});bd?.(true)}else paint();
 sc.dom.appendChild(c);sc.key(still?0:key);
 for(const [t,a,o] of cues(k,p)){if(still&&(a==='riser'||a==='silence'||a==='heart'))continue;sc.sfx(still?Math.max(0,t-key):t,a,o||{})} /* v1.6.20: a still keeps the sound, from its impact */
 sc.tl.to(x,{t:duration,duration:still?min(1.8,duration):duration,ease:'none',onUpdate:still?undefined:paint},0);return true
}
root.Encore={load,scenes,draw,timing,cues,attach,base:'',/* with base set by the page, asking for a picture that is not here yet loads it for the next time */ready:k=>{const f=file(k);if(!imgs[f]&&root.Encore.base)load(k,root.Encore.base);return !!imgs[f]}}
})(globalThis)

