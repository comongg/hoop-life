/* HOOP LIFE / Spotlight — stand-alone Canvas 2D effects. No changes to rolls or saved data. */
((root)=>{
'use strict';
const scenes={
 awaken:[0,'覚醒','AWAKENING','#59dfff',1.25,4.4],
 super_awaken:[1,'超覚醒','OVERDRIVE','#d07aff',1.25,4.4],
 true_awaken:[2,'真の覚醒','TRANSCENDENCE','#ffca43',1.25,4.4],
 limit:[3,'限界突破','BEYOND THE LIMIT','#ff4223',.5,3.6],
 national:[4,'全米制覇','NATIONAL CHAMPIONS','#ffb62a',.5,3.6],
 rookie:[5,'新人王','ROOKIE OF THE YEAR','#8acaff',.5,3.6],
 mvp:[6,'MVP','MOST VALUABLE PLAYER','#ffb52c',.5,3.6],
 finals:[7,'ファイナルMVP','FINALS MVP','#53ffdc',.5,3.6],
 height:[8,'身長急成長','GROWTH SPURT','#ffbd49',.35,1.4],
 step:[9,'STEP','MOMENTUM','#81cdff',2.26,3.53333333],
 draft:[10,'ドラフト指名','DRAFT NIGHT','#ffd468',1.3,4.2],
 uba:[11,'UBA優勝','UBA CHAMPIONS','#ffd150',.5,3.6]
};
const atlas=['power','awards','career'], imgs={},loads={},W=540,H=960;
const {PI,sin,cos,exp,max,min,abs}=Math,TAU=2*PI;
const clamp=x=>min(1,max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),fast=x=>1-(1-clamp(x))**3;
const fract=x=>x-Math.floor(x),rnd=n=>fract(955.37*sin(81.77*n+25));
const bits=Array.from({length:210},(_,i)=>Array.from({length:6},(_,j)=>rnd(i*6+j)));
const tints=['#d4edff','#349aff','#41ed95','#ff4025','#ffca26'];
function timing(k,p={}){
 const s=scenes[k],n=min(5,max(1,Math.round(+p.n||5))),key=k==='step'?.18+.52*(n-1):s[4];
 return {n,key,duration:k==='step'?key+(n===5?1.25:.62):s[5]}
}
function file(k){return atlas[scenes[k][0]>>2]}
function load(k,base='art/'){
 const name=file(k);
 if(!loads[name]){
  const im=new Image();im.src=base+name+'.webp';
  loads[name]=im.decode().then(()=>{imgs[name]=im;return true},()=>{delete loads[name];return false})
 }
 return loads[name]
}
function cues(k,p={}){
 const [id]=scenes[k],{n,key}=timing(k,p),q=[];
 if(id===9){
  for(let i=0;i<n;i++){let t=.18+i*.52;q.push([t,'stop',{p:1.12+.12*i}]);if(i>=2)q.push([t,'impact',{v:.37+i*.1}])}
  if(n===5)q.push([key,'boom',{v:.8}],[key+.02,'chord',{kind:'gold',d:1.1}]);return q
 }
 if(id===8)return [[0,'swish'],[.34,'impact',{v:.62}],[.47,'glint']];
 if(id<3){
   q.push([0,'drop'],[.27,'heart']);
   if(id===0)q.push([.6,'riser',{d:.6}]);
   if(id===1)q.push([.57,'zap'],[.88,'thunder',{v:.55}]);
   if(id===2)q.push([.59,'heart'],[.82,'silence',{d:.28}],[1.21,'glass',{v:.58}]);
 }else if(id===3)q.push([0,'rumble',{d:.5}],[.48,'glass']);
 else if(id===10)q.push([0,'crowd',{v:.3,d:1.15}],[.33,'heart'],[.79,'heart'],[.9,'riser',{d:.4}]);
 else q.push([0,'riser',{d:.5}],[.1,'crowd',{d:3,v:.44}]);
 const premium=id===2||id===3||id===4||id===11||id===7||id===10&&p.pick===1;
 q.push([key,'boom',{v:premium?1:.78}],[key+.05,'chord',{kind:premium?'rainbow':'gold',d:1.75}],[key+.54,'shimmer']);
 if(id>3)q.push([key+.15,'crowd',{d:2.55,v:.82}]);
 if(id===5||id===6)q.push([key+.35,'glint'],[key+1.25,'glint']);
 return q
}
function draw(canvas,k,t,p={},mode='full'){
 const [id,title,en,tint]=scenes[k],{key,n,duration}=timing(k,p),g=canvas.getContext('2d');
 const still=!!p.still,d=t-key,step=id===9,stage=step?min(n,1+Math.floor(max(0,t-.18)/.52)):1,beat=step?t-(.18+.52*(stage-1)):d;
 const color=step?tints[stage-1]:tint,impact=still?0:beat<0?0:exp(-7*beat);
 g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);if(mode!=='overlay')g.clearRect(0,0,W,H);g.save();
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
 if(mode!=='text'&&mode!=='overlay'){
  const im=imgs[file(k)];if(!im)throw Error('Unloaded atlas: '+file(k));
  const offset=[.5,.60,.5,.50,.5,.5,.5,.5,.46,.5,.5,.5][id],size=im.width/2;
  // One unwarped art plate; all moving layers are rendered separately.
  const side=765,top=id===8?76:83;
  rect(0,0,W,H,'#070a16');
  g.drawImage(im,size*(id%2)+2,size*(id%4>>1)+2,size-4,size-4,W/2-side*offset,top,side,side);
  rect(0,0,W,H,grad(0,top,0,top+side,'#050816','#06091208','#04071900','#04072100','#05081844','#060919ed','#060814'));
  rect(0,0,W,H,grad(0,0,W,0,'#02061166','#02061100','#02061100','#02061166'));
  const cover=step?0:1-smooth((d+.12)/.32);
  rect(0,0,W,H,'#010313',cover*(id===2?.96:id===10?.93:.8));
  g.globalCompositeOperation='lighter';
  if(id===0||id===2){
    let x=id===0?428:274,y=id===0?405:225;
    if(id===2){
     for(let j=0;j<4;j++){const r=154+j*13+47*max(0,-d);ring(x,y,r,1,0,j===2?'#fff':color,clamp(.94-abs(d)*.59)*(.82-j*.12),j===0?3:1)}
     if(d<0)glow(x,y,108*clamp(-d),color,.65);
     for(let j=0;j<7;j++)ring(x,y,170+11*j+max(0,d)*220,.94,0,'hsl('+j*50+',95%,67%)',impact*.86,4)
    }
    const pulse=clamp(.43+.53*cos(5*t));
    for(const cx of id===2?[256,312]:[x,104]){
     glow(cx,y,57,id===2?'#fffdd9':color,.67+pulse, .38);
     glow(cx,y,255,color,pulse*.53+impact,.025)
    }
    if(d>0)shards(d,id===0?'#60deff':'#ffc433',72,y)
  }else if(id===1){
    if(!still)for(let j=0;j<3;j++){
     const seed=Math.floor(t*7+j)*37;
     if(j===2||sin(t*6+j*2)>.1)bolt(j===0?510:5,160+j*85,j===0?442:122,590+j*22,seed)
    }
    glow(67,390,245,color,.72+impact);glow(454,574,180,color,.8)
  }else if(id===3){
    for(let j=0;j<11&&d<.25;j++){let a=j*TAU/11;path([270,339,270+97*cos(a),339+102*sin(a),267+141*cos(a+.16),340+141*sin(a+.16),270+560*cos(a),339+560*sin(a)],color,2,clamp(t*3)*(1-clamp(d*4)))}
    shards(d,'#ff3029',164,343)
  }else if(id===8){
    const u=fast(t/.52),y=551-342*u;
    for(let j=0;j<=26;j++){let Y=568-j*14;path([50,Y,50+(j%5?16:38),Y],Y>=y?color:'#fff',j%5?2:4,Y>=y?1:.42)}
    path([42,568,42,y],color,4);path([37,y,193,y],color,2);glow(55,y,102,color,1,.34);glint(141,y,29,color,.95)
  }else if(step){
    const y=708-58*(stage-1);
    rect(0,0,W,H,grad(0,380,0,805,'#03061100',color+'25'));
    for(let j=0;j<5;j++){let yy=708-j*58,dx=110-j*8;
     path([270-dx,yy,270,yy-26,270+dx,yy,270+dx-12,yy+18,270,yy-5,282-dx,yy+18],j<stage?tints[j]:'#7189b6',0,j<stage?.88:.19);
    }
    glow(270,y,258,color,.35+impact,.24);shards(beat,color,41,y)
  }else{
    for(const sign of [-1,1])for(let j=0;j<2;j++){
     const x=270+sign*(182+64*j),u=270+sign*232*cos(t*1.55+j);
     path([x,0,u-102,784,u+102,784],grad(0,0,0,780,color+'9e',color+'00'),0,.56)
    }
    if(id===4||id===11){firework(93,211,d-.13,color);firework(443,312,d-.64,'#ff5a72');firework(270,190,d-1.53,'#56caff')}
    if(id===7||id===5||id===10)for(let j=0;j<18;j++){
      let v=d-.07-j*.135;
      if(v>=0&&v<.34)glint(34+rnd(j)*473,280+211*rnd(j+42),70,color,exp(-10*v))
    }
    if(id===10&&d<0){
      let h=96*cos(t*PI/1.3);g.globalCompositeOperation='source-over';
      rect(101,345,338,187,grad(80,345,400,527,'#ffe4a3','#e7ad58','#a5642a'));
      path([103,350,270,355+h,437,350],'#ffedb1');
      path([102,531,270,417,438,531],'#efc582');
      ring(270,438,26,1,0,'#64171a',17,8);glow(270,438,43,'#ad3013',1);
      g.globalCompositeOperation='lighter'
    }
    glint(id===10?270:316,id===10?217:id===6?162:184,87,color,clamp(.5+.5*sin(t*5))*(1-cover))
  }
  for(const [a,b,z,u,v] of bits.slice(0,103)){
    const s=id===2&&t<key?0:t, x=W*a+sin(s*2+u*9)*18,y=H*fract(b-s*(.025+v*.12)),r=.5+z*2.3;
    const o=.28+.48*abs(sin(s*3+u*7));
    rect(x,y,r,r*(1+impact*9),v>.64?'#fff':color,o)
  }
  if(!still){glow(270,465,560,'#fff3e4',impact*.81,.38);glow(270,432,420,color,impact,.07)}
  g.globalCompositeOperation='source-over';
  if([4,5,6,7,10,11].includes(id))confetti(d);
  rect(0,0,W,H,grad(0,434,0,883,'#05061700','#05051655','#030517ec','#040612'));
  if(id===9)rect(0,0,W,H,'#020a2044');
 }

 if(mode!=='bg'&&beat>=0){
  const y=step?331:614, a=fast(beat/.17),cap=step?390:465;
  const label=step?'STEP '+stage:id===8?'+'+p.inc+' cm':id===10&&p.pick?'全体'+p.pick+'位指名':title;
  const kicker=id===8?title:en.split('').join(' ');
  const w=min(175,kicker.length*4.4+18);
  for(const side of [-1,1])path([270+side*w,y-93,270+side*(w+(224-w)*a),y-93],color,2,a);
  lettering(kicker,270,y-93,id===8?25:17,w*2-18,color,a,'900',4);
  medal(label,y,step?126:id===6?135:id===7?78:105,cap,beat);
  if(beat<.87)glint(39+beat*552,y+32,44,color,sin(beat*3.61));
  if(!step){
   const lines=[p.name,p.team,p.sub].filter(Boolean).join('\n').split('\n').filter(Boolean);
   if(id===3&&p.stats){
    p.stats.slice(0,8).forEach(([nm,val],i)=>{
     const x=109+i%4*107,y=728+Math.floor(i/4)*79,b=fast((beat-.14-i*.056)/.23);
     rect(x-49,y-18,98,71,'#651921',b*.85);rect(x-49,y-18,98,2,color,b);
     lettering(nm,x,y,16,90,'#fff',b);lettering(''+val,x,y+32,35,86,'#ffe091',b,'italic 400')
    })
   }else lines.forEach((l,i)=>{
    const b=fast((beat-.14-i*.07)/.24),h=min(42,164/lines.length);
    lettering(l,270,735+i*h+14*(1-b),min(h*.8,i?26:32),465,i?'#ffefd0':'#fff',b,'900',5)
   })
  }
 }
 g.restore()
}
root.Spotlight={scenes,timing,load,cues,draw,ready:k=>!!imgs[file(k)]}
})(globalThis)
