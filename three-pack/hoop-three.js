window.HLClips={
  "full-bloom": {
    "src": "media/full-bloom.mp4",
    "duration": 2.35
  },
  "rain-mobile": {
    "src": "media/rain-mobile.mp4",
    "duration": 4.4
  },
  "red-intro-ball": {
    "src": "media/red-intro-ball.mp4",
    "duration": 0.666016
  },
  "rewind-intro": {
    "src": "media/rewind-intro.mp4",
    "duration": 1.75
  },
  "rush-intro": {
    "src": "media/rush-intro.mp4",
    "duration": 0.9
  },
  "gold-def-intro": {
    "src": "media/gold/gold-def-intro.mp4",
    "duration": 1.1
  },
  "gold-drive-intro": {
    "src": "media/gold/gold-drive-intro.mp4",
    "duration": 1.1
  },
  "gold-dunk-intro": {
    "src": "media/gold/gold-dunk-intro.mp4",
    "duration": 1.1
  },
  "gold-iq-intro": {
    "src": "media/gold/gold-iq-intro.mp4",
    "duration": 1.1
  },
  "gold-layup-intro": {
    "src": "media/gold/gold-layup-intro.mp4",
    "duration": 1.1
  },
  "gold-pas-intro": {
    "src": "media/gold/gold-pas-intro.mp4",
    "duration": 1.1
  },
  "gold-reb-intro": {
    "src": "media/gold/gold-reb-intro.mp4",
    "duration": 1.1
  },
  "gold-shot-intro": {
    "src": "media/gold/gold-shot-intro.mp4",
    "duration": 1.1
  },
  "assist-in": {
    "src": "media/reach/assist-in.mp4",
    "duration": 2.366667
  },
  "assist-out": {
    "src": "media/reach/assist-out.mp4",
    "duration": 2.8
  },
  "assist-tip": {
    "src": "media/reach/assist-tip.mp4",
    "duration": 3.4
  },
  "bank-in": {
    "src": "media/reach/bank-in.mp4",
    "duration": 2.1
  },
  "bank-out": {
    "src": "media/reach/bank-out.mp4",
    "duration": 2.1
  },
  "bank-tip": {
    "src": "media/reach/bank-tip.mp4",
    "duration": 3.166016
  },
  "block-in": {
    "src": "media/reach/block-in.mp4",
    "duration": 1.966667
  },
  "block-out": {
    "src": "media/reach/block-out.mp4",
    "duration": 2.366667
  },
  "block-tip": {
    "src": "media/reach/block-tip.mp4",
    "duration": 3
  },
  "corner-in": {
    "src": "media/reach/corner-in.mp4",
    "duration": 2.3
  },
  "corner-out": {
    "src": "media/reach/corner-out.mp4",
    "duration": 2.3
  },
  "corner-tip": {
    "src": "media/reach/corner-tip.mp4",
    "duration": 3.366016
  },
  "cross-in": {
    "src": "media/reach/cross-in.mp4",
    "duration": 2.833008
  },
  "cross-out": {
    "src": "media/reach/cross-out.mp4",
    "duration": 3.233008
  },
  "cross-tip": {
    "src": "media/reach/cross-tip.mp4",
    "duration": 3.866016
  },
  "read-in": {
    "src": "media/reach/read-in.mp4",
    "duration": 2.066016
  },
  "read-out": {
    "src": "media/reach/read-out.mp4",
    "duration": 2.5
  },
  "read-tip": {
    "src": "media/reach/read-tip.mp4",
    "duration": 3.1
  },
  "rebound-in": {
    "src": "media/reach/rebound-in.mp4",
    "duration": 2.466667
  },
  "rebound-out": {
    "src": "media/reach/rebound-out.mp4",
    "duration": 2.9
  },
  "rebound-tip": {
    "src": "media/reach/rebound-tip.mp4",
    "duration": 3.5
  },
  "sky-in": {
    "src": "media/reach/sky-in.mp4",
    "duration": 1.833333
  },
  "sky-out": {
    "src": "media/reach/sky-out.mp4",
    "duration": 1.833333
  },
  "sky-tip": {
    "src": "media/reach/sky-tip.mp4",
    "duration": 2.933333
  }
};
;
window.HLBall=function(T,r){
 const m=new T.ShaderMaterial({uniforms:{dim:{value:1},opacity:{value:1}},vertexShader:`
    varying vec3 localP,worldP;
    void main(){
      localP=normalize(position);worldP=normalMatrix*normal;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,fragmentShader:`
    uniform float dim;uniform float opacity;const float q=.85;varying vec3 localP,worldP;
    void main(){
      vec3 p=normalize(localP),n=normalize(worldP),view=vec3(0.,0.,1.);
      float seam=min(min(abs(p.x),abs(p.y)),abs(abs(p.x)-.36-.51*p.y*p.y));
      float leather=smoothstep(.010,.019,seam);
      vec2 uv=vec2(atan(p.x,p.z)*30.55775,asin(clamp(p.y,-1.,1.))*34.);
      uv.x+=.5*mod(floor(uv.y),2.);
      vec2 d=fract(uv)-.5;
      vec2 alt=vec2(atan(p.x,p.y)*30.55775,asin(clamp(p.z,-1.,1.))*34.);
      alt.x+=.5*mod(floor(alt.y),2.);
      vec2 e=fract(alt)-.5;
      float blend=smoothstep(.65,.79,abs(p.y));
      float grain=smoothstep(.21,.85,q)*mix(1.-smoothstep(.12,.23,dot(d,d)),1.-smoothstep(.12,.23,dot(e,e)),blend)*leather;
      d=mix(d,e,blend);
      vec3 nn=normalize(n+vec3(d.x,d.y,0.)*grain*.29);
      vec3 L=normalize(vec3(.51,.82,.45));
      float dotL=max(dot(nn,L),0.),rim=pow(1.-max(0.,dot(n,view)),2.);
      float bevel=1.-smoothstep(.0,.006,abs(seam-.023));
      float spec=pow(max(0.,dot(nn,normalize(L+view))),38.);
      vec3 c=mix(vec3(.12,.055,.04),vec3(1.,.335,.046),leather)*(.37+.95*dotL);
      c+=vec3(.64,.32,.058)*dotL*dotL*.5+vec3(.45,.29,.11)*bevel*dotL;
      c+=vec3(1.,.89,.62)*spec*(.23+.65*leather);
      c+=vec3(1.,.4,.09)*pow(max(0.,dot(n,normalize(vec3(.9,.45,-.2)))),4.)*1.65;
      c+=vec3(.09,.45,1.)*pow(max(0.,dot(n,normalize(vec3(-.89,-.36,-.14)))),5.);
      c+=rim*vec3(1.,.45,.08)*1.36;
      gl_FragColor=vec4(c*dim,opacity);
    }`});
 const b=new T.Mesh(new T.SphereGeometry(r,48,32),m);
 b.onBeforeRender=()=>m.uniforms.opacity.value=m.opacity;
 return b;
};
;
window.HLRush=function({T,scene,camera,assets}){
  camera.fov=48;camera.updateProjectionMatrix();const arena=assets['img/bg_zone.jpg'];const U={q:{value:0},center:{value:new T.Vector3()},tex:{value:new T.Texture(arena)}};
  U.tex.value.minFilter=T.LinearFilter;U.tex.value.generateMipmaps=false;U.tex.value.needsUpdate=true;
  const quad='varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}';
  function mesh(geometry,vertexShader,fragmentShader,options={}){
    const material=new T.ShaderMaterial({uniforms:U,vertexShader,fragmentShader,...options});
    const m=new T.Mesh(geometry,material);m.frustumCulled=false;scene.add(m);return m
  }
  const bg=mesh(new T.PlaneGeometry(2,2),quad,`
  uniform sampler2D tex;uniform float q;varying vec2 st;
  void main(){
    vec2 v=st-vec2(.5,.58);vec2 at=v/(1.+q*q*.52)+vec2(.5,.58);
    vec3 c=texture2D(tex,at).rgb;
    c+=texture2D(tex,at-v*.022*q*q).rgb*.38;
    c*=.49+.12*q;
    gl_FragColor=vec4(c*(1.-.77*dot(v,v))+.012,1.);
  }`,{depthTest:false,depthWrite:false});bg.renderOrder=-2;
  const ball=mesh(new T.SphereGeometry(1,80,48),`
    varying vec3 localP,worldP;
    void main(){
      localP=position;worldP=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(worldP,1.);
    }`,`
    uniform vec3 center;uniform float q;varying vec3 localP,worldP;
    void main(){
      vec3 p=normalize(localP),n=normalize(worldP-center),view=normalize(-worldP);
      float seam=min(min(abs(p.x),abs(p.y)),abs(abs(p.x)-.36-.51*p.y*p.y));
      float leather=smoothstep(.010,.019,seam);
      vec2 uv=vec2(atan(p.x,p.z)*30.55775,asin(clamp(p.y,-1.,1.))*34.);
      uv.x+=.5*mod(floor(uv.y),2.);
      vec2 d=fract(uv)-.5;
      vec2 alt=vec2(atan(p.x,p.y)*30.55775,asin(clamp(p.z,-1.,1.))*34.);
      alt.x+=.5*mod(floor(alt.y),2.);
      vec2 e=fract(alt)-.5;
      float blend=smoothstep(.65,.79,abs(p.y));
      float grain=smoothstep(.21,.85,q)*mix(1.-smoothstep(.12,.23,dot(d,d)),1.-smoothstep(.12,.23,dot(e,e)),blend)*leather;
      d=mix(d,e,blend);
      vec3 nn=normalize(n+vec3(d.x,d.y,0.)*grain*.29);
      vec3 L=normalize(vec3(.51,.82,.45));
      float dotL=max(dot(nn,L),0.),rim=pow(1.-max(0.,dot(n,view)),2.);
      float bevel=1.-smoothstep(.0,.006,abs(seam-.023));
      float spec=pow(max(0.,dot(nn,normalize(L+view))),38.);
      vec3 c=mix(vec3(.12,.055,.04),vec3(1.,.335,.046),leather)*(.37+.95*dotL);
      c+=vec3(.64,.32,.058)*dotL*dotL*.5+vec3(.45,.29,.11)*bevel*dotL;
      c+=vec3(1.,.89,.62)*spec*(.23+.65*leather);
      c+=vec3(1.,.4,.09)*pow(max(0.,dot(n,normalize(vec3(.9,.45,-.2)))),4.)*1.65;
      c+=vec3(.09,.45,1.)*pow(max(0.,dot(n,normalize(vec3(-.89,-.36,-.14)))),5.);
      c+=rim*vec3(1.,.45,.08)*1.36;
      gl_FragColor=vec4(c,1.);
    }`);
  const add={transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide};
  const halo=mesh(new T.PlaneGeometry(8,8),`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  `varying vec2 st;void main(){vec2 p=st-.5;float r=length(p);float a=exp(-r*r*40.)+.24*exp(-abs(p.y)*150.-abs(p.x)*4.);gl_FragColor=vec4(1.,.29,.035,a);}`,add);
  // Curved, tapered filaments orbit the flight axis in world space.
  const ribbons=new T.PlaneGeometry(1,1,1,42);
  const strips=new T.InstancedBufferGeometry();strips.index=ribbons.index;strips.attributes=ribbons.attributes;
  strips.setAttribute('strand',new T.InstancedBufferAttribute(Float32Array.from({length:20},(_,i)=>i),1));strips.instanceCount=20;
  mesh(strips,`
    uniform float q;uniform vec3 center;attribute float strand;
    varying vec2 st;varying float id;
    void main(){
      st=uv;id=strand;float t=uv.y;float a=strand*2.4+q*5.+t*(3.+mod(strand,4.));
      float r=(.92+.15*sin(a*2.+q*6.)+.12*mod(strand,3.))*(1.-.69*t);
      float w=(uv.x-.5)*(.035+.18*mod(strand,4.))*(1.-t);
      vec3 P=center+vec3(cos(a)*(r+w),sin(a)*(r+w),-.08);
      P+=vec3(.61,.66,-.72)*t*(4.+mod(strand,7.));
      gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
    }`,`
    varying vec2 st;varying float id;
    void main(){
      float f=1.-abs(st.x*2.-1.);
      float a=f*f*(1.-st.y)*smoothstep(0.,.09,st.y);
      gl_FragColor=vec4(mix(vec3(1.,.13,.012),vec3(1.,.84,.29),f*f*.8),a*.88);
    }`,add);
  const lines=new T.InstancedBufferGeometry(),base=new T.PlaneGeometry(1,1);
  lines.index=base.index;lines.attributes=base.attributes;
  lines.setAttribute('id',new T.InstancedBufferAttribute(Float32Array.from({length:260},(_,i)=>i),1));lines.instanceCount=260;
  mesh(lines,`
    uniform float q;attribute float id;varying vec2 st;varying float heat;
    void main(){
      st=uv;float a=id*2.39996;float t=fract(id*.75488+.38*q+.34*q*q*q);
      heat=fract(id*.618);float l=.01+heat*.055+q*q*.18;
      vec2 dir=vec2(cos(a),sin(a));
      vec2 p=dir*(.07+1.75*t*t+uv.y*l*t)+vec2(-dir.y,dir.x)*position.x*.005;
      p.x*=1.778;gl_Position=vec4(p+vec2(0.,.15),.999,1.);
    }`,`
    varying vec2 st;varying float heat;
    void main(){gl_FragColor=vec4(heat>.8?vec3(.32,.66,1.):vec3(1.,.49,.08),(1.-st.y)*.85);}
    `,add);
  return function draw(seconds){
    
    const q=U.q.value=Math.max(0,Math.min(1,seconds/.9)),u=1-q;
    const depth=1.22+11.*u+17.*u*u;
    const x=(1.32*u**1.7)*.25*depth,y=(.16+.63*u**1.3+.08*Math.sin(q*Math.PI))*.445*depth;
    U.center.value.set(x,y,-depth);
    ball.position.copy(U.center.value);halo.position.copy(ball.position);halo.position.z-=.42;
    ball.rotation.set(-q*5.3-.32,q*2.77+.22,-.54,'ZXY');
    
  }
};
HLRush.assets=()=>['img/bg_zone.jpg'];
;
window.HLImpact=function({T,scene:world,camera,key,assets,helpers}){
 const W=720,H=1280,pics={arena:assets['pack:arena.webp']},red=key==='red-intro-ball';
 const c=document.createElement('canvas');c.width=540;c.height=960;
 const g=c.getContext('2d',{willReadFrequently:true});g.scale(.75,.75);
 const bg=helpers.plane(c,7.2,12.8);bg.material.transparent=false;
 const D=6.4/Math.tan(camera.fov*Math.PI/360);camera.position.z=D;
 const ball3d=helpers.ball(1);world.add(bg,ball3d);
 function ball(x,y,r,t){
   const z=red?2.1:1.82+(r-90)*.03;
   const k=(D-z)/D/100;
   ball3d.position.set((x-360)*k,(640-y)*k,z);
   ball3d.scale.setScalar(r*k);ball3d.rotation.set(-6.4*t-.7,2.1*t+.55,-.6,'ZXY');
 }
const {sin,cos,pow,sqrt,max,min,abs,exp,PI}=Math,cl=x=>min(1,max(0,x)),ease=x=>1-(1-cl(x))**3;
let seed=813,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const sparks=Array.from({length:420},()=>[rnd()*PI*2,rnd(),rnd(),rnd(),rnd()]);
function glow(x,y,r,col,sy=1){g.save();g.translate(x,y);g.scale(1,sy);let grad=g.createRadialGradient(0,0,0,0,0,r);grad.addColorStop(0,col);grad.addColorStop(1,'transparent');g.fillStyle=grad;g.fillRect(-r,-r,r*2,r*2);g.restore()}
function line(x,y,u,v,w,col){g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
const TAU=2*PI;
function ellipse(x,y,rx,ry,col,w=0,start=0,end=TAU){
 g.beginPath();g.ellipse(x,y,rx,ry,0,start,end);if(w){g.lineWidth=w;g.strokeStyle=col;g.stroke()}else{g.fillStyle=col;g.fill()}}
function grad(x,y,u,v,...colors){let a=g.createLinearGradient(x,y,u,v);colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a}
function box(x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)}
function type(str,x,y,size,color='#fff',font='"Yu Gothic",sans-serif',align='center'){
 g.font='900 '+size+'px '+font;g.textAlign=align;g.fillStyle=color;g.fillText(str,x,y)}
function mix(a,b,u){return a+(b-a)*u}
function streaks(t,x,y,col,power=1){
 if(power<=0)return;g.save();g.globalCompositeOperation='lighter';
 for(let [a,b,d,f,h] of sparks.slice(0,115)){
 let r=110+((b+t*(1.1+f))%1)*790,L=r*(.07+h*.24);
 g.globalAlpha=power*(.12+d*.52)*cl((r-125)/170);
 line(x+r*cos(a),y+r*sin(a),x+(r+L)*cos(a),y+(r+L)*sin(a),.7+3*h,f>.67?'#ffe3b0':col)}
 g.restore()}
function burst(t,x,y,color){
 if(t<0||t>.95)return;g.save();g.globalCompositeOperation='lighter';
 g.globalAlpha=exp(-9*t);glow(x,y,640,color,.28);glow(x,y,500,'#ffefde',.045);
 ellipse(x,y,16+670*ease(t*1.9),9+250*ease(t*1.9),color,16);
 for(let [a,b,d,f,h] of sparks.slice(0,162)){
 let r=(100+1150*b)*ease(t*1.2),px=x+cos(a)*r,py=y+sin(a)*r*.69+460*t*t,L=(1-t)*d*44;
 g.globalAlpha=cl(1-1.14*t)*f;
 line(px,py,px+cos(a)*L,py+sin(a)*L,1+4*h,b<.65?color:'#fff8c4')}
 g.restore()}
function floor(top,t){
 if(top){box(0,0,W,H,grad(0,0,660,0,'#3a1b12','#cf874a','#f5ba71','#572716'))}
 else{g.drawImage(pics.arena,0,-450,W,992);box(0,475,W,805,grad(0,475,0,1280,'#200f13','#a45b2d','#512820','#170f18'))}
 if(!top){
 for(let i=0;i<30;i++){let x=i*26;glow(x,458,16,i%4?'#ffffff44':'#ff842a99',.2)}
 box(0,464,W,12,'#050709');box(0,463,W,2,'#fff3ce')
}
let z=top?0:475;
 for(let i=0;i<120;i++){
 let y=top?i*12:475+i*i*.06;
 line(0,y,720,y,1.5,'#13041966');
 let v=sparks[i];box(0,y,720,top?12:.11*i,'rgba(255,193,91,'+v[2]*.12+')');
 for(let j=0;j<4;j++){let x=(v[3]*370+j*211)%720;line(x,y,x,y+(top?12:.11*i),1,'#250d0f70')}}
 if(top){
 box(91,0,538,970,'#0a243bdb');g.strokeStyle='#efe3c9';g.lineWidth=7;g.strokeRect(91,-15,538,985);
 ellipse(360,306,211,211,'#f9dfbb',6,0,PI);ellipse(360,968,192,192,'#f9dfbb',6,0,PI);
 box(0,0,W,H,grad(0,0,0,H,'#030915bf','#0615270a','#040712cf'))}
 else{
 for(let i=0;i<8;i++){let x=i*130-90;line(360+(x-360)*.1,z,x,1280,2,'#ffc27244')}
 line(0,946,720,820,14,'#f8e4b8bb');line(0,970,720,844,6,'#df3425');
 glow(140,770,84,'#fff7bb66',4);glow(615,742,87,'#ffd99580',4)}
}
function board(x,y,r,side){
 g.save();g.translate(x,y);g.transform(1,side?-.19:0,side?-.14:0,1,0,0);
 let off=side?1.12*r:0;g.translate(off,0);
 const w=side?2.55*r:3.8*r,h=r*2.24;
 box(-w/2,-h-2,w,h,grad(-w/2,-h,w/2,0,'#85c9fe33','#131e30ad','#97ddff30'));
 g.lineJoin='round';for(let [ww,col] of [[23,'#141925'],[12,'#9caac2'],[5,'#fff']]){
 g.lineWidth=ww;g.strokeStyle=col;g.strokeRect(-w/2,-h-2,w,h)}
 g.strokeStyle='#fcf8e6';g.lineWidth=9;g.strokeRect(-w*.176,-r*1.16,w*.352,r*.93);
 box(-w/2-8,-16,w+16,26,'#101d33');box(-w/2,-17,w,4,'#5597c9');
 for(let j of [-1,1])for(let k of [0,1])ellipse(j*(w/2-19),-23-k*(h-45),4,4,'#c8dffc');
 g.restore();line(x+off,y-28,x,y-3,r*.19,'#762817');line(x+off,y-36,x,y-10,r*.055,'#fb6c23')}
const rim=705,hit=.267,drop=1.56;
function old(s){
 const p=s/hit,b=max(0,s-hit);
 return s<=hit?[130+404*p,78+544*p*p,84+8*p]:[534+200*b,622-1120*b+4540*b*b,92+108*b]
}
function event(t){
 const v=cl((t-.88)/.45),rev=t>=.88&&t<1.33,alt=t>=1.33;
 const s=t<.65?t:rev?.65-.60*(v*v*(3-2*v)):alt?.05:.65;
 let [x,y,r]=old(s),spin=s*1.47;
 if(alt){
  const a=cl((t-1.33)/(drop-1.33)),d=max(0,t-drop),[X,Y,R]=old(.05);
  x=mix(X,360,a)+d*32;y=mix(Y,rim,a*a)+d*(1040+1500*d);r=mix(R,93,a)+12*d;spin=.0735+(t-1.33)*1.94
 }
 return {x,y,r,spin,s,rev,alt}
}
function digit(n,x,y,color){
 const edges=[[0,0,25,0],[27,2,27,25],[27,29,27,52],[0,54,25,54],[-2,29,-2,52],[-2,2,-2,25],[0,27,25,27]];
 let mask=[63,6,91,79,102,109,125,7,127,111][n];
 edges.forEach(([a,b,c,d],j)=>line(x+a,y+b,x+c,y+d,5,mask&(1<<j)?color:'#241f29'))
}
function led(n,color){g.save();g.translate(158,0);
 box(270,143,180,101,'#04050a');box(274,147,172,93,'#161d2a');box(278,151,164,85,'#08090f');
 digit(0,302,166,color);digit(n,388,166,color);ellipse(359,218,4,4,color);glow(360,194,108,color+'26',.6);g.restore()
}
function slam(t,gold){
 let C=gold?'#ffc036':'#fc2512',T=gold?.36:.50,u=cl(t/T),d=max(0,t-T);
 floor(false,t);
 let x=gold?30+689*t:393-60*u,rad=gold?121:174,y=884-rad-970*(1-u*u)-d*1870+2150*d*d;
 box(0,0,W,H,grad(0,0,0,1280,'#07132133','transparent','#04061297'));
 glow(x,885,rad*1.4,'#010008',.14);glow(x,999,rad,C+'66',.98);
 if(t>=T){g.save();g.globalCompositeOperation='lighter';for(let j=0;j<3;j++){let k=d-j*.055;if(k>0){g.globalAlpha=exp(-4*k);ellipse(x,882,70+1220*k,14+275*k,C,11)}}g.restore()}
 streaks(t,x,884,C,cl(d*15)*exp(-d*4));burst(t-T,x,868,C);
 if(y+rad>0){glow(x,y,rad*1.7,C+'71');ball(x,y,rad,t*1.7)}
}

 const hoop3=new T.Group();world.add(hoop3);hoop3.visible=!red;
 const ring=new T.Mesh(new T.TorusGeometry(1.96,.077,10,72),new T.MeshPhongMaterial({color:0xff3a05,shininess:85,specular:0xffce89}));
 ring.rotation.x=Math.PI/2-.14;hoop3.add(ring);
 const light=new T.DirectionalLight(0xffeacc,1.8);light.position.set(2,6,3);world.add(light,new T.AmbientLight(0xffffff,.55));
 const vertices=new Float32Array(24*7*2*6);
 const geo=new T.BufferGeometry(),attr=new T.BufferAttribute(vertices,3);
 geo.setAttribute('position',attr);
 const net=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xf5faff,transparent:true,opacity:.92}));net.frustumCulled=false;hoop3.add(net);
 function hoop(x,y,r,tilt,front,d,miss){
  if(front)return;
  const z=2.26,k=(D-z)/D;hoop3.position.set(0,(640-y)*k/100,z);hoop3.scale.setScalar(k);
  const f=d>0&&!miss?sin(min(PI,d*8))*exp(-1.7*d):0;
  let i=0;
  function put(j,h){const a=PI*j/12,p=h/7,R=1.96*(1-.36*sin(p*1.96)+.17*f*p);
    attr.setXYZ(i++,cos(a)*R+.21*f*p,-p*(2.18+.5*f)-sin(a)*R*.14,sin(a)*R)}
  for(let h=0;h<7;h++)for(let j=0;j<24;j++)for(let v of [-.5,.5]){let a=j+(h%2)*.5;put(a,h);put(a+v,h+1)}
  attr.needsUpdate=true
 }
