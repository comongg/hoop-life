/* HOOP LIFE - card effects. No timers or imports at load time. */
(function(root){
'use strict';
const kinds=['flame','bolt','frost','wind','shadow','gold','halo','prism','grass','shield','bloom','orbit'];
const colors=['ff4422','a35aff','73eaff','27e8ce','e4397a','ffb02b','fff2ac','75bdff','9cf857','308dff','ff73bb','5bbfff'];
// Each entry corresponds to the numeric suffix starting at 01.
const rows={
 a:'4 2 10 5 6 1 7 3 1 6 6 5 10 4 11 1',
 b:'4 11 10 4 11 4 2 4 6 2 11 3 4 4 10',
 c:'8 8 0 10 0 0 8 0 7 5 0 4 1 10 1 0 0 8',
 d:'8 9 1 6 5 0 5 3 5 8 2 1 6 5 1 6 5 6',
 e:'0 2 2 11 0 1 5 4 6 5 2 0 1 4 0 0',
 f:'11 1 3 3 11 6 3 11 11 3 1 11 6 11 11 3',
 g:'9 9 9 1 3 3 0 0 9 4 9 5 3 1 1 9',
 h:'0 3 2 0 9 2 1 7 4 4 0 11 8 2 6 10',
 i:'5 1 7 4 5 10 4 11 9 6 0 1 0 5 5 5 6 5',
 j:'0 3 1 4 10 11 8 1 4 0 8 8 2 8 10 10',
 k:'5 6 7 11 7 7 6 5 11 7 5 7 6 6 7 7'
};
const map=Object.create(null);
for(const [key,ids] of Object.entries(rows))ids.split(' ').forEach((v,i)=>map[key+String(i+1).padStart(2,'0')]=kinds[v]);
Object.assign(map,{x1:'gold',x2:'prism',x3:'grass',x4:'frost',x5:'wind'});
const {PI,sin,cos,pow}=Math, tau=2*PI,frac=n=>n-Math.floor(n),rand=n=>frac(sin(14.759*n+31)*43951.17),clamp=x=>Math.max(0,Math.min(1,x)),fade=x=>sin(PI*clamp(x));
const sprites=new Map();
function paint(canvas,kind,t,level=1,entry='',aspect=.8){
 const ctx=canvas.getContext('2d'),k=kinds.indexOf(kind),my=entry==='MYTHIC',award=my||entry==='MVP';
 const c=award?(my?'#70eaff':'#c046ff'):'#'+(colors[k]||'ffe6b4'),hot=my?'#ecffff':'#ffce55',h=130/aspect;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
 ctx.translate(canvas.width/2,canvas.height/2);ctx.scale(canvas.width/394,canvas.height/484);
 const path=(pts,color,w=0,opacity=1)=>{ctx.globalAlpha=clamp(opacity);ctx.beginPath();for(let i=0;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);if(w){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()}else{ctx.fillStyle=color;ctx.fill()}};
 function glow(x,y,r,color,o=1){let stamp=sprites.get(color);if(!stamp){stamp=document.createElement('canvas');stamp.width=stamp.height=192;const pen=stamp.getContext('2d'),g=pen.createRadialGradient(96,96,0,96,96,96);g.addColorStop(0,color);g.addColorStop(.34,color+'77');g.addColorStop(1,color+'00');pen.fillStyle=g;pen.fillRect(0,0,192,192);sprites.set(color,stamp)}ctx.globalAlpha=clamp(o);ctx.drawImage(stamp,x-r,y-r,2*r,2*r)}
 function glint(x,y,r,color,o){glow(x,y,r*2,color,o*.55);path([x-r,y,x-1,y-1,x,y-r*1.4,x+1,y-1,x+r,y,x+1,y+1,x,y+r*1.4,x-1,y+1],'#fff',0,o)}
 function ring(x,y,r,ry,a,col,w,o){ctx.beginPath();ctx.ellipse(x,y,r,ry,a,0,tau);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.globalAlpha=clamp(o);ctx.stroke()}
 function rays(count,rad,col,alpha,spin){for(let j=0;j<count;j++){const a=j*tau/count+spin,l=rad*(.68+.32*rand(j)),b=.009+rand(j+9)*.07;path([0,0,l*cos(a-b),l*sin(a-b),l*cos(a+b),l*sin(a+b)],col,0,alpha*(.25+rand(j+6)))}}
 ctx.globalCompositeOperation='lighter';
 const breath=.82+.16*sin(t*2.6),strength=award?1:[.49,.64,.8,.94,1][level]||.6;
 for(const s of [-1,1])for(let i=-1;i<=1;i++)glow(s*98,104*i,98,c,.78*breath);
 if(award){
   const hit=clamp((t-.2)/.68),open=1-(1-hit)**3;
   rays(54,245,c,.3*fade((t-.1)/1.5),.1*t);
   glow(0,0,216,hot,.92*fade(t/.78));
   ring(0,0,182*open,214*open,0,hot,3*(1-hit)+.1,1-hit);
   if(my){
     for(const s of [-1,1])for(let j=0;j<11;j++){
       let a=j/10,x=s*(91+open*(92-30*a)),y=-203+290*a,base=60*a;
       path([s*85,base,x-s*22,y+41,x,y,s*123,y+97],c,0,.5*open);
       path([s*92,base,x,y,x-s*17,y+52],'#efffff',0,.78*open);
       path([x,y,s*113,y+97,s*85,base],hot,1.35,.84*open);
       glint(x,y,9,hot,fade((t-.15-a*.28)/1.33));
     }
     for(let j=0;j<3;j++)ring(0,0,173-j*7,73+j*7,Math.PI*(j/3+.15*t),c,1.5,fade(t/1.85));
   }else{
     for(const s of [-1,1])for(let j=0;j<4;j++){
       const x=170*s*cos(.8*t+j*.37),y=-228;path([s*95,150,x-24,y,x+24,y],j%2?hot:c,0,.25*fade(t/1.8))
     }
     for(let j=0;j<138;j++){const age=t-.2-rand(j)*.24;if(age<0)continue;
       const d=j%2?1:-1,x=d*(85+age*(45+rand(j+70)*130)),y=77-(310+rand(j+1)*386)*age+367*age*age;
       ctx.save();ctx.translate(x,y);ctx.rotate(age*5+j);let w=3*cos(j+t*8);path([-w,-6,w,-6,w,6,-w,6],j%3?hot:'#d791ff',0,clamp((1.75-t)*3));ctx.restore()
     }
   }
   for(let j=0;j<13;j++){const u=j/12;glint((u-.5)*272,-h+15-37*sin(u*PI),14,hot,fade((t-.14-u*.5)/.64))}
 }else if(k===0||k===4){
   for(const s of [-1,1])for(let j=0;j<26;j++){
     let u=frac(rand(j)+t*(k===4?.37:.63)),x=s*(108+rand(j+17)*33),y=183-u*330,l=42+rand(j+9)*66;
     const d=s*16*sin(t*4+j);glow(x,y,39,c,fade(u)*.36);
     path([x-10,y+17,x+d,y-12,x-d*.4,y-l,x+d*.3+7,y-25,x+10,y+13],k===4?'#a11252':'#ff7019',0,fade(u)*.57)
   }
   if(k===4){ctx.globalCompositeOperation='source-over';for(const s of [-1,1]){
     const x=s*7,y=-h-8+4*sin(t*2);
     path([x,y-6,s*23,y+11,s*50,y-11,s*46,y+18,x,y+17,x+s*7,y+10,x,y+6],'#190e1d');
     path([x,y-6,s*23,y+11,s*50,y-11,s*46,y+18,x,y+17,x+s*7,y+10,x,y+6,x,y-6],'#ffba57',1.8);
   }ctx.globalCompositeOperation='lighter'}
 }else if(k===1){
   for(const s of [-1,1]){let pts=[],a=2.8*t+s,shift=Math.floor(a);
     for(let j=0;j<24;j++){let x=s*(128+28*rand(j+23*shift)+9*sin(j+a)),y=-180+j*15;
       pts.push(x,y);if(j%6===2)path([x,y,x+s*17,y+9,x+s*12,y+18,x+s*31,y+31],c,1.4,.75)}
     for(const [w,o] of [[13,.13],[5,.46],[1.6,.98]])path(pts,w<2?'#fff':c,w,o*(.55+.44*fade(frac(a))))
   }
 }else if(k===2||k===10){
   for(let j=0;j<28;j++){
     const u=frac(t*.17+rand(j)),x=(j%2?1:-1)*(109+rand(j+3)*53),y=(u-.5)*390*(k===2?-1:1),r=(8+rand(j+4)*23)*fade(u);
     ctx.save();ctx.translate(x,y);ctx.rotate(.4*sin(t+j)+(k===10?t:0));
     path([0,-r,-r*.36,0,0,r*.65,r*.3,0],c,0,.72);path([0,-r,0,r*.65,r*.3,0],'#fff',0,.74);ctx.restore()
   }
 }else if(k===3||k===7||k===11){
   for(let j=0;j<(k===7?7:4);j++){let a=k===3?-.46+.14*sin(t+j):k===7?.25*sin(t):j*PI/4+.24*t;
     const r=k===7?155+j*3:173,ry=k===7?167+j*3:58+j*11,col=k===7?'hsl('+j*48+',100%,68%)':c;
     ring(0,0,r,ry,a,col,k===3?2.7:1.4,.54);
     const u=2*t+j*1.5,x=r*cos(u),y=ry*sin(u);glint(x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),9,c,.94)
   }
 }else if(k===9){
   for(let j=-4;j<=4;j++)for(const s of [-1,1])for(let m=0;m<2;m++){
     let pts=[];for(let n=0;n<=6;n++)pts.push(s*(119+30*m)+20*cos(n*PI/3),j*34.64+17.32*m+20*sin(n*PI/3));
     path(pts,c,1.7,.6+.32*sin(j-.9*m+t*3));if((j+m)%3===0)path(pts,c,0,.13+.1*sin(j-t*3))
   }
 }else if(k===5||k===6){rays(52,228,c,.28,t*.085);if(k===6){for(let i=0;i<3;i++)ring(0,-h+8,83+i*7,15+i*3,.09*sin(t),c,1.6,.95-i*.26)}}
 for(let j=0;j<62;j++){
   let u=frac(t*(.09+rand(j)*.19)+rand(47+j)),x=(j%2?1:-1)*(96+rand(j+5)*75)+10*sin(j+u*8),y=(.5-u)*406,r=rand(j+71)*3+.8,o=fade(u);
   if(k===8&&!award){ctx.save();ctx.translate(x,y);ctx.rotate(j+u*7);path([-r*2,0,0,-r,r*2,0,0,r],j%3?c:'#e6ff9e',0,o);ctx.restore()}
   else if(j%5===1)glint(x,y,r*2.6,c,o);
   else{ctx.fillStyle=j%3?c:'#fff';ctx.globalAlpha=o;ctx.fillRect(x,y,r*.65,r*1.25)}
 }
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 canvas.style.opacity=String(strength*(award?clamp((1.82-t)*3):1));
}
function attach(host,card,opt={}){
 const entry=opt.entry&&['MVP','MYTHIC'].includes(card.title)?card.title:'',kind=map[card.nkx?.[0]||card.nk];
 const noop=()=>{};
 if(!host||(!kind&&!entry)||opt.skip)return noop;
 const parent=host.querySelector('.card');if(!parent)return noop;
 host.querySelector('.hl-aura')?.remove();
 const el=document.createElement('canvas');el.className='hl-aura';el.setAttribute('aria-hidden','true');
 el.width=591;el.height=726;el.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:none;mask-image:radial-gradient(ellipse closest-side,black 79%,transparent 100%);';
 host.insertBefore(el,parent);
 const still=opt.reduce||opt.calm||opt.short||matchMedia('(prefers-reduced-motion: reduce)').matches;
 let id=0,last=-1,start=performance.now(),w=0;
 function stop(){cancelAnimationFrame(id);el.remove()}
 function tick(now){
   if(!el.isConnected||!host.isConnected||opt.cancel?.()||host.getClientRects().length===0){stop();return}
   let t=opt.time??(still?.72:(now-start)*.001);
   if(entry&&t>=1.82){stop();return}
   if(t-last>=.032||last<0){
     w=parent.offsetWidth||260;el.style.width=(w*394/260)+'px';el.style.height=(w*484/260)+'px';
     paint(el,kind,t,card.nkx?.[3]??opt.level??1,entry,w/(parent.offsetHeight||325));last=t
   }
   if(!still&&opt.time==null)id=requestAnimationFrame(tick)
 }
 tick(start);return stop
}
root.HoopCardFX={attach,paint,map,kinds};
})(globalThis);