function scene(t){
 let {x,y,r,spin,s,rev,alt}=event(t),stop=cl((t-.58)*12)*(1-cl((t-1.31)*14)),pop=t-drop;
 let C=rev?'#66eeff':alt?'#fff186':'#ff3d25',kick=alt?0:sin((s-hit)*142)*exp(-abs(s-hit)*31)*9;
 g.globalCompositeOperation='source-over';g.globalAlpha=1;g.drawImage(pics.arena,0,0,W,H);
 box(0,0,W,H,grad(0,0,0,H,'#04081a77','transparent','#01030cb0'));
 const R=196;
 board(360,rim+kick,R,false);
 led(Math.max(0,Math.ceil((alt?drop-t:hit-s)*18)),C);
 hoop(360,rim+kick,R,.175,false,pop,!alt);
 if(!alt&&s>=hit)burst(s-hit,550,rim-6,'#ff8826');
 if(rev||alt){
  let p=rev?(t-.88)/.45:1;
  g.save();g.globalCompositeOperation='lighter';
  for(let j=1;j<=9;j++){
   const [u,v,w]=old(min(.65,s+.017*j));
   g.globalAlpha=(rev?.5:.26*cl(1-(t-1.33)*4))*(1-j/10);
   ellipse(u,v,w,w,'#86eaff',4)
  }
  g.restore();streaks(t,360,rim,rev?'#42ddff':'#ffbf2f',rev?.47:.72);
  glow(x,y,r*2.03,C+'68')
 }
 ball(x,y,r,spin);
 hoop(360,rim+kick,R,.175,true,pop,!alt);
 if(stop>0){
  box(0,0,W,H,'rgba(11,37,65,'+stop*.24+')');
  for(let j=0;j<H;j+=6)box(0,j,W,1,'rgba(1,6,16,'+stop*.36+')');
  if(rev){
   led(Math.max(0,Math.ceil((hit-s)*18)),C);
   for(let j=0;j<5;j++){
    let Y=Math.floor((t*2421+j*381)%1260),w=5+16*(j%3);g.save();g.globalAlpha=.42;g.drawImage(c,0,Y*.75,540,w*.75,12*sin(j*83+t*111),Y,720,w);g.restore()}
   g.save();g.globalAlpha=cl((1.33-t)*20)*cl((t-.88)*21);
   for(let i=0;i<2;i++){let X=276+i*85;g.beginPath();g.moveTo(X,1018);g.lineTo(X+72,973);g.lineTo(X+72,1063);g.closePath();g.fillStyle='#e4ffff';g.fill()}
   g.restore()
  }
 }
 if(alt){
  burst(pop,360,rim,'#ffc339');
  if(pop>=0){g.save();g.globalCompositeOperation='lighter';glow(360,rim,700,'#ffad4977',.105);glow(360,rim,450,'#ffeebeaa',.019);g.restore()}
 }
}

 return t=>{
   g.save();if(red){slam(t,false);ball3d.visible=t>Math.sqrt(86/970)*.5}else scene(t);g.restore();
   bg.material.map.needsUpdate=true;
   const freeze=!red&&t>=.65&&t<1.33;
   ball3d.material.uniforms.dim.value=freeze?.34:1;
   ring.material.color.set(freeze?0x697384:0xff4009);net.material.opacity=freeze?.4:.94;
 }
};
HLImpact.assets=()=>['pack:arena.webp'];
;
window.HLSpecial=function(e){
 const {scene,camera,key,T,assets}=e;
 if(key==='red-intro-ball'||key==='rewind-intro')return HLImpact(e);
 const bloom=key==='full-bloom',tau=Math.PI*2,{sin,cos,exp,pow}=Math,cl=x=>Math.min(1,Math.max(0,x));
 const ease=x=>1-(1-cl(x))**3;
 camera.position.z=12;
 const tex=new T.Texture(assets['pack:prism.jpg']);tex.needsUpdate=true;tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;
 const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  depthTest:false,depthWrite:false,uniforms:{pic:{value:tex},t:{value:0},bloom:{value:+bloom}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 v;uniform sampler2D pic;uniform float t,bloom;
  void main(){
   vec2 p=v-vec2(.5,mix(.58,.7,bloom));p.y*=1.78;float r=length(p);
   float a=atan(p.y,p.x),d=t-1.25;
   vec3 hue=.55+.45*cos(a*3.+t*.45+vec3(0.,2.,4.));
   float power=mix(smoothstep(-.28,.03,d),.22,bloom);
   float rays=pow(max(0.,sin(36.*a+1.5*sin(a*9.+t)+t*.3)),6.)+.6*pow(abs(cos(9.*a+t*.15)),10.);
   vec3 c=texture2D(pic,(v-.5)/(1.+.035*t)+.5).rgb*.35;
   c+=hue*(rays*.5+.3)*exp(-r*3.3)*power;
   c+=mix(vec3(.62,.55,1.),vec3(1.,.45,.11),bloom)*(exp(-r*6.)+exp(-abs(p.y)*175.)*.6)*(power+.18);
   c+=vec3(1.,.64,.28)*exp(-length((v-vec2(.5,.29))*vec2(6.,34.))*2.)*bloom;
   c+=mix(vec3(.9,.86,1.),vec3(1.,.73,.32),bloom)*exp(-abs(mix(d,t-.04,bloom))*10.)*.65;
   gl_FragColor=vec4(c,1.);
  }`
 }));bg.renderOrder=-3;scene.add(bg);
 function node(geo,mat){const m=new T.Mesh(geo,mat);scene.add(m);return m}
 const hues=[0xff4233,0xff9239,0xffe773,0x66ff93,0x39eaff,0x6685ff,0xad5bff,0xff55c9];
 const basic=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
 const rings=Array.from({length:5},(_,i)=>node(new T.TorusGeometry(1,.008+i*.002,6,80),basic(hues[(i+2)%8])));
 let orb,channels;
 if(!bloom){
  orb=node(new T.IcosahedronGeometry(1.23,3),new T.ShaderMaterial({
   uniforms:{time:{value:0}},
   vertexShader:'varying vec3 p,N;void main(){p=position;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 p,N;uniform float time;void main(){
    vec3 n=normalize(N),s=normalize(p);float e=min(min(abs(s.x),abs(s.y)),abs(abs(s.x)-.36-.51*s.y*s.y));
    vec3 h=.5+.5*cos(4.*n.x+3.*n.y+3.*n.z+time*4.+vec3(0.,2.,4.2));
    float edge=pow(1.-max(0.,n.z),2.);
    vec3 c=h*(.36+.55*abs(n.y))+.4*edge;
    c+=pow(max(0.,dot(n,normalize(vec3(-.6,.65,.72)))),25.)*1.5;
    c=mix(vec3(.05,.04,.19),c,smoothstep(.012,.025,e));
    gl_FragColor=vec4(c,1.);
   }`
  }));orb.position.y=.8;
 }else{
  channels=hues.map((col,i)=>{
    const geometry=new T.PlaneGeometry(1,1,1,52),m=node(geometry,new T.ShaderMaterial({
     uniforms:{clock:{value:0},id:{value:i},tint:{value:new T.Color(col)}},
     vertexShader:`uniform float id,clock;varying vec2 u;
      void main(){u=uv;float a=id*.785398+clock*1.3+uv.y*1.8;
       float k=uv.y*min(1.,clock*2.5+.2);float r=.08+2.7*sin(1.92*k);
       float y=-2.1+k*8.4;
       vec3 p=vec3(cos(a)*r,y,sin(a)*r)+vec3(-sin(a),0.,cos(a))*position.x*(.08+.42*k);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
     fragmentShader:`varying vec2 u;uniform float clock;uniform vec3 tint;
       void main(){float edge=smoothstep(.32,.5,abs(u.x-.5));
        float a=smoothstep(clock*.83-.61,clock*.83-.36,u.y);
        gl_FragColor=vec4(tint+edge*.55,(.59+.27*edge)*a);}`,
     transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending
    }));m.frustumCulled=false;return m
  });
 }
 const obj=new T.Object3D(),n=132;
 const shards=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending}),n);
 shards.frustumCulled=false;scene.add(shards);
 for(let i=0;i<n;i++)shards.setColorAt(i,new T.Color(i%4?hues[i%8]:0xfff9ca));
 return t=>{
   bg.material.uniforms.t.value=t;
   const d=t-1.25;
   if(orb){orb.rotation.set(t*1.5,t*2.9,.4);orb.material.uniforms.time.value=t;orb.visible=d<0;orb.scale.setScalar((.68+.45*ease(t))*Math.max(.01,1-ease((d+.18)/.18)))}
   if(channels)for(const m of channels)m.material.uniforms.clock.value=t;
   rings.forEach((m,i)=>{
    if(bloom){
     const z=(t*.92+i/5)%1;m.position.y=-2.08;m.scale.setScalar(.16+z*2.85);
     m.rotation.x=1.53;m.material.opacity=(1-z)**2;m.material.color.set(0xffb64e);
    }else{
     m.position.y=.8;m.rotation.set(.35+i*.46+t*1.08,i*.78+t*.6,i*.45);
     m.scale.setScalar(1.4+i*.24+ease(d/.7)*5);m.material.opacity=.68*cl(1-d*2.4)
    }
   });
   for(let i=0;i<n;i++){
    const f=(i*.6180339)%1,h=(i*.3283)%1,a=i*2.4;
    const age=bloom?t*.63-h*.45:d*.8+.13-f*.16;
    const life=cl(age),r=(bloom?.1:1)+ease(life)*(2+4*f);
    obj.position.set(cos(a)*r,(bloom?-2.1: .8)+sin(a)*r+(bloom?life*13:0)-life*life*5,4*sin(i*74)*life);
    obj.rotation.set(i+t*3,i*.3+t*6,a);obj.scale.set(.017+.035*f,.06+.09*h,.014).multiplyScalar(age>0?1-life:0);
    if(bloom && i%3===0){
      const drift=(t*.37+f)%1;
      obj.position.set(cos(a)*2.9+.18*sin(t*3+a),5.9-11.8*drift,1+sin(a)*2);
      obj.scale.set(.033,.083,.012).multiplyScalar(.6+h);
    }
    obj.updateMatrix();shards.setMatrixAt(i,obj.matrix)
   }shards.instanceMatrix.needsUpdate=true
 }
};
HLSpecial.assets=k=>k==='red-intro-ball'||k==='rewind-intro'?HLImpact.assets(k):['pack:prism.jpg'];
;
// HOOP LIFE - eight gold intros. Authored action from gold-four/four.js and courtside/shots.js.
(() => {
"use strict";
const files={pas:'assist',def:'block',reb:'rebound',iq:'read',drive:'cross',dunk:'sky',shot:'corner',layup:'bank'};
const art=id=>'img/reach/'+files[id]+'.webp';
window.HLGold = function ({T,scene,camera,key,duration,assets,helpers}) {
const id=key.split('-')[1], ids=['pas','def','reb','iq'], index=ids.indexOf(id);
const picture=({drive:'drive',shot:'corner',dunk:'sky',layup:'bank'})[id]||id;
const W=720,H=1280, pics={arena:assets['pack:arena.webp']};
pics[picture]=assets[art(id)];
const focal=6100;
camera.fov=2*Math.atan(H/(2*focal))*180/Math.PI;
camera.position.set(0,0,0);camera.rotation.set(0,0,0);camera.updateProjectionMatrix();
// Logical pixel coordinates live on a family of planes in the perspective frustum.
function place(obj,x,y,d){
 obj.position.set((x-W/2)*d/focal,(H/2-y)*d/focal,-d);
}
function layer(order,d){
 const canvas=document.createElement('canvas');canvas.width=540;canvas.height=960;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.scale(.75,.75);
 const map=new T.CanvasTexture(canvas);
 map.generateMipmaps=false;map.minFilter=T.LinearFilter;
 const mesh=new T.Mesh(new T.PlaneGeometry(W*d/focal,H*d/focal),
  new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,depthTest:false,toneMapped:false}));
 mesh.position.z=-d;mesh.renderOrder=order;scene.add(mesh);
 return {ctx,map};
}
const back=layer(0,165),over=layer(6,10);
let g=back.ctx;
const orb=helpers.ball(.82);
orb.material.transparent=true;orb.material.depthWrite=false;orb.material.depthTest=false;
orb.renderOrder=3;scene.add(orb);
function ball(x,y,r,spin){
 // A fixed-radius mesh approaches or recedes according to the authored shot.
 // For the overhead view's final descent we scale only beyond the far plane.
 const dist=Math.min(145,.82*focal/r);
 orb.visible=true;place(orb,x,y,dist);orb.scale.setScalar(r*dist/(.82*focal));
 orb.rotation.set(-spin*6.4-.7,spin*2.1+.55,-.61,'ZXY');
 g=over.ctx;
}
const {sin,cos,pow,sqrt,max,min,abs,exp,PI}=Math,cl=x=>min(1,max(0,x)),ease=x=>1-(1-cl(x))**3;
let seed=813,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const sparks=Array.from({length:420},()=>[rnd()*PI*2,rnd(),rnd(),rnd(),rnd()]);
function glow(x,y,r,col,sy=1){g.save();g.translate(x,y);g.scale(1,sy);let grad=g.createRadialGradient(0,0,0,0,0,r);grad.addColorStop(0,col);grad.addColorStop(1,'transparent');g.fillStyle=grad;g.fillRect(-r,-r,r*2,r*2);g.restore()}
function line(x,y,u,v,w,col){g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
const TAU=2*PI;
function ellipse(x,y,rx,ry,col,w=0,start=0,end=TAU){
 g.beginPath();g.ellipse(x,y,rx,ry,0,start,end);if(w){g.lineWidth=w;g.strokeStyle=col;g.stroke()}else{g.fillStyle=col;g.fill()}}
function grad(x,y,u,v,...colors){let a=g.createLinearGradient(x,y,u,v);colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a}
function box(x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)}
function mix(a,b,u){return a+(b-a)*u}
function streaks(t,x,y,col,power=1){
 if(power<=0)return;g.save();g.globalCompositeOperation='lighter';
 for(let [a,b,d,f,h] of sparks.slice(0,115)){
 let r=110+((b+t*(1.1+f))%1)*790,L=r*(.07+h*.24);
 g.globalAlpha=power*(.12+d*.52)*cl((r-125)/170);
 line(x+r*cos(a),y+r*sin(a),x+(r+L)*cos(a),y+(r+L)*sin(a),.7+3*h,f>.67?'#ffe3b0':col)}
 g.restore()}
function burst(t,x,y,color){
 if(t<0||t>.95)return;g.save();g.globalCompositeOperation='lighter';
 g.globalAlpha=exp(-9*t);glow(x,y,640,color,.28);glow(x,y,500,'#ffefde',.045);
 ellipse(x,y,16+670*ease(t*1.9),9+250*ease(t*1.9),color,16);
 for(let [a,b,d,f,h] of sparks.slice(0,162)){
 let r=(100+1150*b)*ease(t*1.2),px=x+cos(a)*r,py=y+sin(a)*r*.69+460*t*t,L=(1-t)*d*44;
 g.globalAlpha=cl(1-1.14*t)*f;
 line(px,py,px+cos(a)*L,py+sin(a)*L,1+4*h,b<.65?color:'#fff8c4')}
 g.restore()}
function floor(top,t){
 if(top){box(0,0,W,H,grad(0,0,660,0,'#3a1b12','#cf874a','#f5ba71','#572716'))}
 else{g.drawImage(pics.arena,0,-450,W,992);box(0,475,W,805,grad(0,475,0,1280,'#200f13','#a45b2d','#512820','#170f18'))}
 if(!top){
 for(let i=0;i<30;i++){let x=i*26;glow(x,458,16,i%4?'#ffffff44':'#ff842a99',.2)}
 box(0,464,W,12,'#050709');box(0,463,W,2,'#fff3ce')
}
let z=top?0:475;
 for(let i=0;i<120;i++){
 let y=top?i*12:475+i*i*.06;
 line(0,y,720,y,1.5,'#13041966');
 let v=sparks[i];box(0,y,720,top?12:.11*i,'rgba(255,193,91,'+v[2]*.12+')');
 for(let j=0;j<4;j++){let x=(v[3]*370+j*211)%720;line(x,y,x,y+(top?12:.11*i),1,'#250d0f70')}}
 if(top){
 box(91,0,538,970,'#0a243bdb');g.strokeStyle='#efe3c9';g.lineWidth=7;g.strokeRect(91,-15,538,985);
 ellipse(360,306,211,211,'#f9dfbb',6,0,PI);ellipse(360,968,192,192,'#f9dfbb',6,0,PI);
 box(0,0,W,H,grad(0,0,0,H,'#030915bf','#0615270a','#040712cf'))}
 else{
 for(let i=0;i<8;i++){let x=i*130-90;line(360+(x-360)*.1,z,x,1280,2,'#ffc27244')}
 line(0,946,720,820,14,'#f8e4b8bb');line(0,970,720,844,6,'#df3425');
 glow(140,770,84,'#fff7bb66',4);glow(615,742,87,'#ffd99580',4)}
}
function board(x,y,r,side){
 g.save();g.translate(x,y);g.transform(1,side?-.19:0,side?-.14:0,1,0,0);
 let off=side?1.12*r:0;g.translate(off,0);
 const w=side?2.55*r:3.8*r,h=r*2.24;
 box(-w/2,-h-2,w,h,grad(-w/2,-h,w/2,0,'#85c9fe33','#131e30ad','#97ddff30'));
 g.lineJoin='round';for(let [ww,col] of [[23,'#141925'],[12,'#9caac2'],[5,'#fff']]){
 g.lineWidth=ww;g.strokeStyle=col;g.strokeRect(-w/2,-h-2,w,h)}
 g.strokeStyle='#fcf8e6';g.lineWidth=9;g.strokeRect(-w*.176,-r*1.16,w*.352,r*.93);
 box(-w/2-8,-16,w+16,26,'#101d33');box(-w/2,-17,w,4,'#5597c9');
 for(let j of [-1,1])for(let k of [0,1])ellipse(j*(w/2-19),-23-k*(h-45),4,4,'#c8dffc');
 g.restore();line(x+off,y-28,x,y-3,r*.19,'#762817');line(x+off,y-36,x,y-10,r*.055,'#fb6c23')}
// The two halves are separate so hands, the passing ball and rim interleave.
// Each net strand is a dynamic ribbon joining staggered diamond knots.
function rimHalf(front){
 const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
  depthTest:false,side:T.DoubleSide,toneMapped:false});
 const tube=new T.TorusGeometry(1,.052,12,72,PI);
 const normals=tube.attributes.normal,colors=[];
 for(let i=0;i<normals.count;i++){
  const h=normals.getZ(i),c=new T.Color(h>.86?0xffdb92:h>.34?0xff862b:h>-.36?0xe33d0e:0x791909);
  colors.push(c.r,c.g,c.b);
 }
 tube.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const rim=new T.Mesh(tube,material);
 const netGeo=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(12*7*2*6*3),3);
 positions.setUsage(T.DynamicDrawUsage);netGeo.setAttribute('position',positions);
 const net=new T.Mesh(netGeo,new T.MeshBasicMaterial({color:front?0xf5f5e9:0x91abc5,
  side:T.DoubleSide,transparent:true,depthWrite:false,depthTest:false,toneMapped:false}));
 net.frustumCulled=false;scene.add(net,rim);
 return {rim,net,positions,front};
}
const halves=[rimHalf(false),rimHalf(true)];
function hoop(x,y,r,tilt,front,drop,miss,overhead=false){
 const {rim,net,positions}=halves[+front];
 rim.visible=net.visible=true;
 const depth=61,scale=r*depth/focal,order=front&&g===over.ctx?4:1;
 rim.renderOrder=order+1;net.renderOrder=order;
 place(rim,x,y,depth);rim.scale.setScalar(scale);
 rim.rotation.set(-Math.acos(tilt),0,front?PI:0,'XYZ');
 const d=max(0,drop),v=drop<0||miss?0:sin(min(PI,d*8))*exp(-1.7*d),swing=drop<0||miss?0:sin(16*d)*exp(-4*d);
 const count=12,shift=front?0:PI;
 function point(j,k){
  const a=shift+PI*j/count,prog=k/7,rad=overhead?r-k*15:r*(1-.36*sin(prog*1.96)+.17*v*prog);
  const z=depth-(overhead?-k*.15:sin(a)*rad*sqrt(1-tilt*tilt)*depth/focal);
  return [x+cos(a)*rad+swing*prog*33,y+sin(a)*rad*tilt+(overhead?-k*4:prog*r*(1.13+.27*v)),z];
 }
 let n=0;
 function vertex(p,dx,dy){
  let z=p[2];positions.setXYZ(n++,(p[0]+dx-W/2)*z/focal,(H/2-p[1]-dy)*z/focal,-z);
 }
 for(let k=0;k<(overhead?6:7);k++)for(let j=0;j<count;j++){
  const a=point(j+(k%2)*.5,k);
  for(const f of [-.5,.5]){
   const b=point(j+(k%2)*.5+f,k+1);
   const dx=b[0]-a[0],dy=b[1]-a[1],w=(front?1.75:1.3)/Math.max(.01,Math.hypot(dx,dy)),u=dy*w,l=-dx*w;
   vertex(a,u,l);vertex(a,-u,-l);vertex(b,u,l);vertex(b,u,l);vertex(a,-u,-l);vertex(b,-u,-l);
  }
 }
 net.geometry.setDrawRange(0,n);positions.needsUpdate=true;
}
function tipHand(t,x,y,mirror){
 if(t<-.24||t>.36)return;
 const f=t<0?ease(1+t/.24):1-ease(t/.36);
 g.save();g.translate(x,y+(1-f)*370);g.scale(mirror?-1:1,1);
 g.rotate(-.14+.4*f);
 const skin=grad(-120,0,35,0,'#291523','#994c35','#ef9661','#ffdaa1');
 g.shadowColor='#ef9434';g.shadowBlur=16;
 g.beginPath();g.moveTo(-165,453);g.lineTo(-61,103);g.quadraticCurveTo(-87,59,-55,15);
 g.lineTo(-34,3);g.lineTo(18,9);g.quadraticCurveTo(60,52,7,112);g.lineTo(-33,470);
 g.fillStyle=skin;g.fill();g.shadowBlur=0;
 g.lineCap='round';
 for(let [a,b,l,h] of [[-53,40,-99,-10],[-42,15,-65,-43],[-20,11,-32,-61],[0,16,2,-66],[19,26,32,-44]]){
 line(a,b,l,h,18,'#8d432d');line(a+2,b,l+3,h,12,'#ec9564');line(a+5,b,l+6,h,3,'#ffe0ab')}
 line(-73,125,7,151,33,'#12213a');line(-73,113,7,139,5,'#ffe070');g.restore()
}

function topView(t,miss,tip){
 floor(true,t);let x=360,y=565,r=189;
 box(0,253,720,21,'#c2e8ff9c');box(0,274,720,28,'#0f1a29');
 box(304,276,112,105,'#872910');box(314,276,92,93,'#ff5a14');
 hoop(x,y,r,1,false,-1,true,true);hoop(x,y,r,1,true,-1,true,true);
 let u=cl(t/.79),d=max(0,t-.79),X=360+sin(u*PI)*110+(miss?152*u:0),Y=1250-685*ease(u),R=213-114*u;
 if(tip&&t>=.79){
 let v=min(d,.45),s=cl((d-.45)/.63);
 X=mix(512+v*225,360,s);Y=mix(565+650*v*v-285*v,565,s)-380*s*(1-s);R+=v*53-24*s+62*sin(s*PI);
 tipHand(d-.45,665,697,true);burst(d-.45,612,589,'#ffc321');
 if(d>=1.08){d-=1.08;miss=false;R=99*(1-.85*ease(d*1.9));Y+=240*d*d}
}else if(miss){X+=d*660;Y+=680*d**2-320*d;R+=58*d}
 else{R*=1-.85*ease(d*1.9);Y+=240*d*d}
 if(d<.53||miss){glow(X+30,Y+46,R*1.3,'#0009');ball(X,Y,R,t*.7)}
 if(!miss)burst(t-.79-(tip?1.08:0),x,y,'#ffac1a')}
function shot(kind,t,ending){
 const side=kind==='bank',top=kind==='sky',T=top?.79:side?1.03:1.24;
 const miss=ending!==0,tip=ending===2,dt=t-T,save=tip&&dt>.45;
 if(top){
 topView(t,miss,tip);return}
 g.drawImage(pics.arena,0,0,W,H);
 const u=cl(t/T),x=side?303:360,y=side?600:652,r=(side?147:98)+(side?20:59)*ease(u),tilt=side?.27:.18,off=miss?-.77*r:0;
 board(x,y,r,side);hoop(x,y,r,tilt,false,dt-(tip?1.08:0),miss&&!save);
 let X,Y,R;
 if(side){
 let s=cl(t/.54);X=mix(-170,x+130,s);Y=mix(1000,y-164,s)-310*4*s*(1-s);R=mix(141,76,s);
 if(t>.54){s=cl((t-.54)/(T-.54));X=mix(x+130,x+off,s);Y=y-164+164*s*s;R=76+9*s}
 burst(t-.54,x+130,y-165,'#f5631d')
 }else{X=mix(850,x+off,u);Y=mix(1080,y,u)-705*4*u*(1-u);R=mix(152,82,ease(u))}
 let after=dt;
 if(miss&&dt>=0){
 let v=min(.45,dt);X=x+off-337*v;Y=y-610*v+1130*v*v;
 if(tip)tipHand(dt-.45,x-.77*r-152,y+61,false);if(save){let s=cl((dt-.45)/.63);X=mix(X,x,s);Y=mix(Y,y,s)-167*4*s*(1-s);after=dt-1.08;burst(dt-.45,125,y-40,'#ffed91')}
 else if(dt>.45){X-=420*(dt-.45);Y+=610*(dt-.45)+950*(dt-.45)**2}
 }
 if((!miss||save)&&after>=0){X=x+18*after;Y=y+690*after+540*after**2;R=82+9*after;burst(after,x,y,side?'#ff692b':'#52bbff')}
 if(Y<1420&&X>-130){glow(X,Y,R*1.5,side?'#ff5d112e':'#5588ee42');ball(X,Y,R,t*1.55)}
 if(t>.62||Y>y-140){hoop(x,y,r,tilt,true,after,miss&&!save)}
 else hoop(x,y,r,tilt,true,-1,true)
}
function blade(t,C){
 if(t<0||t>.23)return;g.save();g.translate(0,1480-t*8320);g.rotate(-.27);
 box(-100,0,1000,240,grad(0,0,0,240,'transparent',C+'7f',C));box(-100,240,1000,10,'#fffde5');g.restore()}
function slam(t,gold){
 let C=gold?'#ffc036':'#fc2512',T=gold?.36:.50,u=cl(t/T),d=max(0,t-T);
 floor(false,t);
 let x=gold?30+689*t:393-60*u,rad=gold?121:174,y=884-rad-970*(1-u*u)-d*1870+2150*d*d;
 box(0,0,W,H,grad(0,0,0,1280,'#07132133','transparent','#04061297'));
 glow(x,885,rad*1.4,'#010008',.14);glow(x,999,rad,C+'66',.98);
 if(t>=T){g.save();g.globalCompositeOperation='lighter';for(let j=0;j<3;j++){let k=d-j*.055;if(k>0){g.globalAlpha=exp(-4*k);ellipse(x,882,70+1220*k,14+275*k,C,11)}}g.restore()}
 streaks(t,x,884,C,cl(d*15)*exp(-d*4));burst(t-T,x,868,C);
 if(y+rad>0){glow(x,y,rad*1.7,C+'71');ball(x,y,rad,t*1.7)}
}
function plate(id,t,C){
 g.drawImage(pics[id],0,0,W,H);
 box(0,0,W,H,grad(0,0,0,H,'#02051044','transparent','transparent','#030713c2'));
 g.save();g.globalCompositeOperation='lighter';for(let [a,b,d,f,h] of sparks.slice(0,98)){
 let X=b*W,Y=H-((f+t*(.06+.18*h))%1)*H;
 if(X<100||X>620||Y>880){g.globalAlpha=.25+d*.63;line(X,Y,X+h*10,Y-f*20,1+3*d,C)}}
 g.restore()
}
function shine(t,C,x,y){
 g.save();g.globalCompositeOperation='lighter';
 for(const [a,b,d,f,h] of sparks.slice(0,140)){
 let X=b*720+45*sin(4*t+a),Y=1280-((h+t*(.09+.24*d))%1)*1280;
 if(X>135&&X<585&&Y<700)continue;
 g.globalAlpha=.3+.5*f;
 line(X,Y,X+d*6,Y-h*25,1.1+2*f,d>.75?'#ffcd70':C)
 }
 let h=exp(-14*t);g.globalAlpha=h;glow(x,y,730,C,.19);glow(x,y,450,'#fffede',.045);g.restore()
}
function cut(t,C,ang){
 if(t<0||t>.20)return;
 g.save();g.translate(360,640);g.rotate(ang);let x=-1070+2100*t/.2;
 box(x-260,-1200,260,2400,grad(x-260,0,x,0,'transparent',C+'a9',C));box(x,-1200,9,2400,'#fff8cd');g.restore()
}
function pass(t){
 let s=cl(t/.52),x=-155+1270*s,y=752-434*s+168*s*s,r=81+124*s;
 g.drawImage(pics.arena,0,-280,720,1560);box(0,0,W,H,'#02162957');
 g.save();g.globalCompositeOperation='lighter';
 for(let [a,b,d,f,h] of sparks.slice(0,132)){
 let X=((b+2*t)%1)*1350-260,Y=d*1280,dx=110*f+12;
 g.globalAlpha=h*.61;line(X,Y,X+dx,Y-dx*.22,1+f*2,a<3?'#ffb34c':'#57deff')
 }
 for(let j=0;j<30;j++){
 let v=(j-15)*5;g.globalAlpha=.12+.45*(1-abs(v/75));
 line(x-430,y+80+v*.44,x-32,y+v,1+4*sin(j)**2,j%3?'#1aacca':'#ffffe1')}
 glow(x,y,r*1.7,'#58edea',.8);g.restore();ball(x,y,r,t*2.3)
}
function block(t){
 let s=cl(t/.43),x=640-497*s,y=1190-1570*s+548*s*s;
 g.drawImage(pics.arena,0,0,W,H);
 box(0,0,720,1280,grad(0,0,0,1280,'#63071070','transparent','#43020e85'));
 board(196,552,122,false);hoop(196,552,122,.19,false,-1,true);hoop(196,552,122,.19,true,-1,true);
 streaks(t,140,185,'#ff3922',s*.66);glow(x,y,211,'#ff523159');ball(x,y,160-63*s,t*1.4)
}
function rebound(t){
 g.drawImage(pics.arena,0,0,720,1280);
 let d=t-.26667,q=cl(t/.26667),x=629-135*q+max(0,d)*-363,y=43+441*q*q+max(0,d)*(-1230+3910*d);
 let z=cl(d*3),r=99+85*z,X=360+max(0,sin(75*d))*exp(-16*max(0,d))*4,Y=548;
 board(X,Y,175,false);hoop(X,Y,175,.22,false,-1,true);
 ball(x,y,r,1.3*t);hoop(X,Y,175,.22,true,-1,true);
 burst(d,499,516,'#ffbc37');streaks(t,x,y,'#ffb531',z*.55)
}
function tactics(t){
 const v=ease(t/.66);
 box(0,0,W,H,grad(0,0,720,1280,'#070c1e','#0f3042','#080d18'));
 g.save();g.translate(360,655);g.scale(.92+.08*v,.92+.08*v);
 for(let i=-660;i<=660;i+=50){line(-450,i,450,i,1,'#b3ecff20');line(i,-700,i,700,1,'#b3ecff20')}
 g.strokeStyle='#7bc6e1';g.lineWidth=4;g.strokeRect(-333,-476,666,940);g.strokeRect(-129,-475,258,279);
 line(-333,174,333,174,3,'#7bc6e1');ellipse(0,174,79,79,'#7bc6e1',3);
 ellipse(0,-196,98,98,'#7bc6e1',4);ellipse(0,-398,284,284,'#7bc6e1',4,0,PI);
 line(-63,-424,63,-424,9,'white');ellipse(0,-399,21,21,'#ff9938',6);
 const players=[[-133,77],[-262,-354],[46,-176],[236,-80-252*v],[-169,-152]];
 const defenders=[[-122,1-56*v],[-219,-320],[52,-249],[188-106*v,-130],[-131,-183]];
 for(let [x,y] of defenders){line(x-14,y-14,x+14,y+14,7,'#ff6758');line(x+14,y-14,x-14,y+14,7,'#ff6758')}
 for(let [x,y] of players){ellipse(x,y,17,17,'#aae6ff',5)}
 let [a,b]=players[0],[x,y]=players[3],m=ease((t-.15)/.52);
 g.setLineDash([15,12]);line(a,b,mix(a,x,m),mix(b,y,m),5,'#fff493');g.setLineDash([]);
 glow(x,y,112,'#ffbf397d');ellipse(x,y,24+18*m,24+18*m,'#ffd558',4);
 g.restore();
 ball(360+(.92+.08*v)*mix(a,x,m),655+(.92+.08*v)*mix(b,y,m),13,t)
}
const keys=[.43,.43,.63,.63],pal=['#3fcfeb','#ff4321','#ffd14e','#81d9ff'];
function paint(k,t){
 const T=keys[k],C=pal[k];
 if(t<T)[pass,block,rebound,tactics][k](t);
 else{
 g.drawImage(pics[ids[k]],0,0,W,H);
 box(0,0,W,H,grad(0,0,0,H,'#0306160a','transparent','transparent','#040817bb'));
 shine(t-T,C,[660,97,311,370][k],[315,180,616,420][k]);
 if(k===3){g.save();g.globalCompositeOperation='lighter';glow(460,419,550,'#ffb00e66',.018);g.restore()}
 }
 if(k!==1)cut(t-T+.098,C,[-.19,.4,-1.24,.4][k]);else burst(t-T,86,182,C);
}

return function draw(t){
 t=max(0,min(duration-1/30,t));
 orb.visible=false;
 for(const {rim,net} of halves)rim.visible=net.visible=false;
 for(const {ctx} of [back,over]){ctx.save();ctx.clearRect(0,0,W,H)}
 g=back.ctx;
 if(index>=0)paint(index,t);
 else{
  const drive=id==='drive',cutTime=drive?.66:.45,C=drive?'#ffd162':'#ffdc86';
  box(0,0,W,H,'#070913');
  if(drive&&t<cutTime)slam(t,true);
  else if(!drive&&t>=cutTime)shot(picture,({shot:1.24,layup:1.03,dunk:.79})[id]+t-1.1,0);
  else plate(picture,t,C);
  if(t<cutTime+.15)blade(t-cutTime+.07,C);
 }
 for(const {ctx,map} of [back,over]){ctx.restore();map.needsUpdate=true}
};
};
window.HLGold.assets=key=>['pack:arena.webp',art(key.split('-')[1])];
})();
;
// HOOP LIFE - 8 plays x 3 outcomes. Original choreography from courtside/shots.js
// and reach-five/actions.js. No decoded frames or wall-clock state.
(() => {
"use strict";
window.HLReach = function ({T,scene,camera,key,duration,assets,helpers}) {
const [kind,ending] = key.split('-'), outcome = ['in','out','tip'].indexOf(ending);
const W=720,H=1280, pics={arena:assets['pack:arena.webp']};
const focal=6100;
camera.fov=2*Math.atan(H/(2*focal))*180/Math.PI;
camera.position.set(0,0,0);camera.rotation.set(0,0,0);camera.updateProjectionMatrix();
// Logical pixel coordinates live on a family of planes in the perspective frustum.
function place(obj,x,y,d){
 obj.position.set((x-W/2)*d/focal,(H/2-y)*d/focal,-d);
}
function layer(order,d){
 const canvas=document.createElement('canvas');canvas.width=540;canvas.height=960;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.scale(.75,.75);
 const map=new T.CanvasTexture(canvas);
 map.generateMipmaps=false;map.minFilter=T.LinearFilter;
 const mesh=new T.Mesh(new T.PlaneGeometry(W*d/focal,H*d/focal),
  new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,depthTest:false,toneMapped:false}));
 mesh.position.z=-d;mesh.renderOrder=order;scene.add(mesh);
 return {ctx,map};
}
const back=layer(0,165),over=layer(6,10);
let g=back.ctx;
const orb=helpers.ball(.82);
orb.material.transparent=true;orb.material.depthWrite=false;orb.material.depthTest=false;
orb.renderOrder=3;scene.add(orb);
function ball(x,y,r,spin){
 // A fixed-radius mesh approaches or recedes according to the authored shot.
 // For the overhead view's final descent we scale only beyond the far plane.
 const dist=Math.min(145,.82*focal/r);
 orb.visible=true;place(orb,x,y,dist);orb.scale.setScalar(r*dist/(.82*focal));
 orb.rotation.set(-spin*6.4-.7,spin*2.1+.55,-.61,'ZXY');
 g=over.ctx;
}
const {sin,cos,pow,sqrt,max,min,abs,exp,PI}=Math,cl=x=>min(1,max(0,x)),ease=x=>1-(1-cl(x))**3;
let seed=813,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const sparks=Array.from({length:420},()=>[rnd()*PI*2,rnd(),rnd(),rnd(),rnd()]);
function glow(x,y,r,col,sy=1){g.save();g.translate(x,y);g.scale(1,sy);let grad=g.createRadialGradient(0,0,0,0,0,r);grad.addColorStop(0,col);grad.addColorStop(1,'transparent');g.fillStyle=grad;g.fillRect(-r,-r,r*2,r*2);g.restore()}
function line(x,y,u,v,w,col){g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
const TAU=2*PI;
function ellipse(x,y,rx,ry,col,w=0,start=0,end=TAU){
 g.beginPath();g.ellipse(x,y,rx,ry,0,start,end);if(w){g.lineWidth=w;g.strokeStyle=col;g.stroke()}else{g.fillStyle=col;g.fill()}}
function grad(x,y,u,v,...colors){let a=g.createLinearGradient(x,y,u,v);colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a}
function box(x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)}
function mix(a,b,u){return a+(b-a)*u}
function streaks(t,x,y,col,power=1){
 if(power<=0)return;g.save();g.globalCompositeOperation='lighter';
 for(let [a,b,d,f,h] of sparks.slice(0,115)){
 let r=110+((b+t*(1.1+f))%1)*790,L=r*(.07+h*.24);
 g.globalAlpha=power*(.12+d*.52)*cl((r-125)/170);
 line(x+r*cos(a),y+r*sin(a),x+(r+L)*cos(a),y+(r+L)*sin(a),.7+3*h,f>.67?'#ffe3b0':col)}
 g.restore()}
function burst(t,x,y,color){
 if(t<0||t>.95)return;g.save();g.globalCompositeOperation='lighter';
 g.globalAlpha=exp(-9*t);glow(x,y,640,color,.28);glow(x,y,500,'#ffefde',.045);
 ellipse(x,y,16+670*ease(t*1.9),9+250*ease(t*1.9),color,16);
 for(let [a,b,d,f,h] of sparks.slice(0,162)){
 let r=(100+1150*b)*ease(t*1.2),px=x+cos(a)*r,py=y+sin(a)*r*.69+460*t*t,L=(1-t)*d*44;
 g.globalAlpha=cl(1-1.14*t)*f;
 line(px,py,px+cos(a)*L,py+sin(a)*L,1+4*h,b<.65?color:'#fff8c4')}
 g.restore()}
function floor(top,t){
 if(top){box(0,0,W,H,grad(0,0,660,0,'#3a1b12','#cf874a','#f5ba71','#572716'))}
 else{g.drawImage(pics.arena,0,-450,W,992);box(0,475,W,805,grad(0,475,0,1280,'#200f13','#a45b2d','#512820','#170f18'))}
 if(!top){
 for(let i=0;i<30;i++){let x=i*26;glow(x,458,16,i%4?'#ffffff44':'#ff842a99',.2)}
 box(0,464,W,12,'#050709');box(0,463,W,2,'#fff3ce')
}
let z=top?0:475;
 for(let i=0;i<120;i++){
 let y=top?i*12:475+i*i*.06;
 line(0,y,720,y,1.5,'#13041966');
 let v=sparks[i];box(0,y,720,top?12:.11*i,'rgba(255,193,91,'+v[2]*.12+')');
 for(let j=0;j<4;j++){let x=(v[3]*370+j*211)%720;line(x,y,x,y+(top?12:.11*i),1,'#250d0f70')}}
 if(top){
 box(91,0,538,970,'#0a243bdb');g.strokeStyle='#efe3c9';g.lineWidth=7;g.strokeRect(91,-15,538,985);
 ellipse(360,306,211,211,'#f9dfbb',6,0,PI);ellipse(360,968,192,192,'#f9dfbb',6,0,PI);
 box(0,0,W,H,grad(0,0,0,H,'#030915bf','#0615270a','#040712cf'))}
 else{
 for(let i=0;i<8;i++){let x=i*130-90;line(360+(x-360)*.1,z,x,1280,2,'#ffc27244')}
 line(0,946,720,820,14,'#f8e4b8bb');line(0,970,720,844,6,'#df3425');
 glow(140,770,84,'#fff7bb66',4);glow(615,742,87,'#ffd99580',4)}
}
function board(x,y,r,side){
 g.save();g.translate(x,y);g.transform(1,side?-.19:0,side?-.14:0,1,0,0);
 let off=side?1.12*r:0;g.translate(off,0);
 const w=side?2.55*r:3.8*r,h=r*2.24;
 box(-w/2,-h-2,w,h,grad(-w/2,-h,w/2,0,'#85c9fe33','#131e30ad','#97ddff30'));
 g.lineJoin='round';for(let [ww,col] of [[23,'#141925'],[12,'#9caac2'],[5,'#fff']]){
 g.lineWidth=ww;g.strokeStyle=col;g.strokeRect(-w/2,-h-2,w,h)}
 g.strokeStyle='#fcf8e6';g.lineWidth=9;g.strokeRect(-w*.176,-r*1.16,w*.352,r*.93);
 box(-w/2-8,-16,w+16,26,'#101d33');box(-w/2,-17,w,4,'#5597c9');
 for(let j of [-1,1])for(let k of [0,1])ellipse(j*(w/2-19),-23-k*(h-45),4,4,'#c8dffc');
 g.restore();line(x+off,y-28,x,y-3,r*.19,'#762817');line(x+off,y-36,x,y-10,r*.055,'#fb6c23')}
// The two halves are separate so hands, the passing ball and rim interleave.
// Each net strand is a dynamic ribbon joining staggered diamond knots.
function rimHalf(front){
 const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
  depthTest:false,side:T.DoubleSide,toneMapped:false});
 const tube=new T.TorusGeometry(1,.052,12,72,PI);
 const normals=tube.attributes.normal,colors=[];
 for(let i=0;i<normals.count;i++){
  const h=normals.getZ(i),c=new T.Color(h>.86?0xffdb92:h>.34?0xff862b:h>-.36?0xe33d0e:0x791909);
  colors.push(c.r,c.g,c.b);
 }
 tube.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const rim=new T.Mesh(tube,material);
 const netGeo=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(12*7*2*6*3),3);
 positions.setUsage(T.DynamicDrawUsage);netGeo.setAttribute('position',positions);
 const net=new T.Mesh(netGeo,new T.MeshBasicMaterial({color:front?0xf5f5e9:0x91abc5,
  side:T.DoubleSide,transparent:true,depthWrite:false,depthTest:false,toneMapped:false}));
 net.frustumCulled=false;scene.add(net,rim);
 return {rim,net,positions,front};
}
const halves=[rimHalf(false),rimHalf(true)];
function hoop(x,y,r,tilt,front,drop,miss,overhead=false){
 const {rim,net,positions}=halves[+front];
 rim.visible=net.visible=true;
 const depth=61,scale=r*depth/focal,order=front&&g===over.ctx?4:1;
 rim.renderOrder=order+1;net.renderOrder=order;
 place(rim,x,y,depth);rim.scale.setScalar(scale);
 rim.rotation.set(-Math.acos(tilt),0,front?PI:0,'XYZ');
 const d=max(0,drop),v=drop<0||miss?0:sin(min(PI,d*8))*exp(-1.7*d),swing=drop<0||miss?0:sin(16*d)*exp(-4*d);
 const count=12,shift=front?0:PI;
 function point(j,k){
  const a=shift+PI*j/count,prog=k/7,rad=overhead?r-k*15:r*(1-.36*sin(prog*1.96)+.17*v*prog);
  const z=depth-(overhead?-k*.15:sin(a)*rad*sqrt(1-tilt*tilt)*depth/focal);
  return [x+cos(a)*rad+swing*prog*33,y+sin(a)*rad*tilt+(overhead?-k*4:prog*r*(1.13+.27*v)),z];
 }
 let n=0;
 function vertex(p,dx,dy){
  let z=p[2];positions.setXYZ(n++,(p[0]+dx-W/2)*z/focal,(H/2-p[1]-dy)*z/focal,-z);
 }
 for(let k=0;k<(overhead?6:7);k++)for(let j=0;j<count;j++){
  const a=point(j+(k%2)*.5,k);
  for(const f of [-.5,.5]){
   const b=point(j+(k%2)*.5+f,k+1);
   const dx=b[0]-a[0],dy=b[1]-a[1],w=(front?1.75:1.3)/Math.max(.01,Math.hypot(dx,dy)),u=dy*w,l=-dx*w;
   vertex(a,u,l);vertex(a,-u,-l);vertex(b,u,l);vertex(b,u,l);vertex(a,-u,-l);vertex(b,-u,-l);
  }
 }
 net.geometry.setDrawRange(0,n);positions.needsUpdate=true;
}
function tipHand(t,x,y,mirror){
 if(t<-.24||t>.36)return;
 const f=t<0?ease(1+t/.24):1-ease(t/.36);
 g.save();g.translate(x,y+(1-f)*370);g.scale(mirror?-1:1,1);
 g.rotate(-.14+.4*f);
 const skin=grad(-120,0,35,0,'#291523','#994c35','#ef9661','#ffdaa1');
 g.shadowColor='#ef9434';g.shadowBlur=16;
 g.beginPath();g.moveTo(-165,453);g.lineTo(-61,103);g.quadraticCurveTo(-87,59,-55,15);
 g.lineTo(-34,3);g.lineTo(18,9);g.quadraticCurveTo(60,52,7,112);g.lineTo(-33,470);
 g.fillStyle=skin;g.fill();g.shadowBlur=0;
 g.lineCap='round';
 for(let [a,b,l,h] of [[-53,40,-99,-10],[-42,15,-65,-43],[-20,11,-32,-61],[0,16,2,-66],[19,26,32,-44]]){
 line(a,b,l,h,18,'#8d432d');line(a+2,b,l+3,h,12,'#ec9564');line(a+5,b,l+6,h,3,'#ffe0ab')}
 line(-73,125,7,151,33,'#12213a');line(-73,113,7,139,5,'#ffe070');g.restore()
}

function topView(t,miss,tip){
 floor(true,t);let x=360,y=565,r=189;
 box(0,253,720,21,'#c2e8ff9c');box(0,274,720,28,'#0f1a29');
 box(304,276,112,105,'#872910');box(314,276,92,93,'#ff5a14');
 hoop(x,y,r,1,false,-1,true,true);hoop(x,y,r,1,true,-1,true,true);
 let u=cl(t/.79),d=max(0,t-.79),X=360+sin(u*PI)*110+(miss?152*u:0),Y=1250-685*ease(u),R=213-114*u;
 if(tip&&t>=.79){
 let v=min(d,.45),s=cl((d-.45)/.63);
 X=mix(512+v*225,360,s);Y=mix(565+650*v*v-285*v,565,s)-380*s*(1-s);R+=v*53-24*s+62*sin(s*PI);
 tipHand(d-.45,665,697,true);burst(d-.45,612,589,'#ffc321');
 if(d>=1.08){d-=1.08;miss=false;R=99*(1-.85*ease(d*1.9));Y+=240*d*d}
}else if(miss){X+=d*660;Y+=680*d**2-320*d;R+=58*d}
 else{R*=1-.85*ease(d*1.9);Y+=240*d*d}
 if(d<.53||miss){glow(X+30,Y+46,R*1.3,'#0009');ball(X,Y,R,t*.7)}
 if(!miss)burst(t-.79-(tip?1.08:0),x,y,'#ffac1a')}
function shot(kind,t,ending){
 const side=kind==='bank',top=kind==='sky',T=top?.79:side?1.03:1.24;
 const miss=ending!==0,tip=ending===2,dt=t-T,save=tip&&dt>.45;
 if(top){
 topView(t,miss,tip);return}
 g.drawImage(pics.arena,0,0,W,H);
 const u=cl(t/T),x=side?303:360,y=side?600:652,r=(side?147:98)+(side?20:59)*ease(u),tilt=side?.27:.18,off=miss?-.77*r:0;
 board(x,y,r,side);hoop(x,y,r,tilt,false,dt-(tip?1.08:0),miss&&!save);
 let X,Y,R;
 if(side){
 let s=cl(t/.54);X=mix(-170,x+130,s);Y=mix(1000,y-164,s)-310*4*s*(1-s);R=mix(141,76,s);
 if(t>.54){s=cl((t-.54)/(T-.54));X=mix(x+130,x+off,s);Y=y-164+164*s*s;R=76+9*s}
 burst(t-.54,x+130,y-165,'#f5631d')
 }else{X=mix(850,x+off,u);Y=mix(1080,y,u)-705*4*u*(1-u);R=mix(152,82,ease(u))}
 let after=dt;
 if(miss&&dt>=0){
 let v=min(.45,dt);X=x+off-337*v;Y=y-610*v+1130*v*v;
 if(tip)tipHand(dt-.45,x-.77*r-152,y+61,false);if(save){let s=cl((dt-.45)/.63);X=mix(X,x,s);Y=mix(Y,y,s)-167*4*s*(1-s);after=dt-1.08;burst(dt-.45,125,y-40,'#ffed91')}
 else if(dt>.45){X-=420*(dt-.45);Y+=610*(dt-.45)+950*(dt-.45)**2}
 }
 if((!miss||save)&&after>=0){X=x+18*after;Y=y+690*after+540*after**2;R=82+9*after;burst(after,x,y,side?'#ff692b':'#52bbff')}
 if(Y<1420&&X>-130){glow(X,Y,R*1.5,side?'#ff5d112e':'#5588ee42');ball(X,Y,R,t*1.55)}
 if(t>.62||Y>y-140){hoop(x,y,r,tilt,true,after,miss&&!save)}
 else hoop(x,y,r,tilt,true,-1,true)
}
function blade(t,C){
 if(t<0||t>.23)return;g.save();g.translate(0,1480-t*8320);g.rotate(-.27);
 box(-100,0,1000,240,grad(0,0,0,240,'transparent',C+'7f',C));box(-100,240,1000,10,'#fffde5');g.restore()}
const skills=[
 ['block','def','守備','ブロックリーチ',.76,'#4edaff'],
 ['assist','pas','パス','アリウープリーチ',1.17,'#37efcd'],
 ['rebound','reb','リバウンド','押し込みリーチ',1.27,'#ffb02a'],
 ['cross','hdl','ドリブル','クロスオーバーリーチ',1.63,'#ff6432'],
 ['read','iq','IQ','パスカットリーチ',.87,'#72daff']
];
const smooth=u=>cl(u)**2*(3-2*cl(u)),arc=(u,z)=>4*u*(1-u)*z;
function poly(points,f){g.fillStyle=f;g.beginPath();for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);g.closePath();g.fill()}
function hand(x,y,theta,size,flip,team=0,grasp=0){
 // Palm centre is (0,0); fingers point up. Spreading / curling changes all three finger joints.
 g.save();g.translate(x,y);g.rotate(theta);g.scale(flip?-size:size,size);
 const skin=team?['#361826','#83402a','#d87b4b','#ffd49a']:['#251627','#582623','#a9502c','#fbb372'],[d,m,l,hi]=skin;
 const coat=team?'#b4222e':'#113261',band=team?'#fff6e2':'#fbb934';
 g.lineCap='round';g.lineJoin='round';
 function fill(path,v,stroke=d,w=3){const p=new Path2D(path);g.fillStyle=v;g.fill(p);if(w){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}}
 fill('M-35 44 Q-46 130 -74 246 Q-95 333 -104 780 L104 780 Q98 441 69 282 Q46 177 36 42Z',grad(-64,0,62,0,d,m,l,m,d));
 fill('M22 64L38 76 Q48 215 68 281 Q36 233 22 64Z',hi,d,0);
 fill('M-45 121Q-4 140 47 121L54 191Q-5 217 -61 189Z',grad(-60,0,50,0,'#070e22',coat,'#090c1e'));
 fill('M-46 130Q-6 149 48 130L49 140Q-5 157 -49 140Z',band,d,0);
 fill('M-63 228 Q-98 321 -104 780L104 780 Q94 460 57 228 Q0 255 -63 228Z',grad(-90,0,80,0,'#090918',coat,'#050714'));
 fill('M-68 240Q0 267 60 240L62 247Q0 276 -70 248Z',band,d,0);
 let fingers=[[-35,-28,-66,-105,10],[-13,-36,-28,-132,11],[10,-39,16,-147,11.7],[33,-28,56,-126,11.5],[39,16,104,-43,14]];
 for(let [ax,ay,bx,by,r] of fingers){
   let mx=mix(ax,bx,.55),my=mix(ay,by,.55),xx=mix(bx,ax,grasp*.39),yy=mix(by,my,grasp*.7);
   for(let [off,w,col] of [[0,2*r+4,d],[0,2*r,m],[2,1.38*r,l],[r*.55,3.4,hi]]){
     line(ax+off,ay,mx+off,my,w,col);line(mx+off,my,xx+off,yy,w*.91,col)
   }
   line(mx-r*.46,my,mx+r*.54,my+1,1.7,m)
 }
 fill('M-37 62Q-39 23 -46 4L-45 -34L-24 -40L-6 -47L19 -49L43 -33L44 -4Q71 -26 82 -19Q60 23 36 62Z',grad(-44,0,56,0,m,l,l,hi),m,1.4);
 fill('M-38 6Q-23 35 -5 42L-23 61L-36 49Z M42 -14Q5 14 15 52L34 42Z',m,d,0);
 fill('M-32 -19Q-10 -6 20 -21Q-10 -3 -32 -19Z M-29 1Q9 -8 21 11Q5 -5 -29 1Z',m,m,1);
 g.restore()
}
function track(x,y,r,t,col,dx,dy){
 if(x+r<0||x-r>W||y+r<0||y-r>H)return;
 let n=Math.hypot(dx,dy)||1,ex=dx/n,ey=dy/n;
 g.save();g.globalCompositeOperation='lighter';
 for(let j=-3;j<=3;j++){let d=j*r*.25;
   const X=x+ey*d,Y=y-ex*d,L=(1-abs(j)*.17)*min(n,390);
   line(X,Y,X-ex*L,Y-ey*L,j?3:21,grad(X,Y,X-ex*L,Y-ey*L,col+'aa',col+'00'))}
 glow(x,y,r*1.38,col+'70');g.restore();ball(x,y,r,t)
}
function court(t,x,y,r,side=false){
 g.drawImage(pics.arena,0,0,W,H);
 box(0,0,W,H,grad(0,0,0,H,'#03071758','transparent','#0511223b'));
 board(x,y,r,side);hoop(x,y,r,.21,false,-1,true)
}
function front(x,y,r,d,miss){hoop(x,y,r,.21,true,d,miss)}
function finish(t,E,x,y,r,col,X,Y,R,spin){
 // At the rim. The tip-in pivots from the same ricochet as the missed basket.
 let d=t,tip=E===2,miss=E!==0;
 if(t>=0){
   if(miss){
     const v=min(t,.45);
     X=x-r*.77-273*v;Y=y-684*v+1320*v*v;R=82+22*v;
     if(tip){
       let b=cl((t-.45)/.63),z=cl(1-abs(t-.45)/.23);
       if(z>0)hand(x-r*.77-145,y+81+(1-z)*700,.38,.9,false);
       X=mix(X,x,b);Y=mix(Y,y,b)-arc(b,193);R=mix(R,82,b);
       burst(t-.45,x-r*.77-122,y-41,'#ffda67');d=t-1.08;miss=d<0
     }else if(t>.45){let q=t-.45;X-=370*q;Y+=504*q+1280*q*q}
   }
   if(!miss){X=x+28*d;Y=y+620*d+942*d*d;R=82+19*d;burst(d,x,y,col)}
 }
 if(Y<y-86||X<x-r-28||X>x+r+28)front(x,y,r,d,miss);track(X,Y,R,spin,col,0,d>0?130:0);if(Y>=y-86&&X>=x-r-28&&X<=x+r+28)front(x,y,r,d,miss)
}
function assist(t,E,T,C){
 let x=375,y=620,r=155,d=t-T,hit=x-(E?.77*r:0),u=cl(t/.74),a=cl((t-.74)/(T-.74));
 court(t,x,y,r);
 let X=mix(-123,486,u),Y=mix(967,395,u)-arc(u,295),R=mix(128,78,u);
 if(t<.55)streaks(t,490,380,C,.31*(1-t/.55));
 if(t>.74){X=mix(486,hit,smooth(a));Y=395+225*a*a-56*sin(PI*a);R=mix(78,82,a)}
 if(t>.46&&t<T+.26){
   const s=1-ease((t-.46)/.28)+smooth(d/.26),bx=X+62+81*s,by=Y+18+662*s;
   hand(bx,by,-.68,1.02,true,0,cl((t-.6)*6));burst(t-.74,486,395,C)
 }
 if(t<.74){track(X,Y,R,t,C,206,310*u-211);front(x,y,r,-1,true)}
 else finish(d,E,x,y,r,C,X,Y,R,t)
}
function rebound(t,E,T,C){
 const x=354,y=610,r=164,d=t-T,v=cl(t/.4),w=cl((t-.4)/.54),u=cl((t-.94)/.33);
 court(t,x,y,r,true);
 let X=mix(-50,228,v),Y=mix(127,610,v*v),R=79;
 if(t>.4){X=mix(228,506,w);Y=610-arc(w,229)-54*w;R=79+11*w;burst(t-.4,228,610,'#ff7231')}
 if(t>.94){X=mix(506,x-(E?.77*r:0),smooth(u));Y=mix(556,610,u)-arc(u,133);R=90-8*u}
 if(t>.58&&t<1.46){
   const z=1-ease((t-.58)/.36)+smooth(d/.19);
   hand(304,546+780*(1-ease((t-.58)/.28)+smooth((t-.84)/.37)),.41,.98,false,1);
   hand(X+65,Y+75+z*800,-.5,.95,true,0,u);
   burst(t-.94,502,515,'#ffce5d')
 }
 finish(d,E,x,y,r,C,X,Y,R,t*1.7)
}
function cross(t,E,T,C){
 if(t<.87){
  floor(false,t);let u=cl(t/.46),v=cl((t-.46)/.41);
  let X=mix(598,118,smooth(u)),Y=889-435*(2*u-1)**2,R=119;
  if(t>.46){X=mix(118,515,smooth(v));Y=889-470*(2*v-1)**2;R=119-26*v}
  glow(X,1010,129,'#0b020cd0',.14);glow(X,1085,131,'#ff8f283b',.54);
  hand(518+125*sin(7*t),208+370*sin(PI*cl(t/.7)),PI+.41,1,true,1);
  if(t>.29&&t<.68)hand(X-88,Y-58-620*cl(abs(t-.46)/.2),PI-.51,.97,true,0,.24);
  track(X,Y,R,t*2,C,t>.46?154:-156,92*cos(t*13));burst(t-.23,360,1007,C);burst(t-.665,318,979,C);
  if(t>.80)box(0,0,W,H,'rgba(255,212,163,'+(.68*cl((t-.8)/.07))+')')
  return
 }
 const x=359,y=620,r=153,u=cl((t-.87)/(T-.87)),d=t-T;
 court(t,x,y,r);let X=mix(641,x-(E?.77*r:0),u),Y=mix(1125,y,u)-arc(u,538),R=mix(127,82,ease(u));
 if(d<0){track(X,Y,R,t*1.2,C,-80,-200+400*u);front(x,y,r,-1,true)}
 else finish(d,E,x,y,r,C,X,Y,R,t*1.2);
 if(t<1.02)box(0,0,W,H,'rgba(255,212,163,'+(.68*cl((1.02-t)/.15))+')')
}
function block(t,E,T,C){
 const x=386,y=581,r=151,d=t-T,u=cl(t/T),late=E===2;
 const stop=E===0?d:late?d-1.08:100;
 court(t,x,y,r);
 let X=mix(8,320,u),Y=mix(1150,395,u)-arc(u,112),R=118-33*u;
 if(t>=T&&E){
   const a=cl(d/(late?.45:.3)),b=cl((d-.45)/.63);
   X=late?mix(320,525,a)-151*b:mix(320,x,a);
   Y=late?395+153*a-arc(a,123)-123*b-arc(b,225):395+186*a*a;
   if(E===1&&d>.30){let v=d-.30;Y=y+698*v+782*v*v;burst(v,x,y,'#e73d36')}
   if(late)burst(d-.45,525,548,'#ffb337')
 }
 if(stop>=0&&stop<10){
   X=(late?374:320)-(late?-1:1)*(970*stop+390*stop*stop);
   Y=(late?425:395)+456*stop+943*stop*stop;R+=98*stop
 }
 if(t<T+.28)hand(mix(8,320,u)-77,mix(1150,395,u)-arc(u,112)+78+539*smooth(d/.28),.33,.97,false,1,.38);
 if(late&&d>.19&&d<1.33){
   const f=1-smooth((d-.19)/.26)+smooth((d-1.08)/.25);
   hand(599-150*cl((d-.45)/.63),605-124*cl((d-.45)/.63)+f*655,-.44,.84,true,1,.48)
 }
 track(X,Y,R,t,C,stop>=0&&stop<10?(late?283:-283):34,stop>=0&&stop<10?166:-95);
 if(E===1&&d>=.24)front(x,y,r,d-.3,false);else front(x,y,r,-1,true);
 function swat(a,left,miss){
   if(a<-.36||a>.42)return;
   const k=1-ease((a+.36)/.36)+smooth(a/.42);
   const xx=left?295:399;
   hand(xx+(left?-1:1)*(k*320+(miss?147*smooth((a+.17)/.17):0)),(left?466:433)+k*750+(miss?100*smooth((a+.17)/.17):0),left?.61:-.61,1.29,!left)
 }
 swat(d,false,E!==0);if(late)swat(d-1.08,true,false);
 if(stop>=0&&stop<10){burst(stop,late?374:320,late?425:395,late?'#ffcb51':C);streaks(t,360,420,C,exp(-4*stop))}
}
// The point guard reads the passing lane from an overhead view.
function player(x,y,ang,ours,reach,code){
 g.save();g.translate(x,y);g.rotate(ang);
 ellipse(12,18,74,52,'#0005');
 const kit=ours?'#1985ef':'#df273a',edge=ours?'#60dfff':'#ff9547';
 ellipse(0,0,71,71,edge+'6a',2);
 for(const s of [-1,1]){
   const ax=s*55,ay=-28-reach*26,bx=s*31,by=-52-reach*64;
   line(s*37,0,ax,ay,21,'#632e25');line(s*37,0,ax,ay,14,'#df8754');
   line(ax,ay,bx,by,16,'#c8764b');line(ax+2,ay,bx+2,by,5,'#ffb469');
   line(bx,by,bx-s*5,by-11,16,'#f6b47c');
   line(s*16,8,s*26,38,22,'#17203d');line(s*26,37,s*28,54,14,'#fffbde')
 }
 ellipse(0,0,53,33,grad(-47,-17,50,27,edge,kit,'#10152a'));
 ellipse(0,0,50,29,'#ffecb6',2);
 ellipse(0,-6,25,26,'#a85837');ellipse(0,0,25,24,grad(-17,-21,17,17,'#403445','#120e18','#090713'));
 for(let j=0;j<8;j++)line(-16+j*4,-13,-15+j*4,12,1.7,'#76607b52');
 line(-22,-9,21,-10,4,ours?'#b6eaff':'#fff3c4');
 g.restore()
}
function read(t,E,T,C){
 const d=t-T,tip=E===2,deflect=E===0?d:tip?d-1.08:-10;
 floor(true,t);
 box(0,0,W,H,'#03142642');
 let u=cl((t-.21)/.66),v=cl(d/.45),w=cl((d-.45)/.63);
 const passX=117,passY=791,tx=595,ty=407;
 // Without the first steal the receiver takes the ball; a second defender anticipates the return pass.
 let X=mix(passX,420,u),Y=mix(passY,548,u),R=34+sin(PI*u)*18;
 if(d>0&&E){X=mix(420,tx,v);Y=mix(548,ty,v);if(tip){X-=256*w;Y-=50*w;R=34+sin(PI*w)*17}}
 const z=cl((t-.32)/.55),oneX=172+204*smooth(z)-(E?88:0)*smooth((t-.66)/.21),oneY=303+144*z;
 const twoX=526-192*smooth(w),twoY=131+125*w;
 const ax=E===0?oneX:twoX,ay=E===0?oneY:twoY;
 if(deflect>=0){let a=ease(deflect/.28);X=mix(X,ax,a);Y=mix(Y,ay+54,a)+231*max(0,deflect-.28);R=34}
 g.save();g.setLineDash([15,14]);g.lineDashOffset=-93*t;
 if(deflect<0){line(passX,passY,tx,ty,4,'#ffb090bf');if(tip&&d>.36)line(tx,ty,144,311,4,'#ffb090bf')}
 g.restore();
 const first=cl(deflect-.28)*231;
 player(100,876,.45,false,1-u);player(629,316,3.55,false,v);player(120,226,2.78,false,w);
 player(541,862,-.8,true,.21);
 player(oneX,oneY+(E===0?first:0),2.77,true,z*(1-cl(d/.26))*.83);
 player(twoX,twoY+(tip?first:0),3.1,true,w*(1-cl(deflect/.27))*.86);
 if(t<T||tip&&d>.45&&d<1.08){
   let B=t<.9?420:339,D=t<.9?548:357,r=41+32*(1-(t<.9?u:w));
   ellipse(B,D,r,r,C,3);ellipse(B,D,r+10,r+10,'#baffff96',1);
   for(let j=0;j<4;j++){let a=j*PI/2;line(B+(r-9)*cos(a),D+(r-9)*sin(a),B+(r+16)*cos(a),D+(r+16)*sin(a),3,C)}
 }
 glow(X+7,Y+11,R*1.4,'#050615dc');track(X,Y,R,t*1.3,C,d<0?114:tip?-90:0,d<0?-93:-10);
 if(deflect>=0){burst(deflect,tip?339:420,tip?357:548,tip?'#ffe290':C);glow(X,Y,99,C+'66')}
 if(E&&d>=.45)burst(d-.45,tx,ty,tip?'#ffb530':'#ff2630');
 if(E===1&&d>.45){ellipse(tx,ty,58+16*sin(8*t),58+16*sin(8*t),'#ff4b4b',5)}
}
const idx=skills.findIndex(row=>row[0]===kind);
const flashColor={corner:'#6fd7ff',bank:'#ff663c',sky:'#ffce55'};
if(outcome<0 || (idx<0 && !flashColor[kind]))throw new Error('Unknown reach key '+key);
return function draw(t){
 t=cl(t/duration)*duration;
 orb.visible=false;
 for(const {rim,net} of halves)rim.visible=net.visible=false;
 for(const {ctx} of [back,over]){
  ctx.save();ctx.clearRect(0,0,W,H);ctx.lineCap=idx<0?'butt':'round';
 }
 g=back.ctx;
 if(idx<0){
  box(0,0,W,H,'#070913');shot(kind,t,outcome);blade(t,flashColor[kind]);
 }else{
  const [, , , , hit,color]=skills[idx];
  [block,assist,rebound,cross,read][idx](t,outcome,hit,color);
  box(0,0,W,H,grad(0,0,0,H,'#03051773','transparent','transparent','transparent','#03051868'));
 }
 for(const {ctx,map} of [back,over]){ctx.restore();map.needsUpdate=true}
};
};
window.HLReach.assets=key=>/^(read|sky)-/.test(key)?[]:['pack:arena.webp'];
})();
;
((root)=>{
'use strict';
const table=root.HLClips;
const keyOf=path=>path.split(/[?#]/)[0].split('/').pop().replace(/\.mp4$/i,'');
function factory(key){
 if(!Object.prototype.hasOwnProperty.call(table,key))throw Error('Unknown clip: '+key);
 return key==='rush-intro'?root.HLRush:key.startsWith('gold-')?root.HLGold:table[key].src.startsWith('media/reach/')?root.HLReach:root.HLSpecial;
}
function files(key){return factory(key).assets?.(key)||[]}
function disposeScene(scene){
 if(!scene)return;
 const set=new Set();
 function collect(tex){if(tex?.isTexture)set.add(tex)}
 collect(scene.background);collect(scene.environment);
 scene.traverse(o=>{
  if(o.geometry)set.add(o.geometry);
  if(o.isInstancedMesh)set.add(o);
  for(const m of [].concat(o.material||[])){
    set.add(m);Object.values(m).forEach(collect);
    Object.values(m.uniforms||{}).forEach(u=>collect(u.value))
  }
 });
 set.forEach(obj=>obj.dispose());scene.clear();
}
function create(canvas,{base='',pack='three-pack/',width=540,embedded={},onLost}={}){
 const T=root.THREE;
 if(!T)throw Error('Three.js unavailable');
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'default'});
 renderer.setSize(width,Math.round(width*16/9),false);
 const images=new Map();
 let current=null,version=0,dead=false,lost=false;
 function contextLost(e){e.preventDefault();lost=true;version++;onLost?.()}
 function restored(){lost=false}
 canvas.addEventListener('webglcontextlost',contextLost);canvas.addEventListener('webglcontextrestored',restored);
 function loadImage(path){
  if(!images.has(path)){
   const im=new Image();
   const promise=new Promise((resolve,reject)=>{
    im.onload=()=>resolve(im);im.onerror=()=>{images.delete(path);reject(Error('Missing '+path))};
    im.src=embedded[path]||(path.startsWith('pack:')?pack+path.slice(5):base+path)
   });
   images.set(path,promise);
   if(images.size>10)images.delete(images.keys().next().value);
  }
  return images.get(path)
 }
 async function preload(path){
  const key=keyOf(path),assets={};
  await Promise.all(files(key).map(async f=>{assets[f]=await loadImage(f)}));
  return assets
 }
 function clear(){version++;disposeScene(current?.scene);current=null;renderer.renderLists.dispose();renderer.clear()}
 async function prepare(path){
   const key=keyOf(path),make=factory(key),id=++version;
   if(dead||lost)throw Error('WebGL unavailable');
   const assets=await preload(key);
   if(id!==version||dead||lost)return false;
   const duration=table[key].duration,scene=new T.Scene(),camera=new T.PerspectiveCamera(45,9/16,.05,200);
   const helpers={ball:r=>root.HLBall(T,r),plane:(img,w,h)=>{
     const tex=img.getContext?new T.CanvasTexture(img):new T.Texture(img);
     tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
     return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide}))
   }};
   try{
    const draw=make({T,scene,camera,key,duration,assets,helpers});
    if(typeof draw!=='function')throw Error('No timeline: '+key);
    disposeScene(current?.scene);current={key,duration,scene,camera,draw};
    // Compile the materials before the timed section starts, including hidden ball and net.
    renderer.compile(scene,camera);
    seek(0);return true
   }catch(e){disposeScene(scene);if(current?.scene===scene)current=null;throw e}
 }
 function seek(t){
   if(!current||dead||lost||!Number.isFinite(t))return false;
   current.draw(Math.max(0,Math.min(t,current.duration)));renderer.render(current.scene,current.camera);return true
 }
 function dispose(){if(dead)return;clear();dead=true;images.clear();canvas.removeEventListener('webglcontextlost',contextLost);canvas.removeEventListener('webglcontextrestored',restored);renderer.dispose();renderer.forceContextLoss()}
 return {prepare,preload,seek,clear,dispose,get key(){return current?.key},get duration(){return current?.duration},get info(){return renderer.info}}
}
root.HoopThree={create,keyOf,files,table}
})(window);