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
function create(canvas,{base='',pack='three-pack/',width=540,hiWidth=width,embedded={},onLost}={}){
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
   // v1.6.37 (owner: raise the picture of the corner three and the rebound): the live drawings get hiWidth, the others keep width
   // v1.6.40: Codex's #07 dunk (three-pack/dunk07.js) puts sky-in in HLReachHiKeys once it is installed
   const w=(root.HLReachRefreshKeys?.includes(key)||root.HLReachHiKeys?.includes(key))?hiWidth:width;
   if(canvas.width!==w)renderer.setSize(w,Math.round(w*16/9),false);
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
;
/* v1.6.37 (owner: the new dunk and the other live reaches looked cheap; keep the corner three and the rebound): only these two keep
   their live modules; sky-in, the cross keys and the read keys are drawn by the shipping renderer above again, as in v1.6.33. */
;
/* HOOP LIFE | Skyboard / Blind Side — live three-pack r149.
   Authored motion controls + custom garment lofts. No rendered frames, loaders or timers.
   v1.6.37: only the rebound keys are kept; the pass cut (read) motion data is taken out, read is drawn by the shipping renderer.
   Source and attribution: HANDOFF.md, SOURCES.md. Camera and rig are Z-up in metres. */
((root)=>{
"use strict";
const forms=[[[["s","1eacd9",2,0,"uPc3Bdj2kfggBmj5hfe9BNj2APgzBWj5afc7BNj2rPcrBGj5Xfe2A9j2kvcWA2j5WPcxA9j2cfcIAmj5"],["s","1eacd9",2,0,"WPcxA9j2cfcIAmj5VvcZA7/2T/eVAen4VPcCA6X2MvchAWv4UvfqAoz2HfetAOz3T/fTAnP2D/c5AG33"],["s","1eacd9",2,0,"T/fTAnP2D/c5AG33XffTAhf0BPc5AJH0rffTArvxWfc5ALXxAfjUAl/vu/c6ANnuVfjVAgPtH/g6AP3r"],["s","1eacd9",2,0,"VfjVAgPtH/g6AP3rWPjwAujsRvizAIDrXPgKA83sc/gqAQPrYfglA7PsnfihAYXqZvhAA5jsu/gZAgjq"],["s","1eacd9",2,0,"ZvhAA5jsu/gZAgjqdfjFA5jswPgvAwjqnvhEBJjsBPk8BAjq2/i7BJjsf/k3BQjqHPkwBZjsuvlcBgjq"],["s","1eacd9",2,0,"HPkwBZjsuvlcBgjqJflOBbjszPnwBojqLfltBdjs7/l9BwjrNPmMBfjsHvoFCIjrOvmsBRjtVfqMCAjs"],["s","1eacd9",2,0,"OvmsBRjtVfqMCAjs4/ipBWfvwfmMCOHugPirBbbxMvmFCLrxGvixBQX0z/hyCJP0APi1BVP23vhnCG33"],["s","1eacd9",2,0,"APi1BVP23vhnCG337feWBXX21fjDB+v32vd3BZb2zvgoB2r4yPdXBbf2uPidBun4uPc3Bdj2kfggBmj5"],["s","0b2441",2,0,"pvdVBQj3YfgdBjj5bffRBAj31vc2BTj5TfdEBAj3h/c1BDj5QfeyAwj3bvcpAzj5O/ciAwj3T/ciAjj5"],["s","0b2441",2,0,"O/ciAwj3T/ciAjj5OPcDA+f2MPe1AcH4NPfkAsf2FPdHAUn4MPfGAqb2/vbaANL3LfeoAoX27/ZrAFv3"],["s","0b2441",2,0,"LfeoAoX27/ZrAFv3OvenAiD05/ZrAIj0jPeoArrxPfdsALbx4veoAlXvn/dsAOPuOPipAvDsA/hsABDs"],["s","0b2441",2,0,"OPipAvDsA/hsABDsPfjLAs7sK/jfAJrrQvjuAqzsVvhQASTrR/gQA4rsfPjBAa7qTfgzA2jsl/g0Ajjq"],["s","0b2441",2,0,"TfgzA2jsl/g0AjjqXPjEA2jsnPhDAzjqiPhPBGjs4PhIBDjqy/jQBGjsWfk7BTjqEPlQBWjsl/lVBjjq"],["s","0b2441",2,0,"EPlQBWjsl/lVBjjqGvl2BY/spPniBrHqIvmdBbbswPlqByrrKfnFBd3s6fnuB6PrLvnuBQTtGvpvCBzs"],["s","0b2441",2,0,"LvnuBQTtGvpvCBzs2vjnBV3vi/ltCOvue/jmBbbxBvlhCLrxF/jpBQ/0qvhKCIn0//fsBWj2uvg+CFj3"],["s","0b2441",2,0,"//fsBWj2uvg+CFj36PfHBZD2svikB9D30feiBbj2pvgUB0j4u/d8BeD2i/iTBsD4pvdVBQj3YfgdBjj5"],["s","e9f0e5",2,0,"mvd5BUj3LPgVBvj4V/foBEj3qfc2Bfj4M/dLBEj3YfdABPj4JveqA0j3Svc/A/j4H/cKA0j3LfdEAvj4"],["s","e9f0e5",2,0,"H/cKA0j3LfdEAvj4GffiAh33EvffAYv4E/e6AvP2+PZ6AR34DfeTAsj24vYVAbD3B/drAp320favAEP3"],["s","e9f0e5",2,0,"B/drAp320favAEP3FPdrAiz0zvavAHz0aPdrArrxJPevALbxwvdsAkjvh/evAPDuG/hsAtbs6/ewACrs"],["s","e9f0e5",2,0,"G/hsAtbs6/ewACrsIviYAqvsEvgZAb3rKfjEAn/sOfiCAVHrMPjwAlTsWvjsAeTqN/gdAyjscfhXAnjq"],["s","e9f0e5",2,0,"N/gdAyjscfhXAnjqRfi/AyjsdvhbA3jqdPhZBCjsufhUBHjqwPjoBCjsL/k8BXjqCPl4BSjscPlEBnjq"],["s","e9f0e5",2,0,"CPl4BSjscPlEBnjqE/mpBVjsefnHBujqG/ncBYnsjPlJB1frIPkQBrnsrPnGB8frJPlGBuns1fk/CDfs"],["s","e9f0e5",2,0,"JPlGBuns1fk/CDfs1Pg5BlDvT/k5CPjuevgyBrbx1/gnCLrxGvgyBh30hfgNCHv0B/gzBoP2lPgBCD33"],["s","e9f0e5",2,0,"B/gzBoP2lPgBCD336/cFBrX2i/h1B6v3z/fXBeb2efj1Bhr4tPepBRf3WPiBBon4mvd5BUj3LPgVBvj4"],["s","1eacd9",2,0,"Xffu/DD2Avem/zD2Xvfu/Fb2Dfem/wL3X/fu/Hz2Hvem/9T3Yffu/KL2Nfem/6b4Y/fu/Mj2V/em/3j5"],["s","1eacd9",2,0,"Y/fu/Mj2V/em/3j5jPcp/Mj2j/eC/Xj5ufdl+8j29vdh+3j53/eb+sj2fvg0+Xj5A/jJ+cj2L/nc9nj5"],["s","1eacd9",2,0,"A/jJ+cj2L/nc9nj5BPjJ+dv2F/nd9r34BfjJ+e32B/ni9gP4BvjJ+QD3/vjm9kj3B/jJ+RP3+fjp9o32"],["s","1eacd9",2,0,"B/jJ+RP3+fjp9o323/fQ+rf0tvgA+DH09ffK+1vyo/jx+NXxDvi6/P/vsfju+XnvJvit/aPt5Pj4+h3t"],["s","1eacd9",2,0,"Jvit/aPt5Pj4+h3tQ/it/dbs/Pj3+nLsYvit/QnsFfn1+sfrgfit/T3rLfn0+hvrnfit/XDqQ/nz+nDq"],["s","0b2441",2,0,"NfcX/TD25fZ0/zD2NvcX/WL28PZ0//b2OPcX/ZT2APd0/7z3O/cX/cb2Ffd0/4L4PvcX/fj2M/d0/0j5"],["s","0b2441",2,0,"PvcX/fj2M/d0/0j5avc5/Pj2a/dk/Uj5nfda+/j20/dX+0j5yPd0+vj2Ufg8+Uj59feI+fj2AfkD90j5"],["s","0b2441",2,0,"9feI+fj2AfkD90j59feI+fz27fgG95z49feI+QH33/gK9+/39feI+QX31/gO90P39veI+Qr30fgQ95b2"],["s","0b2441",2,0,"9veI+Qr30fgQ95b2yfeR+q70hPgf+Dr05feP+1LycfgS+d7x//eD/PbvifgV+oLvE/h2/ZrtwPgg+ybt"],["s","0b2441",2,0,"E/h2/ZrtwPgg+ybtMfh2/c/s2fgf+3nsUPh2/QXs8vge+8vrb/h2/TrrC/kd+x7ri/h2/XDqIfkc+3Dq"],["s","e9f0e5",2,0,"CvdS/TD2y/Yw/zD2DfdS/XL21fYw/+b2EPdT/bT25PYw/5z3FPdT/fb29vYw/1L4GfdT/Tj3D/cw/wj5"],["s","e9f0e5",2,0,"GfdT/Tj3D/cw/wj5SPdR/Dj3SPc9/Qj5gvdP+zj3rfdO+wj5s/dF+jj3HvhN+Qj57/c1+Tj3zfhA9wj5"],["s","e9f0e5",2,0,"7/c1+Tj3zfhA9wj57vc1+Sn3vfhC92/47fc1+Rv3svhG99X37Pc1+Qz3qvhI9zz36/c1+f32pPhK96P2"],["s","e9f0e5",2,0,"6/c1+f32pPhK96P2tvc/+qH0SfhO+Ef02PdD+0XyPPhG+evx9fc7/OnvYfhP+o/vB/gv/Y3tl/hZ+zPt"],["s","e9f0e5",2,0,"B/gv/Y3tl/hZ+zPtJfgv/cbssfhY+4LsRPgv/f/rzPhY+9HrYvgv/Tfr5fhX+yHrfvgv/XDq/fhW+3Dq"],["g","0b2441",52,1,"3AcAAPDZxAikAfDZqQi7AvDZRQhJBPDZegiNBfDZgAfJBvDZmgZMB/DZdgX9B/DZTwUgCfDZgwQ4CvDZMASVC/DZtwINC/DZxQG+CfDZ4ABUC/DZsP/HC/DZ9v5bC/DZ4f3JCvDZ/Py3CvDZuPy8CPDZ7vtmCPDZ8vp5B/DZo/qCBvDZm/lhBfDZ1/kkBPDZEvp+AvDZofmMAfDZPPgAAPDZTPln/vDZevld/fDZw/nU+/DZlvog+/DZxvqX+fDZy/pm+PDZO/vL9vDZPvyY9vDZWv3/9fDZYv539vDZCP/x9PDZi/858/DZ4ACU9PDZ6gFC9fDZpQI/9fDZsAOr9fDZJQR/9vDZyQU09vDZKgY19/DZwQaT+PDZXQdQ+fDZfgf1+vDZWAiw+/DZQgkg/fDZGQlQ/vDZOAgAACPaSgnBASPaFwnkAiPaoAiFBCPaywjUBSPa1wcsByPa/gbNByPavAV+CCPadAWJCSPangSlCiPaSQQQDCPawgJ2CyPa0AFLCiPa4AAiDCPao/9jDCPa5v7bCyPazf04CyPa6vwTCyPak/wmCSPao/vtCCPajvr5ByPaQ/rrBiPaSvmpBSPaivlbBCPaqPmmAiPaF/mpASPa2PcAACPaFflW/iPaLfk8/SPabPmZ+yPaPfrV+iPagPpA+SPanvoV+CPaA/ta9iPa9fv89SPaHf1Q9SPaM/7I9SPa5f4j9CPae/+K8iPa4AAi9CPa+AGi9CPawgKI9CPa4wPw9CPaagS+9SPaEgaZ9SPaXAbK9iPa7gZC+CPamgcA+SPa2Aep+iPavghv+yPakgn+/CPaTQk//iPaFAkAALva1gncAbvaRQn7Arva2givBLva5Aj4Bbva6gdXB7vacgdUCLvaYAZlCbvaxwUuCrvavwQhC7vaZwSeDLvaywL8C7va3gE/C7va0AAHDbvajP+yDLvav/5WDLvajP3PC7vaufxuC7vaXPx2CbvaTvtVCbvaB/p1CLvaePmDB7vaY/gmBrvas/i2BLvasvjmArvaNPjMAbvalPcAALvag/g//rvaQ/j//Lvam/hA+7vaVvlX+rvaqPmf+LvaOPq297va6vo49rvaofuD9bvauvyT9Lva5f0P9bvaqv5T87vaYf8h8rva0ACn87vaCgKU87va4AKt87vaDQRA9LvavgTg9LvaggbL9LvawwYo9rvaQQfX97vaugfL+Lva8QeG+rva8ghI+7vatAnq/Lvahwkw/rvaQQkAAL7bxgnZAb7bnwkQA77b3AkVBb7bhAlIBr7b+QdeB77biQdhCL7bjwaPCb7bDAZ7Cr7bSAUJDL7b1wSGDb7b8QIzDL7bBAKEC77b8AAPDb7bmP9bDb7bof53Db7bfv1gDL7bzfyjC77b6/tcCr7b0foiCr7bcfpKCL7byflzB77bdvg7Br7b7/i3BL7b9PjlAr7bX/jPAb7bQfcAAL7b9fch/r7bIPjo/L7bJvlf+77bhPlQ+r7bUPk2+L7b7/lF977bxfrQ9b7bm/sz9b7bCP3R9L7bJ/5F9b7bsv7Q8r7bdP+o8b7b8ADv8r7bKAJ/877b3wIT9L7bLwQg9L7bDAVq9L7bXAYU9b7bmwZk9r7bCwgv977bcghM+L7bdQhD+r7bpQkB+77bcgq8/L7bMAoY/r7bpAgAAMHczQimAcHcfQiwAsHczAh/BMHcCQhTBcHcBQdxBsHcMQfOB8Hc9wWRCMHcTAUdCcHcsgSTCsHcLQSOC8HcjAJbCsHc5wGtCsHc4ACsC8HcuP+VC8Hczf4EDMHcCv5kCsHcjP2gCcHcfvwPCcHcffvoCMHc+fpzB8Hc/vn3BsHcPvmRBcHc0vkmBMHcOfmyAsHczvirAcHcpPgAAMHc9/hb/sHc8fg8/cHc8vnn+8Hc0fm6+sHc/fkH+cHcGvuq+MHcffsX98HcBPxG9sHcXf0F9sHcO/4W9sHcxv7i88HcoP/K88Hc4ACM9MHc/gGx9MHckgKL9cHc/QPs9MHc4QQS9cHcxgU59sHc+AVu98HcEAdO+MHcBweN+cHcdgf5+sHcrQiO+8Hcxgg//cHcpQhg/sHczggAAODeogitAeDe7QjiAuDeYQnfBODeRgigBeDeSwffBuDeMgcVCODe6QXWCODeowX4CeDe+ASSC+DeNwQxDODenwJqC+De4QGjC+DewACXC+DedP/ODODeaP5eDeDex/33CuDeHf1xCuDexvsYCuDeCft6CeDetvq7B+DeovlIB+DeGfmxBeDea/laBODeyfjVAuDeu/iyAeDe7vcAAODe7vcw/uDeh/gb/eDetvnE++DeRvlm+uDejPmp+ODecvoK+ODe3PpS9uDe2vsD9uDePP3L9eDe8f1z9eDepP6b8+Dee/9j8+DewAAX8+De2gGO9ODeYwKO9eDeDQQ49ODe2QSq9ODekAUj9uDeFgb29uDedwev9+DeYQcS+eDeGAh3+uDeFgk/++DeLwkO/eDebwk1/uDeTQgAABDibgiaARDisgjBAhDirwh6BBDirAcrBRDiMQecBhDi8QalBxDipQVFCBDicQVnCRDiiwRnChDi0gPRChDikgK3ChDi4wH+ChDi0ADOChDikP86DBDirv4/DBDiM/7VCRDiev2jCRDiUPw5CRDikvu+CBDizPqMBxDi//nsBhDi8fktBRDi5fkYBBDiLvmxAhDiMvmaARDijfgAABDi1/hZ/hDiZPlc/RDiEPr5+xDirPmw+hDiXPpX+RDiCvuq+BDiVfv79hDiTvzF9hDiU/0S9hDi9/2V9RDi3P589BDipf9a9BDi0ADu8xDizgGV9RDiZQIF9hDiDgSZ9BDisgRO9RDicwWW9hDi4gV19xDiswaR+BDi0wan+RDi8Qex+hDihAiX+xDifQhM/RDiyQhZ/hDidQgAAHDlbAieAXDlkwjBAnDlawhqBHDlsQc8BXDlKAeoBnDlsAaCB3Dl0wWSCHDloQXECXDlewRkCnDlyQPaCnDlqgI2C3Dl6AFDC3Dl0ADZCnDlkf9RDHDlvv4eDHDlFf4/CnDlT/0UCnDlVPxNCXDlo/vDCHDlyfqkB3DlLPreBnDl8vk7BXDlnPlBBHDlMfm4AnDlRfmcAXDltfgAAHDl1fhU/nDlRflN/XDlzPnS+3Dlsfmk+nDlU/o++XDlyfpd+HDlg/sY93Dlfvzu9nDlQ/3W9XDl7/1i9XDl8/699HDlqv9g9HDl0AC583DlzwFt9XDldQKl9XDl7wPH9HDlhgSG9XDldwV39nDl8wVJ93DlsAZ/+HDlAQd0+XDl8gei+nDlOwip+3DlfwhE/XDl3AhR/nDljwgAAEDpjQimAUDpjAjDAkDpSghjBEDpwAdNBUDpLwe5BkDpogaDB0Dp5gW7CEDpmgXQCUDpXwRMCkDpswPLCkDpnwJLC0Dp2wFZC0DpwAAVC0Dpg/9GDEDpvP7jC0Dp8v1uCkDpMv0tCkDpRPxNCUDpgfvYCEDpnfq8B0DpJ/rWBkDp2PlABUDpbflNBEDpD/m8AkDpAvmjAUDpr/gAAEDp1/hW/kDpH/lI/UDpjfm/+0DppPml+kDpQfo8+UDpo/pK+EDpgfsp90DpZPzg9kDpGP2i9UDpzf019UDp4f6z9EDpmf9V9EDpwADV80DpxQFD9UDpegJL9UDp2APY9EDpeASC9UDpegVc9kDp5gVF90DpnAaC+EDpFgda+UDp9AeZ+kDpKgip+0DpfQhB/UDpuQhU/kDp4ggAAJDt3wi/AZDt2AjsApDtjwikBJDtBQieBZDtZwccB5DtxwbpB5DtIAZTCZDtyQV0CpDtbATdCpDttANYC5DtmQL0C5DtzgEaDJDtoADRC5DtU//wDJDtiP51DJDtov0hC5Dt3/zICpDt6PvVCZDtEPtlCZDtHfo4CJDtsfk5B5DtYfmKBZDt4fiRBJDtf/jmApDtb/i9AZDtIvgAAJDtS/g+/pDtkPge/ZDtA/l9+5DtIvlV+pDtwvnT+JDtH/rJ95DtKPu39pDtEvxl9pDtv/z69JDtev179JDtpv4G9JDtbP+685DtoAAx85DttQGR9JDtewKG9JDt3ANE9JDtjATl9JDtnwXG9ZDtCAbJ9pDtxgYY+JDtVQfw+JDtRAhC+pDtbghq+5DtxggY/ZDtBAk8/pDtRgkAAEDxQgnfAUDxNAkhA0Dx4wj1BEDxVwgEBkDxsAedB0DxAgdzCEDxZwYMCkDxBAY5C0DxjASdC0DxxAMQDEDxoQLHDEDx0QENDUDxkADFDEDxNf/FDUDxZf4xDUDxZf36C0Dxm/yQC0DxmPuLCkDxsfoVCkDxsPnSCEDxSfm5B0Dx+fjrBUDxZ/jkBEDx/vccA0Dx6/feAUDxpvcAAEDx0Pcf/kDxE/jp/EDxhvgo+0Dxrfju+UDxVflQ+EDxsPku90Dx3Pod9kDxy/u99UDxePws9EDxN/2U80Dxev4l80DxT//x8kDxkABl8kDxtwGq80DxjAKQ80Dx8gN+80DxrwQf9EDx0QUP9UDxOwYm9kDxAgeM90DxpAds+EDxowjV+UDxxAgX+0DxHwnl/EDxXQkd/kDxiAkAADD0hwn5ATD0cglKAzD0Fgk0BTD0jghUBjD04QcCCDD0JwfgCDD0mQagCjD0KgbTCzD0mwQvDDD0ywOjDDD0owJtDTD0zgHGDTD0gACQDTD0G/9oDjD0S/64DTD0Mv2pDDD0Y/wzDDD0WvsaCzD0Z/qgCjD0XvlKCTD0/vgaCDD0qfg4BjD0CvgnBTD0nfdHAzD0hvf3ATD0SPcAADD0d/cG/jD0tfe//DD0JPjj+jD0Vfid+TD0A/nq9zD0XPm09jD0pfqn9TD0lPs49TD0PvyF8zD0A/3g8jD0Vv518jD0Nf9P8jD0gADQ8TD0tAHx8jD0mALA8jD0+wPm8jD0wASJ8zD08AV/9DD0Wwan9TD0KQce9zD03AcB+DD04giA+TD0+wjX+jD0Wgm8/DD0lgkE/jD0awkAACD3cQn/ASD3UAlRAyD37Ag7BSD3cghkBiD3wgcUCCD3AwfuCCD3kAbNCiD3FQbzCyD3ewQ7DCD3sgO4DCD3jgKGDSD3vAHpDSD3cADZDSD3EP9yDiD3S/6kDSD3IP3cDCD3VPxcDCD3VfswCyD3WvrBCiD3V/liCSD3B/kkCCD3qvhFBiD3A/g1BSD3nfdOAyD3f/f9ASD3S/cAACD3gPcD/iD3s/e3/CD3GfjT+iD3VviP+SD3/vjV9yD3T/mX9iD3svqk9SD3kvsk9SD3LfxX8yD39fy58iD3SP5P8iD3KP8y8iD3cADa8SD3pQG78iD3kQJt8iD33QPd8iD3ogR48yD32QVi9CD3OQaY9SD3CwcL9yD3zAfm9yD3xghx+SD31gjN+iD3Ogm0/CD3cAkB/iD31AgAAID63wjzAYD6uQg8A4D6aAgfBYD6+QdEBoD6OQfZB4D6iAawCID6Tga3CoD6ugWwC4D6IQTWC4D6cANpDID6VwIUDYD6mAGKDYD6YADaDYD6Gf/zDYD6bP4JDYD6M/2xDID6efwgDID6iPv7CoD6kfqTCoD6vPkcCYD6gPnfB4D6EfkeBoD6ZPgaBYD6/fc+A4D64vfzAYD6y/cAAID6+/cQ/oD6CvjF/ID6dfjt+oD6zfi/+YD6WfkG+ID6p/nS9oD6EvsB9oD6vftQ9YD6TfyL84D6HP0V84D6U/6Q8oD6Kf978oD6YABi8oD6iAHk8oD6cAKE8oD6iANc84D6TATW84D6hQWa9ID6zQXd9YD6nQY994D6XwcL+ID6PQiZ+YD6Vwjo+oD6rAjH/ID6xggQ/oD6CAgAADD9HgjaATD91gcJAzD9YAe8BDD9GQfaBTD9dAZaBzD92AUqCDD9mwUCCjD9AgXPCjD9tQM1CzD9FgPJCzD9BgI5DDD9YQHdDDD9QAAcDTD9I/+/DDD9hf4ODDD9T/0NDDD9xPxDCzD95vs8CjD92voPCjD9NfqNCDD9AfpiBzD9efnQBTD9+PjMBDD9zfgAAzD9jvjUATD9dPgAADD9uvgz/jD9zvgA/TD9Bvk6+zD9SPkW+jD9xPly+DD9FPpW9zD9efup9jD9EPz/9TD9l/xm9DD9TP3u8zD9Wv5A8zD9K/958zD9QACQ8zD9WQFa8zD9MQIV8zD9GQMx9DD94gN09DD92ARt9TD9/AS29jD9+QW69zD9sgZ6+DD9SgcN+jD9UgdK+zD91Qf4/DD98gcs/jD9QgcAAFD/Lwe8AVD/2gbTAlD/vAaHBFD/fgaaBVD/zwX8BlD/XQXbB1D/FgWNCVD/WAQMClD/QQOSClD/uAIuC1D/twF4C1D/JgEeDFD/IABzDFD/Hv8HDFD/if57C1D/Zv2DC1D/5vzCClD/GfzHCVD/S/tnCVD/u/r9B1D/b/r9BlD/A/p5BVD/p/l5BFD/MfngAlD/8fjBAVD/A/kAAFD/IPlG/lD/Lfkf/VD/r/mK+1D/4Pl1+lD/NPrZ+FD/mvrm91D/3ftB91D/OPxk9lD/wfz29FD/bf2P9FD/W/7K81D/If8S9FD/IABT9FD/IgH681D/5AHN81D/sQLk9FD/ZgMn9VD/OAQg9lD/hQQa91D/fgUJ+FD/Cwba+FD/oQZU+lD/swZ8+1D/3QYs/VD/AAdL/lD/cQYAAAABYQajAQABRQa3AgABIwZXBAABxQVLBQABKwWeBgAB0QR9BwABdgT5CAAB3gOOCQAB6QIkCgABWwKWCgABdQHtCgAB7wCECwABAADfCwABFv9cCwABiP75CgABkf3HCgABDv02CgABK/yCCQABnfvjCAABLPt/BwAB1PqfBgABYPo4BQAB+flLBAABkvnBAgABg/mnAQABm/kAAAABnvld/gABkPk//QAB/Pm2+wABTPq9+gABtvpM+QABG/ty+AAB6vt19wABPPyW9gAB/fyo9QABlf1E9QABbv6a9AABGP+w9AABAACU9AAB7gCJ9AABjwGn9AABVwJ09QAB+gK69QABzQOJ9gABKQRf9wAB4gR0+AABSAVN+QAB2AWr+gABIQaq+wABRgZJ/QABRgZh/gABMwUAAFACNQVqAVACLQVcAlAC3wSxA1ACkwSBBFACMASzBVAC4wNwBlACdgOKB1ACGwMuCFACaQLXCFAC7AEmCVACNQGHCVACwwDxCVACAAAXClACRv+zCVACzf5/CVACEv4sCVACp/25CFAC5/wrCFACdfyiB1ACFPx4BlACy/u3BVACWvuMBFACC/u6A1AC6PpXAlAC4PpnAVAC2voAAFAC6vqa/lAC6Pqp/VACC/tG/FACUftw+1ACwvtD+lACDvyD+VACjvx7+FAC7fze91ACov0991ACE/7W9lACxP5b9lACR/9T9lACAAAQ9lACwgAW9lACPgFS9lAC6wHb9lACbgIf91ACFQPb91ACXQOT+FAC6AOM+VACOARH+lACmwR6+1AC3wRP/FACLQWk/VACLAWX/lACogQAACADpgQNASADlQS/ASADOQSxAiADCARPAyADvgM6BCADdQPCBCAD+wJ4BSADswL6BSADKAKTBiADuQHNBiADFwEdByADrQBZByADAABXByADW/8hByAD7f4MByADS/7DBiAD7f1pBiADUf32BSAD5fydBSADfPzOBCADO/w+BCAD1PtiAyADoPvAAiADlvu0ASADf/sIASADZ/sAACADgvv5/iADlvtM/iADoPtA/SAD0fud/CADOfzB+yADe/wx+yAD6/xq+iADUv0N+iAD7P2V+SADS/49+SAD6v7q+CADXP/h+CADAACy+CADrACp+CADGgHa+CADuQEz+SADKQJr+SADsQII+iAD9QKO+iADdgM9+yADwAPF+yADCgSw/CADOQRP/SADlQRB/iADpATz/iAD2QMAAHAD3QPMAHADyANRAXADdAMDAnADVAN9AnADHAMxA3AD3gKXA3ADbwIWBHADNQJ6BHADygH5BHADbwEmBXAD6QBkBXADjwCNBXADAAB8BXADeP9cBXADG/9TBXADlv4aBXADSv7SBHADz/10BHADcf06BHADE/2kA3AD3vw2A3ADiPyQAnADZvwSAnADY/xGAXADSfzGAHADL/wAAHADSvw6/3ADY/y6/nADZvzu/XADh/xw/XAD3fzK/HADE/1c/HADc/3I+3ADz/2N+3ADSv4u+3ADlv7m+nADGv+p+nADeP+l+nADAACH+nADjwB0+nAD6gCZ+nADbwHa+nADywEG+3ADNQKH+3ADbQLs+3AD3gJp/HADHQPO/HADVAOD/XADdAP9/XADyAOv/nAD3AM0/3AD"],["t","ff9a17",0.0041,0,"MfhuAqD8HfgmAov8CfjdAXf89veVAWL85vdMAU382vcCATj80ve4ACT8zvduAA/8z/clAPr71/fb//r75/eS/w/8+PdK/yT8CfgB/zj8Gfi5/k38J/hx/mL8Mvgo/nf8PPjf/Yv8RPiW/aD8"],["t","1eacd9",0.0041,0,"8vduAtD74vcmArv70ffdAaf7wPeUAZL7sfdLAX37pfcCAWj7nfe4AFT7mPduAD/7l/clACr7nvfb/yr7rfeS/z/7vfdK/1T7zfcB/2j73fe5/n376vdx/pL79fco/qf7/vff/bv7BfiV/dD7"],["t","ff9a17",0.009,1,"cAcAAHD/KQeNAZ3/Wwb9AhgAFAU0BL0AbAMbBVwBgwGhBcYBfv+9Bd8Bgv1rBdABtvuzBLABO/qhA4kBLvlKAmcBovjIAFMBovg4/1MBLvm2/WcBO/pf/IkBtvtN+7ABgv2V+tABfv9D+t8BgwFf+sYBbAPl+lwBFAXM+70AWwYD/RgAKQdz/p3/"],["t","0b2441",0.0045,1,"sAcAAND+ZweeAf3+kQYeA3j/PwVjBB0AiQNUBbwAkAHgBSYBev/8BT8Bbf2nBTABkfvnBBABCfrJA+kA8/hkAscAYvjRALMAYvgv/7MA8/ic/ccACfo3/OkAkfsZ+xABbf1Z+jABev8E+j8BkAEg+iYBiQOs+rwAPwWd+x0AkQbi/Hj/Zwdi/v3+"],["t","e9f0e5",0.004,1,"IAgAAHD+0we9AZ3+8QZYAxj/jAW0BL3/vQO3BVwApwFOBsYAcv9sBt8AR/0RBtAAUftCBbAAs/kQBIkAjPiRAmcA8/fgAFMA8/cg/1MAjPhv/WcAs/nw+4kAUfu++rAAR/3v+dAAcv+U+d8ApwGy+cYAvQNJ+lwAjAVM+73/8Qao/Bj/0wdD/p3+"],["t","1eacd9",0.011,0,"rwB585TalQDq8g3bgQBh8obbYwCz8v/bRgDW83jcHgA59PDc2v948zDetf9o8/DftP8Q9LDhp/9R9HDjkP8+9DDlef8+9PDmZP9H9LDoS/8l9HDqMf/m8zDsHv+X8/DtE/8187DvDf/M8nDxC/938sDy"],["t","ff9a17",0.006,0,"RQHC85TaNgEV8w3bKgG38obbCgE38//b3wA29HjcsQA/9PDcdwBO8zDeVABH8/DfSgDt87DhNgAN9HDjHQDk8zDlBgDo8/Dm8P/287Do2f/U83Dqwv+V8zDssv9J8/Dtq//n8rDvqf9+8nDxqf8o8sDy"],["t","e9f0e5",0.003,0,"wQGo85TauQEC8w3brAHP8obbhwFO8//bVgEN9HjcKgHj8/Dc+QD88jDe1QAQ8/DfwwCy87DhrQC883DjlACU8zDlfQCk8/DmZwC087DoUACN83DqOwBL8zDsLQD88vDtKACa8rDvKQAz8nDxLADh8cDy"],["t","1eacd9",0.011,0,"9QD7DJTaHQEbDQ3bTwH3DIbbcQGRDP/bhAHrC3jclAG1C/DcoQEHDDDetQG5C/Df0gE8C7Dh7wFNC3DjBQJzCzDlEQJyC/DmGQJ+C7DoHQKyC3DqHQIADDDsHAJcDPDtGgLNDLDvEwJCDXDxCQKgDcDy"],["t","ff9a17",0.006,0,"TwA6DZTaeABDDQ3brQBRDYbb1QAhDf/b8ABcDHjcAgHSC/DcCwH8CzDeJAG8C/DfRwFBC7DhYAE2C3DjcwFKCzDlfwFRC/DmhgFlC7DohwGbC3DqhAHtCzDsfwFNDPDteQG/DLDvbgE0DXDxYQGPDcDy"],["t","e9f0e5",0.003,0,"zv8DDZTa9v8XDQ3bKABTDYbbUQApDf/bdgArDHjcjwBzC/DclwCsCzDesgCMC/Df2AARC7Dh8QD1CnDjAwENCzDlDwEiC/DmFAE6C7DoEwFuC3DqDAG+CzDsBAEcDPDt+gCNDLDv7AAEDXDx3QBiDcDy"],["t","ff9a17",0.009,1,"AAAU9mACZAHR9RECAwO/9SoBWgSw9r7/iAVx9+v9jQac99b7DAdF96r5wwaK9pX3Ogb39ML12QRx81b0wQK+8m/zhgDc8SDzN/6A8m/zJvxz81b0C/tk9cL1jPkE9pX3VPnt9qr5r/lG99b7gfoT9+v9A/zp9r7/9fy19SoBmv7O9REC"],["t","e0ded1",0.0035,1,"/v/R9IABnwHC9DEBQwNU9UoAhQSQ9t7+sgVT9wv9xwZx9/b6Kgc398r42AaE9rX2QQYA9eL02QSR83bzvQL+8o/yiwAN8kDyQ/638o/yM/yZ83bzC/to9eL0gfn/9bX2Ofnb9sr4ifkb9/b6U/ra9gv9AfzU9t7+wfwu9UoAWf6v9DEB"],["t","1eacd9",0.003,1,"//+A9BABuQFn9MEAXQM39dr/ngR49m7+ygVA95v84QZf94b6NQc091r44AaC9kX2QgYI9XL01gSn8wbzuwIf8x/yjQAn8tDxSf7V8h/yPPyx8wbzDftu9XL0f/n/9UX2MPnX9lr4dvkJ94b6P/rA9pv89vu+9m7+tvwL9dr/SP5Q9MEA"],["t","ff9a17",0.009,1,"AAAQCmACp/7/CRECB/0oCioBlPuiCb7/Y/oKCev91vmZCNb7afkCCar5iPn/CZX3svoNC8L1SvxIDFb0Mv6WDW/zhgBtDSDzxwJXDW/ztQRJDFb0lAZ6C8L1xwZ5CZX39wapCKr5ZQZDCNb7pgWsCOv9yATbCb7/8QIfCioBVwH7CREC"],["t","e0ded1",0.0035,1,"/v+CC4ABc/7tCjEB3/yZCkoAe/vUCd7+N/pBCQv9qfnKCPb6SPkYCcr4gfkBCrX2t/oCC+L0V/wjDHbzOv5sDY/yiwAsDUDyxgIlDY/ytQQrDHbzlQZqC+L02AZ8CbX2HAe9CMr4pwZ0CPb6zgXHCAv9CgUYCt7+JQN0CkoAhQHbCjEB"],["t","1eacd9",0.003,1,"///vCxABaP4zC8EA2vyyCtr/avvyCW7+JfpZCZv8kvngCIb6O/kfCVr4gPkACkX2u/r4CnL0X/wLDAbzP/5UDR/yjQALDdDxxQIJDR/yswQWDAbzkwZeC3L03wZ8CUX2KgfCCFr4xQaKCIb65AXZCJv8KgU4Cm7+OgOFCtr/mQEcC8EA"],["g","84472f",18,1,"4AUAAND7owVcAtD7cQR8BdD7LQMMB9D71gBKCND7Kv9KCND70/wMB9D7j/t8BdD7XfpcAtD7IPoAAND7Xfqk/dD7j/uE+tD70/z0+ND7Kv+299D71gC299D7LQP0+ND7cQSE+tD7owWk/dD7gAYAADD9PQZUAzD96gS8BzD9hAPwCTD97QCxCzD9E/+xCzD9fPzwCTD9Fvu8BzD9w/lUAzD9gPkAADD9w/ms/DD9FvtE+DD9fPwQ9jD9E/9P9DD97QBP9DD9hAMQ9jD96gRE+DD9PQas/DD9YAYAAID/HgZ9A4D/0QQbCID/cgNpCoD/6ABADID/GP9ADID/jvxpCoD/L/sbCID/4vl9A4D/oPkAAID/4vmD/ID/L/vl94D/jvyX9YD/GP/A84D/6ADA84D/cgOX9YD/0QTl94D/HgaD/ID/UAUAAGABGQUZA2ABBAQ0B2AB3wJBCWABwgDjCmABPv/jCmABIf1BCWAB/Ps0B2AB5/oZA2ABsPoAAGAB5/rn/GAB/PvM+GABIf2/9mABPv8d9WABwgAd9WAB3wK/9mABBATM+GABGQXn/GABsAQAAEADfwQGAkADiwO1BEADiQIMBkADqwAdB0ADVf8dB0ADd/0MBkADdfy1BEADgfsGAkADUPsAAEADgfv6/UADdfxL+0ADd/30+UADVf/j+EADqwDj+EADiQL0+UADiwNL+0ADfwT6/UADkAQAAGAEYQSIAWAEcwOQA2AEdwKTBGAEpgBiBWAEWv9iBWAEif2TBGAEjfyQA2AEn/uIAWAEcPsAAGAEn/t4/mAEjfxw/GAEif1t+2AEWv+e+mAEpgCe+mAEdwJt+2AEcwNw/GAEYQR4/mAEMAUAAEAHAAVAAUAHDwToAkAHEAO8A0AHOQFkBEAH5/9kBEAHEP68A0AHEf3oAkAHIPxAAUAH8PsAAEAHIPzA/kAHEf0Y/UAHEP5E/EAH5/+c+0AHOQGc+0AHEANE/EAHDwQY/UAHAAXA/kAHoAUAADALcgUgATALiwSfAjALlgNdAzAL0gH2AzALjgD2AzALyv5dAzAL1f2fAjAL7vwgATALwPwAADAL7vzg/jAL1f1h/TALyv6j/DALjgAK/DAL0gEK/DALlgOj/DALiwRh/TALcgXg/jAL8AMAAKAM1QMBAaAMTANVAqAMuwL/AqAMsAGHA6AM8ACHA6AM5f//AqAMVP9VAqAMy/4BAaAMsP4AAKAMy/7//qAMVP+r/aAM5f8B/aAM8AB5/KAMsAF5/KAMuwIB/aAMTAOr/aAM1QP//qAM"]],[["g","3f1c19",10,1,"1Qdw/5wA0wd+/5wAxQeQ/5wAuweQ/5wArQd+/5wAqwdw/5wArQdi/5wAuwdQ/5wAxQdQ/5wA0wdi/5wA5gdw/6cA4geK/6cAyAer/6cAuAer/6cAngeK/6cAmgdw/6cAngdW/6cAuAc1/6cAyAc1/6cA4gdW/6cA7wdw/7cA6geQ/7cAyge5/7cAtge5/7cAlgeQ/7cAkQdw/7cAlgdQ/7cAtgcn/7cAygcn/7cA6gdQ/7cA7wdw/8kA6geQ/8kAyge5/8kAtge5/8kAlgeQ/8kAkQdw/8kAlgdQ/8kAtgcn/8kAygcn/8kA6gdQ/8kA5gdw/9kA4geK/9kAyAer/9kAuAer/9kAngeK/9kAmgdw/9kAngdW/9kAuAc1/9kAyAc1/9kA4gdW/9kA1Qdw/+QA0wd+/+QAxQeQ/+QAuweQ/+QArQd+/+QAqwdw/+QArQdi/+QAuwdQ/+QAxQdQ/+QA0wdi/+QA"],["g","3f1c19",10,1,"1QeQAJwA0weeAJwAxQewAJwAuwewAJwArQeeAJwAqweQAJwArQeCAJwAuwdwAJwAxQdwAJwA0weCAJwA5geQAKcA4geqAKcAyAfLAKcAuAfLAKcAngeqAKcAmgeQAKcAngd2AKcAuAdVAKcAyAdVAKcA4gd2AKcA7weQALcA6gewALcAygfZALcAtgfZALcAlgewALcAkQeQALcAlgdwALcAtgdHALcAygdHALcA6gdwALcA7weQAMkA6gewAMkAygfZAMkAtgfZAMkAlgewAMkAkQeQAMkAlgdwAMkAtgdHAMkAygdHAMkA6gdwAMkA5geQANkA4geqANkAyAfLANkAuAfLANkAngeqANkAmgeQANkAngd2ANkAuAdVANkAyAdVANkA4gd2ANkA1QeQAOQA0weeAOQAxQewAOQAuwewAOQArQeeAOQAqweQAOQArQeCAOQAuwdwAOQAxQdwAOQA0weCAOQA"],["t","84472f",0.0024,0,"gP5A+VADsP5A+aACIP8w+fAB"],["t","84472f",0.0024,0,"gP7ABlADsP7ABqACIP/QBvAB"],["t","ff9a17",0.0018,1,"SgcAABgEJQdAASIEuAZ0Ak4EBwaPA1YEGQWIBGME9wNUBYkErALrBY4ERQFIBqcE0P9oBt8EW/5IBvwE9PzrBTMFqftUBXkFh/qIBJUFmfmPA74F6Ph0At0Fe/hAAcoFVvgAAMgFe/jA/r4F6PiM/ZIFmflx/IoFh/p4+30Fqfus+lcF9PwV+lIFW/64+TkF0P+Y+QEFRQG4+eQErAIV+q0E9wOs+mcEGQV4+0sEBwZx/CIEuAaM/QMEJQfA/hYE"],["t","0b2441",0.0018,1,"UAcAAHgEKwdCAYIEvgZ3Aq4EDAaUA7YEHgWNBMME+wNaBekErwLzBe4ERwFQBgcF0P9wBj8FWf5QBlwF8fzzBZMFpftaBdkFgvqNBPUFlPmUAx4G4vh3Aj0GdfhCASoGUPgAACgGdfi+/h4G4viJ/fIFlPls/OoFgvpz+90Fpfum+rcF8fwN+rIFWf6w+ZkF0P+Q+WEFRwGw+UQFrwIN+g0F+wOm+scEHgVz+6sEDAZs/IIEvgaJ/WMEKwe+/nYE"],["t","e0ded1",0.0018,1,"UAcAABgGKwdIASIGvgaDAk4GDAalA1YGHgWkBGMG+wN1BYkGrwIQBo4GRwFwBqcG0P+QBt8GWf5wBvwG8fwQBjMHpft1BXkHgvqkBJUHlPmlA74H4viDAt0HdfhIAcoHUPgAAMgHdfi4/r4H4vh9/ZIHlPlb/IoHgvpc+30HpfuL+lcH8fzw+VIHWf6Q+TkH0P9w+QEHRwGQ+eQGrwLw+a0G+wOL+mcGHgVc+0sGDAZb/CIGvgZ9/QMGKwe4/hYG"],["g","84472f",10,1,"DwcAADAABAcbADAA1AY0ADAArAY0ADAAfAYbADAAcQYAADAAfAbl/zAArAbM/zAA1AbM/zAABAfl/zAAWAcAAF4ARAc0AF4A5wZkAF4AmQZkAF4APAY0AF4AKAYAAF4APAbM/14AmQac/14A5wac/14ARAfM/14AlwcAAKgAegdKAKgA+AaOAKgAiAaOAKgABgZKAKgA6QUAAKgABga2/6gAiAZy/6gA+AZy/6gAege2/6gAxwcAAAgBpAdaAAgBBAeuAAgBfAauAAgB3AVaAAgBuQUAAAgB3AWm/wgBfAZS/wgBBAdS/wgBpAem/wgB5gcAAHgBvgdkAHgBDAfCAHgBdAbCAHgBwgVkAHgBmgUAAHgBwgWc/3gBdAY+/3gBDAc+/3gBvgec/3gB8AcAAPABxwdoAPABDwfJAPABcQbJAPABuQVoAPABkAUAAPABuQWY//ABcQY3//ABDwc3//ABxweY//AB5gcAAGgCvgdkAGgCDAfCAGgCdAbCAGgCwgVkAGgCmgUAAGgCwgWc/2gCdAY+/2gCDAc+/2gCvgec/2gCxwcAANgCpAdaANgCBAeuANgCfAauANgC3AVaANgCuQUAANgC3AWm/9gCfAZS/9gCBAdS/9gCpAem/9gClwcAADgDegdKADgD+AaOADgDiAaOADgDBgZKADgD6QUAADgDBga2/zgDiAZy/zgD+AZy/zgDege2/zgDWAcAAIIDRAc0AIID5wZkAIIDmQZkAIIDPAY0AIIDKAYAAIIDPAbM/4IDmQac/4ID5wac/4IDRAfM/4IDDwcAALADBAcbALAD1AY0ALADrAY0ALADfAYbALADcQYAALADfAbl/7ADrAbM/7AD1AbM/7ADBAfl/7AD"],["t","201516",0.004,0,"8AYQ/+ACoAbA/UADIAaA/IADQAWw+0AD"],["t","201516",0.004,0,"8AbwAOACoAZAAkADIAaAA4ADQAVQBEAD"],["g","84472f",32,1,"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"],["g","763924",10,1,"Zv+A+X8BXP+M+X8BQf+T+X8BH/+T+X8BBP+M+X8B+v6A+X8BBP90+X8BH/9t+X8BQf9t+X8BXP90+X8Bl/+A+aoBhP+W+aoBUP+k+aoBEP+k+aoB3P6W+aoByf6A+aoB3P5q+aoBEP9c+aoBUP9c+aoBhP9q+aoBvv+A+e0Bo/+e+e0BXP+x+e0BBP+x+e0Bvf6e+e0Bov6A+e0Bvf5i+e0BBP9P+e0BXP9P+e0Bo/9i+e0B1/+A+UICt/+k+UICZP+6+UIC/P66+UICqf6k+UICif6A+UICqf5c+UIC/P5G+UICZP9G+UICt/9c+UIC4P+A+aACvv+m+aACZv+9+aAC+v69+aACov6m+aACgP6A+aACov5a+aAC+v5D+aACZv9D+aACvv9a+aAC1/+A+f4Ct/+k+f4CZP+6+f4C/P66+f4Cqf6k+f4Cif6A+f4Cqf5c+f4C/P5G+f4CZP9G+f4Ct/9c+f4Cvv+A+VMDo/+e+VMDXP+x+VMDBP+x+VMDvf6e+VMDov6A+VMDvf5i+VMDBP9P+VMDXP9P+VMDo/9i+VMDl/+A+ZYDhP+W+ZYDUP+k+ZYDEP+k+ZYD3P6W+ZYDyf6A+ZYD3P5q+ZYDEP9c+ZYDUP9c+ZYDhP9q+ZYDZv+A+cEDXP+M+cEDQf+T+cEDH/+T+cEDBP+M+cED+v6A+cEDBP90+cEDH/9t+cEDQf9t+cEDXP90+cED"],["g","763924",10,1,"Zv+ABn8BXP+MBn8BQf+TBn8BH/+TBn8BBP+MBn8B+v6ABn8BBP90Bn8BH/9tBn8BQf9tBn8BXP90Bn8Bl/+ABqoBhP+WBqoBUP+kBqoBEP+kBqoB3P6WBqoByf6ABqoB3P5qBqoBEP9cBqoBUP9cBqoBhP9qBqoBvv+ABu0Bo/+eBu0BXP+xBu0BBP+xBu0Bvf6eBu0Bov6ABu0Bvf5iBu0BBP9PBu0BXP9PBu0Bo/9iBu0B1/+ABkICt/+kBkICZP+6BkIC/P66BkICqf6kBkICif6ABkICqf5cBkIC/P5GBkICZP9GBkICt/9cBkIC4P+ABqACvv+mBqACZv+9BqAC+v69BqACov6mBqACgP6ABqACov5aBqAC+v5DBqACZv9DBqACvv9aBqAC1/+ABv4Ct/+kBv4CZP+6Bv4C/P66Bv4Cqf6kBv4Cif6ABv4Cqf5cBv4C/P5GBv4CZP9GBv4Ct/9cBv4Cvv+ABlMDo/+eBlMDXP+xBlMDBP+xBlMDvf6eBlMDov6ABlMDvf5iBlMDBP9PBlMDXP9PBlMDo/9iBlMDl/+ABpYDhP+WBpYDUP+kBpYDEP+kBpYD3P6WBpYDyf6ABpYD3P5qBpYDEP9cBpYDUP9cBpYDhP9qBpYDZv+ABsEDXP+MBsEDQf+TBsEDH/+TBsEDBP+MBsED+v6ABsEDBP90BsEDH/9tBsEDQf9tBsEDXP90BsED"],["g","84472f",18,1,"tv8g+kwAtP8t+kwAoP9D+kgAkP9L+kUAff9Q+kEAVf9Q+joAQv9L+jYAMv9D+jMAHv8t+i8AHP8g+i8AHv8T+i8AMv/9+TMAQv/1+TYAVf/w+ToAff/w+UEAkP/1+UUAoP/9+UgAtP8T+kwA8/8g+pMA7v85+pIAyP9k+ooAqf9z+oQAhf99+n4AOP99+m8AFP9z+mgA9f5k+mIAzv45+loAyf4g+lkAzv4H+loA9f7c+WIAFP/N+WgAOP/D+W8Ahf/D+X4Aqf/N+YQAyP/c+YoA7v8H+pIAIAAg+vkAGQBD+vcA4v+A+u0Atv+W+uQAhP+j+tsAFv+j+sYA4/6W+rwAuP6A+rMAgf5D+qkAev4g+qcAgf79+akAuP7A+bMA4/6q+bwAFv+d+cYAhP+d+dsAtv+q+eQA4v/A+e0AGQD9+fcAOQAg+ncBMABL+nUB7f+W+mgBuP+w+l4Bef/B+lIB8/7B+jgBtf6w+iwBgP6W+iIBPf5L+hUBNP4g+hMBPf71+RUBgP6q+SIBtf6Q+SwB8/5/+TgBef9/+VIBuP+Q+V4B7f+q+WgBMAD1+XUBPQAg+gUCMwBQ+gMC6P+j+vUBrP/B+ukBZ//T+twB0v7T+r8BjP7B+rIBUP6j+qYBBv5Q+pgB/P0g+pYBBv7w+ZgBUP6d+aYBjP5/+bIB0v5t+b8BZ/9t+dwBrP9/+ekB6P+d+fUBMwDw+QMCKwAg+pkCIABS+pcC0/+o+okClf/G+n0CTf/Z+m8Cs/7Z+lECa/7G+kMCLf6o+jcC4P1S+ikC1f0g+icC4P3u+SkCLf6Y+TcCa/56+UMCs/5n+VECTf9n+W8Clf96+X0C0/+Y+YkCIADu+ZcCBAAg+ioD+v9Q+igDsP+j+hoDdP/B+g4DLv/T+gEDmf7T+uQCVP7B+tcCGP6j+ssCzf1Q+r0Cw/0g+rsCzf3w+b0CGP6d+csCVP5/+dcCmf5t+eQCLv9t+QEDdP9/+Q4DsP+d+RoD+v/w+SgDzP8g+q0Dw/9L+qsDgP+W+p4DS/+w+pQDDf/B+ogDh/7B+m4DSP6w+mIDE/6W+lgD0P1L+ksDx/0g+kkD0P31+UsDE/6q+VgDSP6Q+WIDh/5/+W4DDf9/+YgDS/+Q+ZQDgP+q+Z4Dw//1+asDhv8g+hkEf/9D+hcESP+A+g0EHf+W+gQE6v6j+voDfP6j+uUDSv6W+twDHv6A+tMD5/1D+skD4P0g+scD5/39+ckDHv7A+dMDSv6q+dwDfP6d+eUD6v6d+foDHf+q+QQESP/A+Q0Ef//9+RcEN/8g+mcEMv85+mYEC/9k+l4E7P5z+lgEyP59+lEEe/59+kIEV/5z+jwEOP5k+jYEEv45+i4EDf4g+i0EEv4H+i4EOP7c+TYEV/7N+TwEe/7D+UIEyP7D+VEE7P7N+VgEC//c+V4EMv8H+mYE5P4g+pEE4v4t+pEEzv5D+o0Evv5L+ooEq/5Q+oYEg/5Q+n8EcP5L+nsEYP5D+ngETP4t+nQESv4g+nQETP4T+nQEYP79+XgEcP71+XsEg/7w+X8Eq/7w+YYEvv71+YoEzv79+Y0E4v4T+pEE"],["g","84472f",18,1,"tv/gBUwAtP/tBUwAoP8DBkgAkP8LBkUAff8QBkEAVf8QBjoAQv8LBjYAMv8DBjMAHv/tBS8AHP/gBS8AHv/TBS8AMv+9BTMAQv+1BTYAVf+wBToAff+wBUEAkP+1BUUAoP+9BUgAtP/TBUwA8//gBZMA7v/5BZIAyP8kBooAqf8zBoQAhf89Bn4AOP89Bm8AFP8zBmgA9f4kBmIAzv75BVoAyf7gBVkAzv7HBVoA9f6cBWIAFP+NBWgAOP+DBW8Ahf+DBX4Aqf+NBYQAyP+cBYoA7v/HBZIAIADgBfkAGQADBvcA4v9ABu0Atv9WBuQAhP9jBtsAFv9jBsYA4/5WBrwAuP5ABrMAgf4DBqkAev7gBacAgf69BakAuP6ABbMA4/5qBbwAFv9dBcYAhP9dBdsAtv9qBeQA4v+ABe0AGQC9BfcAOQDgBXcBMAALBnUB7f9WBmgBuP9wBl4Bef+BBlIB8/6BBjgBtf5wBiwBgP5WBiIBPf4LBhUBNP7gBRMBPf61BRUBgP5qBSIBtf5QBSwB8/4/BTgBef8/BVIBuP9QBV4B7f9qBWgBMAC1BXUBPQDgBQUCMwAQBgMC6P9jBvUBrP+BBukBZ/+TBtwB0v6TBr8BjP6BBrIBUP5jBqYBBv4QBpgB/P3gBZYBBv6wBZgBUP5dBaYBjP4/BbIB0v4tBb8BZ/8tBdwBrP8/BekB6P9dBfUBMwCwBQMCKwDgBZkCIAASBpcC0/9oBokClf+GBn0CTf+ZBm8Cs/6ZBlECa/6GBkMCLf5oBjcC4P0SBikC1f3gBScC4P2uBSkCLf5YBTcCa/46BUMCs/4nBVECTf8nBW8Clf86BX0C0/9YBYkCIACuBZcCBADgBSoD+v8QBigDsP9jBhoDdP+BBg4DLv+TBgEDmf6TBuQCVP6BBtcCGP5jBssCzf0QBr0Cw/3gBbsCzf2wBb0CGP5dBcsCVP4/BdcCmf4tBeQCLv8tBQEDdP8/BQ4DsP9dBRoD+v+wBSgDzP/gBa0Dw/8LBqsDgP9WBp4DS/9wBpQDDf+BBogDh/6BBm4DSP5wBmIDE/5WBlgD0P0LBksDx/3gBUkD0P21BUsDE/5qBVgDSP5QBWIDh/4/BW4DDf8/BYgDS/9QBZQDgP9qBZ4Dw/+1BasDhv/gBRkEf/8DBhcESP9ABg0EHf9WBgQE6v5jBvoDfP5jBuUDSv5WBtwDHv5ABtMD5/0DBskD4P3gBccD5/29BckDHv6ABdMDSv5qBdwDfP5dBeUD6v5dBfoDHf9qBQQESP+ABQ0Ef/+9BRcEN//gBWcEMv/5BWYEC/8kBl4E7P4zBlgEyP49BlEEe/49BkIEV/4zBjwEOP4kBjYEEv75BS4EDf7gBS0EEv7HBS4EOP6cBTYEV/6NBTwEe/6DBUIEyP6DBVEE7P6NBVgEC/+cBV4EMv/HBWYE5P7gBZEE4v7tBZEEzv4DBo0Evv4LBooEq/4QBoYEg/4QBn8EcP4LBnsEYP4DBngETP7tBXQESv7gBXQETP7TBXQEYP69BXgEcP61BXsEg/6wBX8Eq/6wBYYEvv61BYoEzv69BY0E4v7TBZEE"],["g","3f1c19",10,1,"MQZw/bsBJgbB/bsBCQbs/bsB9wXs/bsB2gXB/bsBzwVw/bsB2gUf/bsB9wX0/LsBCQb0/LsBJgYf/bsBXQZw/dcBRwYI/tcBEAZZ/tcB8AVZ/tcBuQUI/tcBowVw/dcBuQXY/NcB8AWH/NcBEAaH/NcBRwbY/NcBfQZw/QECYAY9/gECFgaq/gEC6gWq/gECoAU9/gECgwVw/QECoAWj/AEC6gU2/AECFgY2/AECYAaj/AECjgZw/TQCbQZZ/jQCGQbV/jQC5wXV/jQCkwVZ/jQCcgVw/TQCkwWH/DQC5wUL/DQCGQYL/DQCbQaH/DQCjgZw/WwCbQZZ/mwCGQbV/mwC5wXV/mwCkwVZ/mwCcgVw/WwCkwWH/GwC5wUL/GwCGQYL/GwCbQaH/GwCfQZw/Z8CYAY9/p8CFgaq/p8C6gWq/p8CoAU9/p8CgwVw/Z8CoAWj/J8C6gU2/J8CFgY2/J8CYAaj/J8CXQZw/ckCRwYI/skCEAZZ/skC8AVZ/skCuQUI/skCowVw/ckCuQXY/MkC8AWH/MkCEAaH/MkCRwbY/MkCMQZw/eUCJgbB/eUCCQbs/eUC9wXs/eUC2gXB/eUCzwVw/eUC2gUf/eUC9wX0/OUCCQb0/OUCJgYf/eUC"],["g","3f1c19",10,1,"MQaQArsBJgbhArsBCQYMA7sB9wUMA7sB2gXhArsBzwWQArsB2gU/ArsB9wUUArsBCQYUArsBJgY/ArsBXQaQAtcBRwYoA9cBEAZ5A9cB8AV5A9cBuQUoA9cBowWQAtcBuQX4AdcB8AWnAdcBEAanAdcBRwb4AdcBfQaQAgECYAZdAwECFgbKAwEC6gXKAwECoAVdAwECgwWQAgECoAXDAQEC6gVWAQECFgZWAQECYAbDAQECjgaQAjQCbQZ5AzQCGQb1AzQC5wX1AzQCkwV5AzQCcgWQAjQCkwWnATQC5wUrATQCGQYrATQCbQanATQCjgaQAmwCbQZ5A2wCGQb1A2wC5wX1A2wCkwV5A2wCcgWQAmwCkwWnAWwC5wUrAWwCGQYrAWwCbQanAWwCfQaQAp8CYAZdA58CFgbKA58C6gXKA58CoAVdA58CgwWQAp8CoAXDAZ8C6gVWAZ8CFgZWAZ8CYAbDAZ8CXQaQAskCRwYoA8kCEAZ5A8kC8AV5A8kCuQUoA8kCowWQAskCuQX4AckC8AWnAckCEAanAckCRwb4AckCMQaQAuUCJgbhAuUCCQYMA+UC9wUMA+UC2gXhAuUCzwWQAuUC2gU/AuUC9wUUAuUCCQYUAuUCJgY/AuUC"],["t","84472f",0.0032,1,"4P+Q+YACuP+Q+TIDcv+Q+cgDGP+Q+S0EuP6Q+VAEYP6Q+S0EH/6Q+cgD/f2Q+TIDAP6Q+YACKP6Q+c4Bbv6Q+TgByP6Q+dMAKP+Q+bAAgP+Q+dMAwf+Q+TgB4/+Q+c4B"],["t","84472f",0.0032,1,"4P9wBoACuP9wBjIDcv9wBsgDGP9wBi0EuP5wBlAEYP5wBi0EH/5wBsgD/f1wBjIDAP5wBoACKP5wBs4Bbv5wBjgByP5wBtMAKP9wBrAAgP9wBtMAwf9wBjgB4/9wBs4B"],["g","1e1721",10,1,"wAag/fABvQa4/fABswbE/fABrQbE/fABowa4/fABoAag/fABowaI/fABrQZ8/fABswZ8/fABvQaI/fABzwag/QICyAbM/QICtQbk/QICqwbk/QICmAbM/QICkQag/QICmAZ0/QICqwZc/QICtQZc/QICyAZ0/QIC2gag/R0C0Abc/R0Ctwb7/R0CqQb7/R0CkAbc/R0Chgag/R0CkAZk/R0CqQZF/R0CtwZF/R0C0AZk/R0C3wag/T4C1Abk/T4CuAYI/j4CqAYI/j4CjAbk/T4CgQag/T4CjAZc/T4CqAY4/T4CuAY4/T4C1AZc/T4C3wag/WIC1Abk/WICuAYI/mICqAYI/mICjAbk/WICgQag/WICjAZc/WICqAY4/WICuAY4/WIC1AZc/WIC2gag/YMC0Abc/YMCtwb7/YMCqQb7/YMCkAbc/YMChgag/YMCkAZk/YMCqQZF/YMCtwZF/YMC0AZk/YMCzwag/Z4CyAbM/Z4CtQbk/Z4Cqwbk/Z4CmAbM/Z4CkQag/Z4CmAZ0/Z4CqwZc/Z4CtQZc/Z4CyAZ0/Z4CwAag/bACvQa4/bACswbE/bACrQbE/bACowa4/bACoAag/bACowaI/bACrQZ8/bACswZ8/bACvQaI/bAC"],["g","1e1721",10,1,"wAZgAvABvQZ4AvABswaEAvABrQaEAvABowZ4AvABoAZgAvABowZIAvABrQY8AvABswY8AvABvQZIAvABzwZgAgICyAaMAgICtQakAgICqwakAgICmAaMAgICkQZgAgICmAY0AgICqwYcAgICtQYcAgICyAY0AgIC2gZgAh0C0AacAh0Ctwa7Ah0CqQa7Ah0CkAacAh0ChgZgAh0CkAYkAh0CqQYFAh0CtwYFAh0C0AYkAh0C3wZgAj4C1AakAj4CuAbIAj4CqAbIAj4CjAakAj4CgQZgAj4CjAYcAj4CqAb4AT4CuAb4AT4C1AYcAj4C3wZgAmIC1AakAmICuAbIAmICqAbIAmICjAakAmICgQZgAmICjAYcAmICqAb4AWICuAb4AWIC1AYcAmIC2gZgAoMC0AacAoMCtwa7AoMCqQa7AoMCkAacAoMChgZgAoMCkAYkAoMCqQYFAoMCtwYFAoMC0AYkAoMCzwZgAp4CyAaMAp4CtQakAp4CqwakAp4CmAaMAp4CkQZgAp4CmAY0Ap4CqwYcAp4CtQYcAp4CyAY0Ap4CwAZgArACvQZ4ArACswaEArACrQaEArACowZ4ArACoAZgArACowZIArACrQY8ArACswY8ArACvQZIArAC"],["g","d7b99c",10,1,"awZw/foBZQas/foBVQbM/foBSwbM/foBOwas/foBNQZw/foBOwY0/foBSwYU/foBVQYU/foBZQY0/foBgwZw/QoCdwbg/QoCWQYc/goCRwYc/goCKQbg/QoCHQZw/QoCKQYA/QoCRwbE/AoCWQbE/AoCdwYA/QoClQZw/SIChQYH/iICXAZY/iICRAZY/iICGwYH/iICCwZw/SICGwbZ/CICRAaI/CICXAaI/CIChQbZ/CICnwZw/UACjAYc/kACXgZ4/kACQgZ4/kACFAYc/kACAQZw/UACFAbE/EACQgZo/EACXgZo/EACjAbE/EACnwZw/WACjAYc/mACXgZ4/mACQgZ4/mACFAYc/mACAQZw/WACFAbE/GACQgZo/GACXgZo/GACjAbE/GAClQZw/X4ChQYH/n4CXAZY/n4CRAZY/n4CGwYH/n4CCwZw/X4CGwbZ/H4CRAaI/H4CXAaI/H4ChQbZ/H4CgwZw/ZYCdwbg/ZYCWQYc/pYCRwYc/pYCKQbg/ZYCHQZw/ZYCKQYA/ZYCRwbE/JYCWQbE/JYCdwYA/ZYCawZw/aYCZQas/aYCVQbM/aYCSwbM/aYCOwas/aYCNQZw/aYCOwY0/aYCSwYU/aYCVQYU/aYCZQY0/aYC"],["g","d7b99c",10,1,"awaQAvoBZQbMAvoBVQbsAvoBSwbsAvoBOwbMAvoBNQaQAvoBOwZUAvoBSwY0AvoBVQY0AvoBZQZUAvoBgwaQAgoCdwYAAwoCWQY8AwoCRwY8AwoCKQYAAwoCHQaQAgoCKQYgAgoCRwbkAQoCWQbkAQoCdwYgAgoClQaQAiIChQYnAyICXAZ4AyICRAZ4AyICGwYnAyICCwaQAiICGwb5ASICRAaoASICXAaoASIChQb5ASICnwaQAkACjAY8A0ACXgaYA0ACQgaYA0ACFAY8A0ACAQaQAkACFAbkAUACQgaIAUACXgaIAUACjAbkAUACnwaQAmACjAY8A2ACXgaYA2ACQgaYA2ACFAY8A2ACAQaQAmACFAbkAWACQgaIAWACXgaIAWACjAbkAWAClQaQAn4ChQYnA34CXAZ4A34CRAZ4A34CGwYnA34CCwaQAn4CGwb5AX4CRAaoAX4CXAaoAX4ChQb5AX4CgwaQApYCdwYAA5YCWQY8A5YCRwY8A5YCKQYAA5YCHQaQApYCKQYgApYCRwbkAZYCWQbkAZYCdwYgApYCawaQAqYCZQbMAqYCVQbsAqYCSwbsAqYCOwbMAqYCNQaQAqYCOwZUAqYCSwY0AqYCVQY0AqYCZQZUAqYC"],["t","84472f",0.0032,0,"EAfg/uD+MAcAANj+EAcgAeD+"],["g","84472f",10,1,"ngdq/40AmAeE/40AiQeU/40AdweU/40AaAeE/40AYgdq/40AaAdP/40Adwc//40AiQc//40AmAdP/40AuAdq/5wArgeb/5wAkQe6/5wAbwe6/5wAUgeb/5wASAdq/5wAUgc4/5wAbwcZ/5wAkQcZ/5wArgc4/5wAzgdq/7MAvweu/7MAmAfY/7MAaAfY/7MAQQeu/7MAMgdq/7MAQQcl/7MAaAf7/rMAmAf7/rMAvwcl/7MA2wdq/9AAyge6/9AAnAfs/9AAZAfs/9AANge6/9AAJQdq/9AANgcZ/9AAZAfn/tAAnAfn/tAAygcZ/9AA4Adq//AAzge+//AAngfz//AAYgfz//AAMge+//AAIAdq//AAMgcV//AAYgfh/vAAngfh/vAAzgcV//AA2wdq/xAByge6/xABnAfs/xABZAfs/xABNge6/xABJQdq/xABNgcZ/xABZAfn/hABnAfn/hABygcZ/xABzgdq/y0Bvweu/y0BmAfY/y0BaAfY/y0BQQeu/y0BMgdq/y0BQQcl/y0BaAf7/i0BmAf7/i0Bvwcl/y0BuAdq/0QBrgeb/0QBkQe6/0QBbwe6/0QBUgeb/0QBSAdq/0QBUgc4/0QBbwcZ/0QBkQcZ/0QBrgc4/0QBngdq/1MBmAeE/1MBiQeU/1MBdweU/1MBaAeE/1MBYgdq/1MBaAdP/1MBdwc//1MBiQc//1MBmAdP/1MB"],["g","84472f",10,1,"ngeWAI0AmAexAI0AiQfBAI0AdwfBAI0AaAexAI0AYgeWAI0AaAd8AI0AdwdsAI0AiQdsAI0AmAd8AI0AuAeWAJwArgfIAJwAkQfnAJwAbwfnAJwAUgfIAJwASAeWAJwAUgdlAJwAbwdGAJwAkQdGAJwArgdlAJwAzgeWALMAvwfbALMAmAcFAbMAaAcFAbMAQQfbALMAMgeWALMAQQdSALMAaAcoALMAmAcoALMAvwdSALMA2weWANAAygfnANAAnAcZAdAAZAcZAdAANgfnANAAJQeWANAANgdGANAAZAcUANAAnAcUANAAygdGANAA4AeWAPAAzgfrAPAAngcfAfAAYgcfAfAAMgfrAPAAIAeWAPAAMgdCAPAAYgcNAPAAngcNAPAAzgdCAPAA2weWABABygfnABABnAcZARABZAcZARABNgfnABABJQeWABABNgdGABABZAcUABABnAcUABABygdGABABzgeWAC0BvwfbAC0BmAcFAS0BaAcFAS0BQQfbAC0BMgeWAC0BQQdSAC0BaAcoAC0BmAcoAC0BvwdSAC0BuAeWAEQBrgfIAEQBkQfnAEQBbwfnAEQBUgfIAEQBSAeWAEQBUgdlAEQBbwdGAEQBkQdGAEQBrgdlAEQBngeWAFMBmAexAFMBiQfBAFMBdwfBAFMBaAexAFMBYgeWAFMBaAd8AFMBdwdsAFMBiQdsAFMBmAd8AFMB"],["g","e0ded1",32,1,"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"],["g","312222",32,1,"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"],["h","140f12",0.02,0,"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"],["t","3f1c19",0.0028,0,"4AYQ/iD/QAdA/0D/SAcAADD/QAfAAED/4AbwASD/"],["h","241a18",0.014,0,"bgO5+k4J5AIHBScK1P6yAhUNLf+H/NcMDf0w+/UK1vx3AM0Nv/m5/UsKugDQAoQNjwWO/FAJVQZRABsKUASCAhwMBwU+BHUJOAInBGsMXv2FBB0MivmvADwKAfw9++II+/s6BJoK3v1o+s4JrPpB/CwL8wYwAI0JCASOA4ILQACHAm8NjPx1/NsMzASV/ccL/Pof/AEITv64BTkJlgOWAU8N4gFUBVkKAvp3AZ8LowFk+rwKS/wGAy4Mkf+7BbwJOgb7/y8KN/qgAUELzP25BRIJYP0RAnUNhgItBUMKcAAVBsQJIgZe/hoKQ/mR/lUJmwIbAPMNHgSV+44KNAF2+84LigGb+osL5wXZAasJHwJk+s8I5vzT+k0L2wbpAJAJCvtV/HAIFwXq+4kIsgNZBIIKMAPFBBILcAD7As4NoAV/A8EIEAN7+lMK4wOfAl8Mu/wG+1gLfwTjA2ELiAWK/BEJnwLr/GQMY/tGAYMMdP1eA/gMzfukACYNa/uY+7gJSflq/l8JDQQA/xENfPp2AVIMg/5S/OkMAwaJ/pYLjgPYA/gL6Py7AksNrP9l/XQNzQES/JcMW/+k+ysNxPrc/LgIYAZb/pMJ6vuLBA0IpfpQA6MJB/3VBOUHiALM+kEJ"]],[["g","091e39",32,1,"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"],["g","0b2441",18,1,"8AcAAAAEdQf0AwAEFQZvBwAE+AMDCgAEYQFjCwAEn/5jCwAECPwDCgAE6/lvBwAEi/j0AwAEEPgAAAAEi/gM/AAE6/mR+AAECPz99QAEn/6d9AAEYQGd9AAE+AP99QAEFQaR+AAEdQcM/AAEIAgAAJAEowcKBJAEOQaYB5AEEAQ7CpAEaQGiC5AEl/6iC5AE8Ps7CpAEx/mYB5AEXfgKBJAE4PcAAJAEXfj2+5AEx/lo+JAE8PvF9ZAEl/5e9JAEaQFe9JAEEATF9ZAEOQZo+JAEowf2+5AEMAgAAKAFsgcKBKAFRgaYB6AFGAQ7CqAFbAGiC6AFlP6iC6AF6Ps7CqAFuvmYB6AFTvgKBKAF0PcAAKAFTvj2+6AFuvlo+KAF6PvF9aAFlP5e9KAFbAFe9KAFGATF9aAFRgZo+KAFsgf2+6AFIAgAAJAGowf6A5AGOQZ5B5AGEAQRCpAGaQFzC5AGl/5zC5AG8PsRCpAGx/l5B5AGXfj6A5AG4PcAAJAGXfgG/JAGx/mH+JAG8Pvv9ZAGl/6N9JAGaQGN9JAGEATv9ZAGOQaH+JAGowcG/JAGAAgAABAHhAfkAxAHIQZQBxAHAATaCRAHZAE0CxAHnP40CxAHAPzaCRAH3/lQBxAHfPjkAxAHAPgAABAHfPgc/BAH3/mw+BAHAPwm9hAHnP7M9BAHZAHM9BAHAAQm9hAHIQaw+BAHhAcc/BAHsAcAAJAHOQfDA5AH5AUSB5AH2AOHCZAHVgHVCpAHqv7VCpAHKPyHCZAHHPoSB5AHx/jDA5AHUPgAAJAHx/g9/JAHHPru+JAHKPx59pAHqv4r9ZAHVgEr9ZAH2AN59pAH5AXu+JAHOQc9/JAH"],["t","0b172d",0.00158,1,"GwgAABAF1AcPAxAFBQfoBRAFuwVaCBAFDQQ7ChAFGQJpCxAFAADQCxAF5/1pCxAF8/s7ChAFRfpaCBAF+/joBRAFLPgPAxAF5fcAABAFLPjx/BAF+/gY+hAFRfqm9xAF8/vF9RAF5/2X9BAFAAAw9BAFGQKX9BAFDQTF9RAFuwWm9xAFBQcY+hAF1Afx/BAF"],["t","0b172d",0.00158,1,"LQgAABAG5QcPAxAGFAfoBRAGyAVaCBAGFgQ7ChAGHgJpCxAGAADQCxAG4v1pCxAG6vs7ChAGOPpaCBAG7PjoBRAGG/gPAxAG0/cAABAGG/jx/BAG7PgY+hAGOPqm9xAG6vvF9RAG4v2X9BAGAAAw9BAGHgKX9BAGFgTF9RAGyAWm9xAGFAcY+hAG5Qfx/BAG"],["t","1eacd9",0.00158,1,"QQgAADAH+QcPAzAHJgfoBTAH1gVaCDAHIAQ7CjAHIwJpCzAHAADQCzAH3f1pCzAH4Ps7CjAHKvpaCDAH2vjoBTAHB/gPAzAHv/cAADAHB/jx/DAH2vgY+jAHKvqm9zAH4PvF9TAH3f2X9DAHAAAw9DAHIwKX9DAHIATF9TAH1gWm9zAHJgcY+jAH+Qfx/DAH"]],[["t","c6d2cf",0.00255,0,"APyA/bAHYPyT/oAIsPxgAKAIC/1gAuAH"],["t","c6d2cf",0.00255,0,"APyAArAHYPxtAYAIsPyg/6AIC/2g/eAH"],["t","c6d2cf",0.00255,0,"Sv3I/egGqv28/rgH+v1VANgHVf4cAhgH"],["t","c6d2cf",0.00255,0,"Sv04AugGqv1EAbgH+v2r/9gHVf7k/RgH"],["t","c6d2cf",0.00255,0,"k/4Q/iAG8/7l/vAGQ/9KABAHnv/XAVAG"],["t","c6d2cf",0.00255,0,"k/7wASAG8/4bAfAGQ/+2/xAHnv8p/lAG"],["t","c6d2cf",0.00255,0,"3f9Y/lgFPQAO/ygGjQBAAEgG6ACTAYgF"],["t","c6d2cf",0.00255,0,"3f+oAVgFPQDyACgGjQDA/0gG6ABt/ogF"],["t","c6d2cf",0.00255,0,"JgGg/pAEhgE3/2AF1gE1AIAFMgJOAcAE"],["t","c6d2cf",0.00255,0,"JgFgAZAEhgHJAGAF1gHL/4AFMgKy/sAE"],["g","cfcec0",18,1,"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"],["g","1eacd9",18,1,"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"],["t","1eacd9",0.0032,0,"AP1Q/TAHgP/A/MAFgAJQ/MAEEAVw/NAD"],["t","1eacd9",0.0032,0,"AP2wAjAHgP9AA8AFgAKwA8AEEAWQA9AD"],["t","db6d18",0.0044,0,"4PcA/sAD8Pjw/GAFYPrA/LAFwPuw/HAEQP2A/GAD4P4w/LAC"],["t","db6d18",0.0044,0,"4PcAAsAD8PgQA2AFYPpAA7AFwPtQA3AEQP2AA2AD4P7QA7AC"],["t","4ab5dc",0.0045,0,"8Phw/8AG0PiA/5AI8PgAAAAJQPmQAJAIYPmwACAH"],["g","152942",18,1,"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"],["g","172a40",18,1,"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"],["g","152942",18,1,"nf0AAFEFmP0gAFMFbf1YAGgFS/1sAHgFI/14AIoFzvx4ALIFpvxsAMUFhPxYANUFWfwgAOkFVPwAAOwFWfzg/+kFhPyo/9UFpvyU/8UFzvyI/7IFI/2I/4oFS/2U/3gFbf2o/2gFmP3g/1MFR/4AACoFPP4+AC8F6f2qAFYFp/3QAHUFW/3oAJkFtvzoAOYFafzQAAsGJ/yqACoG1fs+AFAGyvsAAFYG1fvC/1AGJ/xW/yoGafww/wsGtvwY/+YFW/0Y/5kFp/0w/3UF6f1W/1YFPP7C/y8F5P4AACEF1P5YACgFYP7wAF8FAv4mAYsFlv1IAb4FrfxIASsGQPwmAV8G4/vwAIsGbvtYAMEGX/sAAMkGbvuo/8EG4/sQ/4sGQPza/l8Grfy4/isGlv24/r4FAv7a/osFYP4Q/18F1P6o/ygFaf8AADYFVv9sAD8FyP4mAYIFVf5oAbgF0P2SAfYFs/ySAX0GLvxoAbsGvPsmAfEGLftsADQHGvsAAD0HLfuU/zQHvPva/vEGLvyY/rsGs/xu/n0G0P1u/vYFVf6Y/rgFyP7a/oIFVv+U/z8Fz/8AAGgFuv94AHIFGv9IAb0Fm/6SAfkFB/7AAT8GyPzAAdUGNPySARsHtPtIAVcHFft4AKIHAPsAAKsHFfuI/6IHtPu4/lcHNPxu/hsHyPxA/tUGB/5A/j8Gm/5u/vkFGv+4/r0Fuv+I/3IFDQAAALQF9/98AL4FUv9TAQwGzv6gAUoGNf7QAZIG6/zQAS4HUvygAXYHzvtTAbQHKft8AAIIE/sAAAwIKfuE/wIIzvut/rQHUvxg/nYH6/ww/i4HNf4w/pIGzv5g/koGUv+t/gwG9/+E/74FIAAAABUGCwB4AB4GbP9IAWkG7P6SAaUGWP7AAesGGf3AAYEHhfySAccHBvxIAQMIZvt4AE4IUfsAAFgIZvuI/04IBvy4/gMIhfxu/scHGf1A/oEHWP5A/usG7P5u/qUGbP+4/mkGCwCI/x4GBgAAAIMG8/9sAIwGZP8mAc8G8v5oAQUHbf6SAUMHUP2SAcoHy/xoAQgIWPwmAT4IyvtsAIEIt/sAAIoIyvuU/4EIWPza/j4Iy/yY/ggIUP1u/soHbf5u/kMH8v6Y/gUHZP/a/s8G8/+U/4wGwf8AAPcGsv9YAP8GPf/wADUH4P4mAWEHc/5IAZUHiv1IAQIIHv0mATUIwPzwAGEITPxYAJgIPPwAAJ8ITPyo/5gIwPwQ/2EIHv3a/jUIiv24/gIIc/64/pUH4P7a/mEHPf8Q/zUHsv+o//8GVv8AAGoHS/8+AHAH+f6qAJYHt/7QALUHav7oANoHxf3oACcIef3QAEsIN/2qAGoI5Pw+AJEI2fwAAJYI5PzC/5EIN/1W/2oIef0w/0sIxf0Y/ycIav4Y/9oHt/4w/7UH+f5W/5YHS//C/3AHzP4AANQHx/4gANcHnP5YAOsHev5sAPsHUv54AA4I/f14ADYI1f1sAEgIs/1YAFgIiP0gAG0Ig/0AAG8IiP3g/20Is/2o/1gI1f2U/0gI/f2I/zYIUv6I/w4Iev6U//sHnP6o/+sHx/7g/9cH"],["t","e9f0e5",0.00255,0,"QPrQ/JAE0PyQ/NADIP+Q/HADIAFA/BADwALw++ACcATA+/AC"],["t","e9f0e5",0.00255,0,"QPowA5AE0PxwA9ADIP9wA3ADIAHAAxADwAIQBOACcARABPAC"]],[["g","84472f",18,1,"QAEAADD+LQGOADD+9QALATD+oABoATD+OACaATD+yP+aATD+YP9oATD+C/8LATD+0/6OADD+wP4AADD+0/5y/zD+C//1/jD+YP+Y/jD+yP9m/jD+OABm/jD+oACY/jD+9QD1/jD+LQFy/zD+MAEAAHD/GwGqAHD/3gA/AXD/gACuAXD/DQDoAXD/k//oAXD/IP+uAXD/wv4/AXD/hf6qAHD/cP4AAHD/hf5W/3D/wv7B/nD/IP9S/nD/k/8Y/nD/DQAY/nD/gABS/nD/3gDB/nD/GwFW/3D/QAEAAKAAKgHAAKAA6gBoAaAAiADlAaAAEAAnAqAAkP8nAqAAGP/lAaAAtv5oAaAAdv7AAKAAYP4AAKAAdv5A/6AAtv6Y/qAAGP8b/qAAkP/Z/aAAEADZ/aAAiAAb/qAA6gCY/qAAKgFA/6AAMAEQAPABGgHwAPAB2gC2AfABeABIAvABAACWAvABgP+WAvABCP9IAvABpv62AfABZv7wAPABUP4QAPABZv4w//ABpv5q/vABCP/Y/fABgP+K/fABAACK/fABeADY/fAB2gBq/vABGgEw//AB8AAwAHAD3gAbAXADqQDqAXADWACEAnAD9f/WAnADi//WAnADKP+EAnAD1/7qAXADov4bAXADkP4wAHADov5F/3AD1/52/nADKP/c/XADi/+K/XAD9f+K/XADWADc/XADqQB2/nAD3gBF/3AD4AAwAOAEzwAsAeAEnQAJAuAEUACtAuAE8v8FA+AEjv8FA+AEMP+tAuAE4/4JAuAEsf4sAeAEoP4wAOAEsf40/+AE4/5X/uAEMP+z/eAEjv9b/eAE8v9b/eAEUACz/eAEnQBX/uAEzwA0/+AEsAAAANAFogD2ANAFeADPAdAFOABwAtAF6v/FAtAFlv/FAtAFSP9wAtAFCP/PAdAF3v72ANAF0P4AANAF3v4K/9AFCP8x/tAFSP+Q/dAFlv87/dAF6v87/dAFOACQ/dAFeAAx/tAFogAK/9AFcAAAAIAGZADrAIAGQwC6AYAGEABUAoAG0f+mAoAGj/+mAoAGUP9UAoAGHf+6AYAG/P7rAIAG8P4AAIAG/P4V/4AGHf9G/oAGUP+s/YAGj/9a/YAG0f9a/YAGEACs/YAGQwBG/oAGZAAV/4AGMAAAAAAHKgCvAAAHGgBJAQAHAAC7AQAH4f/4AQAHv//4AQAHoP+7AQAHhv9JAQAHdv+vAAAHcP8AAAAHdv9R/wAHhv+3/gAHoP9F/gAHv/8I/gAH4f8I/gAHAABF/gAHGgC3/gAHKgBR/wAH"]],[["g","84472f",18,1,"QAEAADD+LQGOADD+9QALATD+oABoATD+OACaATD+yP+aATD+YP9oATD+C/8LATD+0/6OADD+wP4AADD+0/5y/zD+C//1/jD+YP+Y/jD+yP9m/jD+OABm/jD+oACY/jD+9QD1/jD+LQFy/zD+MAEAAHD/GwGqAHD/3gA/AXD/gACuAXD/DQDoAXD/k//oAXD/IP+uAXD/wv4/AXD/hf6qAHD/cP4AAHD/hf5W/3D/wv7B/nD/IP9S/nD/k/8Y/nD/DQAY/nD/gABS/nD/3gDB/nD/GwFW/3D/QAEAAKAAKgHAAKAA6gBoAaAAiADlAaAAEAAnAqAAkP8nAqAAGP/lAaAAtv5oAaAAdv7AAKAAYP4AAKAAdv5A/6AAtv6Y/qAAGP8b/qAAkP/Z/aAAEADZ/aAAiAAb/qAA6gCY/qAAKgFA/6AAMAHw//ABGgHQAPAB2gCWAfABeAAoAvABAAB2AvABgP92AvABCP8oAvABpv6WAfABZv7QAPABUP7w//ABZv4Q//ABpv5K/vABCP+4/fABgP9q/fABAABq/fABeAC4/fAB2gBK/vABGgEQ//AB8ADQ/3AD3gC7AHADqQCKAXADWAAkAnAD9f92AnADi/92AnADKP8kAnAD1/6KAXADov67AHADkP7Q/3ADov7l/nAD1/4W/nADKP98/XADi/8q/XAD9f8q/XADWAB8/XADqQAW/nAD3gDl/nAD4ADQ/+AEzwDMAOAEnQCpAeAEUABNAuAE8v+lAuAEjv+lAuAEMP9NAuAE4/6pAeAEsf7MAOAEoP7Q/+AEsf7U/uAE4/73/eAEMP9T/eAEjv/7/OAE8v/7/OAEUABT/eAEnQD3/eAEzwDU/uAEsAAAANAFogD2ANAFeADPAdAFOABwAtAF6v/FAtAFlv/FAtAFSP9wAtAFCP/PAdAF3v72ANAF0P4AANAF3v4K/9AFCP8x/tAFSP+Q/dAFlv87/dAF6v87/dAFOACQ/dAFeAAx/tAFogAK/9AFcAAAAIAGZADrAIAGQwC6AYAGEABUAoAG0f+mAoAGj/+mAoAGUP9UAoAGHf+6AYAG/P7rAIAG8P4AAIAG/P4V/4AGHf9G/oAGUP+s/YAGj/9a/YAG0f9a/YAGEACs/YAGQwBG/oAGZAAV/4AGMAAAAAAHKgCvAAAHGgBJAQAHAAC7AQAH4f/4AQAHv//4AQAHoP+7AQAHhv9JAQAHdv+vAAAHcP8AAAAHdv9R/wAHhv+3/gAHoP9F/gAHv/8I/gAH4f8I/gAHAABF/gAHGgC3/gAHKgBR/wAH"]]],[[["s","44081c",2,0,"qvcABV/0mvjzBkH2o/f3BIT0KvjkBWT3nPfvBKr0uffbBIb4lvfmBND0pve2A6j5kffdBPX0xveNAsv6"],["s","44081c",2,0,"kffdBPX0xveNAsv66vfrBGjyS/d4Asj2avj2BNvvfvdkAsXy5PgCBU3tE/hSAsPuWPkRBcDqpvg/AsDq"],["s","9f1330",2,0,"mvcuBX/0c/jeBiH2ifcTBbX0APjiBTP3evf5BOz0k/foBET4bffdBCL1f/fTA1b5YffCBFn1kve7Amf6"],["s","9f1330",2,0,"YffCBFn1kve7Amf6rPfQBLPyLPenAn32LPjbBAzwafeWApTyq/jlBGbt+veHAqruJfnxBMDqiPh3AsDq"],["s","f9e0d8",2,0,"kvdmBar0R/i9Bvb1cvc1Bff00vfaBfH2V/cCBUT1a/f1BOz3QvfOBJH1Vvf2A+f4MveYBN71YPf2AuL5"],["s","f9e0d8",2,0,"MveYBN71YPf2AuL5afekBBbzD/fmAhr25/ewBE/wV/fZAlHyZ/i4BIft4PfOAonu5/jBBMDqafjCAsDq"],["s","44081c",2,0,"NvfP/eD1AveLAOD1N/fP/QL2A/eLAE72OPfP/ST2B/eLALz2OffP/Ub2DfeLACr3OvfP/Wf2FfeLAJn3"],["s","44081c",2,0,"OvfP/Wf2FfeLAJn3QPew/YT2H/f//xT4RveR/aD2N/dz/5D4TPdx/bz2Wffo/gz5U/dS/dj2fvde/oj5"],["s","44081c",2,0,"U/dS/dj2fvde/oj5c/ec/Nj2nfcN/Yj5nPfo+9j24Pe/+4j5xPcx+9j2MPhv+oj55vd1+tj2jPgX+Yj5"],["s","44081c",2,0,"5vd1+tj2jPgX+Yj56fdc+rn2nPii+Pf47PdC+pn2tvgt+Gf47/co+nr20vi299b38/cO+lv27Pg190X3"],["s","44081c",2,0,"8/cO+lv27Pg190X38vcP+p315fg59wP2+PcP+t/08Pg598H0BPgP+iL0Efk1937zGPgO+mTzSPkt9zzy"],["s","44081c",2,0,"GPgO+mTzSPkt9zzyEPim+/Tx5PjN+Mzw3Pcl/YTwo/hm+lzvw/er/hTvmfj/++zt5Pc6AKTtXfh9/Xzs"],["s","44081c",2,0,"5Pc6AKTtXfh9/XzsBvg6ALHsXfh9/X/sKfg6AL7rXPh9/YLsSvg6AMvqXPh9/YXsZ/g6ANjpW/h9/Yjs"],["s","44081c",2,0,"Z/g6ANjpW/h9/Yjskfgn/tjpw/gp/IjsJ/ko/Njp/vi9+ojsf/n1+djpZvlJ+YjsefrK99jpCvrW94js"],["s","9f1330",2,0,"D/f7/eD13/ZbAOD1EPf7/Qf24fZbAEn2Evf7/S725PZbALL2E/f7/VX26vZbABv3Fff7/X328fZbAIP3"],["s","9f1330",2,0,"Fff7/X328fZbAIP3HPfU/Z/2/vbV//n3JPet/cL2FvdQ/274LPeG/eX2NvfL/uP4NPdf/Qj3WPdH/lj5"],["s","9f1330",2,0,"NPdf/Qj3WPdH/lj5Vfec/Aj3eff+/Fj5gPfc+wj3vPe4+1j5q/cZ+wj3Cfhw+lj5zvdP+gj3Xvge+Vj5"],["s","9f1330",2,0,"zvdP+gj3Xvge+Vj50vcv+uH2bviv+M/41vcO+rn2ifhB+Ef42/fu+ZL2p/jS97734PfN+Wv2w/hc9zX3"],["s","9f1330",2,0,"4PfN+Wv2w/hc9zX33vfN+aT1vPhe9/z15PfN+d30x/he98P08PfM+Rb05vhb94rzBvjL+U/zG/lU91Hy"],["s","9f1330",2,0,"BvjL+U/zG/lU91HyAfhr+9/xrfjs+OHwzffu/G/wffiO+nHvrfd3/v/uafgl/AHuw/cIAI/tLvin/ZHs"],["s","9f1330",2,0,"w/cIAI/tLvin/ZHs4vcIAK3sMPin/YPsAvgIAMzrM/in/XTsIfgIAOrqNfin/WbsPfgIAAjqN/in/Vjs"],["s","9f1330",2,0,"PfgIAAjqN/in/Vjsdfj9/QjqofhD/FjsCfkF/Ajq5vjK+ljsYvnY+QjqTflE+VjsW/q19wjq+vnA91js"],["s","f9e0d8",2,0,"5/Y4/uD1vfYZAOD16PY4/g72v/YZAEL26vY5/j32w/YZAKP27PY5/mv2yPYZAAX37vY5/pn2z/YZAGf3"],["s","f9e0d8",2,0,"7vY5/pn2z/YZAGf39/YH/sX23vac/9P3AffV/fH29vYg/z/4C/ek/Rz3E/el/qz4Fvdy/Uj3MPcq/hj5"],["s","f9e0d8",2,0,"Fvdy/Uj3MPcq/hj5Ofeg/Ej3Vfft/Bj5ZvfP+0j3lvez+xj5lPf7+kj33vd2+hj5uvcg+kj3K/gu+Rj5"],["s","f9e0d8",2,0,"uvcg+kj3K/gu+Rj5v/f3+Rb3O/jH+Jr4xPfN+eT2Vfhi+Bz4y/ej+bP2dPj895330vd6+YH2k/iT9x/3"],["s","f9e0d8",2,0,"0vd6+YH2k/iT9x/3z/d5+a71i/iU9/L11fd5+dr0lPiT98b04vd4+Qf0sviR95nz+/d2+TTz5fiN92zy"],["s","f9e0d8",2,0,"+/d2+TTz5fiN92zy9fce+8TxcPge+fzwxPem/FTwVfjJ+ozvnfcx/uTuM/hb/BzupPfF/3Tt/Pfi/azs"],["s","f9e0d8",2,0,"pPfF/3Tt/Pfi/azsv/fF/6nsAfji/Yfs3PfF/97rB/ji/WLs+PfF/xPrDPji/T3sEfjF/0jqEvji/Rjs"],["s","f9e0d8",2,0,"EfjF/0jqEvji/RjsWfjH/Ujqfvhp/Bjs6/ja+0jqz/jg+hjsRfm4+UjqNflD+RjsOvqh90jq7fmp9xjs"],["g","9f1330",52,1,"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Ev4sCVACp/25CFAC5/wrCFACdfyiB1ACFPx4BlACy/u3BVACWvuMBFACC/u6A1AC6PpXAlAC4PpnAVAC2voAAFAC6vqa/lAC6Pqp/VACC/tG/FACUftw+1ACwvtD+lACDvyD+VACjvx7+FAC7fze91ACov0991ACE/7W9lACxP5b9lACR/9T9lACAAAQ9lACwgAW9lACPgFS9lAC6wHb9lACbgIf91ACFQPb91ACXQOT+FAC6AOM+VACOARH+lACmwR6+1AC3wRP/FACLQWk/VACLAWX/lACogQAACADpgQNASADlQS/ASADOQSxAiADCARPAyADvgM6BCADdQPCBCAD+wJ4BSADswL6BSADKAKTBiADuQHNBiADFwEdByADrQBZByADAABXByADW/8hByAD7f4MByADS/7DBiAD7f1pBiADUf32BSAD5fydBSADfPzOBCADO/w+BCAD1PtiAyADoPvAAiADlvu0ASADf/sIASADZ/sAACADgvv5/iADlvtM/iADoPtA/SAD0fud/CADOfzB+yADe/wx+yAD6/xq+iADUv0N+iAD7P2V+SADS/49+SAD6v7q+CADXP/h+CADAACy+CADrACp+CADGgHa+CADuQEz+SADKQJr+SADsQII+iAD9QKO+iADdgM9+yADwAPF+yADCgSw/CADOQRP/SADlQRB/iADpATz/iAD2QMAAHAD3QPMAHADyANRAXADdAMDAnADVAN9AnADHAMxA3AD3gKXA3ADbwIWBHADNQJ6BHADygH5BHADbwEmBXAD6QBkBXADjwCNBXADAAB8BXADeP9cBXADG/9TBXADlv4aBXADSv7SBHADz/10BHADcf06BHADE/2kA3AD3vw2A3ADiPyQAnADZvwSAnADY/xGAXADSfzGAHADL/wAAHADSvw6/3ADY/y6/nADZvzu/XADh/xw/XAD3fzK/HADE/1c/HADc/3I+3ADz/2N+3ADSv4u+3ADlv7m+nADGv+p+nADeP+l+nADAACH+nADjwB0+nAD6gCZ+nADbwHa+nADywEG+3ADNQKH+3ADbQLs+3AD3gJp/HADHQPO/HADVAOD/XADdAP9/XADyAOv/nAD3AM0/3AD"],["t","eed2b1",0.0041,0,"MfhuAqD8HfgmAov8CfjdAXf89veVAWL85vdMAU382vcCATj80ve4ACT8zvduAA/8z/clAPr71/fb//r75/eS/w/8+PdK/yT8CfgB/zj8Gfi5/k38J/hx/mL8Mvgo/nf8PPjf/Yv8RPiW/aD8"],["t","44081c",0.0041,0,"8vduAtD74vcmArv70ffdAaf7wPeUAZL7sfdLAX37pfcCAWj7nfe4AFT7mPduAD/7l/clACr7nvfb/yr7rfeS/z/7vfdK/1T7zfcB/2j73fe5/n376vdx/pL79fco/qf7/vff/bv7BfiV/dD7"],["t","eed2b1",0.009,1,"cAcAAHD/KQeNAZ3/Wwb9AhgAFAU0BL0AbAMbBVwBgwGhBcYBfv+9Bd8Bgv1rBdABtvuzBLABO/qhA4kBLvlKAmcBovjIAFMBovg4/1MBLvm2/WcBO/pf/IkBtvtN+7ABgv2V+tABfv9D+t8BgwFf+sYBbAPl+lwBFAXM+70AWwYD/RgAKQdz/p3/"],["t","9f1330",0.0045,1,"sAcAAND+ZweeAf3+kQYeA3j/PwVjBB0AiQNUBbwAkAHgBSYBev/8BT8Bbf2nBTABkfvnBBABCfrJA+kA8/hkAscAYvjRALMAYvgv/7MA8/ic/ccACfo3/OkAkfsZ+xABbf1Z+jABev8E+j8BkAEg+iYBiQOs+rwAPwWd+x0AkQbi/Hj/Zwdi/v3+"],["t","f9e0d8",0.004,1,"IAgAAHD+0we9AZ3+8QZYAxj/jAW0BL3/vQO3BVwApwFOBsYAcv9sBt8AR/0RBtAAUftCBbAAs/kQBIkAjPiRAmcA8/fgAFMA8/cg/1MAjPhv/WcAs/nw+4kAUfu++rAAR/3v+dAAcv+U+d8ApwGy+cYAvQNJ+lwAjAVM+73/8Qao/Bj/0wdD/p3+"],["t","44081c",0.011,0,"rwB585TalQDq8g3bgQBh8obbYwCz8v/bRgDW83jcHgA59PDc2v948zDetf9o8/DftP8Q9LDhp/9R9HDjkP8+9DDlef8+9PDmZP9H9LDoS/8l9HDqMf/m8zDsHv+X8/DtE/8187DvDf/M8nDxC/938sDy"],["t","eed2b1",0.006,0,"RQHC85TaNgEV8w3bKgG38obbCgE38//b3wA29HjcsQA/9PDcdwBO8zDeVABH8/DfSgDt87DhNgAN9HDjHQDk8zDlBgDo8/Dm8P/287Do2f/U83Dqwv+V8zDssv9J8/Dtq//n8rDvqf9+8nDxqf8o8sDy"],["t","f9e0d8",0.003,0,"wQGo85TauQEC8w3brAHP8obbhwFO8//bVgEN9HjcKgHj8/Dc+QD88jDe1QAQ8/DfwwCy87DhrQC883DjlACU8zDlfQCk8/DmZwC087DoUACN83DqOwBL8zDsLQD88vDtKACa8rDvKQAz8nDxLADh8cDy"],["t","44081c",0.011,0,"9QD7DJTaHQEbDQ3bTwH3DIbbcQGRDP/bhAHrC3jclAG1C/DcoQEHDDDetQG5C/Df0gE8C7Dh7wFNC3DjBQJzCzDlEQJyC/DmGQJ+C7DoHQKyC3DqHQIADDDsHAJcDPDtGgLNDLDvEwJCDXDxCQKgDcDy"],["t","eed2b1",0.006,0,"TwA6DZTaeABDDQ3brQBRDYbb1QAhDf/b8ABcDHjcAgHSC/DcCwH8CzDeJAG8C/DfRwFBC7DhYAE2C3DjcwFKCzDlfwFRC/DmhgFlC7DohwGbC3DqhAHtCzDsfwFNDPDteQG/DLDvbgE0DXDxYQGPDcDy"],["t","f9e0d8",0.003,0,"zv8DDZTa9v8XDQ3bKABTDYbbUQApDf/bdgArDHjcjwBzC/DclwCsCzDesgCMC/Df2AARC7Dh8QD1CnDjAwENCzDlDwEiC/DmFAE6C7DoEwFuC3DqDAG+CzDsBAEcDPDt+gCNDLDv7AAEDXDx3QBiDcDy"],["t","eed2b1",0.009,1,"AAAU9mACZAHR9RECAwO/9SoBWgSw9r7/iAVx9+v9jQac99b7DAdF96r5wwaK9pX3Ogb39ML12QRx81b0wQK+8m/zhgDc8SDzN/6A8m/zJvxz81b0C/tk9cL1jPkE9pX3VPnt9qr5r/lG99b7gfoT9+v9A/zp9r7/9fy19SoBmv7O9REC"],["t","871734",0.0035,1,"/v/R9IABnwHC9DEBQwNU9UoAhQSQ9t7+sgVT9wv9xwZx9/b6Kgc398r42AaE9rX2QQYA9eL02QSR83bzvQL+8o/yiwAN8kDyQ/638o/yM/yZ83bzC/to9eL0gfn/9bX2Ofnb9sr4ifkb9/b6U/ra9gv9AfzU9t7+wfwu9UoAWf6v9DEB"],["t","44081c",0.003,1,"//+A9BABuQFn9MEAXQM39dr/ngR49m7+ygVA95v84QZf94b6NQc091r44AaC9kX2QgYI9XL01gSn8wbzuwIf8x/yjQAn8tDxSf7V8h/yPPyx8wbzDftu9XL0f/n/9UX2MPnX9lr4dvkJ94b6P/rA9pv89vu+9m7+tvwL9dr/SP5Q9MEA"],["t","eed2b1",0.009,1,"AAAQCmACp/7/CRECB/0oCioBlPuiCb7/Y/oKCev91vmZCNb7afkCCar5iPn/CZX3svoNC8L1SvxIDFb0Mv6WDW/zhgBtDSDzxwJXDW/ztQRJDFb0lAZ6C8L1xwZ5CZX39wapCKr5ZQZDCNb7pgWsCOv9yATbCb7/8QIfCioBVwH7CREC"],["t","871734",0.0035,1,"/v+CC4ABc/7tCjEB3/yZCkoAe/vUCd7+N/pBCQv9qfnKCPb6SPkYCcr4gfkBCrX2t/oCC+L0V/wjDHbzOv5sDY/yiwAsDUDyxgIlDY/ytQQrDHbzlQZqC+L02AZ8CbX2HAe9CMr4pwZ0CPb6zgXHCAv9CgUYCt7+JQN0CkoAhQHbCjEB"],["t","44081c",0.003,1,"///vCxABaP4zC8EA2vyyCtr/avvyCW7+JfpZCZv8kvngCIb6O/kfCVr4gPkACkX2u/r4CnL0X/wLDAbzP/5UDR/yjQALDdDxxQIJDR/yswQWDAbzkwZeC3L03wZ8CUX2KgfCCFr4xQaKCIb65AXZCJv8KgU4Cm7+OgOFCtr/mQEcC8EA"],["g","ab6041",18,1,"4AUAAND7owVcAtD7cQR8BdD7LQMMB9D71gBKCND7Kv9KCND70/wMB9D7j/t8BdD7XfpcAtD7IPoAAND7Xfqk/dD7j/uE+tD70/z0+ND7Kv+299D71gC299D7LQP0+ND7cQSE+tD7owWk/dD7gAYAADD9PQZUAzD96gS8BzD9hAPwCTD97QCxCzD9E/+xCzD9fPzwCTD9Fvu8BzD9w/lUAzD9gPkAADD9w/ms/DD9FvtE+DD9fPwQ9jD9E/9P9DD97QBP9DD9hAMQ9jD96gRE+DD9PQas/DD9YAYAAID/HgZ9A4D/0QQbCID/cgNpCoD/6ABADID/GP9ADID/jvxpCoD/L/sbCID/4vl9A4D/oPkAAID/4vmD/ID/L/vl94D/jvyX9YD/GP/A84D/6ADA84D/cgOX9YD/0QTl94D/HgaD/ID/UAUAAGABGQUZA2ABBAQ0B2AB3wJBCWABwgDjCmABPv/jCmABIf1BCWAB/Ps0B2AB5/oZA2ABsPoAAGAB5/rn/GAB/PvM+GABIf2/9mABPv8d9WABwgAd9WAB3wK/9mABBATM+GABGQXn/GABsAQAAEADfwQGAkADiwO1BEADiQIMBkADqwAdB0ADVf8dB0ADd/0MBkADdfy1BEADgfsGAkADUPsAAEADgfv6/UADdfxL+0ADd/30+UADVf/j+EADqwDj+EADiQL0+UADiwNL+0ADfwT6/UADkAQAAGAEYQSIAWAEcwOQA2AEdwKTBGAEpgBiBWAEWv9iBWAEif2TBGAEjfyQA2AEn/uIAWAEcPsAAGAEn/t4/mAEjfxw/GAEif1t+2AEWv+e+mAEpgCe+mAEdwJt+2AEcwNw/GAEYQR4/mAEMAUAAEAHAAVAAUAHDwToAkAHEAO8A0AHOQFkBEAH5/9kBEAHEP68A0AHEf3oAkAHIPxAAUAH8PsAAEAHIPzA/kAHEf0Y/UAHEP5E/EAH5/+c+0AHOQGc+0AHEANE/EAHDwQY/UAHAAXA/kAHoAUAADALcgUgATALiwSfAjALlgNdAzAL0gH2AzALjgD2AzALyv5dAzAL1f2fAjAL7vwgATALwPwAADAL7vzg/jAL1f1h/TALyv6j/DALjgAK/DAL0gEK/DALlgOj/DALiwRh/TALcgXg/jAL8AMAAKAM1QMBAaAMTANVAqAMuwL/AqAMsAGHA6AM8ACHA6AM5f//AqAMVP9VAqAMy/4BAaAMsP4AAKAMy/7//qAMVP+r/aAM5f8B/aAM8AB5/KAMsAF5/KAMuwIB/aAMTAOr/aAM1QP//qAM"]],[["g","3f1c19",10,1,"1Qdw/5wA0wd+/5wAxQeQ/5wAuweQ/5wArQd+/5wAqwdw/5wArQdi/5wAuwdQ/5wAxQdQ/5wA0wdi/5wA5gdw/6cA4geK/6cAyAer/6cAuAer/6cAngeK/6cAmgdw/6cAngdW/6cAuAc1/6cAyAc1/6cA4gdW/6cA7wdw/7cA6geQ/7cAyge5/7cAtge5/7cAlgeQ/7cAkQdw/7cAlgdQ/7cAtgcn/7cAygcn/7cA6gdQ/7cA7wdw/8kA6geQ/8kAyge5/8kAtge5/8kAlgeQ/8kAkQdw/8kAlgdQ/8kAtgcn/8kAygcn/8kA6gdQ/8kA5gdw/9kA4geK/9kAyAer/9kAuAer/9kAngeK/9kAmgdw/9kAngdW/9kAuAc1/9kAyAc1/9kA4gdW/9kA1Qdw/+QA0wd+/+QAxQeQ/+QAuweQ/+QArQd+/+QAqwdw/+QArQdi/+QAuwdQ/+QAxQdQ/+QA0wdi/+QA"],["g","3f1c19",10,1,"1QeQAJwA0weeAJwAxQewAJwAuwewAJwArQeeAJwAqweQAJwArQeCAJwAuwdwAJwAxQdwAJwA0weCAJwA5geQAKcA4geqAKcAyAfLAKcAuAfLAKcAngeqAKcAmgeQAKcAngd2AKcAuAdVAKcAyAdVAKcA4gd2AKcA7weQALcA6gewALcAygfZALcAtgfZALcAlgewALcAkQeQALcAlgdwALcAtgdHALcAygdHALcA6gdwALcA7weQAMkA6gewAMkAygfZAMkAtgfZAMkAlgewAMkAkQeQAMkAlgdwAMkAtgdHAMkAygdHAMkA6gdwAMkA5geQANkA4geqANkAyAfLANkAuAfLANkAngeqANkAmgeQANkAngd2ANkAuAdVANkAyAdVANkA4gd2ANkA1QeQAOQA0weeAOQAxQewAOQAuwewAOQArQeeAOQAqweQAOQArQeCAOQAuwdwAOQAxQdwAOQA0weCAOQA"],["t","ab6041",0.0024,0,"gP5A+VADsP5A+aACIP8w+fAB"],["t","ab6041",0.0024,0,"gP7ABlADsP7ABqACIP/QBvAB"],["t","eed2b1",0.0018,1,"SgcAABgEJQdAASIEuAZ0Ak4EBwaPA1YEGQWIBGME9wNUBYkErALrBY4ERQFIBqcE0P9oBt8EW/5IBvwE9PzrBTMFqftUBXkFh/qIBJUFmfmPA74F6Ph0At0Fe/hAAcoFVvgAAMgFe/jA/r4F6PiM/ZIFmflx/IoFh/p4+30Fqfus+lcF9PwV+lIFW/64+TkF0P+Y+QEFRQG4+eQErAIV+q0E9wOs+mcEGQV4+0sEBwZx/CIEuAaM/QMEJQfA/hYE"],["t","9f1330",0.0018,1,"UAcAAHgEKwdCAYIEvgZ3Aq4EDAaUA7YEHgWNBMME+wNaBekErwLzBe4ERwFQBgcF0P9wBj8FWf5QBlwF8fzzBZMFpftaBdkFgvqNBPUFlPmUAx4G4vh3Aj0GdfhCASoGUPgAACgGdfi+/h4G4viJ/fIFlPls/OoFgvpz+90Fpfum+rcF8fwN+rIFWf6w+ZkF0P+Q+WEFRwGw+UQFrwIN+g0F+wOm+scEHgVz+6sEDAZs/IIEvgaJ/WMEKwe+/nYE"],["t","871734",0.0018,1,"UAcAABgGKwdIASIGvgaDAk4GDAalA1YGHgWkBGMG+wN1BYkGrwIQBo4GRwFwBqcG0P+QBt8GWf5wBvwG8fwQBjMHpft1BXkHgvqkBJUHlPmlA74H4viDAt0HdfhIAcoHUPgAAMgHdfi4/r4H4vh9/ZIHlPlb/IoHgvpc+30HpfuL+lcH8fzw+VIHWf6Q+TkH0P9w+QEHRwGQ+eQGrwLw+a0G+wOL+mcGHgVc+0sGDAZb/CIGvgZ9/QMGKwe4/hYG"],["g","ab6041",10,1,"DwcAADAABAcbADAA1AY0ADAArAY0ADAAfAYbADAAcQYAADAAfAbl/zAArAbM/zAA1AbM/zAABAfl/zAAWAcAAF4ARAc0AF4A5wZkAF4AmQZkAF4APAY0AF4AKAYAAF4APAbM/14AmQac/14A5wac/14ARAfM/14AlwcAAKgAegdKAKgA+AaOAKgAiAaOAKgABgZKAKgA6QUAAKgABga2/6gAiAZy/6gA+AZy/6gAege2/6gAxwcAAAgBpAdaAAgBBAeuAAgBfAauAAgB3AVaAAgBuQUAAAgB3AWm/wgBfAZS/wgBBAdS/wgBpAem/wgB5gcAAHgBvgdkAHgBDAfCAHgBdAbCAHgBwgVkAHgBmgUAAHgBwgWc/3gBdAY+/3gBDAc+/3gBvgec/3gB8AcAAPABxwdoAPABDwfJAPABcQbJAPABuQVoAPABkAUAAPABuQWY//ABcQY3//ABDwc3//ABxweY//AB5gcAAGgCvgdkAGgCDAfCAGgCdAbCAGgCwgVkAGgCmgUAAGgCwgWc/2gCdAY+/2gCDAc+/2gCvgec/2gCxwcAANgCpAdaANgCBAeuANgCfAauANgC3AVaANgCuQUAANgC3AWm/9gCfAZS/9gCBAdS/9gCpAem/9gClwcAADgDegdKADgD+AaOADgDiAaOADgDBgZKADgD6QUAADgDBga2/zgDiAZy/zgD+AZy/zgDege2/zgDWAcAAIIDRAc0AIID5wZkAIIDmQZkAIIDPAY0AIIDKAYAAIIDPAbM/4IDmQac/4ID5wac/4IDRAfM/4IDDwcAALADBAcbALAD1AY0ALADrAY0ALADfAYbALADcQYAALADfAbl/7ADrAbM/7AD1AbM/7ADBAfl/7AD"],["t","201516",0.004,0,"8AYQ/+ACoAbA/UADIAaA/IADQAWw+0AD"],["t","201516",0.004,0,"8AbwAOACoAZAAkADIAaAA4ADQAVQBEAD"],["h","140f12",0.013,0,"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"],["g","ab6041",32,1,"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"],["g","763924",10,1,"Zv+A+X8BXP+M+X8BQf+T+X8BH/+T+X8BBP+M+X8B+v6A+X8BBP90+X8BH/9t+X8BQf9t+X8BXP90+X8Bl/+A+aoBhP+W+aoBUP+k+aoBEP+k+aoB3P6W+aoByf6A+aoB3P5q+aoBEP9c+aoBUP9c+aoBhP9q+aoBvv+A+e0Bo/+e+e0BXP+x+e0BBP+x+e0Bvf6e+e0Bov6A+e0Bvf5i+e0BBP9P+e0BXP9P+e0Bo/9i+e0B1/+A+UICt/+k+UICZP+6+UIC/P66+UICqf6k+UICif6A+UICqf5c+UIC/P5G+UICZP9G+UICt/9c+UIC4P+A+aACvv+m+aACZv+9+aAC+v69+aACov6m+aACgP6A+aACov5a+aAC+v5D+aACZv9D+aACvv9a+aAC1/+A+f4Ct/+k+f4CZP+6+f4C/P66+f4Cqf6k+f4Cif6A+f4Cqf5c+f4C/P5G+f4CZP9G+f4Ct/9c+f4Cvv+A+VMDo/+e+VMDXP+x+VMDBP+x+VMDvf6e+VMDov6A+VMDvf5i+VMDBP9P+VMDXP9P+VMDo/9i+VMDl/+A+ZYDhP+W+ZYDUP+k+ZYDEP+k+ZYD3P6W+ZYDyf6A+ZYD3P5q+ZYDEP9c+ZYDUP9c+ZYDhP9q+ZYDZv+A+cEDXP+M+cEDQf+T+cEDH/+T+cEDBP+M+cED+v6A+cEDBP90+cEDH/9t+cEDQf9t+cEDXP90+cED"],["g","763924",10,1,"Zv+ABn8BXP+MBn8BQf+TBn8BH/+TBn8BBP+MBn8B+v6ABn8BBP90Bn8BH/9tBn8BQf9tBn8BXP90Bn8Bl/+ABqoBhP+WBqoBUP+kBqoBEP+kBqoB3P6WBqoByf6ABqoB3P5qBqoBEP9cBqoBUP9cBqoBhP9qBqoBvv+ABu0Bo/+eBu0BXP+xBu0BBP+xBu0Bvf6eBu0Bov6ABu0Bvf5iBu0BBP9PBu0BXP9PBu0Bo/9iBu0B1/+ABkICt/+kBkICZP+6BkIC/P66BkICqf6kBkICif6ABkICqf5cBkIC/P5GBkICZP9GBkICt/9cBkIC4P+ABqACvv+mBqACZv+9BqAC+v69BqACov6mBqACgP6ABqACov5aBqAC+v5DBqACZv9DBqACvv9aBqAC1/+ABv4Ct/+kBv4CZP+6Bv4C/P66Bv4Cqf6kBv4Cif6ABv4Cqf5cBv4C/P5GBv4CZP9GBv4Ct/9cBv4Cvv+ABlMDo/+eBlMDXP+xBlMDBP+xBlMDvf6eBlMDov6ABlMDvf5iBlMDBP9PBlMDXP9PBlMDo/9iBlMDl/+ABpYDhP+WBpYDUP+kBpYDEP+kBpYD3P6WBpYDyf6ABpYD3P5qBpYDEP9cBpYDUP9cBpYDhP9qBpYDZv+ABsEDXP+MBsEDQf+TBsEDH/+TBsEDBP+MBsED+v6ABsEDBP90BsEDH/9tBsEDQf9tBsEDXP90BsED"],["g","ab6041",18,1,"tv8g+kwAtP8t+kwAoP9D+kgAkP9L+kUAff9Q+kEAVf9Q+joAQv9L+jYAMv9D+jMAHv8t+i8AHP8g+i8AHv8T+i8AMv/9+TMAQv/1+TYAVf/w+ToAff/w+UEAkP/1+UUAoP/9+UgAtP8T+kwA8/8g+pMA7v85+pIAyP9k+ooAqf9z+oQAhf99+n4AOP99+m8AFP9z+mgA9f5k+mIAzv45+loAyf4g+lkAzv4H+loA9f7c+WIAFP/N+WgAOP/D+W8Ahf/D+X4Aqf/N+YQAyP/c+YoA7v8H+pIAIAAg+vkAGQBD+vcA4v+A+u0Atv+W+uQAhP+j+tsAFv+j+sYA4/6W+rwAuP6A+rMAgf5D+qkAev4g+qcAgf79+akAuP7A+bMA4/6q+bwAFv+d+cYAhP+d+dsAtv+q+eQA4v/A+e0AGQD9+fcAOQAg+ncBMABL+nUB7f+W+mgBuP+w+l4Bef/B+lIB8/7B+jgBtf6w+iwBgP6W+iIBPf5L+hUBNP4g+hMBPf71+RUBgP6q+SIBtf6Q+SwB8/5/+TgBef9/+VIBuP+Q+V4B7f+q+WgBMAD1+XUBPQAg+gUCMwBQ+gMC6P+j+vUBrP/B+ukBZ//T+twB0v7T+r8BjP7B+rIBUP6j+qYBBv5Q+pgB/P0g+pYBBv7w+ZgBUP6d+aYBjP5/+bIB0v5t+b8BZ/9t+dwBrP9/+ekB6P+d+fUBMwDw+QMCKwAg+pkCIABS+pcC0/+o+okClf/G+n0CTf/Z+m8Cs/7Z+lECa/7G+kMCLf6o+jcC4P1S+ikC1f0g+icC4P3u+SkCLf6Y+TcCa/56+UMCs/5n+VECTf9n+W8Clf96+X0C0/+Y+YkCIADu+ZcCBAAg+ioD+v9Q+igDsP+j+hoDdP/B+g4DLv/T+gEDmf7T+uQCVP7B+tcCGP6j+ssCzf1Q+r0Cw/0g+rsCzf3w+b0CGP6d+csCVP5/+dcCmf5t+eQCLv9t+QEDdP9/+Q4DsP+d+RoD+v/w+SgDzP8g+q0Dw/9L+qsDgP+W+p4DS/+w+pQDDf/B+ogDh/7B+m4DSP6w+mIDE/6W+lgD0P1L+ksDx/0g+kkD0P31+UsDE/6q+VgDSP6Q+WIDh/5/+W4DDf9/+YgDS/+Q+ZQDgP+q+Z4Dw//1+asDhv8g+hkEf/9D+hcESP+A+g0EHf+W+gQE6v6j+voDfP6j+uUDSv6W+twDHv6A+tMD5/1D+skD4P0g+scD5/39+ckDHv7A+dMDSv6q+dwDfP6d+eUD6v6d+foDHf+q+QQESP/A+Q0Ef//9+RcEN/8g+mcEMv85+mYEC/9k+l4E7P5z+lgEyP59+lEEe/59+kIEV/5z+jwEOP5k+jYEEv45+i4EDf4g+i0EEv4H+i4EOP7c+TYEV/7N+TwEe/7D+UIEyP7D+VEE7P7N+VgEC//c+V4EMv8H+mYE5P4g+pEE4v4t+pEEzv5D+o0Evv5L+ooEq/5Q+oYEg/5Q+n8EcP5L+nsEYP5D+ngETP4t+nQESv4g+nQETP4T+nQEYP79+XgEcP71+XsEg/7w+X8Eq/7w+YYEvv71+YoEzv79+Y0E4v4T+pEE"],["g","ab6041",18,1,"tv/gBUwAtP/tBUwAoP8DBkgAkP8LBkUAff8QBkEAVf8QBjoAQv8LBjYAMv8DBjMAHv/tBS8AHP/gBS8AHv/TBS8AMv+9BTMAQv+1BTYAVf+wBToAff+wBUEAkP+1BUUAoP+9BUgAtP/TBUwA8//gBZMA7v/5BZIAyP8kBooAqf8zBoQAhf89Bn4AOP89Bm8AFP8zBmgA9f4kBmIAzv75BVoAyf7gBVkAzv7HBVoA9f6cBWIAFP+NBWgAOP+DBW8Ahf+DBX4Aqf+NBYQAyP+cBYoA7v/HBZIAIADgBfkAGQADBvcA4v9ABu0Atv9WBuQAhP9jBtsAFv9jBsYA4/5WBrwAuP5ABrMAgf4DBqkAev7gBacAgf69BakAuP6ABbMA4/5qBbwAFv9dBcYAhP9dBdsAtv9qBeQA4v+ABe0AGQC9BfcAOQDgBXcBMAALBnUB7f9WBmgBuP9wBl4Bef+BBlIB8/6BBjgBtf5wBiwBgP5WBiIBPf4LBhUBNP7gBRMBPf61BRUBgP5qBSIBtf5QBSwB8/4/BTgBef8/BVIBuP9QBV4B7f9qBWgBMAC1BXUBPQDgBQUCMwAQBgMC6P9jBvUBrP+BBukBZ/+TBtwB0v6TBr8BjP6BBrIBUP5jBqYBBv4QBpgB/P3gBZYBBv6wBZgBUP5dBaYBjP4/BbIB0v4tBb8BZ/8tBdwBrP8/BekB6P9dBfUBMwCwBQMCKwDgBZkCIAASBpcC0/9oBokClf+GBn0CTf+ZBm8Cs/6ZBlECa/6GBkMCLf5oBjcC4P0SBikC1f3gBScC4P2uBSkCLf5YBTcCa/46BUMCs/4nBVECTf8nBW8Clf86BX0C0/9YBYkCIACuBZcCBADgBSoD+v8QBigDsP9jBhoDdP+BBg4DLv+TBgEDmf6TBuQCVP6BBtcCGP5jBssCzf0QBr0Cw/3gBbsCzf2wBb0CGP5dBcsCVP4/BdcCmf4tBeQCLv8tBQEDdP8/BQ4DsP9dBRoD+v+wBSgDzP/gBa0Dw/8LBqsDgP9WBp4DS/9wBpQDDf+BBogDh/6BBm4DSP5wBmIDE/5WBlgD0P0LBksDx/3gBUkD0P21BUsDE/5qBVgDSP5QBWIDh/4/BW4DDf8/BYgDS/9QBZQDgP9qBZ4Dw/+1BasDhv/gBRkEf/8DBhcESP9ABg0EHf9WBgQE6v5jBvoDfP5jBuUDSv5WBtwDHv5ABtMD5/0DBskD4P3gBccD5/29BckDHv6ABdMDSv5qBdwDfP5dBeUD6v5dBfoDHf9qBQQESP+ABQ0Ef/+9BRcEN//gBWcEMv/5BWYEC/8kBl4E7P4zBlgEyP49BlEEe/49BkIEV/4zBjwEOP4kBjYEEv75BS4EDf7gBS0EEv7HBS4EOP6cBTYEV/6NBTwEe/6DBUIEyP6DBVEE7P6NBVgEC/+cBV4EMv/HBWYE5P7gBZEE4v7tBZEEzv4DBo0Evv4LBooEq/4QBoYEg/4QBn8EcP4LBnsEYP4DBngETP7tBXQESv7gBXQETP7TBXQEYP69BXgEcP61BXsEg/6wBX8Eq/6wBYYEvv61BYoEzv69BY0E4v7TBZEE"],["g","3f1c19",10,1,"MQZw/bsBJgbB/bsBCQbs/bsB9wXs/bsB2gXB/bsBzwVw/bsB2gUf/bsB9wX0/LsBCQb0/LsBJgYf/bsBXQZw/dcBRwYI/tcBEAZZ/tcB8AVZ/tcBuQUI/tcBowVw/dcBuQXY/NcB8AWH/NcBEAaH/NcBRwbY/NcBfQZw/QECYAY9/gECFgaq/gEC6gWq/gECoAU9/gECgwVw/QECoAWj/AEC6gU2/AECFgY2/AECYAaj/AECjgZw/TQCbQZZ/jQCGQbV/jQC5wXV/jQCkwVZ/jQCcgVw/TQCkwWH/DQC5wUL/DQCGQYL/DQCbQaH/DQCjgZw/WwCbQZZ/mwCGQbV/mwC5wXV/mwCkwVZ/mwCcgVw/WwCkwWH/GwC5wUL/GwCGQYL/GwCbQaH/GwCfQZw/Z8CYAY9/p8CFgaq/p8C6gWq/p8CoAU9/p8CgwVw/Z8CoAWj/J8C6gU2/J8CFgY2/J8CYAaj/J8CXQZw/ckCRwYI/skCEAZZ/skC8AVZ/skCuQUI/skCowVw/ckCuQXY/MkC8AWH/MkCEAaH/MkCRwbY/MkCMQZw/eUCJgbB/eUCCQbs/eUC9wXs/eUC2gXB/eUCzwVw/eUC2gUf/eUC9wX0/OUCCQb0/OUCJgYf/eUC"],["g","3f1c19",10,1,"MQaQArsBJgbhArsBCQYMA7sB9wUMA7sB2gXhArsBzwWQArsB2gU/ArsB9wUUArsBCQYUArsBJgY/ArsBXQaQAtcBRwYoA9cBEAZ5A9cB8AV5A9cBuQUoA9cBowWQAtcBuQX4AdcB8AWnAdcBEAanAdcBRwb4AdcBfQaQAgECYAZdAwECFgbKAwEC6gXKAwECoAVdAwECgwWQAgECoAXDAQEC6gVWAQECFgZWAQECYAbDAQECjgaQAjQCbQZ5AzQCGQb1AzQC5wX1AzQCkwV5AzQCcgWQAjQCkwWnATQC5wUrATQCGQYrATQCbQanATQCjgaQAmwCbQZ5A2wCGQb1A2wC5wX1A2wCkwV5A2wCcgWQAmwCkwWnAWwC5wUrAWwCGQYrAWwCbQanAWwCfQaQAp8CYAZdA58CFgbKA58C6gXKA58CoAVdA58CgwWQAp8CoAXDAZ8C6gVWAZ8CFgZWAZ8CYAbDAZ8CXQaQAskCRwYoA8kCEAZ5A8kC8AV5A8kCuQUoA8kCowWQAskCuQX4AckC8AWnAckCEAanAckCRwb4AckCMQaQAuUCJgbhAuUCCQYMA+UC9wUMA+UC2gXhAuUCzwWQAuUC2gU/AuUC9wUUAuUCCQYUAuUCJgY/AuUC"],["t","ab6041",0.0032,1,"4P+Q+YACuP+Q+TIDcv+Q+cgDGP+Q+S0EuP6Q+VAEYP6Q+S0EH/6Q+cgD/f2Q+TIDAP6Q+YACKP6Q+c4Bbv6Q+TgByP6Q+dMAKP+Q+bAAgP+Q+dMAwf+Q+TgB4/+Q+c4B"],["t","ab6041",0.0032,1,"4P9wBoACuP9wBjIDcv9wBsgDGP9wBi0EuP5wBlAEYP5wBi0EH/5wBsgD/f1wBjIDAP5wBoACKP5wBs4Bbv5wBjgByP5wBtMAKP9wBrAAgP9wBtMAwf9wBjgB4/9wBs4B"],["g","1e1721",10,1,"wAag/fABvQa4/fABswbE/fABrQbE/fABowa4/fABoAag/fABowaI/fABrQZ8/fABswZ8/fABvQaI/fABzwag/QICyAbM/QICtQbk/QICqwbk/QICmAbM/QICkQag/QICmAZ0/QICqwZc/QICtQZc/QICyAZ0/QIC2gag/R0C0Abc/R0Ctwb7/R0CqQb7/R0CkAbc/R0Chgag/R0CkAZk/R0CqQZF/R0CtwZF/R0C0AZk/R0C3wag/T4C1Abk/T4CuAYI/j4CqAYI/j4CjAbk/T4CgQag/T4CjAZc/T4CqAY4/T4CuAY4/T4C1AZc/T4C3wag/WIC1Abk/WICuAYI/mICqAYI/mICjAbk/WICgQag/WICjAZc/WICqAY4/WICuAY4/WIC1AZc/WIC2gag/YMC0Abc/YMCtwb7/YMCqQb7/YMCkAbc/YMChgag/YMCkAZk/YMCqQZF/YMCtwZF/YMC0AZk/YMCzwag/Z4CyAbM/Z4CtQbk/Z4Cqwbk/Z4CmAbM/Z4CkQag/Z4CmAZ0/Z4CqwZc/Z4CtQZc/Z4CyAZ0/Z4CwAag/bACvQa4/bACswbE/bACrQbE/bACowa4/bACoAag/bACowaI/bACrQZ8/bACswZ8/bACvQaI/bAC"],["g","1e1721",10,1,"wAZgAvABvQZ4AvABswaEAvABrQaEAvABowZ4AvABoAZgAvABowZIAvABrQY8AvABswY8AvABvQZIAvABzwZgAgICyAaMAgICtQakAgICqwakAgICmAaMAgICkQZgAgICmAY0AgICqwYcAgICtQYcAgICyAY0AgIC2gZgAh0C0AacAh0Ctwa7Ah0CqQa7Ah0CkAacAh0ChgZgAh0CkAYkAh0CqQYFAh0CtwYFAh0C0AYkAh0C3wZgAj4C1AakAj4CuAbIAj4CqAbIAj4CjAakAj4CgQZgAj4CjAYcAj4CqAb4AT4CuAb4AT4C1AYcAj4C3wZgAmIC1AakAmICuAbIAmICqAbIAmICjAakAmICgQZgAmICjAYcAmICqAb4AWICuAb4AWIC1AYcAmIC2gZgAoMC0AacAoMCtwa7AoMCqQa7AoMCkAacAoMChgZgAoMCkAYkAoMCqQYFAoMCtwYFAoMC0AYkAoMCzwZgAp4CyAaMAp4CtQakAp4CqwakAp4CmAaMAp4CkQZgAp4CmAY0Ap4CqwYcAp4CtQYcAp4CyAY0Ap4CwAZgArACvQZ4ArACswaEArACrQaEArACowZ4ArACoAZgArACowZIArACrQY8ArACswY8ArACvQZIArAC"],["g","d7b99c",10,1,"awZw/foBZQas/foBVQbM/foBSwbM/foBOwas/foBNQZw/foBOwY0/foBSwYU/foBVQYU/foBZQY0/foBgwZw/QoCdwbg/QoCWQYc/goCRwYc/goCKQbg/QoCHQZw/QoCKQYA/QoCRwbE/AoCWQbE/AoCdwYA/QoClQZw/SIChQYH/iICXAZY/iICRAZY/iICGwYH/iICCwZw/SICGwbZ/CICRAaI/CICXAaI/CIChQbZ/CICnwZw/UACjAYc/kACXgZ4/kACQgZ4/kACFAYc/kACAQZw/UACFAbE/EACQgZo/EACXgZo/EACjAbE/EACnwZw/WACjAYc/mACXgZ4/mACQgZ4/mACFAYc/mACAQZw/WACFAbE/GACQgZo/GACXgZo/GACjAbE/GAClQZw/X4ChQYH/n4CXAZY/n4CRAZY/n4CGwYH/n4CCwZw/X4CGwbZ/H4CRAaI/H4CXAaI/H4ChQbZ/H4CgwZw/ZYCdwbg/ZYCWQYc/pYCRwYc/pYCKQbg/ZYCHQZw/ZYCKQYA/ZYCRwbE/JYCWQbE/JYCdwYA/ZYCawZw/aYCZQas/aYCVQbM/aYCSwbM/aYCOwas/aYCNQZw/aYCOwY0/aYCSwYU/aYCVQYU/aYCZQY0/aYC"],["g","d7b99c",10,1,"awaQAvoBZQbMAvoBVQbsAvoBSwbsAvoBOwbMAvoBNQaQAvoBOwZUAvoBSwY0AvoBVQY0AvoBZQZUAvoBgwaQAgoCdwYAAwoCWQY8AwoCRwY8AwoCKQYAAwoCHQaQAgoCKQYgAgoCRwbkAQoCWQbkAQoCdwYgAgoClQaQAiIChQYnAyICXAZ4AyICRAZ4AyICGwYnAyICCwaQAiICGwb5ASICRAaoASICXAaoASIChQb5ASICnwaQAkACjAY8A0ACXgaYA0ACQgaYA0ACFAY8A0ACAQaQAkACFAbkAUACQgaIAUACXgaIAUACjAbkAUACnwaQAmACjAY8A2ACXgaYA2ACQgaYA2ACFAY8A2ACAQaQAmACFAbkAWACQgaIAWACXgaIAWACjAbkAWAClQaQAn4ChQYnA34CXAZ4A34CRAZ4A34CGwYnA34CCwaQAn4CGwb5AX4CRAaoAX4CXAaoAX4ChQb5AX4CgwaQApYCdwYAA5YCWQY8A5YCRwY8A5YCKQYAA5YCHQaQApYCKQYgApYCRwbkAZYCWQbkAZYCdwYgApYCawaQAqYCZQbMAqYCVQbsAqYCSwbsAqYCOwbMAqYCNQaQAqYCOwZUAqYCSwY0AqYCVQY0AqYCZQZUAqYC"],["t","ab6041",0.0032,0,"EAfg/uD+MAcAANj+EAcgAeD+"],["g","ab6041",10,1,"ngdq/40AmAeE/40AiQeU/40AdweU/40AaAeE/40AYgdq/40AaAdP/40Adwc//40AiQc//40AmAdP/40AuAdq/5wArgeb/5wAkQe6/5wAbwe6/5wAUgeb/5wASAdq/5wAUgc4/5wAbwcZ/5wAkQcZ/5wArgc4/5wAzgdq/7MAvweu/7MAmAfY/7MAaAfY/7MAQQeu/7MAMgdq/7MAQQcl/7MAaAf7/rMAmAf7/rMAvwcl/7MA2wdq/9AAyge6/9AAnAfs/9AAZAfs/9AANge6/9AAJQdq/9AANgcZ/9AAZAfn/tAAnAfn/tAAygcZ/9AA4Adq//AAzge+//AAngfz//AAYgfz//AAMge+//AAIAdq//AAMgcV//AAYgfh/vAAngfh/vAAzgcV//AA2wdq/xAByge6/xABnAfs/xABZAfs/xABNge6/xABJQdq/xABNgcZ/xABZAfn/hABnAfn/hABygcZ/xABzgdq/y0Bvweu/y0BmAfY/y0BaAfY/y0BQQeu/y0BMgdq/y0BQQcl/y0BaAf7/i0BmAf7/i0Bvwcl/y0BuAdq/0QBrgeb/0QBkQe6/0QBbwe6/0QBUgeb/0QBSAdq/0QBUgc4/0QBbwcZ/0QBkQcZ/0QBrgc4/0QBngdq/1MBmAeE/1MBiQeU/1MBdweU/1MBaAeE/1MBYgdq/1MBaAdP/1MBdwc//1MBiQc//1MBmAdP/1MB"],["g","ab6041",10,1,"ngeWAI0AmAexAI0AiQfBAI0AdwfBAI0AaAexAI0AYgeWAI0AaAd8AI0AdwdsAI0AiQdsAI0AmAd8AI0AuAeWAJwArgfIAJwAkQfnAJwAbwfnAJwAUgfIAJwASAeWAJwAUgdlAJwAbwdGAJwAkQdGAJwArgdlAJwAzgeWALMAvwfbALMAmAcFAbMAaAcFAbMAQQfbALMAMgeWALMAQQdSALMAaAcoALMAmAcoALMAvwdSALMA2weWANAAygfnANAAnAcZAdAAZAcZAdAANgfnANAAJQeWANAANgdGANAAZAcUANAAnAcUANAAygdGANAA4AeWAPAAzgfrAPAAngcfAfAAYgcfAfAAMgfrAPAAIAeWAPAAMgdCAPAAYgcNAPAAngcNAPAAzgdCAPAA2weWABABygfnABABnAcZARABZAcZARABNgfnABABJQeWABABNgdGABABZAcUABABnAcUABABygdGABABzgeWAC0BvwfbAC0BmAcFAS0BaAcFAS0BQQfbAC0BMgeWAC0BQQdSAC0BaAcoAC0BmAcoAC0BvwdSAC0BuAeWAEQBrgfIAEQBkQfnAEQBbwfnAEQBUgfIAEQBSAeWAEQBUgdlAEQBbwdGAEQBkQdGAEQBrgdlAEQBngeWAFMBmAexAFMBiQfBAFMBdwfBAFMBaAexAFMBYgeWAFMBaAd8AFMBdwdsAFMBiQdsAFMBmAd8AFMB"],["g","871734",32,1,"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"],["g","312222",32,1,"oAIAACABdwLLACABRQIsASAB/wGIASABQQEqAiABSACnAiABu//UAiABJ//1AiAB8P0QAyABufz1AiABJfzUAiABmPunAiABn/oqAiAB4fmIASABm/ksASABafnLACABQPkAACABafk1/yABm/nU/iAB4fl4/iABn/rW/SABmPtZ/SABJfws/SABufwL/SAB8P3w/CABJ/8L/SABu/8s/SABSABZ/SABQQHW/SAB/wF4/iABRQLU/iABdwI1/yAB4AMAANABsQMFAdABdgOCAdABJgP4AdABSALJAtABKAFpA9ABhQCjA9AB2P/OA9ABcP7wA9ABCP3OA9ABW/yjA9ABuPtpA9ABmPrJAtABuvn4AdABavmCAdABL/kFAdABAPkAANABL/n7/tABavl+/tABuvkI/tABmPo3/dABuPuX/NABW/xd/NABCP0y/NABcP4Q/NAB2P8y/NABhQBd/NABKAGX/NABSAI3/dABJgMI/tABdgN+/tABsQP7/tAB8AQAANACvARPAdACewTwAdACIgSIAtACLgOUA9AC8AFiBNACPAGtBNACfgDkBNAC8P4QBdACYv3kBNACpPytBNAC8PtiBNACsvqUA9ACvvmIAtACZfnwAdACJPlPAdAC8PgAANACJPmx/tACZfkQ/tACvvl4/dACsvps/NAC8Pue+9ACpPxT+9ACYv0c+9AC8P7w+tACfgAc+9ACPAFT+9AC8AGe+9ACLgNs/NACIgR4/dACewQQ/tACvASx/tACYAYAAEAEJQaFAUAE3AVAAkAEeAXwAkAEZgQnBEAEAAMXBUAENQJuBUAEXwGtBUAEoP/gBUAE4f2tBUAEC/1uBUAEQPwXBUAE2vonBEAEyPnwAkAEZPlAAkAEG/mFAUAE4PgAAEAEG/l7/kAEZPnA/UAEyPkQ/UAE2vrZ+0AEQPzp+kAEC/2S+kAE4f1T+kAEoP8g+kAEXwFT+kAENQKS+kAEAAPp+kAEZgTZ+0AEeAUQ/UAE3AXA/UAEJQZ7/kAEsAYAANAFcwaSAdAFKQZSAtAFwgUIA9AFqARJBNAFOANABdAFaAKaBdAFjAHbBdAFwP8QBtAF9P3bBdAFGP2aBdAFSPxABdAF2PpJBNAFvvkIA9AFV/lSAtAFDfmSAdAF0PgAANAFDflu/tAFV/mu/dAFvvn4/NAF2Pq3+9AFSPzA+tAFGP1m+tAF9P0l+tAFwP/w+dAFjAEl+tAFaAJm+tAFOAPA+tAFqAS3+9AFwgX4/NAFKQau/dAFcwZu/tAF8AYAAMAHsQamAcAHZAZxAsAH+QUwA8AH1QSCBMAHWAOFBcAHgALkBcAHnAEoBsAHwP9gBsAH5P0oBsAHAP3kBcAHKPyFBcAHq/qCBMAHh/kwA8AHHPlxAsAHz/imAcAHkPgAAMAHz/ha/sAHHPmP/cAHh/nQ/MAHq/p++8AHKPx7+sAHAP0c+sAH5P3Y+cAHwP+g+cAHnAHY+cAHgAIc+sAHWAN7+sAH1QR++8AH+QXQ/MAHZAaP/cAHsQZa/sAHEAYAADAK2wWBATAKmgU5AjAKQAXoAjAKSQQcBDAKCAMJBTAKUgJfBTAKkgGdBTAKAADQBTAKbv6dBTAKrv1fBTAK+PwJBTAKt/scBDAKwProAjAKZvo5AjAKJfqBATAK8PkAADAKJfp//jAKZvrH/TAKwPoY/TAKt/vk+zAK+Pz3+jAKrv2h+jAKbv5j+jAKAAAw+jAKkgFj+jAKUgKh+jAKCAP3+jAKSQTk+zAKQAUY/TAKmgXH/TAK2wV//jAK4AMAABAMvgMRARAMlAOUARAMWwMQAhAMvQLrAhAM8AGTAxAMfAHQAxAMAQH8AxAMAAAgBBAM//78AxAMhP7QAxAMEP6TAxAMQ/3rAhAMpfwQAhAMbPyUARAMQvwRARAMIPwAABAMQvzv/hAMbPxs/hAMpfzw/RAMQ/0V/RAMEP5t/BAMhP4w/BAM//4E/BAMAADg+xAMAQEE/BAMfAEw/BAM8AFt/BAMvQIV/RAMWwPw/RAMlANs/hAMvgPv/hAMAAIAANAM7wGNANAM2QHQANAMuwEQAdAMagGBAdAMAAHXAdAMxAD3AdAMhQANAtAMAAAgAtAMe/8NAtAMPP/3AdAMAP/XAdAMlv6BAdAMRf4QAdAMJ/7QANAMEf6NANAMAP4AANAMEf5z/9AMJ/4w/9AMRf7w/tAMlv5//tAMAP8p/tAMPP8J/tAMe//z/dAMAADg/dAMhQDz/dAMxAAJ/tAMAAEp/tAMagF//tAMuwHw/tAM2QEw/9AM7wFz/9AM"],["t","3f1c19",0.0028,0,"4AYQ/iD/QAdA/0D/SAcAADD/QAfAAED/4AbwASD/"]],[["g","8a1831",32,1,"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"],["g","9f1330",18,1,"8AcAAAAEdQf0AwAEFQZvBwAE+AMDCgAEYQFjCwAEn/5jCwAECPwDCgAE6/lvBwAEi/j0AwAEEPgAAAAEi/gM/AAE6/mR+AAECPz99QAEn/6d9AAEYQGd9AAE+AP99QAEFQaR+AAEdQcM/AAEIAgAAJAEowcKBJAEOQaYB5AEEAQ7CpAEaQGiC5AEl/6iC5AE8Ps7CpAEx/mYB5AEXfgKBJAE4PcAAJAEXfj2+5AEx/lo+JAE8PvF9ZAEl/5e9JAEaQFe9JAEEATF9ZAEOQZo+JAEowf2+5AEMAgAAKAFsgcKBKAFRgaYB6AFGAQ7CqAFbAGiC6AFlP6iC6AF6Ps7CqAFuvmYB6AFTvgKBKAF0PcAAKAFTvj2+6AFuvlo+KAF6PvF9aAFlP5e9KAFbAFe9KAFGATF9aAFRgZo+KAFsgf2+6AFIAgAAJAGowf6A5AGOQZ5B5AGEAQRCpAGaQFzC5AGl/5zC5AG8PsRCpAGx/l5B5AGXfj6A5AG4PcAAJAGXfgG/JAGx/mH+JAG8Pvv9ZAGl/6N9JAGaQGN9JAGEATv9ZAGOQaH+JAGowcG/JAGAAgAABAHhAfkAxAHIQZQBxAHAATaCRAHZAE0CxAHnP40CxAHAPzaCRAH3/lQBxAHfPjkAxAHAPgAABAHfPgc/BAH3/mw+BAHAPwm9hAHnP7M9BAHZAHM9BAHAAQm9hAHIQaw+BAHhAcc/BAHsAcAAJAHOQfDA5AH5AUSB5AH2AOHCZAHVgHVCpAHqv7VCpAHKPyHCZAHHPoSB5AHx/jDA5AHUPgAAJAHx/g9/JAHHPru+JAHKPx59pAHqv4r9ZAHVgEr9ZAH2AN59pAH5AXu+JAHOQc9/JAH"],["t","56112b",0.00158,1,"GwgAABAF1AcPAxAFBQfoBRAFuwVaCBAFDQQ7ChAFGQJpCxAFAADQCxAF5/1pCxAF8/s7ChAFRfpaCBAF+/joBRAFLPgPAxAF5fcAABAFLPjx/BAF+/gY+hAFRfqm9xAF8/vF9RAF5/2X9BAFAAAw9BAFGQKX9BAFDQTF9RAFuwWm9xAFBQcY+hAF1Afx/BAF"],["t","56112b",0.00158,1,"LQgAABAG5QcPAxAGFAfoBRAGyAVaCBAGFgQ7ChAGHgJpCxAGAADQCxAG4v1pCxAG6vs7ChAGOPpaCBAG7PjoBRAGG/gPAxAG0/cAABAGG/jx/BAG7PgY+hAGOPqm9xAG6vvF9RAG4v2X9BAGAAAw9BAGHgKX9BAGFgTF9RAGyAWm9xAGFAcY+hAG5Qfx/BAG"],["t","44081c",0.00158,1,"QQgAADAH+QcPAzAHJgfoBTAH1gVaCDAHIAQ7CjAHIwJpCzAHAADQCzAH3f1pCzAH4Ps7CjAHKvpaCDAH2vjoBTAHB/gPAzAHv/cAADAHB/jx/DAH2vgY+jAHKvqm9zAH4PvF9TAH3f2X9DAHAAAw9DAHIwKX9DAHIATF9TAH1gWm9zAHJgcY+jAH+Qfx/DAH"]],[["t","c6d2cf",0.00255,0,"APyA/bAHYPyT/oAIsPxgAKAIC/1gAuAH"],["t","c6d2cf",0.00255,0,"APyAArAHYPxtAYAIsPyg/6AIC/2g/eAH"],["t","c6d2cf",0.00255,0,"Sv3I/egGqv28/rgH+v1VANgHVf4cAhgH"],["t","c6d2cf",0.00255,0,"Sv04AugGqv1EAbgH+v2r/9gHVf7k/RgH"],["t","c6d2cf",0.00255,0,"k/4Q/iAG8/7l/vAGQ/9KABAHnv/XAVAG"],["t","c6d2cf",0.00255,0,"k/7wASAG8/4bAfAGQ/+2/xAHnv8p/lAG"],["t","c6d2cf",0.00255,0,"3f9Y/lgFPQAO/ygGjQBAAEgG6ACTAYgF"],["t","c6d2cf",0.00255,0,"3f+oAVgFPQDyACgGjQDA/0gG6ABt/ogF"],["t","c6d2cf",0.00255,0,"JgGg/pAEhgE3/2AF1gE1AIAFMgJOAcAE"],["t","c6d2cf",0.00255,0,"JgFgAZAEhgHJAGAF1gHL/4AFMgKy/sAE"],["g","cfcec0",18,1,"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"],["g","44081c",18,1,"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"],["t","44081c",0.0032,0,"AP1Q/TAHgP/A/MAFgAJQ/MAEEAVw/NAD"],["t","44081c",0.0032,0,"AP2wAjAHgP9AA8AFgAKwA8AEEAWQA9AD"],["t","db6d18",0.0044,0,"4PcA/sAD8Pjw/GAFYPrA/LAFwPuw/HAEQP2A/GAD4P4w/LAC"],["t","db6d18",0.0044,0,"4PcAAsAD8PgQA2AFYPpAA7AFwPtQA3AEQP2AA2AD4P7QA7AC"],["t","e86655",0.0045,0,"8Phw/8AG0PiA/5AI8PgAAAAJQPmQAJAIYPmwACAH"],["g","721a34",18,1,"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"],["g","172a40",18,1,"cPdZAfAAcPc/AV8BcPcSAW4BcPesAHsBcPctAIABcPfT/4ABcPdU/3sBcPfu/m4BcPfB/l8BcPen/vAAcPfB/oEAcPfu/nIAcPdU/2UAcPfT/2AAcPctAGAAcPesAGUAcPcSAXIAcPc/AYEA0PeCAukA0PdRAlkB0Pf9AWcB0PdBAXQB0PdUAHkB0Pes/3kB0Pe//nQB0PcD/mcB0Pev/VkB0Pd+/ekA0Pev/XoA0PcD/msA0Pe//l8A0Pes/1oA0PdUAFoA0PdBAV8A0Pf9AWsA0PdRAnoAgPg8A8gAgPj9AjcBgPiRAkYBgPieAVMBgPhsAFgBgPiU/1gBgPhi/lMBgPhv/UYBgPgD/TcBgPjE/MgAgPgD/VkAgPhv/UoAgPhi/j0AgPiU/zgAgPhsADgAgPieAT0AgPiRAkoAgPj9AlkAsPl5A6AAsPk2Aw8BsPnBAh4BsPm9ASsBsPl0ADABsPmM/zABsPlD/isBsPk//R4BsPnK/A8BsPmH/KAAsPnK/DEAsPk//SIAsPlD/hUAsPmM/xAAsPl0ABAAsPm9ARUAsPnBAiIAsPk2AzEAwPtdA6AAwPsbAw8BwPurAh4BwPuuASsBwPtwADABwPuQ/zABwPtS/isBwPtV/R4BwPvl/A8BwPuj/KAAwPvl/DEAwPtV/SIAwPtS/hUAwPuQ/xAAwPtwABAAwPuuARUAwPurAiIAwPsbAzEAQP1CA6AAQP0DAw8BQP2WAh4BQP2hASsBQP1tADABQP2T/zABQP1f/isBQP1q/R4BQP39/A8BQP2+/KAAQP39/DEAQP1q/SIAQP1f/hUAQP2T/xAAQP1tABAAQP2hARUAQP2WAiIAQP0DAzEAYP9dA6AAYP8bAw8BYP+rAh4BYP+uASsBYP9wADABYP+Q/zABYP9S/isBYP9V/R4BYP/l/A8BYP+j/KAAYP/l/DEAYP9V/SIAYP9S/hUAYP+Q/xAAYP9wABAAYP+uARUAYP+rAiIAYP8bAzEA8AC2A6AA8ABtAw8B8ADxAh4B8ADbASsB8AB8ADAB8ACE/zAB8AAl/isB8AAP/R4B8ACT/A8B8ABK/KAA8ACT/DEA8AAP/SIA8AAl/hUA8ACE/xAA8AB8ABAA8ADbARUA8ADxAiIA8ABtAzEA4AIyBKAA4ALgAw8B4AJUAx4B4AIZAisB4AKMADAB4AJ0/zAB4ALn/SsB4AKs/B4B4AIg/A8B4ALO+6AA4AIg/DEA4AKs/CIA4ALn/RUA4AJ0/xAA4AKMABAA4AIZAhUA4AJUAyIA4ALgAzEAwASLBKAAwAQyBA8BwASaAx4BwARFAisBwASYADABwARo/zABwAS7/SsBwARm/B4BwATO+w8BwAR1+6AAwATO+zEAwARm/CIAwAS7/RUAwARo/xAAwASYABAAwARFAhUAwASaAyIAwAQyBDEAcAZsBKAAcAYVBA8BcAaCAx4BcAY2AisBcAaUADABcAZs/zABcAbK/SsBcAZ+/B4BcAbr+w8BcAaU+6AAcAbr+zEAcAZ+/CIAcAbK/RUAcAZs/xAAcAaUABAAcAY2AhUAcAaCAyIAcAYVBDEA8Ae1A6AA8AdtAw8B8AfxAh4B8AfaASsB8Ad8ADAB8AeE/zAB8Acm/isB8AcP/R4B8AeT/A8B8AdL/KAA8AeT/DEA8AcP/SIA8Acm/hUA8AeE/xAA8Ad8ABAA8AfaARUA8AfxAiIA8AdtAzEA4Am6AusA4AmFAlQB4AkqAmIB4AldAW4B4AlbAHMB4Aml/3MB4Amj/m4B4AnW/WIB4Al7/VQB4AlG/esA4Al7/YMA4AnW/XUA4Amj/mkA4Aml/2QA4AlbAGQA4AldAWkA4AkqAnUA4AmFAoMAAAujAR4BAAuDAWsBAAtNAXUBAAvSAH4BAAs3AIIBAAvJ/4IBAAsu/34BAAuz/nUBAAt9/msBAAtd/h4BAAt9/tAAAAuz/sYAAAsu/70AAAvJ/7oAAAs3ALoAAAvSAL0AAAtNAcYAAAuDAdAAcAuBACABcAt3AGwBcAtmAHYBcAtAAH4BcAsRAIIBcAvv/4IBcAvA/34BcAua/3YBcAuJ/2wBcAt//yABcAuJ/9QAcAua/8oAcAvA/8IAcAvv/74AcAsRAL4AcAtAAMIAcAtmAMoAcAt3ANQA"],["g","721a34",18,1,"nf0AAFEFmP0gAFMFbf1YAGgFS/1sAHgFI/14AIoFzvx4ALIFpvxsAMUFhPxYANUFWfwgAOkFVPwAAOwFWfzg/+kFhPyo/9UFpvyU/8UFzvyI/7IFI/2I/4oFS/2U/3gFbf2o/2gFmP3g/1MFR/4AACoFPP4+AC8F6f2qAFYFp/3QAHUFW/3oAJkFtvzoAOYFafzQAAsGJ/yqACoG1fs+AFAGyvsAAFYG1fvC/1AGJ/xW/yoGafww/wsGtvwY/+YFW/0Y/5kFp/0w/3UF6f1W/1YFPP7C/y8F5P4AACEF1P5YACgFYP7wAF8FAv4mAYsFlv1IAb4FrfxIASsGQPwmAV8G4/vwAIsGbvtYAMEGX/sAAMkGbvuo/8EG4/sQ/4sGQPza/l8Grfy4/isGlv24/r4FAv7a/osFYP4Q/18F1P6o/ygFaf8AADYFVv9sAD8FyP4mAYIFVf5oAbgF0P2SAfYFs/ySAX0GLvxoAbsGvPsmAfEGLftsADQHGvsAAD0HLfuU/zQHvPva/vEGLvyY/rsGs/xu/n0G0P1u/vYFVf6Y/rgFyP7a/oIFVv+U/z8Fz/8AAGgFuv94AHIFGv9IAb0Fm/6SAfkFB/7AAT8GyPzAAdUGNPySARsHtPtIAVcHFft4AKIHAPsAAKsHFfuI/6IHtPu4/lcHNPxu/hsHyPxA/tUGB/5A/j8Gm/5u/vkFGv+4/r0Fuv+I/3IFDQAAALQF9/98AL4FUv9TAQwGzv6gAUoGNf7QAZIG6/zQAS4HUvygAXYHzvtTAbQHKft8AAIIE/sAAAwIKfuE/wIIzvut/rQHUvxg/nYH6/ww/i4HNf4w/pIGzv5g/koGUv+t/gwG9/+E/74FIAAAABUGCwB4AB4GbP9IAWkG7P6SAaUGWP7AAesGGf3AAYEHhfySAccHBvxIAQMIZvt4AE4IUfsAAFgIZvuI/04IBvy4/gMIhfxu/scHGf1A/oEHWP5A/usG7P5u/qUGbP+4/mkGCwCI/x4GBgAAAIMG8/9sAIwGZP8mAc8G8v5oAQUHbf6SAUMHUP2SAcoHy/xoAQgIWPwmAT4IyvtsAIEIt/sAAIoIyvuU/4EIWPza/j4Iy/yY/ggIUP1u/soHbf5u/kMH8v6Y/gUHZP/a/s8G8/+U/4wGwf8AAPcGsv9YAP8GPf/wADUH4P4mAWEHc/5IAZUHiv1IAQIIHv0mATUIwPzwAGEITPxYAJgIPPwAAJ8ITPyo/5gIwPwQ/2EIHv3a/jUIiv24/gIIc/64/pUH4P7a/mEHPf8Q/zUHsv+o//8GVv8AAGoHS/8+AHAH+f6qAJYHt/7QALUHav7oANoHxf3oACcIef3QAEsIN/2qAGoI5Pw+AJEI2fwAAJYI5PzC/5EIN/1W/2oIef0w/0sIxf0Y/ycIav4Y/9oHt/4w/7UH+f5W/5YHS//C/3AHzP4AANQHx/4gANcHnP5YAOsHev5sAPsHUv54AA4I/f14ADYI1f1sAEgIs/1YAFgIiP0gAG0Ig/0AAG8IiP3g/20Is/2o/1gI1f2U/0gI/f2I/zYIUv6I/w4Iev6U//sHnP6o/+sHx/7g/9cH"],["t","f9e0d8",0.00255,0,"QPrQ/JAE0PyQ/NADIP+Q/HADIAFA/BADwALw++ACcATA+/AC"],["t","f9e0d8",0.00255,0,"QPowA5AE0PxwA9ADIP9wA3ADIAHAAxADwAIQBOACcARABPAC"]],[["g","ab6041",18,1,"QAEAADD+LQGOADD+9QALATD+oABoATD+OACaATD+yP+aATD+YP9oATD+C/8LATD+0/6OADD+wP4AADD+0/5y/zD+C//1/jD+YP+Y/jD+yP9m/jD+OABm/jD+oACY/jD+9QD1/jD+LQFy/zD+MAEAAHD/GwGqAHD/3gA/AXD/gACuAXD/DQDoAXD/k//oAXD/IP+uAXD/wv4/AXD/hf6qAHD/cP4AAHD/hf5W/3D/wv7B/nD/IP9S/nD/k/8Y/nD/DQAY/nD/gABS/nD/3gDB/nD/GwFW/3D/QAEAAKAAKgHAAKAA6gBoAaAAiADlAaAAEAAnAqAAkP8nAqAAGP/lAaAAtv5oAaAAdv7AAKAAYP4AAKAAdv5A/6AAtv6Y/qAAGP8b/qAAkP/Z/aAAEADZ/aAAiAAb/qAA6gCY/qAAKgFA/6AAMAEQAPABGgHwAPAB2gC2AfABeABIAvABAACWAvABgP+WAvABCP9IAvABpv62AfABZv7wAPABUP4QAPABZv4w//ABpv5q/vABCP/Y/fABgP+K/fABAACK/fABeADY/fAB2gBq/vABGgEw//AB8AAwAHAD3gAbAXADqQDqAXADWACEAnAD9f/WAnADi//WAnADKP+EAnAD1/7qAXADov4bAXADkP4wAHADov5F/3AD1/52/nADKP/c/XADi/+K/XAD9f+K/XADWADc/XADqQB2/nAD3gBF/3AD4AAwAOAEzwAsAeAEnQAJAuAEUACtAuAE8v8FA+AEjv8FA+AEMP+tAuAE4/4JAuAEsf4sAeAEoP4wAOAEsf40/+AE4/5X/uAEMP+z/eAEjv9b/eAE8v9b/eAEUACz/eAEnQBX/uAEzwA0/+AEsAAAANAFogD2ANAFeADPAdAFOABwAtAF6v/FAtAFlv/FAtAFSP9wAtAFCP/PAdAF3v72ANAF0P4AANAF3v4K/9AFCP8x/tAFSP+Q/dAFlv87/dAF6v87/dAFOACQ/dAFeAAx/tAFogAK/9AFcAAAAIAGZADrAIAGQwC6AYAGEABUAoAG0f+mAoAGj/+mAoAGUP9UAoAGHf+6AYAG/P7rAIAG8P4AAIAG/P4V/4AGHf9G/oAGUP+s/YAGj/9a/YAG0f9a/YAGEACs/YAGQwBG/oAGZAAV/4AGMAAAAAAHKgCvAAAHGgBJAQAHAAC7AQAH4f/4AQAHv//4AQAHoP+7AQAHhv9JAQAHdv+vAAAHcP8AAAAHdv9R/wAHhv+3/gAHoP9F/gAHv/8I/gAH4f8I/gAHAABF/gAHGgC3/gAHKgBR/wAH"]],[["g","ab6041",18,1,"QAEAADD+LQGOADD+9QALATD+oABoATD+OACaATD+yP+aATD+YP9oATD+C/8LATD+0/6OADD+wP4AADD+0/5y/zD+C//1/jD+YP+Y/jD+yP9m/jD+OABm/jD+oACY/jD+9QD1/jD+LQFy/zD+MAEAAHD/GwGqAHD/3gA/AXD/gACuAXD/DQDoAXD/k//oAXD/IP+uAXD/wv4/AXD/hf6qAHD/cP4AAHD/hf5W/3D/wv7B/nD/IP9S/nD/k/8Y/nD/DQAY/nD/gABS/nD/3gDB/nD/GwFW/3D/QAEAAKAAKgHAAKAA6gBoAaAAiADlAaAAEAAnAqAAkP8nAqAAGP/lAaAAtv5oAaAAdv7AAKAAYP4AAKAAdv5A/6AAtv6Y/qAAGP8b/qAAkP/Z/aAAEADZ/aAAiAAb/qAA6gCY/qAAKgFA/6AAMAHw//ABGgHQAPAB2gCWAfABeAAoAvABAAB2AvABgP92AvABCP8oAvABpv6WAfABZv7QAPABUP7w//ABZv4Q//ABpv5K/vABCP+4/fABgP9q/fABAABq/fABeAC4/fAB2gBK/vABGgEQ//AB8ADQ/3AD3gC7AHADqQCKAXADWAAkAnAD9f92AnADi/92AnADKP8kAnAD1/6KAXADov67AHADkP7Q/3ADov7l/nAD1/4W/nADKP98/XADi/8q/XAD9f8q/XADWAB8/XADqQAW/nAD3gDl/nAD4ADQ/+AEzwDMAOAEnQCpAeAEUABNAuAE8v+lAuAEjv+lAuAEMP9NAuAE4/6pAeAEsf7MAOAEoP7Q/+AEsf7U/uAE4/73/eAEMP9T/eAEjv/7/OAE8v/7/OAEUABT/eAEnQD3/eAEzwDU/uAEsAAAANAFogD2ANAFeADPAdAFOABwAtAF6v/FAtAFlv/FAtAFSP9wAtAFCP/PAdAF3v72ANAF0P4AANAF3v4K/9AFCP8x/tAFSP+Q/dAFlv87/dAF6v87/dAFOACQ/dAFeAAx/tAFogAK/9AFcAAAAIAGZADrAIAGQwC6AYAGEABUAoAG0f+mAoAGj/+mAoAGUP9UAoAGHf+6AYAG/P7rAIAG8P4AAIAG/P4V/4AGHf9G/oAGUP+s/YAGj/9a/YAG0f9a/YAGEACs/YAGQwBG/oAGZAAV/4AGMAAAAAAHKgCvAAAHGgBJAQAHAAC7AQAH4f/4AQAHv//4AQAHoP+7AQAHhv9JAQAHdv+vAAAHcP8AAAAHdv9R/wAHhv+3/gAHoP9F/gAHv/8I/gAH4f8I/gAHAABF/gAHGgC3/gAHKgBR/wAH"]]]],splines={"rebound-in":[[0,3,6,8,10,11,12,13,16,18,19,20,22,24,26,27,28,29,30,31,32,33,34,35,36,37,38,39,41,43,45,46,48,50,52,54,56,57,58,59,62,65,68,71,74],"Agv08Us8sA7x/sn8XgXPB7q7GQ6nDK0B3wCcCYAdzPgG85oYqP/HAbcITA1K+ajz2RpmAoH7gAa0DTv3gfEjD+H/6//VCFcNsvvj7xsAAAAAAEAGug6aAYHw5xaZCU4IqQYdB5777/FxGDn+GvJzEzz8FPM1CCf7U+/lAa4DbfP28hsAAAAAAM8KzAss8d315xab9Gn68gPpCB32Y/T1GD71QvcwFBr18/UMCFvzLvLlAa4DkO+e7iYZBf/jAOEH3Q3L7z7vcBvJAVH7/gZ9DTfvDu2RDxQACwDhB+0N5fLR6DcAAAAAADYFIQ8S94juaxfFBBAMGgk6AjzyN+1pGZv1vemJFsLzUewYCEfyVegCAuwBSOu27TcAAAAAAPIIRA2W7dX1Ux1y+gkCTf7FDgjtSPAZGSzqG/WfGUrtt/AACPzq/OwCAuwBngfJ9Eg8iApFAAT8XQtLCJG8uA2mDLMB9QCbCQAefviv8oEYwv+LATUIpQ36+DvzxxqHAjj7TAatDQz3ePH6DuX/7/9LCK8Nsvvj7xsAAQD+/0AGug4AAS3v0xdBCBsILghwBzn7YfFjGH7+DPHQE2X86vJGCCb7U+/lAa4DbfP28hsABQD7/88KzAvq8OX10xf/9G/8zwKxCur1PvTUGFD0EPc5FF71EfbjB1vzLPLlAa4DEfCO7qgY5/4wAXMHEQ5j8D3v7BqgAUH7mwavDWvvt+wkDxQACgB0BykO5fLJ6BsAAAAAADYFIQ9Z96HtbRaEBUAMaQgvAqfyAO3qGHD16+g1FkL0QuzbB0byTejlAewBQ+us7RsAAAAAAPIIRA3p7QP2jxxJ+kQCzv2cDqTtXvCaGKrqJvW9GKvtvfCuB/jq8uzlAewBOQSe97M68wOQAR/87g7ACGe9Uw2kDLcBCwGZCX0eLviI8jUYsP9sAbEH9A2n+A7zfBqSAuv6NAabDdv2YPGoDuz/9f/CB/4Nsvvj7xsAAwD6/0AGug4+AA7uSBjZBwoIfwiXB8/6CPEoGH7+JfD8E538yvJLCCb7Uu/lAa4DbfP28hsADQDy/88KzAul8Az2SBgG9Zv97wE6C7f1R/R4GH3zQvc9FK71OvamB1vzKvLkAa4DofB+7iMYyv6KAfwGQw4N8TvvXRpzATL7MQbfDZrvXuy3DhQACgD+BmQO4/K26BsAAAAAADYFIQ+W97vsWxVIBlsMtAckAh3zyOxiGF31M+j/Fcz0IeyvB0XyOujlAewBOeuU7RsAAAAAAPIIRA1R7kj21Bsu+oECTf1xDlLudPATGEzrM/XhFxTuwvBfB+7q2uzlAewB9gGB+cc4Gf87Aqv8dw8tCfa9HQ2kDL4BHAGXCdseC/iz8pAXUf+eAUsHIg6J+FTzzxl3Aqz6RgZ/DbD2E/EVDvn//f9aBzYOsvvj7xsAAwD5/0AGug6H/2TtTBc3CSgIgAfzBpj6EfGbFxf+K/BJE+j8uPJBCCb7Uu/lAa4DbfP28hsADwDv/88KzAt58Dr2TBcE9DH9VwEjCqz1lfS1F4/zuPeKEwL2avZdB1vzKfLjAa4D6PBf7sQXuv7HAa8GXw5n8STv+BlXASn77gX9DZ7vFOxqDhQACQCyBogO4fKn6BsAAAAAADYFIQ+f9xfspRS+Bl4MSQcgAlPzkOwCGEz1vOfiFRX1++ucB0PyK+jlAewBMeuB7RsAAAAAAPIIRA2H7lj2NhsD+rIC+PxGDq7ubfC0F5/rIfU3F1Duu/AsB+bqx+zlAewBtP9k+yc2k/qqAnv9mQ7PCYO++gyjDMoBMQGTCU0f7/e08q8W1v7yAekGQQ54+Hrz4RheAn36cQZdDXH2bfBdDQoABQD0BmkOsvvj7xsAAgD6/0AGug56/lns/RQ4CzIIdgXCBWn69/DZFsT9ofBWEib9dPJSCCb7Uu/lAa4DbfP28hsADADz/88KzAsX8OL1/RSa8lH8GwHcB6b1svSzFvbzFfiHElz2bvYsB1vzKvLkAa4D2PAA7mQXrf79AWkGdw5o8cvukhk9ASH7sQUWDk/vlOsdDhUACQBtBqcO4PKY6BsAAAAAADYFIQ9P9zzr+xMgB1kM8wYeAjTzHOyhF/b0F+fFFS31wOusB0LyHejlAewBKutv7RsAAAAAAPIIRA1p7hD2ahqn+e8Co/z+DbLuIvBTF5DrufRrFnPuo/AUB9/qtezlAewBkv5W/JQ0l/jKAvH9wA05Csm+8gylDNEBOwGOCY8f5/ey8lEWqP4QAskGSA50+IXzfBhdAnn6kAZMDVz2LvAQDREACADSBnkOsvvj7xsAAQD9/0AGug4P/gzs4BPmCzMIggQwBVv67vCGFtb90PAZEjz9V/JZCCb7Uu/lAa4DbfP28hsABwD4/88KzAsB8Lr14BMa8g38IgHHBqb1uPRHFhf0OPgnEn/2bPYaB1vzK/LkAa4DufDJ7S8XqP4UAksGgA5Q8ZbuWhkyAR77lgUgDhTvUOvwDRUACQBQBrQO3/KS6BsAAAAAADYFIQ8R983qqRNIB1QM0QYfAg3z3OtrF7r0xOayFS31ouu7B0HyF+jlAewBJ+tn7RsAAAAAAPIIRA1E7tb16Blc+RQDefzJDZvu8+8eF2rrcPTuFX/umPAMB9vqrezlAewBcf1I/dUy1vbcAmv+tAyzCg+/8AyqDNoBRgGECdYf5Pe88hcWkf4YArwGSg5x+JXzPxhnAoT6tQY9DVr2HfDdDBQACgDDBoAOsvvj7xsAAAAAAEAGug7g/SDsIRNADEAI6gO/BFX69fBSFur9FfH6EVH9VvJUCCf7U+/lAa4DbfP28hsAAAAAAM8KzAsp8Mb1IRPO8ev7HgEMBqX1xPQFFlj0afjtEZX2efYGB1vzLvLlAa4Do/Cq7fIWpP4pAjEGiA5B8XjuGxkoARz7fwUpDuXuJ+u6DRUACQA1Br8O3/KN6BsAAAAAADYFIQ/d9nnqVRNqB04MtgYhAvHytesuF4n0jOaVFTT1kuu+B0HyEujlAewBJOth7RsAAAAAAPIIRA0n7p31IxnI+EoDSfxkDY3u3O/hFj/rHfQ+FY7unPD3Btnqp+zlAewBQv32/IMzefXiAtf+pAs5C1W/8wywDOQBUgF4CSIg4/fX8hUWkv4HAsQGSQ5r+K/zQBh5AqP65AYtDWz2QPDWDBUACgDKBn0Osvvk7xsAAwD5/0AGug4S/trswRI1DHcI3AOGBFb6E/FTFtH93/H4EWD9cPJBCCb7Uu/lAa4DbfP28hsA9P8NAM8KzAvR8EP2wRKv8Qr8AQHcBaL13fQCFin1zPgCEpj2kvb0BlvzMvLnAa4DlfCh7Y4Wov45AhoGjw448XHutRggARr7awUxDsLuF+tcDRUACQAfBsgO3/KJ6BsAAAAAADYFIQ+z9j/q4BKEB0gMowYjAtzypuvJFmL0buZQFVH1muunB0DyDujlAewBIutc7RsAAAAAAPIIRA0Q7l/17xfD95EDEfymDIXu2e98FgbrpvM8FKjuv/DCBtfqouzlAewBtfz/++E0N/PSArP/MQn/DCbADg3DDBgCgQFNCRkh7fdJ85UX4P6LASQHMQ5a+AL00RnBAj/7qgftDN/2PfEmDg8ACAAoB08Osvvj7xwA5P9CAEAGug7E/6bxEhdVA5EHPQvVB3P6n/HLFxL9AfAUExj9tfJICDL7X+/uAa4DbfP28iQAoP9pAM4Kyguk9Gb5Ehfz9+ABh/+xDZT1NPWPFzXzC/fLEjf2ivZhB17zTvL8Aa4DhPD47bcVo/5MAuoFoA4v8cfu2xcPARb7PwVBDpPubeuLDBUACADvBdwO3vKJ6BsAAAAAADYFIQ9V9q3pNBKWByMMxgZNAr/y7uvxFaHzceYOFZf12etVB0DyDejlAewBIetb7RsAAAAAAPIIRA3q7c/0YBQM9N8D8fsKCYPuPfClFRrq9PGXEuPuN/EaBtbqoezlAewBWPxb+zs1EvK3AkIAYwc7DrDAJQ3QDEMCpAErCcIhAPhz85QZKv8uAXkHEw5a+BD02xvkApz7Kgi4DDf34/EGEAkABQB9ByQOw/v677UAIP8RAjEGlQ6gADb1lxwEATkFYg35Bpf64/HAGfj/ofJCGLb8x/JaCZb7y++mAq4Da/ML84UA8/4kAckKtws494b7lxwc+xgCQP79DpP1Q/WcGa/0qPpEGMP1APaZCGLzoPJuAq4DjvCD7rQWw/4GAtcFtQ4s8UHv4hgMARb7IgVMDtjuO+xrDRUACADZBeUO4PKU6BsAAAAAADYFIQ9/9jTqGBQcB8ALswfYAsHycezxFpjyHOcjFVb14Ot+B0HyGOjlAewBJ+tp7RsAAAAAAPIIRA387ef0wBRl894DEPwqCJTuz/CjFs/pHPLwE8ruJvFXBtzqr+zlAewBKfwI+z41fvGfApsAMQbVDvbAMA3XDFgCtgEZCRYiDvh889AaR/8JAZ8HAw5g+A70Gx3wArT7VQihDF/3HvI4EQcABACiBxAOyvv47+sAz/7PAiMGdQ5xANf1zh7pAL0EDg7vBaz6+PH4GhwAUvNlGhH8PvLsCcD77u/gAq4DbvML87QAf/6kAbQKrgua95X7zh6I+9EBU/0FD5j1P/XdGhb11/pyGmL1GfVqCWnzyfKkAq4DgvDF7nEX3/7BAdAFww4S8XTvqBkNARf7EgVSDgrvu+wPDhUACADQBegO4fKe6BsAAAAAADYFIQ/D9vHqrRV5BkgLpQh4A7Hyr+ywF9jyyefoFBH12uutB0LyIujlAewBLet27RsAAAAAAPIIRA3+7Qr10hXC8/ED8fucCIvuE/FhF9zpXvKJFKzuBPGhBuLqvOzlAewB+vu2+iQ1APGAAvcA4wRIAz3Q5RjgDP0B3wBACc0nIfiG82ocYf/sAMMH8w1u+A/0uR79Ar77cgiODIb3U/LMEgQAAgDGB/wNwfvW7zUCrf4dAx4GZA4cACb2YiHLAFEEiA4OBcf6DvKPHB8AzfPeHNL7BvJDC8X72+8pBK4Dd/Pe8gECXP7UAY4KxgvF91X7YiHq+5sBoPwDD6P1PfV9HFX12PryHEH1qPTeCnHzqvLzA64Db/AG70YY/v5zAcoF0A7u8KXvhhoQARj7AwVYDj/vQe3NDhUACADIBesO4vKr6BsA9v8cADUFIQ8q9/DrlBd5BXUK2AlyBJry7OyHGB70guhhFab0y+v2B0nyNOjoAewBNOuH7RsA8P8YAPIIRA0A7jP1RBd/9AUEx/t4CXvuV/E4GAvq2fIYFX7uzfAPB+vq0+zoAewBnPsS+po0YPAxAq4BEgKwAm/QXxrTDMsB2QBbCYcqVviN80Efmv+3ABIIyw2Z+AP0lSEdA7/7kwhwDNb3svKYFf//AAAVCM8Nmfts704Fk/5XAx8GVQ5S/zz2wiVhAJQDCw8ZBAr7MfJdH/j/S/QaITL8afIQDqn7fO9CB64Dg/Nv8mEFKP4sAjAKAQzV93H6wiWy/GwBNPwfD8X1KPVgH4b1ePo5IYj1bPXEDX/zVPJVB64DSPCO7xEaNP/pAL8F4g6p8BDwXRwVARv76gRhDprvQu53EBUACAC8BfAO5/LS6D0BuP/SADQFGw8Z+Dfu0Rs7A9cHwgvFBmzybe1UGuX2gOqPGF70DOxPCXHydugaA+wBSOu47T0BhP+4AO8IPw0P7pr12BoG9+4Dq/viC1nu4/EEGqnq/fQaF3Xu+/CACBDrLe0aA+wBPvtu+Z8ztQ8w/qz9yAAAAonQ2hvGDJUBzwB5CVgtnPiZ834hzv+JAF8Inw3Y+P3z1iNAA637mwhbDC34D/POF/v//f9iCKENfvsd794Hiv5wAxQGUg5t/pL2+ypDANMCRQ/XA4L7jPL/IX3+zPQ2Jof8yfJAEJP7M+/SCd8FkvP18U8ICP52As0JPwxJ+Mf5sCtu/d4AdfxeDyv2e/V+Iqf24/jzJrT1BfYVEJHz7vFECtEGQfBF8FccS/+tALQF6w6U8LrwqR4WARz72gRmDsvvLe+0EhUACACyBfQO9vIz6eADXv/YASwFBA+0+DDwVyALArYFbQwNCGDyIO6dHM73o+zQHOT03+y/C7Ty/+jOBewBgesu7uAD6f6eAeEIKg1J7j32OB+p+UwD7fu5DVXunfJMHCrrKfdPG/PuFPLICmLr4e3OBewB4frJ+DEyUA+X/iX9YAPHARTRSx24DGwBzwCSCbsv7fjB80Aj8f9iAJ8IeQ0i+Rj0miVWA4/7kwhRDJP4cvOMGfn/+/+hCHoNd/sC7+YJf/6jA+0FVQ4D/f32Mi8nAXMCWw+ZA+r7PPMEJe78SPVIKtb8LfPxEZX7IO/ZCxMMrfOG8ZUK+P2sAnkJcwym+Cj5ai+W/eX/nvxzD5X2tvUhJW/35vdwKs/1SfbXEa7zi/GKDIsMRPAF8c4eW/+GAKoF8Q6O8HHxIiEWARz7zQRrDvLvD/AlFRUACACoBfgODPPW6ZIGDf/BAh8F4A5m+CHxqiSFAYAEoQyZCF/y3O4UH6X35u3PIEr1xe1YDvryx+mHCOwB4evz7pIGX/5qAswICw2R7u/2kSM9+60CH/yIDlvuX/PDHpvrNfihH3jvO/NQDdnr3e6HCOwBsvp3+FAx/w7J/vD8fwQEAq7R/B2yDF4B1ACbCZowF/ni8/Ij9/9PALYIaw1H+TT0TSZXA337iwhPDMz4pPM+Gvr//P+3CGsNc/v57qgKe/69A9MFWQ5V/Pn2Oi/AAXUCUg9+A/X7S/NqJTv9d/VzKvD8S/OVEpb7G++aDKIOwPNY8V4L8/2+AlwJhQyn+NH4Ti+I/Yj/rPxyD6r2rfWAJSH3RPh7KuD1Q/aAEsPzYfFSDacOUvBd8bsfYf91AKUF9A6Z8MbxESIVAR37xgRtDhDwd/AQFhUACACiBfoOF/Mz6pIH9P4KAxoF0g4U+FjxdSZbARIErQzFCGvyMu8BIG33T+5tInf1M+5MDxTzMOqGCewBF+xk75IHNP6qAsQI/wzC7kD3MCWr+3wCKfy1DmvuufOxH9/rhPgxIbnvxPNIDhbsYO+GCewBg/ol+FIwvg7q/s/8OQWUAqDSpR6uDFcB4QCgCSExMfkW9Ick5/86AMQIYg1Z+Wn04yZFA137fQhRDAf51vPSGv7////FCGINcvv07kILef7WA7gFXQ7V+7r2Ti5UAooCPg9xAwT8D/PLJIL9a/WvKQf9XvMbE5r7Ge80Da4P2vM08fUL8f3JAksJjwyD+HX4aS6C/Wf/t/xzD4T2efXcJLb2bfinKfn1MPYKE97zP/HqDVwPa/Cx8XIgZ/9nAJ4F9w6v8BbyySIUAR37vwRwDjjw1/DGFhUACACcBfwOIPOQ6k8I6/4lAxgFzA7E94Lx9yc8Ab0DtAzmCIPyhO+5ICz3sO7GI5v1k+4BECLzkupDCuwBS+zW708IJP7CAsAI+gwD74n3dyb5+1cCLvzTDofuDvRoIC/sxPhrIvPvOvQFD0zs2e9DCuwBkfrv988v0g7g/tj8AwVsA+TTRh+sDF0B+QCgCVUxPPli9P4kv/8jAMkIXg1X+bv0WSceAyv7ZQhZDEP5CPRJGwYABADJCF8Nc/vx7r4Ld/7tA50FYQ5v+332lS3QA84C5g5rAxD8TvMqJX/+1fWTKSL9b/OGE5/7Gu+vDa4P/PMa8WkM9v3AAlAJjQyQ+D745y2C/Wb/vPx0D4L2tPUQJUz2Ovl0KRv2G/Z3E//zJPFeDlwPjPAC8hghbP9aAJcF+g7N8GXybyMTARz7twRyDmXwNPFqFxUACACVBf8OKPPq6vMI6/4lAxgFzA6K97rxUCk3AawDsQzwCKHy0+9fIef2JO/6JLr16u6dECrz7OroCuwBe+xH8PMIJP7CAsAI+gxT7873oyc6/DkCL/zpDqruYfQOIY/s+/iIIyfwo/StD3zsSvDoCuwBx/oO+Ncv3w7a/t/83gR1BFrV4h+oDHMBHgGdCVQxRfm69GEljv8QAMQIYA1U+R31uyfwAvL6RQhjDID5O/SuGw8ACgDECGMNd/vz7igMd/4BBIYFZA68+qP2by2MBi8D6g0RAxf8pvOhJW/+ZfbzKUD9fvPiE6f7H+8ZDq4PKPQL8cUMBf6fAnAJfwzG+F/47y2C/Wf/tvxyD4z2DvZfJV32tfmoKUn2A/bSEyj0C/G6DlwPs/BT8qohcP9PAI8F/Q7y8LPyASQRARz7rgR1DpXwjvH7FxUACACNBQEPM/M+64QJ6/4lAxgFzA569xbydio5AawDrQz3CMXyIfDxIaT2w+8EJtv1PO8mETXzQOt5C+wBpey18IQJJP7CAsAI+gyu7xH4rChu/CACLvz5DtPutPSgIfnsLPmCJFnwB/VBEKbsuPB5C+wBVfvz+Doxkg7//rz8qQWZBeLWfSCkDJcBTQGXCT4xXfkU9bUlY/8HALUIaQ1j+X/1DijHAr76HghxDL35b/QGHBcADwC0CG0NgPv67oQMdv4RBHMFZw49+rj39y6GCS4DRAwtAiv8+vMFJgz9xfbUKmP9i/MzFLT7J+90Dq4PXPQG8RENG/5xAp4JaAw5+WH5Yi+T/Z3/rvx1D7j2gfbmJUT3bPmvKoD27PUgFFn0+/AFDwoO3fCj8iYidP9HAIYFAQ8a8QHzfyQPARz7pQR4Dsbw5fF4GBUACACEBQUPQPOK6wAK6/4lAxgFzA6Y96vyYSs8AasDpwz/CP3yd/CPIpP2e/DnJvz1he+bEUPzjOv1C+wBxuwc8QAKJP7CAsAI+gwN8Ff4jSmW/A4CKvwDDwDvBvUdImftXflUJYTwZfW+EMfsH/H1C+wBH/wR+oUy9g0//4f89gbABl3YGiGeDMIBgAGQCTIxkvli9fklTv8OAJoIeQ2Y+dT1USiyApv68weCDPj5o/RMHBkAEACZCH4Nj/sF780Mdv4dBGYFaA5n+hP5jTBFC8EC7QptASz8tPRIJ278h/cmLIr9l/N1FMX7NO+8Dq4Pl/QO8UkNM/5CAtIJTAyD+Xf6YTC5/SAAqPx7Dx/3HffYJsH3BPqgK8L23fVfFJL09vA+D4kKCfH08o0idv9CAHsFBQ9G8VDz5SQMARv7mgR8DvfwO/LdGBUACAB5BQkPUfPI62YK6/4lAxgFzA7T92vzDyw+AaoDoQwICUnz2vA5I8j2JfGgJxr2w+/6EVTzyutbDOwB2+x48WYKJP7CAsAI+gxt8KP4QCqx/AICIvwJDzDvWvWDItTtlPn7JabwufUhEdzse/FbDOwBHP1L+38zPg2B/1r8MAjUB6nZvCGVDOsBsgGMCU0x7/ml9SomVP8rAGwIlg0A+hn2gii5Aor6vweaDDH62fR9HBYADgBrCJsNpPsV7/8Mdf4iBGMFaA4A+4360zFkDCMC2wniAHX8SvUPKBz8OPgjLbj9n/OmFNv7Re/uDqwP2PQk8W8NRv4aAgIKLwyS+RL7dTC//awAkPxzD3r3cff5JvD3g/qsKxD33fWIFNH0AvFjD5cGNvFH89sid/9AAG8FCg9z8aLzNCUIARr7jgSADibxkPIsGRUACABtBQ0PZfPy67QK6/4lAxgFzA4j+Db0gyxBAakDmQwSCZDzQfG/Iwf31/EmKDL28+9CEmfz9OupDOwB3uzK8bQKJP7CAsAI+gzI8Pn4vyqz/AUCFvwGD2HvsPXSIjbu1/lxJrrwAvZoEd/szfGpDOwB/f1//BY0hwy7/zn8NQm8CKjaZiKGDAkC3QGRCY4xa/ri9SAmbf9aACsIvg2P+lX2dijTAoP6fwe3DGn6EfVyHA8ACQArCMINvPsk7/QMc/4hBGkFZQ7t/Gr6IDHC8g787/c8ABv9YvXeJ/L9UPibLOj9oPOdFPP7VO/jDt0KHPVJ8V8NTf4GAiUKFwyV+TP74S93/Q0BWvxWD+L3kvd1Jgj41foMK2r38/V2FBX1IfFSD/cDYvGc8xAjd/9BAGIFDg+f8ffzaCUEARr7ggSDDlDx5fJgGRUACABhBRIPevMK7OkK6/4lAxgFzA59+O/0xCxEAagDkgwdCdHzqfEdJEr3e/J5KEL2FfByEn3zDOzdDOwB0OwU8ukKJP7CAsAI+gwX8Vz5BCu0/AcCCvwDD5DvCPYGI4fuLfqyJsDwRfaTEdHsF/LdDOwBqP6h/RE0uQv2/x78LQqKCVLbJCNwDBoCAwKjCdsx9foV9uMlkv+PAOEH6A0v+4X2OSj0AoL6OAfYDKD6S/U3HAUAAwDiB+wN0/sv77gMb/4eBHgFYQ5a/z/4gS4D8zH5CfpTAp/9pvQLJhQBxPb0KRb+mvNmFAn8X++nDqkDY/V48SUNRP4IAjwKAQzY+Wv7Qi+l/DgBC/wWD274wff3JVj4OvtmKsz3IPY0FF31UvEZD64DjPHz8ykjdv9EAFYFEw/K8U/0gSUAARn7dgSHDnXxOvN5GRUABwBUBRYPkvMW7AIL6/4lAxgFzA7X+HX11yxHAacDigwnCQj0CvJLJIv3+fKYKEr2L/CJEpTzGOz3DOwBtuxb8gILJP7CAsAI+gxX8c/5CCu2/AoC/fv/Dr7vY/YfI8Pum/q4JrrwhPajEbfsXvL3DOwBMv9u/joz3gowAAr8DQtSCr3b9iNRDCQCJQLACTEyevs/9qYluv+/AJgHDw7K+6r2+icQA4b67wb8DNf6hvX8G/v//f+cBxMO7Ps573sMa/4WBI0FWg5wAGD34SxE88/4Gvq4AhX+tPS4JcMCFPaLKED+lPMvFCH8ae9rDiICrvWv8fIMLv4aAlAK6Qvu+bj7li47+3gBzfucDgf5BvjOJWn4Avy9KTP4X/b0E6r1j/HlDq4DtvFM9CcjdP9MAEkFFw/38aj0fyX7ABj7agSLDpfxjvN4GRUABwBHBRsPq/Mc7AAL6/4lAxgFzA5A+bH1tSxKAaYDggwyCTP0XPJEJNT3PfN8KE72Q/CHEq7zHuz1DOwBluyh8gALJP7CAsAI+gyI8WH6tSqt/BMC7/v4Du3vvvYdI+TuLftuJq7wv/aYEZfspPL1DOwBrP8V/wMyAwplAPz70AsLC/nbzCQtDCgCQgLmCY4y6vtl9msl3P/fAF0HLQ5J/Mn2vicaA5H6rgYgDQ77wvXEG/P/+f9jBzEOCvxJ70EMaP4LBKYFUw5lAfD2jCuS9Bv4b/hpAnf+xPRtJbwDmvU7J2X+lfP7Ezz8d+8xDmYC//X08cMMEv4zAmEK0gvP+RD80i1/+cQBxfviDYf5QPijJV74ovz6KJr4sva2E/z13vG3Dq4D4fGm9Awjcf9WADwFGw8l8gT1ZCX2ABb7XgSODrfx4PNeGRUABwA5BR8PyPMi7OcK6/4lAxgFzA68+bP1VixOAaUDegw9CVT0o/INJCb4UfMhKE/2V/BwEsrzJOzbDOwBduzm8ucKJP7CAsAI+gyt8RP7CCp3/DYC2/vhDhzwHPcCI/Lu2/vPJaHw+vZ3EXfs6fLbDOwBJQC6/8UwNQmUAPX7bgynCxPcmyUHDCgCVgIQCu0yRPyE9iIl/f/vADAHRA6u/OD2dScVA6T6bwZIDUP7/vV9G+z/9v84B0cOL/xg7/cLZf77A8MFTA6kAkb2KCp199n2DPZ4AMf+0/QYJWME4PSWJYr+oPO4E178ju/nDcsCVfZL8oYM9v1LAm4Kvgua+Wf83yzb9wgC//sFDe/5bvhnJUP4If0EKAP5GPdrE1P2PvJ6Dq4DEPIC9dwibP9lAC4FHw9Y8mL1MiXwABX7UgSSDtbxMfQvGRUABwAsBSQP5/Mu7LcK6/4lAxgFzA41+pv1vCtRAaQDcgxICWf05fKpI3T4TfONJ1D2cPBEEunzMOysDOwBWuwv87cKJP7CAsAI+gzL8dr7Fykl/GcCw/u/Dk/we/fSIvnuifzpJJfwN/dDEVvsMvOsDOwBVwDK/+wvdgi9APL78AwbDBrcUibiCyYCYgI6Ck0zlfyZ9sckIQD2AAgHVw4I/er2GicJA776LQZ0DXf7OfYjG+b/8/8RB1sOXvyF75kLZf7nA+EFRQ4EBH716Cj2BbcJ9Qp0Ag7/2fSwJJwEMvQGJLT+uPNiE4n8sO+KDTcDsfa78jMM4v1cAncKrgt9+bT8uyuS9jgCYPw1DEz6j/gZJT/4gP3dJm/5jvcPE7D2tPIoDq4DRfJj9ZciZv96ACAFIw+T8sf17STqABT7RwSVDvbxg/TsGBUABwAeBSkPCPRI7HUK6/4lAxgFzA6a+or16SpUAaIDaQxUCWv0KfMeI7X4SfPDJlf2kvAGEgv0SuxqDOwBSex+83UKJP7CAsAI+gzr8an8+Se3+6cCp/uNDonw3/eNIgHvI/3UI5Xweff9EErsgfNqDOwBvADp/7YtBwcHAfb7wQ1XDBDcTSeiCxYCYQKFChI0HP299sIjYgD3AMcGdQ6a/fr2FSbkAgj7tgXMDdr7qvYhGtv/7//SBnkO4/wH8IkKbP6wAxkGPQ76BVX0fyXPBVAKognQBIT/5/SWIzYEi/PKICn/F/RoEgT9KfB8DK4Dg/f58y4L5/1TAoMKpgul+VT9miha9BUClf1+Cuf6xvgpJJD43/2pI1f6sfgVEoL38PMiDa4D0PI49twhUf+9AAQFKQ8w86b2LSTcABD7MQSbDjnyJ/U5GBUABwABBTIPVfS67MIJ6/4lAxgFzA5Y+4D10ih7AekDUAxTCbz05PMhIqD59vLDJIb2CPFcEVf0vOy3C+wBXOw19MIJJP7CAsAI+gxD8ir+kyWW+kEDZvv2DR7xuvjQIS7vAv6HIb7wGPhJEF3sOPS3C+wBIQEJAM0qpwVHAQP8Xw6vC6rbwidvC+0BOwLNCuE0hP0G99EheQD7AJYGig4H/jv3IySuAmX7eAUPDjP8DvcxGNf/7f+iBo8Ow/0L8YUIhf5fA0QGQQ6DBjz0NyKpB/gKaAe1BN7/IPWeIdcDlvPvHen/2/SKENT9HvF5Cq4DhPi+9S0JFf4hAokKsgva+eD9cCSy8msBsv6tCF77Hfk/IiL5cf1rH1T7GfpaEIH4pPUhC64DfvMj99kgNv8ZAecELA/286D3IiPMAA37HQShDoby0vVGFxUABwDjBDwPtPS27c4I6/4lAxgFzA4n/Hb1TibaAaIEJQwkCWP1yvQcIXn6ufJcIgb36PFxELb0uO3DCuwBw+wd9c4IJP7CAsAI+gy98jX/WyN1+cgDKfs/DdTxrPnMIIbvov51HzLx6fhcD8TsIPXDCuwBhgEoADInSQSCARj81g62Ch7bCig+C7oBBgISC7I1vv2b99kfQwAEAW0GnQ49/t73KiJbAs37owUuDn38Zvc4FuD/8v94BqIORv/y8jsGuv7bAmMGVQ6JBn703h8hCcEKVQYeBA4AqPW4H6YDAvS1G88ACPa+DkD/6/IwCK4Dffmv98AGXv7YAXoK1wvf+W/+5SDn8XsAyf50B6H7wPk1ILH5/PwGHA38I/ufDnf5fPeyCK4DPfQW+IYfGP+BAcgEKw/Q9KL4xiG7AAn7CQSmDtfyf/YMFhUABwDFBEYPOPVx75QH6/4lAxgFzA7u/H31ZSNxAqwF5Au/CBv2t/XHH+X6wPKfH9z3UfNNDzr1c++JCewBX+0p9pQHJP7CAsAI+gw28/j/BCFF+EAE9PpcDJ3ypPp4H+PvDv9HHdbx2/kxDmHtLPaJCewBuQE4ACEllwOfASb8Bg9xDSfHpAgaDRoCngHLCJohz/399+QeEQAMAWIGog5L/k74NSEkAgr81wUzDp78jvdDFej/9v9sBqgOIAAH9AQF3P6MAnEGYQ5wBr/0vB7TCXoK+wW+Ax4AB/bTHnkDWvSfGhEBh/baDQsA8PP4Bq4D4vmY+GUFiv6uAWUK9QvS+bf+Ph+k8eH/s/7vBrX7JvovH/r5zvyHGjD8X/uxDdn5V/hVB64DoPSL+MMeCv+2AbkEKQ9A9R/5/iCzAAf7AASoDgDz0/ZYFRYABwC1BEsPgfV18OAG6/4lAxgFzA5G/Yn11CHdAlQGswtrCHr2KfYCH/T62PIwHkv4G/StDoT1d/DVCOwBue209uAGJP7CAsAI+gxv80UAxh+k93QE4frVCwTzHPu0Hg/wKP8iHDDyV/qIDbrtt/bVCOwBHgJXAHogLALVAUj8TQ+HDuPGogjoDEUCpwEICbwiAP7Z+KMcnv80AXoGkw54/k757h6jAaT8RwY8Dtz81fcLE/n//f+CBp4OogHy9UECIv/mAZQGbw5FBnP1gBsCC94JXQX0AlcA7faxHLwCWvXXF/UA/fZ9C3EBufUwBK4DLvpy+jgCIv8dAcgJlQye+R//gBtN8Wz+m/72Bdz7/PrLHNv6V/xsF7f7K/tECxL6AfofBK4DYPVg+REd8P4aApgEJQ8a9gH6QB+jAAT77AOtDlTzbffHExYABgCWBFQPC/Z68j8F//7qAh0F2A7T/bn1ih4NBN4HFgtoBzP3+fZOHdP6IfNaG/b4jPVEDQH2cvI0B+wBa+699z8FR/6OAsgIBA3Z87kAKB1c9skE0fqlCs7z+PsAHV3wGP/TGdfyKPsKDGbusfc0B+wBgwJ3ACAbvgAHAnL8cw+gD6HGmAiyDG8CrwFICfAjVv78+egZAv+bAeIGUg7Q/qv6JBz1AHb9yAY8Dhz9Evh3EAoABQDpBm4OIwKS9lQAhf8CAd8GaA44Bpz26Ra7C4gJwQQ3AswAOfgTGrEBEfejFBUCH/heCc4BKvY2Aq4DPPpD+yYAqf93AHAJ6QxO+V3/6RY48df8vv4YBRH8/fvtGSb9D/2BFPr7Lfz+CAn6pPr+Aa4DGvbu+Uoa3f5uAncEIQ/r9pj6bhyRAAv71gO2DrLzzfcfERYABgB2BF0PZPYJ9DkCdf+VAS4FDA8m/vz1DBrdBY0J2gnHBeX3gPeEGnj6TPPKFxP5V/ZvChX2yvMjBOwB/u6P+DkCEf9jAeYIMQ1H9OIAeBkj9f8E6fpWCZP0i/w4Gpfwmv7PFiHzWPtRCdnuMfgjBOwB6AKWABMVUf80AqL8eQ+0EFzGnwh+DJQCuQGBCQAlnP41+3AXUf4KAnIH6g0O/yb8lhkmAFD+TwciDmj9R/hCDhoADgB4ByYOJwKX9hwA5v83AOYGbw4TBvf3gRICDJoJGwSrATkBs/m3F34Eh/wbFHcDpvknCLIBBvbsAa4DNfoS+xsAAAAAAIQJ3Qzx+GP/gRJM8YD7EP9UBCr8//xTF/b7SAJmFZb8/P3OB/v5UvrlAa4DrvYz+iQY1P6lAlcEIA+O9+H6QBpzAE77wAPSDgj0+/cQDxYABgBXBGcPm/bT9BwA6/88ADUFIA8o/kH2EhbPB8EK8gcHBHH4vvddGB76OPN0FTD5pvY/CAj2YfTsAewBZe8W+RwA3P81APIIQw2q9NkAZRYP9BwFLvsCCDL11vwRGIzwIP4nFWLzZ/s3Bx/vafjtAewBTQO2AFQO5v1dAtr8Xg++ERTG0QhVDLECywGrCbMllf7N+70V8/0uAvgHjA32/t/81heG/+H+jQcODpX9YPi0DCEAEwAACNsNIgKP9hsACADv/+UGcA6uBbT4Vg/tC/8JdgNdAVABh/oOFoYGuPruE/0DlPovB6EB8PXkAa4DQfoc+xsAFADl/38J4AyK+M/+Vg9h8av6dP+uAwD8YP2QFc759AEiE5n87/4cBwT6VfriAa4DKvdK+qQW1f63AjcEJg8Q+Pf6vhhKAMn7pgP/Dmv0FPiXDRYABgA3BG8P0/Yi9RsAAAAAADYFIQ/6/W325xIJCUELQwbsAuL4z/fdFlT6GvMhFHT6FPd7BzX2pvTlAewBb+/x+CQA/f8FAPIIRA0e9ccA7hMx8ysFlPvCBrj19PyRFp7wlP7SFCj0/PvoBSXvOPjvAewBsgPVAOIGgfyAAhj9Iw/BEsnFJgk8DMwC4wG+CRsmPP6E+/cVC/77AWMIVw2K/oz8GBg4/zL/bAchDnn9RvjXDB0AEgBtCJoNKQKO9hsADgDj//AGaw7uBHn4sA7PC10KxwI1AQgBZfpEFtQFZPpQE7ADtfovB6gB6/XiAa4DV/ou+xsAHQDZ/3YJ5wwO+HP9sA528Qv62P8GA5D78PzRFcj4oACYEkX84P5iBxf6ZfrhAa4DGfdB+uUV3/6pAhgEMg//9+j6AhgcAG78hwMxD2L0IfjRDBYABgAXBHgP/PYf9RsAAAAAADYFIQ89/Vn25xCjCWULQQVlAsf4v/ceFlD6CvNuE+r6JPc0B132o/TlAewB1+7x+GEA5v8mAPIIRA0q9acAMxKR8jcFBvy1BbP18fzSFd/woP+5FP7zUPw2BZDuQPgwAuwB5QPlAOYC0vuQAjr9+g5BE6PFVQk1DNsC8AHACUcm+f0s+2AWL/7UAZUIQQ0//ij8iBgk/1j/Sgc0DlL9KPgrDRkAEACfCHoNLQKN9hsADQDm//YGaA50BB/4xg6+C4kKZwIqAcwAHvqoFmAFFPpgE2UDnvpeB60B6/XjAa4DX/o1+xsAHQDY/3IJ6QzI94/8xg6D8cH5DQCsAkT7h/xCFlj4wv+wEgj8q/6pBx/6bPrhAa4DwvY0+uIV5v6YAggEOg+k99f6AhgEAMv8dQNKDxn0JPjGDBYABgAGBHwPBvcK9RsAAAAAADYFIQ+P/DT2chDRCWgL8wRAAmr4rvccFvn5/PJqE8f6FvdWB2f2jvTlAewBX+7++KwAzP9NAPIIQw3r9JIAshFW8j4FPfxDBWH15/zQFdfwCgCxFKjzdvw3BRzuWPh/AuwBFwT0APADJPueAlz9yQ7AE33FhgkwDOoC/QG/CW8msP2++rcWXf6nAccILQ3v/ar75xgc/3//IAdKDiD9AvhqDRUADgDRCFoNMQKM9hsACgDr//oGZg71A7D32Q6pC7UKCAIjAYoAwPn4FusEr/ltExoDiPqHB7EB6/XjAa4DYvo4+xsAGgDc/3EJ6wyG95v72Q6T8Xz5PwBRAvP6CPyjFvL30v7FEsf7d/7lByP6cPrhAa4DRvYi+gsW7/6DAvkDQg8k98D6Lhjs/y79YwNhD7DzJPjmDBYABgD2A4APBvft9BsAAAAAADYFIQ+7+wn2NxD3CWcLswQkAuj3mPdGFnz56/KOE3f6/faSB2j2cfTmAewB2O0P+RIBqv+AAPEIQQ2M9HoAXBEm8kYFcfzdBOv02Pz5FbDwVACsFD3zm/xjBZrtdfjrAuwBSgQEAXQGevqsAoD9kA4/FFfFuAktDPkCCgK8CZMmZv1C+hQXk/55AfgIFw2f/Rv7TBkf/6f/9AZhDuj81/evDRAACwACCTkNMgKM9hsABwDy//wGZQ59Azr3AQ+PC+EKrgEdAUYAVPlMF3wEQvmPE8gCafq0B7QB7PXkAa4DXvo1+xsAFQDk/3MJ6QxN96b6AQ+l8Tv5bAD5AaD6e/sKF5b33P3xEn/7Nv4fCB/6bvriAa4DsfUM+lMW+P5pAukDSw+K9qX6eRjW/5P9TwN3DzTzI/giDRYABQDmA4UP+/bN9B0A//8CADYFIQ/M+tj1KBAWCmQLfwQPAk33fveOFuT42fLMEwL63vbaB132UfToAewBSO0g+XQBi/+tAO8IPw0Y9F8AJRH+8U8Fo/yCBFz0xfxBFnHwgACvFMPytfyqBQ/tkvhRA+wB4QQzAfUMjvjLAvT9uw26FePEWwogDBsDLwK6Cekmr/zQ+CYYOP8AAZUJwAzc/HP5cRpO/yYAggaaDkj8VfePDgEAAQCcCcsMIQKP9hsAAAAAAOMGcQ6EAkr2tA8fC20L3QAJAaH/HfhEGJoDPfhGFMEB5fkvCKIB8/XlAa4D/Pnp+iAA4/8nAJ0Jygz59k74tA/u8YH4wQAeAdL5zPk/GMX2WfvGE4H6PP2sCMj5M/rwAa4DzPO/+WEXF/8JArkDZw+Q9EX6lBmb/73+DwOmD63xG/gMDhYABQC0A5EPf/aD9GEA8f8rADUFIQ/O9zb1ZxBiClILEATmAVX1JfefF+X2m/KtFGv4hfa6COn1DvQwAuwBt+tO+RIBqv+AAPEIQQ2g8gIAtRCx8XEFIf2pA4nygPxRF4vvgQC6FAfxNfxgBnnrtPjrAuwBeQViAeQRxfbdAnD+qAwzF27ECAsNDC0DUALECSsnY/wR+PwYi//XAFEKMQyJ/Jz4TRtl/38AXQapDvf7/PZYD/j/+f9YCjUMvQGm9jEAAAAAAGUGqw5KAhL3gxBvChcMoQDIAGT/s/cGGYgDYvhFFcwAlPmECDUBE/b7Aa4DwPj3+TkBR//iABsKWgw39573gxBd8rH3qwDAAG75tvgsGSz2JPrOFEP51fywCab4dPkcA64DS/Jw+QgYNf+hAYYDgA/28uT5Rxp0/7T/ywK+D5fwEviRDhYABQCAA50Pn/Q59HQBvP/FADQFHA8p9Zb0axCQCjIL8APmAcDzy/ZIGCv1bfIGFXn3XfZ3CSb02/NRA+wB5+pk+TcA9v8PAPIIRA2A8Zz/3w+r8Z0FP/1mAxvxOfz5FxHv//9TFKvvd/uuBp3qrfgEAuwBEAaRAUEVJvXiAvT+WguqGPnDuQv7CzgDbgLPCWMnMPwO+F8Zb/8EAUoLRwtI/Kz4rBtG/14AfgaaDs77s/bDD/T/9P9WC0oLTQGu9uwAAAAAAI8FAQ/uAWH5JxG49hHzaP4wADf/MvhcGYgDf/n7FQgAKPrwCLQALPa2Aq4Drvd5+KwAY/+0AH8KCwxm9w74JxEb86v20v+YASz5NPiZGV71ZvmfFQT4+fpLCZr36PeLAq4D8vAq+Y8YTv9HAVADlg+H8Y751hpm/z0AiQLJD5vvBfgCDxYABQBKA6gPOvLa8xIBzv+SADUFHg+o8g70ShC2Cg0L6gPzAVHyevbRGGfzbvINFXT1xvXmCLfxdPPrAuwBlupZ+RsAAAAAAPIIRA1R8Fv/ZhC/8c4FNP1cA9bv+/uCGObtzv/aFADvJPsPB0vqn/jmAewBqAbBAQwXuPPZAnz/1wkjGoXDZgzpC0IDiQLaCZ0n4fs7+AMZKP87ASEMVArh+/L4ShsW//7/yAZ2DrH7cPZ4D/L/8P80DFkK8wCd9jEAAAAAAHwEXA/+AJ/7HBGX+LTyy/uSAtn+2Pj4GBADgvqfFSX/7vlLCEoAMfb7Aa4DtPak9hsAAAAAAM8KzAsb96/4HBEY9IT2J/6SBOH46fdDGar0c/iRFQf3EvmVCKP23PXmAa4DPPAW+eIYU/9KARgDoQ/V8Hf5KRtm/0kAUALRD97u/PdVDxYABAASA7QPZvG58zcA+v8SADYFIQ948eTzWxDeCucK4wMBAojxXfYkGV/yefIoFazzWfWHCMvwQPMEAuwBiupE+RsAAAAAAPIIRA3J70z/uRDU8QIGKP1SAzXv8PvVGGHt0P8tFa3u6fpcBz/qivjlAewBPwfwAUYXgvLEAggAJQgfGzfD1QzeC0oDmwLhCeYnqvsp+N0YEf9FAYIM2wmc++b4IRsI/+f/JQdIDpr7QvZXD/L/7v+YDN8JuACP9hsAAAAAALwDjw9GAJz8MBEU+t3yRPrvA5P+APnOGJ4C0PpVFa/+/vkkCAUANPblAa4DtPak9hsAAAAAAM8KzAvA9vP4MBGp9B33jP2CBrL4nfcfGV/0uPeDFbv28vimCKP23PXlAa4D+u8R+QAZWP9MAd0CrQ+W8Gz5SBtn/0sAFALaD5TuAPhzDxYABADXAr8Pm/HB8xsAAAAAADYFIQ8P8dXzeRAGC70K2wMQAjLxTvZDGevxZPJHFVXzQPWpCP3wRvPmAewBt+o++RsAAAAAAPIIRA2270j/1xDr8TcGG/1HAwnv8vvzGFLt3/9LFbzu0fp8B2zqhPjlAewB",2],"rebound-out":[[0,3,6,8,10,11,12,13,16,18,19,20,22,24,26,27,28,29,30,31,32,33,34,35,36,37,38,39,41,43,45,46,48,50,52,54,55,57,60,63,66,68,69,70,71,74,77,80,83,87],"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",2],"rebound-tip":[[0,3,6,8,10,11,12,13,16,18,19,20,22,24,26,27,28,29,30,31,32,33,34,35,36,37,38,39,41,43,45,46,48,50,52,54,55,57,60,63,66,68,69,70,71,72,73,75,78,79,81,84,87,89,90,91,94,97,101,105],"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",3]};
const durations={'rebound-in':2.466667,'rebound-out':2.9,'rebound-tip':3.5,'read-in':2.066016,'read-out':2.5,'read-tip':3.1};
const {sin,cos,abs,max,min,sqrt,exp,pow,PI,floor}=Math,TAU=PI*2,cl=u=>min(1,max(0,u));
function smooth(a,b,x){let t=cl((x-a)/(b-a));return t*t*(3-2*t)}
function unpack(str,scale=4096){
 const bin=atob(str),a=new Float32Array(bin.length>>1);
 for(let i=0;i<a.length;i++)a[i]=((bin.charCodeAt(i*2)|(bin.charCodeAt(i*2+1)<<8))<<16>>16)/scale;
 return a;
}
function build({T,scene,camera,key,duration,assets,helpers}){
 const [kind,outcome]=key.split('-'),rb=kind==='rebound',made=outcome==='in',revive=outcome==='tip';
 const [times,raw,nActors]=splines[key], stride=15+75*nActors;
 const keys=unpack(raw),q=new Float32Array(stride),quats=[3,10];
 for(let n=0;n<nActors;n++)for(let i of [3,10,17,24,31,51,58])quats.push(15+75*n+i);
 // Quaternion hemisphere correction is done once. A hard cut never splines between cameras.
 for(let f=1;f<times.length;f++)for(let off of quats){
  const ij=f*stride+off;let dot=0;
  for(let j=0;j<4;j++)dot+=keys[ij+j]*keys[ij-stride+j];
  if(dot<0)for(let j=0;j<4;j++)keys[ij+j]*=-1;
 }
 const cuts=rb?(made?[20,46]:[20,46,revive?79:55]):(revive?[18,39,47,71]:[18,39]);
 function sample(f){
  let b=1;while(b<times.length-1&&times[b]<f)b++;
  const a=b-1,prev=max(0,a-1),next=min(b+1,times.length-1);
  const h=times[b]-times[a],u=cl((f-times[a])/h),u1=1-u;
  const p=u*u*(3-2*u),v=h*u1*u1*u/(times[b]-times[prev]),w=h*u*u*u1/(times[next]-times[a]);
  let hard=cuts.includes(times[b]),ahead=cuts.includes(times[next]),behind=cuts.includes(times[a]);
  for(let j=0;j<stride;j++){
   const x=keys[stride*a+j],y=keys[stride*b+j];
   if(((j>=7&&j<15)||(revive&&!rb&&j>=15&&j<90&&times[next]>=47&&times[prev]<=47))&&(hard||ahead||behind)){q[j]=hard?(u>=.99999?y:x):x+(y-x)*u;continue}
   q[j]=x+(y-x)*p+v*(y-keys[prev*stride+j])-w*(keys[next*stride+j]-x);
  }
 }
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),rot=(x,Q)=>x.applyQuaternion(Q),lerp=(a,b,t)=>a.clone().lerp(b,t),XYZ=j=>V(q[j],q[j+1],q[j+2]),baseX=V(1),baseY=V(0,1),up=V(0,0,1);
 function pose(o,j){
  o.position.fromArray(q,j);o.quaternion.fromArray(q,j+3).normalize();
 }
 function add(g,m,parent=scene){
  const a=new T.Mesh(g,m);parent.add(a);return a;
 }
 let seed=78341;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const palette=new Map();
 function rgb(hex){
  if(!palette.has(hex)){let col=parseInt(hex,16);palette.set(hex,[((col>>16)&255)/255,((col>>8)&255)/255,(col&255)/255])}
  return palette.get(hex)
 }
 const flash={value:0},bpos={value:V()},shade=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{flash,orb:bpos},
  vertexShader:`attribute vec3 cloth;
  varying vec3 dye,n,p,coord;
  void main(){
    dye=cloth;p=(modelMatrix*vec4(position,1.)).xyz;
    n=mat3(modelMatrix)*normal;coord=position;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,
  fragmentShader:`varying vec3 dye,n,p,coord;uniform vec3 orb;uniform float flash;
   void main(){
    vec3 no=normalize(n),V=normalize(cameraPosition-p); if(dot(no,V)<0.)no=-no;
    vec3 L=normalize(vec3(-.58,-.45,.79)),R=normalize(vec3(.46,.37,.69));
    float diffuse=clamp(.48+.63*dot(no,L),.03,1.);
    float air=.5+.5*no.z, rim=pow(max(0.,1.-dot(V,no)),2.5);
    float hoot=pow(max(.0,dot(no,normalize(L+V))),19.);
    float soft=pow(max(.0,dot(no,normalize(R+V))),10.);
    vec3 a=vec3(.22,.27,.42)+vec3(.84,.735,.675)*diffuse+vec3(.209,.256,.34)*air;
    vec3 side=normalize(cross(vec3(0.,0.,1.),V));
    vec3 edgeA=vec3(.23,.72,1.18)*pow(max(.0,dot(no,normalize(-side-.32*V+vec3(.0,.0,.44)))),3.);
    vec3 edgeB=vec3(1.,.395,.088)*pow(max(.0,dot(no,normalize(side-.34*V+vec3(.0,.0,.54)))),3.);
    float specGain=mix(.074,.156,smoothstep(.22,.62,dye.r));
    vec3 c=dye*a+vec3(1.,.87,.76)*specGain*hoot+vec3(.095,.15,.24)*soft;
    c+=dye*vec3(.186,.065,.033)*smoothstep(-.1,-.87,no.z);
    c+=(edgeA+edgeB)*(.36+.74*rim)+vec3(.27,.39,.66)*rim*air;
    float d=length(p-orb);
    c*=.67+.33*smoothstep(.122,.22,d);
    c+=vec3(1.,.554,.171)*flash*max(.0,1.-d*2.3)*.58;
    float fiber=fract(sin(dot(floor(coord*420.),vec3(13.31,71.7,59.35)))*1942.86);
    c*=.98+.04*fiber;
    gl_FragColor=vec4(c,1.);
   }`.replace("smoothstep(-.1,-.87,no.z)","(1.-smoothstep(-.87,-.1,no.z))")
 });
 // Compact geometry writer. Tubes, garment profiles and limbs are batched into indexed meshes.
 class Loom{
  constructor(){this.v=[];this.co=[];this.ix=[];this.t=0;this.mat=shade;this.last=''}
  color(c){if(this.mesh||c===this.last)return;this.last=c;this.tint=rgb(c)}
  put(x,y,z){if(!this.mesh)this.co.push(...this.tint);this.v[this.t++]=x;this.v[this.t++]=y;this.v[this.t++]=z}
  grid(rows,seg,wrap=true,cap=false){
   if(this.mesh)return;
   let a=this.t/3;
   for(let j=0;j<rows-1;j++)for(let i=0;i<seg-(wrap?0:1);i++){
    let k=a+j*seg+i,l=a+j*seg+(i+1)%seg;this.ix.push(k,l,l+seg,l+seg,k+seg,k)
   }
   if(cap){for(let j=1;j<seg-1;j++){let o=a+seg*(rows-1);this.ix.push(a,a+j+1,a+j,o,o+j,o+j+1)}}
  }
  tube(pts,rad,c,seg=8,loop=false,normalHint=baseX){
   this.color(c);let count=pts.length;
   this.grid(count+(loop?1:0),seg,true,!loop);
   let U=normalHint.clone(),D=V(),W=V();
   for(let j=0;j<count+(loop?1:0);j++){
    let k=j%count,P=pts[k],prev=pts[loop?(k+count-1)%count:max(0,k-1)],next=pts[loop?(k+1)%count:min(count-1,k+1)];
    D.subVectors(next,prev).normalize();
    if(abs(U.dot(D))>.997)U.copy(abs(D.y)<.83?baseY:up);
    U.addScaledVector(D,-U.dot(D)).normalize();W.crossVectors(D,U);
    let r=typeof rad==='number'?rad:rad[k],rx=r.length?r[0]:r,ry=r.length?r[1]:r;
    for(let i=0;i<seg;i++){let a=TAU*i/seg,x=rx*cos(a),y=ry*sin(a);
     this.put(P.x+x*U.x+y*W.x,P.y+x*U.y+y*W.y,P.z+x*U.z+y*W.z)}
   }
  }
  finish(){
   if(!this.mesh){
    const g=new T.BufferGeometry;g.setIndex(this.ix);
    g.setAttribute('position',new T.Float32BufferAttribute(this.v,3));
    g.setAttribute('cloth',new T.Float32BufferAttribute(this.co,3));
    this.v=g.attributes.position.array;this.mesh=add(g,this.mat);
    this.ix=null;this.co=null;this.mesh.frustumCulled=false;
   }
   const g=this.mesh.geometry;
   if(this.t!==this.v.length)throw Error('Changing mesh count in '+key);
   g.attributes.position.needsUpdate=true;g.computeVertexNormals();this.t=0;
   return this.mesh
  }
 }
 // Sewn varsity numerals, modelled once on a curved shirt, not DOM labels.
 function sew(w,digits,isBack){
  const letters={
   '0':[[[.18,0],[.82,0],[1,.112],[1,.89],[.84,1],[.17,1],[0,.895],[0,.108],[.18,0]]],
   '1':[[[.07,.193],[.56,0],[.56,1]],[[.19,1],[.904,1]]],
   '2':[[[0,.167],[0,.08],[.16,0],[.84,0],[1,.1],[1,.417],[0,.86],[0,1],[1,1]]],
   '3':[[[0,.032],[.875,.032],[1,.153],[1,.398],[.856,.494],[1,.567],[1,.88],[.851,.985],[0,.985]],[[.856,.495],[.305,.495]]],
   '4':[[[.799,1],[.799,0],[.637,0],[.008,.564],[.008,.695],[1,.695]]],
   '7':[[[0,.13],[0,.021],[1,.021],[1,.12],[.345,.875],[.345,1]]]
  };
  const sc=isBack?1:.632;
  for(let idx=0;idx<2;idx++)for(let stroke of letters[digits[idx]]){
   let points=[];
   for(let j=0;j<stroke.length-1;j++){
    let a=stroke[j],b=stroke[j+1];
    const n=1+Math.floor(Math.hypot(a[0]-b[0],2*(a[1]-b[1]))*5);
    for(let i=0;i<=n;i++){
     if(j&&i===0)continue;
     const u=i/n,y=sc*((idx-.5)*.131+(a[0]+(b[0]-a[0])*u-.5)*.088);
     const z=-.139-(a[1]+(b[1]-a[1])*u)*.193*sc;
     const rx=.146-.012*smooth(.18,.29,-z),ry=.221-.024*smooth(.18,.29,-z);
     const x=.008+(isBack?-1:1)*(rx*sqrt(1-(y/ry)**2)+.0037);
     points.push(V(x,isBack?-y:y,z))
    }
   }
   w.tube(points,.0139*sc,'e9f0e5',6,false,baseX)
  }
 }
 function shape(source,kit=null,alt=false){
  const w=new Loom();
  for(const [mode,c,n,flag,packed] of source){
   if(alt&&mode==='s')continue;
   let v=unpack(packed,16000);w.color(c);
   if(mode==='t'){let line=[];for(let i=0;i<v.length;i+=3)line.push(V().fromArray(v,i));w.tube(line,n,c,5,flag);continue}
   if(mode==='h'){
    // Soft silhouette rather than billboarded hair. A low-poly coil per cluster.
    for(let i=0;i<v.length;i+=3){
     let x=v[i],y=v[i+1],z=v[i+2],r=n*(.76+.42*rand()),a=rand()*PI;
     w.grid(3,5,true,true);
     for(let b of [-1.04,0,1.04])for(let k=0;k<5;k++)w.put(x+cos(a+TAU*k/5)*r*cos(b),y+sin(a+TAU*k/5)*r*cos(b),z+sin(b)*r*1.1);
    }continue
   }
   w.grid(v.length/3/n,n,mode!=='s',!!flag);
   for(let i=0;i<v.length;i+=3)w.put(v[i],v[i+1],v[i+2]);
  }
  if(kit){sew(w,kit,false);if(alt)sew(w,kit,true)}
  return w.finish()
 }
 const jerseys=new Map();
 const real07=rb?root.HLRealRebound07?.attach?.({T,scene,key}):null;
 function actor(role){
  const red=role===1||(!rb&&role===2),src=forms[+red],models=[];
  const alt=role===2,id=alt?(red?'31':'42'):(red?'12':'07');
  if(jerseys.has(red)){
   for(let [i,mesh] of jerseys.get(red).entries())models.push(!i&&alt?shape(src[i],id,true):add(mesh.geometry,shade))
  }else{
   models.push(...src.map((a,i)=>shape(a,!i?id:null,alt)));jerseys.set(red,models)
  }
  const [shirt,head,hips,shoeR,palmR,palmL]=models,shoeL=add(shoeR.geometry,shade),w=new Loom();
  const helper=role===0&&!rb&&revive?shape(src[0],'42',true):null;
  const skin=red?'ab6041':'914a30',sleeve=red?'56112b':'0b172d',tape=red?'9f2043':'e0ded1',trim=red?'f1d5ba':'ff9a17',shorts=red?'931730':'10274b',edge=red?'f4b8ce':'28d2fc';
  function drawSide(j,s,foot,hand){
   pose(foot,j);pose(hand,j+7);
   const S=XYZ(j+14),E=XYZ(j+17),K=XYZ(j+20),A=XYZ(j+23),cup=cl(q[j+26]),W=hand.position;
   const point=(o,x,y,z)=>rot(V(x,y,z),o.quaternion).add(o.position);
   const deltoid=point(shirt,.004,-.145*s,-.085);
   const H=point(hips,-.008,-.108*s,-.006);
   const u=(a,b,ts)=>ts.map(t=>lerp(a,b,t)),D=(a,b)=>b.clone().sub(a).normalize();
   const anchor=lerp(deltoid,S,.49),cap=lerp(S,E,.168);
   const round=[.21,.42,.61,.82].map(t=>lerp(lerp(anchor,S,t),lerp(S,cap,t),t));
   w.tube([deltoid,anchor,...round,cap,...u(S,E,[.32,.47,.63,.85,1]),...u(E,W,[.1,.22,.37,.52,.71,.89,1,1.053])],
    [.079,.094,.095,.094,.092,.088,.084,.074,.068,.071,.054,.046,.05,.054,.051,.045,.036,[.029,.033],[.026,.034],.02],skin,14,false,baseX);
   if(s>0){
    const P=u(E,W,[.764,.791,.872,.959,.985]);
    w.tube(P,[.036,.0371,.035,.033,.032],tape,14);
    w.tube(u(E,W,[.776,.795]),.0375,trim,14);
   }else{
    w.tube([...u(S,E,[.59,.616,.709,.872,1]),...u(E,W,[.08,.187,.25,.264])],[.072,.073,.067,.057,.051,.055,.057,.056,.055],sleeve,14);
    w.tube(u(E,W,[.219,.246]),.057,trim,14);
    w.tube(u(S,E,[.601,.622]),.0737,edge,14)
   }
   for(let k=0;k<5;k++){
    const thumb=k===4,a=[.033,.011,-.012,-.033,.027][k]*s,o=[.018,.007,-.008,-.024,.044][k]*s;
    const l=[.101,.109,.099,.082,.075][k],z=k===3?.084:.097;
    let pts=thumb?[[.003,a,.035],[.014,a+o*.32,.055],[.022+cup*.011,a+o*.76,.079],[.031+.018*cup,a+o*1.16,.105],[.035+.022*cup,a+o*1.26,.11]]:
     [[-.004,a,z-.019],[-.003,a,z+.004],[.001-.004*cup,a+o*.36,z+.36*l],[.012,a+o*.86,z+.772*l],[.017+cup*.019,a+o,z+.963*l],[.022+cup*.02,a+o,z+1.005*l]];
    w.tube(pts.map(p=>point(hand,...p)),thumb?[.015,.016,.014,.011,.005]:[.011,.012,.011,.0097,.0084,.0037],skin,8,false,rot(baseY.clone(),hand.quaternion));
   }
   const lateral=rot(V(0,-s,0),hips.quaternion);
   w.tube([...u(H,K,[.44,.66,.823,.933,1]),...u(K,A,[.083,.22,.35,.51,.7,.85,1])],[.084,.075,.061,.055,.057,.059,.071,.076,.062,.045,.032,.034],skin,14,false,lateral);
   const c=u(H,K,[-.114,.014,.21,.41,.618,.78,.801]),r=[.109,.123,.124,.117,.111,.108,.106];
   w.tube(c,r,shorts,16,false,lateral);
   w.tube(u(H,K,[.753,.768,.798]),[.11,.112,.109],trim,16,false,lateral);
   w.tube(c.map((p,i)=>p.clone().addScaledVector(lateral,r[i])),.0048,edge,5);
   w.tube(u(K,A,[.616,.639,.746,.86,1.015]),[.053,.055,.048,.041,.039],'eae8db',12,false,lateral);
   w.tube(u(K,A,[.65,.68]),[.053,.052],shorts,12,false,lateral)
  }
  return (j,f)=>{
   const replacing=role===0&&real07;
   const visible=!replacing&&!(rb&&role===2&&f<46);
   for(let m of models)m.visible=visible;
   shoeL.visible=visible;if(w.mesh)w.mesh.visible=visible;
   if(replacing){
    pose(shirt,j);pose(head,j+7);pose(hips,j+14);
    const limb=(d,s)=>{
      const foot=XYZ(d),hand=XYZ(d+7);
      const footQ=new T.Quaternion().fromArray(q,d+3).normalize(),handQ=new T.Quaternion().fromArray(q,d+10).normalize();
      const H=V(-.008,-.108*s,-.006).applyQuaternion(hips.quaternion).add(hips.position);
      return [XYZ(d+14),XYZ(d+17),hand,handQ,H,XYZ(d+20),XYZ(d+23),footQ,foot,cl(q[d+26])];
    };
    real07.pose({f,torso:shirt,skull:head,pelvis:hips,ball:orb,r:limb(j+21,1),l:limb(j+48,-1)});
    real07.visible(true);return;
   }
   if(!visible&&w.mesh)return;
   pose(shirt,j);pose(head,j+7);pose(hips,j+14);
   if(helper){helper.visible=f>=46.9999;shirt.visible=!helper.visible;pose(helper,j)}
   drawSide(j+21,1,shoeR,palmR);drawSide(j+48,-1,shoeL,palmL);w.finish().visible=visible
  }
 }
 const team=Array.from({length:nActors},(_,i)=>actor(i));
 const orb=helpers.ball(.1195);scene.add(orb); 

 // One linear-filtered arena plate; stage lamp streaks and grain are analytic.
 const screenShader=`varying vec2 tex;varying vec3 ray;void main(){tex=uv;ray=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);gl_Position=vec4(position.xy,.99999,1.);}`;
 const clock={value:0},lighting={value:new T.Vector3()},arena=new T.Texture(assets['pack:arena.webp']);
 arena.generateMipmaps=false;arena.minFilter=T.LinearFilter;arena.needsUpdate=true;
 const back=add(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{arena:{value:arena},clock,lighting},
  depthWrite:false,depthTest:false,vertexShader:screenShader,fragmentShader:`
  varying vec2 tex;varying vec3 ray;uniform sampler2D arena;uniform float clock;uniform vec3 lighting;
  void main(){
   vec2 ext=(vec2(15.,16.)-sign(ray.xy)*cameraPosition.xy)/max(vec2(.00001),abs(ray.xy));
   float dist=min(ext.x,ext.y);
   float above=cameraPosition.z+ray.z*dist;
   vec2 x=vec2(.5+.76*(tex.x-.5)+lighting.x,clamp((above-.27)/14.,.004,.99));
   vec3 c=texture2D(arena,clamp(x,.001,.999)).rgb;
   c*=vec3(.53,.669,.91)*(.86+.17*lighting.z);
   float radial=pow(max(.0,1.-length((tex-vec2(.76,.88))*vec2(.61,1.))),3.);
   c+=vec3(.04,.121,.192)*radial;
   c+=vec3(.16,.038,.006)*pow(max(.0,1.-length((tex-vec2(.02,.48))*vec2(1.,1.55))),4.);
   float cabinet=smoothstep(.75,1.22,above);
   vec3 rail=vec3(.025,.064,.14);
   float stripe=.37*exp(-32.*abs(above-.75))+.076*exp(-4.*abs(above-.75));
   rail+=vec3(.51,.84,1.)*stripe+vec3(.0,.02,.054)*cos(tex.x*9.+clock*.84);
   c=mix(rail,c,cabinet);
   gl_FragColor=vec4(c,1.);
  }`}));
 back.frustumCulled=false;back.renderOrder=-1000;
 const feet={value:Array.from({length:6},()=>V(15,15,10))};
 const hardwood=add(new T.PlaneGeometry(30,32),new T.ShaderMaterial({
  uniforms:{feet,orb:bpos},
  vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 p; uniform vec3 orb,feet[6];
   float hash(vec2 a){return fract(sin(dot(a,vec2(62.39,107.11)))*1481.466);}
   float line(float d,float w){return 1.-smoothstep(w-.002,w+.002,abs(d));}
   void main(){
    vec2 v=p.xy,board=vec2(p.y*.53+floor(p.x*7.9)*.475,p.x*7.9);
    vec2 id=floor(board),u=fract(board);float taste=hash(id);
    vec3 maple=mix(vec3(.54,.29,.149),vec3(.86,.522,.276),taste);
    float wood=sin(u.y*29.+sin(u.y*3.+7.*taste)+.62*sin(u.x*13.+taste*57.));
    vec3 c=maple*(.849+.027*wood);
    if(v.y>1.44)c=vec3(.042,.092,.183);
    if(abs(v.x)<2.39&&v.y> -3.5&&v.y<1.44)c=vec3(.039,.122,.239);
    float paint=line(v.y-1.43,.024)+line(length(v)-6.75,.026);
    paint+=line(length(v-vec2(0.,-3.5))-1.8,.024);
    paint+=line(length(v)-1.22,.02)*step(v.y,0.);
    if(abs(v.x)<2.39)paint+=line(v.y+3.5,.023);
    if(v.y<1.42&&v.y> -3.51)paint+=line(abs(v.x)-2.39,.024);
    c=mix(c,vec3(.81,.873,.907),clamp(paint,0.,1.));
    c*=.861+.139*smoothstep(.001,.035,min(u.y,1.-u.y));
    vec3 rv=normalize(p-cameraPosition);
    float ref=pow(1.-abs(rv.z),3.);
    float nX=rv.x+.008*(taste-.5)+wood*.002;
    float hot=exp(-pow((nX-.24)*5.3,2.))+.45*exp(-pow((nX-.35)*25.,2.));
    float cool=exp(-pow((nX+.29)*6.4,2.))+.39*exp(-pow((nX+.21)*26.,2.));
    c+=(vec3(1.,.467,.13)*hot+vec3(.22,.637,1.)*cool)*(.041+.517*ref)*(.82+taste*.443);
    float shade=1.;
    for(int i=0;i<6;i++){
     vec3 d=feet[i]-p;
     shade*=1.-.61*exp(-max(0.,d.z-.017)*9.-dot(d.xy,d.xy)*39.);
     shade*=1.-.211*exp(-d.z*2.32-dot(d.xy,d.xy)*2.5);
    }
    vec3 b=orb-p;shade*=1.-.7*exp(-max(0.,b.z-.14)*8.-dot(b.xy,b.xy)*21.);
    float edge=smoothstep(6.9,15.,max(abs(p.x),abs(p.y)));
    c=mix(c,vec3(.052,.113,.22),.66*edge);
    gl_FragColor=vec4(c*shade,1.);
   }`.replace(/pow\(\((nX[+\-][0-9.]+)\)\*([0-9.]+),2\.\)/g,"pow(abs(($1)*$2),2.)")
 }));
 function stage(){
  const Z=3.048,iron=new Loom(),glass=new Loom(),net=new Loom();
  const rim='ff4409',ink='11294d',steel='8193ab',frit='cddcef',edge='76a7d2';
  function box(w,x,y,z,dx,dy,dz,col){
   w.color(col);
   for(let r=0;r<3;r++)for(let s of [-1,1]){
    w.grid(2,2,false);
    for(let i of [-1,1])for(let j of [-1,1]){
     const a=[x,y,z],R=[dx*.5,dy*.5,dz*.5];
     a[r]+=s*R[r];a[(r+1)%3]+=s*j*R[(r+1)%3];a[(r+2)%3]+=i*R[(r+2)%3];w.put(...a)
    }
   }
  }
  const circ=(n,r,z)=>Array.from({length:n},(_,i)=>V(r*cos(i*TAU/n),r*sin(i*TAU/n),z));
  iron.tube(circ(112,.237,0),.011,rim,12,true,up);
  iron.tube(circ(96,.234,-.011),.0029,'e13c06',6,true,up);
  for(let i=0;i<12;i++){
   let a=i*TAU/12;
   iron.tube([-.059,-.031,0,.031,.059].map(t=>V(.235*cos(a+t),.235*sin(a+t),-.02+.207*abs(t))),.003,rim,5)
  }
  box(iron,0,.292,-.002,.142,.154,.022,rim);
  box(iron,0,.338,-.048,.158,.085,.074,rim);
  box(glass,0,.375,Z-.042,.182,.023,.154,'c53609');
  box(glass,0,.472,Z-.006,.34,.125,.247,ink);
  glass.tube([V(0,.482,Z),V(0,2.6,Z),V(0,3.2,Z-1.4),V(0,3.2,0)],.126,ink,10);
  for(let s of [-1,1]){
   iron.tube([V(.149*s,.177,-.002),V(.061*s,.325,-.068),V(.061*s,.386,-.066)],.0095,rim);
   box(glass,s*.903,.413,Z+.375,.033,.062,1.07,ink);
   box(glass,s*.876,.386,Z+.375,.024,.003,1.025,frit);
   box(glass,s*.277,.386,Z+.204,.047,.003,.368,frit);
   box(glass,0,.385,Z+.204+s*.204,.601,.003,.048,frit);
   box(glass,0,.415,Z+.377+s*.522,1.82,.058,.043,ink);
   box(glass,0,.386,Z+.377+s*.51,1.78,.003,.027,frit);
   box(glass,0,.384,Z+.377+s*.488,1.723,.004,.004,edge);
   box(glass,s*.896,.397,Z-.016,.062,.116,.34,ink);
   glass.tube([V(.84*s,.466,Z+.82),V(.25*s,1.94,Z),V(0,2.05,Z-.03)],.035,ink,10);
   glass.tube([V(.84*s,.466,Z-.068),V(.25*s,1.94,Z-.068),V(0,2.05,Z-.03)],.046,ink,10);
   for(let i=0;i<3;i++)glass.tube([V((.66+i*.036)*s,.339,Z-.19),V((.63+i*.036)*s,.339,Z-.14)],.0057,frit,5);
   for(let h of [-.057,.812])glass.tube([V(s*.83,.383,Z+h),V(s*.83,.37,Z+h)],.012,steel,10);
   for(let h of [-.09,.013])glass.tube([V(s*.068,.362,Z+h),V(s*.068,.35,Z+h)],.011,steel,8);
  }
  box(glass,0,.399,Z-.167,1.856,.116,.091,ink);
  glass.finish();let hoop=iron.finish();
  const glint=add(new T.PlaneGeometry(1.83,1.07),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{lighting},
   vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 st;uniform vec3 lighting;
    void main(){
     float a=st.x-.18*st.y-lighting.x*1.4;
     float b=abs(st.y-.62+.17*st.x+lighting.y*.7);
     float shine=exp(-22.*abs(a-.73))+.37*exp(-91.*abs(a-.6));
     float spots=smoothstep(.0,.02,.022-b)*smoothstep(.34,.43,abs(fract(a*12.)-.5));
     gl_FragColor=vec4(vec3(.23,.41,.64)+vec3(.5,.53,.62)*shine+spots,.15+.23*shine+.32*spots);
    }`}));
  glint.position.set(0,.401,Z+.377);glint.rotation.x=PI/2;
  const radii=[.232,.216,.193,.165,.143,.123,.107,.098,.094,.095,.1,.109];
  const dep=[.016,.067,.124,.177,.216,.25,.28,.309,.337,.365,.392,.412];
  return f=>{
   const contact=max(0,f-12),hit=max(0,f-38),drop=f-(revive?70.5:38),B=orb.position;
   const tilt=.025*exp(-.19*contact)*sin(contact*1.42)+(made?0:.027*exp(-.21*hit)*sin(1.08*hit));
   hoop.position.z=Z-.372*sin(tilt);hoop.rotation.x=tilt;
   const eaten=made||revive,stage=eaten?smooth(-2,8,drop):0,tail=max(0,drop-10.5);
   const sweep=stage*cos(.37*tail)*exp(-tail*.135),flare=eaten?exp(-(((drop-10.75)/2.42)**2)):0;
   for(let i=0;i<12;i++)for(let s of [-1,1]){
    const a=[];
    for(let j=0;j<12;j++){
     const u=dep[j]/.412,z=-dep[j]-(.041*sweep-.107*flare)*u*u;
     const angle=TAU*(i+.5*j*s)/12+u*(.033*sin(4*PI*i/12+1)+.279*sweep);
     let dx=.118*sweep*pow(u,1.35),dy=-.018*sweep*pow(u,1.5),r=radii[j]+.00125*s;
     if(eaten&&drop>=-4&&drop<16){
      const gap=abs(B.z-Z-z),k=smooth(.21,.09,gap)*smooth(0,.16,dep[j]);
      r=max(r,sqrt(max(0,.129*.129-gap*gap))+.003);dx+=(B.x-dx)*k;dy+=(B.y-dy)*k;
     }
     r+=.038*flare*u*u;
     a.push(V(dx+r*cos(angle),dy+r*sin(angle),z-.0024*u*cos(4*angle)))
    }
    net.tube(a,.0033,s===1?'e2e5e4':'b0bace',5)
   }
   const strands=net.finish();strands.position.z=hoop.position.z;strands.rotation.x=tilt
  }
 }
 const nylon=rb?stage():null;

 // Contact sparks and a single restrained lens bloom. Reset analytically on every seek.
 const evt=rb?(revive?[12,28,38,51.5,70.5]:[12,28,38]):(revive?[40,58.5]:[made?26:40]);
 const burstPos=evt.map(t=>{sample(t);return XYZ(0)});
 const particles=new T.BufferGeometry();
 const count=62,positions=new Float32Array(count*3),twinkle=new Float32Array(count*2);
 const mot=Array.from({length:count},(_,i)=>{
   const a=TAU*rand(),k=.32+rand()*.855;twinkle[i*2]=.65+.63*rand();twinkle[i*2+1]=rand();
   return [k*cos(a),k*(rand()-.5),k*sin(a),rand()*2-1]
 });
 particles.setAttribute('position',new T.BufferAttribute(positions,3));
 particles.setAttribute('seed',new T.BufferAttribute(twinkle,2));
 const hot={value:1},cool={value:0},sparks=new T.Points(particles,new T.ShaderMaterial({
  uniforms:{hot,cool},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec2 seed;uniform float hot;varying vec2 v;
   void main(){v=seed;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
   gl_PointSize=max(1.,seed.x*5.*(1.+hot*.55)/max(.1,-p.z));}`,
  fragmentShader:`varying vec2 v;uniform float hot,cool;void main(){
   float t=length(gl_PointCoord-.5);
   vec3 dye=mix(vec3(1.,.594,.19),vec3(.29,.75,1.),step(v.y,cool));
   gl_FragColor=vec4(dye+pow(1.-t,6.),(1.-smoothstep(.06,.5,t))*hot);
  }`
 }));
 sparks.frustumCulled=false;sparks.renderOrder=4;scene.add(sparks);
 const impact={value:new T.Vector3(.5,.5,0)};
 const grade=add(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{impact,cool},vertexShader:screenShader,
  transparent:true,depthWrite:false,depthTest:false,fragmentShader:`varying vec2 tex;uniform vec3 impact;uniform float cool;
  void main(){
   vec2 off=(tex-impact.xy)*vec2(.5625,1.);
   float fl=impact.z*(.34*exp(-14.*length(off))+.33*exp(-330.*abs(off.y)-6.*abs(off.x)));
   float edge=smoothstep(.32,.78,length((tex-.5)*vec2(.97,1.085)))*.446;
   vec3 c=mix(vec3(1.,.49,.064),vec3(.17,.656,1.),cool);
   gl_FragColor=vec4(mix(vec3(.008,.011,.063),c,clamp(fl*7.,0.,1.)),max(edge,fl));
  }`}));
 grade.frustumCulled=false;grade.renderOrder=999;
 function energy(f){
  let k=-1;for(let i=0;i<evt.length;i++)if(f>=evt[i])k=i;
  if(k<0||f-evt[k]>=14){hot.value=impact.value.z=flash.value=0;sparks.visible=false;return}
  let E=burstPos[k],d=f-evt[k];sparks.visible=true;
  const strength=rb?(k===1?.84:1.):1.;
  hot.value=(1-smooth(1,14,d))*strength;cool.value=rb?(k===1?.56:.174):made||revive?.91:.04;
  flash.value=exp(-d*.321)*strength;
  const pv=E.clone().project(camera);impact.value.set((1+pv.x)*.5,(1+pv.y)*.5,flash.value*.77);
  for(let i=0;i<count;i++){
   const [a,b,c,j]=mot[i],t=max(0,(d+j)*.039);
   positions[3*i]=E.x+a*(t+.09);positions[3*i+1]=E.y+b*(t+.09)-.051;positions[3*i+2]=E.z+c*(t+.09)-1.21*t*t;
  }
  particles.attributes.position.needsUpdate=true;
 }
 const draw=t=>{
  const f=cl(t/duration)*30*duration;clock.value=t;
  sample(f);pose(orb,0);bpos.value.copy(orb.position);
  pose(camera,7);
  camera.fov=2*Math.atan(18/(q[14]*16))*180/PI;
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  const dir=camera.getWorldDirection(V());lighting.value.set(.045*dir.x,.057*dir.z,1);
  for(let i=0;i<nActors;i++){
   let j=15+75*i;team[i](j,f);feet.value[i*2].fromArray(q,j+21);feet.value[i*2+1].fromArray(q,j+48)
  }
  if(nylon)nylon(f);energy(f)
 };
 draw(0);
 return draw
}
const api=root.HLReachRefresh??={};
for(let id of ['rebound']){
 const keys=Object.keys(splines).filter(k=>k.startsWith(id+'-'));
 if(keys.length)api[id]={keys,durations:Object.fromEntries(keys.map(k=>[k,durations[k]])),assets:()=>['pack:arena.webp'],build};
}
})(window);

;
/* Three Live / HOOP LIFE / corner 07. THREE r149, existing camera and renderer only.
   Original player, court, trajectories and shaders. Motion adaptation: Erčulj & Štrumbelj,
   PLOS ONE 2015 S1 (CC BY 4.0), https://doi.org/10.1371/journal.pone.0128885 ;
   https://creativecommons.org/licenses/by/4.0/ . Estimated timings retargeted to
   a new skeleton and camera; no video, spritesheet, scan or person imagery.
   Source: src/{head,arena,athlete,basket,play}.inc.js + rig.json -> node src/build.mjs. */
(function(root){
'use strict';
const keys=['corner-in','corner-out','corner-tip'];
const durations={'corner-in':69/30,'corner-out':69/30,'corner-tip':101/30};
// Blender animation curves sampled only as compact world-space joint and lens values.
// [0 lens 10 ball 17 jersey 24 head 31 pelvis 38/51 arms 64/80 legs] x 1e-4.
const rig=[[-81157,-34159,6120,7447,-1598,-936,6412,3460,0,0,-67851,-10961,14002,4494,-1880,-1187,8653,-72583,-10854,15569,254,930,833,9919,-72129,-10875,16989,316,-680,515,9959,-73746,-10591,8792,-22,253,866,9959,-72222,-12830,15480,-70898,-13768,12357,-68877,-11141,12549,136,-1558,856,9840,-72885,-8792,15721,-71020,-7530,13015,-68433,-9611,13002,-967,369,-6176,7796,-73572,-11585,8792,-69938,-12249,5726,-71018,-12646,1200,-71018,-12646,70,0,0,323,9995,-73920,-9596,8792,-70791,-8039,5502,-72480,-8707,1200,-72480,-8707,70,0,0,1408,9900],[-81396,-33581,5679,7551,-1704,-980,6255,3410,0,0,-67793,-11143,14365,4428,-1678,-1285,8713,-72550,-11038,16020,265,595,847,9943,-72192,-11070,17467,318,-680,524,9958,-73257,-10720,9182,-14,159,867,9961,-72182,-13013,15940,-70815,-13895,12818,-68734,-11308,12853,161,-1846,852,9790,-72863,-8976,16168,-70983,-7742,13460,-68375,-9793,13365,-967,369,-6176,7796,-73083,-11715,9182,-69831,-12333,5706,-71018,-12646,1200,-71018,-12646,70,0,0,323,9995,-73432,-9725,9182,-70696,-8354,5484,-72419,-9053,1200,-72419,-9053,70,0,0,1408,9900],[-81636,-33004,5238,7582,-1801,-1027,6182,3360,0,0,-67739,-11256,14140,4362,-1483,-1380,8768,-72529,-11152,15910,211,672,847,9939,-72150,-11166,17352,259,-685,495,9961,-73336,-10918,9080,-16,182,867,9961,-72160,-13128,15849,-70738,-13936,12732,-68594,-11406,12577,185,-2123,847,9734,-72843,-9089,16038,-70948,-7885,13327,-68321,-9906,13140,-967,369,-6176,7796,-73161,-11913,9080,-69793,-12449,5702,-71018,-12646,1200,-71018,-12646,70,0,0,323,9995,-73510,-9923,9080,-70659,-8533,5478,-72382,-9269,1200,-72382,-9269,70,0,0,1408,9900],[-81848,-32473,4840,7570,-1887,-1087,6160,3310,0,0,-67723,-11345,13898,4294,-1286,-1474,8817,-72464,-11239,15497,118,973,843,9916,-72002,-11219,16915,160,-695,454,9964,-73670,-11167,8723,-23,268,866,9959,-72094,-13215,15460,-70645,-13998,12350,-68484,-11479,12285,210,-2415,841,9665,-72776,-9174,15595,-70897,-7920,12895,-68305,-9995,12898,-967,369,-6176,7796,-73495,-12161,8723,-69789,-12601,5705,-71018,-12646,1200,-71018,-12646,70,0,0,323,9995,-73844,-10172,8723,-70645,-8666,5477,-72350,-9449,1200,-72350,-9449,70,0,0,1408,9900],[-82036,-32038,4461,7551,-1963,-1162,6147,3260,0,0,-67770,-11384,14078,4221,-1083,-1570,8863,-72320,-11273,15018,18,1302,842,9879,-71767,-11216,16402,47,-707,418,9966,-73959,-11376,8336,-32,362,866,9956,-71945,-13249,15008,-70482,-14049,11908,-68419,-11498,12416,239,-2746,833,9576,-72633,-9207,15083,-70758,-7839,12437,-68351,-10034,13078,-967,369,-6176,7796,-73784,-12371,8336,-69787,-12742,5704,-71018,-12646,1200,-71018,-12646,70,0,0,323,9995,-74133,-10381,8336,-70637,-8755,5477,-72331,-9558,1200,-72331,-9558,70,0,0,1408,9900],[-82196,-31650,4125,7569,-2034,-1253,6083,3222,0,0,-67884,-11395,14863,4140,-866,-1672,8906,-72131,-11283,14742,-63,1482,847,9853,-71531,-11198,16104,-50,-717,391,9966,-74001,-11518,8123,-36,415,866,9954,-71749,-13257,14755,-70115,-13931,11711,-68393,-11484,13151,274,-3149,822,9452,-72450,-9217,14779,-70375,-7824,12300,-68466,-10045,13863,-967,369,-6176,7796,-73826,-12513,8123,-69709,-12842,5679,-71018,-12646,1200,-71018,-12646,70,0,0,323,9995,-74175,-10523,8123,-70565,-8828,5453,-72317,-9636,1200,-72317,-9636,70,0,0,1408,9900],[-82293,-31211,3950,7597,-2081,-1358,6010,3185,0,0,-67911,-11386,15330,4050,-628,-1781,8946,-71972,-11271,14534,-119,1582,853,9836,-71346,-11167,15884,-122,-743,366,9965,-73968,-11595,7957,-39,444,866,9952,-71583,-13244,14565,-69691,-13726,11637,-68254,-11446,13576,313,-3603,808,9288,-72296,-9206,14551,-69957,-7867,12287,-68493,-10036,14330,-967,369,-6176,7796,-73794,-12590,7957,-69600,-12902,5642,-71018,-12646,1200,-71018,-12646,70,0,0,323,9995,-74143,-10600,7957,-70467,-8853,5412,-72312,-9666,1200,-72312,-9666,70,0,0,1408,9900],[-82285,-30620,4049,7656,-2113,-1460,5899,3110,0,0,-68072,-11397,16433,3899,-250,-1951,8996,-71865,-11260,14696,-115,1316,859,9875,-71312,-11163,16077,-122,-790,331,9962,-73506,-11548,8019,-32,370,866,9956,-71476,-13232,14736,-69128,-13381,12118,-68245,-11427,14653,353,-4052,792,9101,-72192,-9195,14707,-69398,-7973,12949,-68654,-10047,15433,-967,369,-6176,7796,-73332,-12542,8019,-69249,-12873,5516,-71018,-12646,1200,-71018,-12646,70,0,0,323,9995,-73681,-10553,8019,-70162,-8814,5256,-72310,-9679,1200,-72310,-9679,70,0,0,1408,9900],[-82113,-29981,4560,7759,-2133,-1542,5733,2934,0,0,-68344,-11511,18688,3718,181,-2141,9031,-71773,-11275,15592,-68,587,866,9945,-71426,-11209,17040,-60,-855,300,9959,-72431,-11414,8743,-14,165,867,9961,-71390,-13248,15645,-68368,-12876,13878,-68303,-11504,16900,400,-4598,769,8838,-72103,-9211,15601,-68787,-8175,15031,-68926,-10161,17688,-967,369,-6176,7796,-72257,-12409,8743,-68747,-12774,5490,-70913,-12639,1354,-71012,-12646,229,-14,438,322,9985,-72606,-10420,8743,-69742,-8829,5235,-72196,-9699,1358,-72295,-9728,233,-64,448,1407,9890],[-81774,-29477,5567,7757,-2084,-1646,5724,2730,0,0,-68527,-11661,20943,3642,356,-2216,9039,-71682,-11298,16626,-76,201,868,9960,-71448,-11239,18097,-54,-943,297,9951,-71811,-11402,9747,-5,58,867,9962,-71303,-13271,16698,-67917,-12592,16016,-68363,-11632,19163,427,-4906,754,8671,-72014,-9234,16621,-68675,-8350,17300,-69109,-10311,19943,-967,369,-6176,7796,-71636,-12397,9747,-68725,-12720,5944,-70593,-12619,1666,-70952,-12642,594,-52,1614,319,9864,-71985,-10407,9747,-69703,-9004,5764,-71866,-9671,1679,-72222,-9774,612,-234,1647,1389,9762],[-81187,-28834,7030,7774,-2010,-1729,5704,2620,0,0,-68474,-11722,23019,3845,-120,-2009,9009,-71587,-11267,17569,-111,47,867,9962,-71398,-11201,19046,-82,-1044,299,9941,-71500,-11401,10689,-1,16,867,9962,-71209,-13239,17661,-67799,-12463,18061,-68444,-11717,21231,398,-4571,770,8852,-71918,-9203,17544,-68908,-8550,19248,-69056,-10372,22019,-967,369,-6176,7796,-71325,-12396,10689,-68916,-12652,6546,-70105,-12587,2030,-70741,-12628,1097,-95,2952,308,9549,-71674,-10406,10689,-69830,-9145,6441,-71387,-9461,2050,-72016,-9643,1129,-428,3012,1341,9431],[-80158,-27731,9001,7991,-1956,-1705,5423,2890,0,0,-68295,-11742,24315,4156,-909,-1652,8898,-71475,-11239,18118,-147,-12,867,9961,-71305,-11165,19597,-113,-1148,302,9929,-71302,-11415,11241,0,0,867,9962,-71098,-13211,18227,-67857,-12432,19356,-68529,-11783,22542,339,-3893,798,9170,-71806,-9175,18076,-69183,-8828,20398,-68881,-10381,23317,-970,374,-6163,7807,-71128,-12410,11241,-69189,-12595,6854,-69687,-12560,2211,-70499,-12613,1426,-126,3905,297,9200,-71477,-10420,11241,-70052,-9278,6801,-70990,-9226,2227,-71789,-9458,1462,-566,3981,1289,9065],[-79018,-26495,11280,8238,-1914,-1666,5069,3298,0,0,-67974,-11779,25544,4400,-1594,-1327,8737,-71348,-11252,18692,-159,-75,866,9961,-71197,-11176,20174,-120,-1245,303,9917,-71088,-11437,11818,1,-17,867,9962,-70973,-13225,18809,-68074,-12475,20660,-68624,-11893,23882,239,-2746,833,9576,-71679,-9189,18644,-69746,-9382,21579,-68636,-10248,24586,-1004,442,-5955,7959,-70914,-12432,11818,-69723,-12534,7169,-69541,-12544,2503,-70384,-12599,1752,-132,4093,294,9118,-71263,-10443,11818,-70467,-9586,7163,-70830,-9272,2518,-71659,-9513,1789,-593,4172,1277,8978],[-78159,-25250,13783,8282,-1923,-1779,4954,3680,41,35,-67575,-11781,26478,4640,-2356,-948,8486,-71213,-11247,19194,-154,-138,865,9960,-71080,-11175,20677,-111,-1330,301,9906,-70868,-11417,12324,3,-35,867,9962,-70840,-13220,19311,-68391,-12514,21740,-68576,-11956,25007,143,-1644,855,9826,-71543,-9184,19146,-69620,-9132,22094,-68631,-9946,25157,-1058,563,-5592,8203,-70694,-12412,12324,-69849,-12513,7529,-69352,-12582,2815,-70205,-12637,2075,-134,4153,294,9091,-71043,-10423,12324,-70672,-9873,7526,-70610,-9475,2829,-71449,-9718,2112,-602,4233,1273,8950],[-77204,-24278,16210,8318,-1915,-1883,4857,3929,-26,-44,-67300,-11800,27380,4916,-3414,-392,8001,-71066,-11222,19820,-146,-223,863,9959,-70959,-11153,21305,-99,-1398,298,9897,-70605,-11371,12956,5,-59,867,9962,-70695,-13195,19937,-69015,-12564,22966,-68642,-12035,26222,30,-348,866,9956,-71396,-9158,19772,-69532,-8879,22745,-68626,-9597,25857,-1107,698,-5207,8437,-70431,-12366,12956,-69595,-12397,8063,-69106,-12397,3249,-69981,-12454,2537,-139,4295,291,9025,-70780,-10377,12956,-70392,-9895,8059,-70313,-9564,3262,-71174,-9814,2574,-622,4376,1263,8881],[-75462,-24110,18345,8454,-1673,-1801,4743,4136,225,-763,-65485,-11598,28598,5116,-4482,211,7327,-70899,-11192,20204,-146,-223,863,9959,-70792,-11124,21689,-97,-1444,298,9890,-70438,-11342,13340,5,-59,867,9962,-70528,-13165,20321,-68886,-12511,23365,-68300,-11945,26584,-210,2410,841,9666,-71229,-9129,20156,-69435,-8702,23155,-68566,-9321,26299,-1138,801,-4922,8593,-70264,-12337,13340,-69383,-12218,8504,-68851,-12071,3746,-69752,-12129,3067,-144,4462,289,8943,-70613,-10347,13340,-70131,-9991,8499,-69960,-9783,3757,-70845,-10040,3104,-647,4546,1251,8795],[-69768,-24887,21664,8547,-646,-1348,4972,4504,148,-831,-63770,-11342,30081,5223,-5702,967,6266,-70716,-11160,20547,-146,-223,863,9959,-70608,-11092,22033,-97,-1461,298,9888,-70254,-11310,13683,5,-59,867,9962,-70344,-13133,20665,-68727,-12456,23717,-67984,-11859,26897,-420,4830,758,8713,-71045,-9097,20499,-69275,-8629,23506,-68415,-9215,26659,-1146,833,-4839,8636,-70080,-12305,13683,-69182,-12026,8896,-68632,-11721,4187,-69554,-11780,3536,-149,4602,287,8873,-70429,-10315,13683,-69874,-10104,8890,-69633,-10037,4196,-70538,-10300,3573,-667,4688,1240,8720],[-58559,-25283,25360,8297,1305,-343,5417,5195,-476,-451,-60714,-11027,31813,5126,-6947,1851,4694,-70525,-11127,20837,-146,-223,863,9959,-70417,-11058,22322,-97,-1461,298,9888,-70064,-11276,13972,5,-59,867,9962,-70154,-13100,20954,-68443,-12403,23951,-67703,-11793,27129,-540,6202,678,7797,-70854,-9063,20789,-69085,-8596,23796,-68224,-9182,26949,-1146,833,-4839,8636,-69889,-12271,13972,-69013,-11902,9222,-68486,-11510,4553,-69416,-11570,3914,-150,4660,286,8842,-70238,-10282,13972,-69525,-10092,9229,-69422,-10186,4562,-70336,-10451,3951,-675,4746,1236,8688],[-50664,-24842,27760,8107,2050,151,5482,5400,0,0,-55907,-10650,33762,4685,-7996,2790,2516,-70338,-11094,20973,-146,-223,863,9959,-70230,-11026,22458,-97,-1461,298,9888,-69876,-11244,14109,5,-59,867,9962,-69966,-13067,21090,-68153,-12354,24022,-67434,-11732,27203,-602,6920,623,7166,-70667,-9030,20925,-68897,-8563,23932,-68037,-9149,27085,-1146,833,-4839,8636,-69702,-12238,14109,-68896,-11854,9373,-68438,-11447,4723,-69368,-11507,4085,-150,4660,286,8842,-70051,-10249,14109,-69190,-9999,9393,-69355,-10228,4732,-70269,-10493,4121,-675,4746,1236,8688]];
function build({T,scene,camera,key,duration,assets,helpers}){
 if(!keys.includes(key)) throw new RangeError('Unsupported corner key: '+key);
 const inside=key==='corner-in',tip=key==='corner-tip',out=key==='corner-out';
 const {sin,cos,pow,sqrt,exp,min,max,abs,PI}=Math,tau=PI*2;
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),zero=V(),Z=3.048;
 const clamp=t=>min(1,max(0,t)),mix=(a,b,t)=>a+(b-a)*t;
 function S(a,b,t){let u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
 function K(t,pts){
   if(t<=pts[0][0])return pts[0][1];
   for(let i=1;i<pts.length;i++){
     if(t>pts[i][0])continue;
     let [a,y,d]=pts[i-1],[b,z,e]=pts[i],[p,x]=pts[max(0,i-2)],[q,w]=pts[min(pts.length-1,i+1)];
     let u=(t-a)/(b-a);
     return mix(y,z,S(0,1,u))+(b-a)*u*(1-u)*((d??(z-x)/(b-p))*(1-u)-(e??(w-y)/(q-a))*u);
   }
   return pts[pts.length-1][1];
 }
 let rng=73571;
 const rand=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
 function group(parent,name){const g=new T.Group();parent.add(g);g.name=name;return g}
 const actor=group(scene,'07 / above head'), hoop=group(scene,'Breakaway 18'), tapper=group(scene,'Second effort');
 const real07=root.HLRealCorner07?.attach?.({T,scene,key});
 const fUniform={value:0},cue={value:0},glassFade={value:1};
 const common={f:fUniform,accent:cue};
 const s3=`
   varying vec3 localP,worldP,N;
   void main(){
     vec4 p=modelMatrix*vec4(position,1.);
     worldP=p.xyz;localP=position;N=normalize(vec3(vec4(normalMatrix*normal,0.)*viewMatrix));
     gl_Position=projectionMatrix*viewMatrix*p;
   }`;
 function shader(frag,vert=s3,opts={}){
   return new T.ShaderMaterial({toneMapped:false,uniforms:common,vertexShader:vert,
     fragmentShader:`varying vec3 localP,worldP,N; uniform float f,accent;
     float hash2(vec2 p){vec3 t=fract(p.xyx*vec3(.1031,.11369,.13787));t+=dot(t,t.yzx+19.19);return fract((t.x+t.y)*t.z);}
     float sq(float x){return x*x;}
     float sat(float x){return clamp(x,0.,1.);}
     vec3 finish(vec3 c){
       vec2 p=gl_FragCoord.xy;
       float d=hash2(p)-.5;
       return c+d*.014;
     }
     `+frag,...opts});
 }
 function part(parent,geo,material,name){
   const o=new T.Mesh(geo,material);
   o.name=name;parent.add(o);return o;
 }
 // One shader for the rig, rim, ropes and hardware. Albedos are intentionally
 // authored in monitor space, independent of the host's output encoding.
 const surface=shader(`
   varying vec4 dye;
   void main(){
     vec3 n=normalize(N),v=normalize(cameraPosition-worldP),c=dye.rgb;
     float skin=1.-step(.42,abs(dye.a-1.)),metal=step(1.5,dye.a);
     float grazing=1.-sat(dot(n,v)),rim=grazing*grazing;
     vec3 A=normalize(vec3(-.52,-.76,.93)),B=normalize(vec3(.4,.64,.76));
     float back=max(0.,dot(n,B)),key=max(0.,dot(n,A)),h=max(0.,dot(n,normalize(A+v)));
     float upper=sat(.5+n.z*.5);
     float speck=hash2(floor((localP.xz+localP.y*.29)*930.))-.5;
     vec3 lit=c*(.41+.28*upper+.49*key+.10*back);
     lit*=mix(vec3(.76,.85,1.),vec3(1.11,1.02,.96),.25+.75*key);
     lit+=vec3(.16,.23,.36)*back*back*(.28+.35*skin);
     lit+=vec3(1.,.72,.42)*pow(h,18.+metal*29.)*(.06+skin*.13+metal*.39);
     vec3 R=reflect(-v,n);
     float strip=pow(sat(dot(R,normalize(vec3(.77,.62,.77)))),12.);
     lit+=vec3(.31,.64,1.)*strip*(.18+.66*metal+.37*skin);
     lit+=mix(vec3(.12,.53,1.),vec3(1.,.54,.2),sat(.58-.9*n.y))*rim*(.35+.52*upper);
     lit+=vec3(.2,.48,.86)*pow(upper,5.)*.16;
     lit+=speck*.013;
     lit+=vec3(.15,.36,.51)*pow(sat(dot(n,normalize(vec3(-.21,.78,.66)))),4.)*.35*skin;
     lit*=vec3(.98,.961,.982);
     lit+=vec3(.93,.40,.164)*pow(sat(dot(n,normalize(vec3(.59,-.2,.83)))),7.)*.22*skin;
     lit+=vec3(.21,.14,.076)*accent*(rim+.28);
     gl_FragColor=vec4(finish(lit),1.);
   }`, 'attribute vec4 paint;varying vec4 dye;'+s3.replace('localP=position;','localP=position;dye=paint;'),{side:T.DoubleSide});
 const skin=0xb65535,skinShade=0x834330,navy=0x112b55,ink=0x0b182e,gold=0xffb327,ice=0x36c5e7,white=0xeef6ff;
 // Build one indexed buffer per moving bone; no per-lace, curl or trim calls.
 function batch(owner,name){
   let ps=[],rgb=[],indices=[];
   function vertex(x,y,z,c,kind){
     ps.push(x,y,z);rgb.push((c>>>16&255)/255,(c>>>8&255)/255,(c&255)/255,kind);
   }
   function grid(n,m,fn,c,k=0,loop=true,cap=false){
     let start=ps.length/3;
     for(let j=0;j<m;j++)for(let i=0;i<n;i++){
       let p=fn(i,j);vertex(p[0],p[1],p[2],c,k);
       if(j&&(loop||i<n-1)){
         let a=start+n*(j-1)+i,b=start+n*(j-1)+(i+1)%n;
         indices.push(a,b,a+n,b,b+n,a+n);
       }
     }
     if(cap)for(let i=1;i<n-1;i++){
       let b=start+(m-1)*n;indices.push(start,start+i+1,start+i,b,b+i,b+i+1);
     }
   }
   function loft(rows,c,k=0,n=24,warp=null){
     grid(n,rows.length,(i,j)=>{
       let [z,x,y,u=0,v=0]=rows[j],a=i/n*tau;
       x=u+x*cos(a);y=v+y*sin(a);
       return warp?warp(x,y,z,a,j):[x,y,z];
     },c,k,true,true);
   }
   function egg(x,y,z,rx,ry,rz,c,k=0,n=12,m=7){
     grid(n,m,(i,j)=>{
       let a=tau*i/n,b=PI*(j/(m-1)-.5)*.995,r=cos(b);
       return [x+rx*cos(a)*r,y+ry*sin(a)*r,z+rz*sin(b)];
     },c,k,true,true);
   }
   function line(points,r,c,k=0,n=6,closed=false){
     let v=points.map(a=>V(...a)),verts=[];
     if(closed)v.push(v[0]);
     let x=null;
     for(let j=0;j<v.length;j++){
       let a=v[max(0,j-1)],b=v[min(v.length-1,j+1)],z=b.clone().sub(a).normalize();
       if(!x)x=abs(z.z)>.93?V(1,0,0):V(0,0,1);
       x=x.addScaledVector(z,-x.dot(z)).normalize();
       let y=z.clone().cross(x).normalize();
       let radius=Array.isArray(r)?r[j]:r;
       for(let i=0;i<n;i++){
         let a=i*tau/n;
         verts.push(v[j].clone().addScaledVector(x,radius*cos(a)).addScaledVector(y,radius*sin(a)).toArray());
       }
     }
     grid(n,v.length,(i,j)=>verts[j*n+i],c,k,true,!closed);
   }
   function tube(x,y,z,rx,ry,r,c,k=0,n=32,m=6){
     let pts=[];for(let i=0;i<n;i++){let a=tau*i/n;pts.push([x+rx*cos(a),y+ry*sin(a),z])}
     line(pts,r,c,k,m,true);
   }
   function box(x,y,z,dx,dy,dz,c,k=0){
     let a=dx*.5,b=dy*.5,d=dz*.5;
     for(let [u,v] of [[V(a,0,0),V(0,b,0)],[V(0,b,0),V(0,0,d)],[V(0,0,d),V(a,0,0)]]){
       let w=u.clone().cross(v).normalize().multiply(V(a,b,d));
       for(let s of [-1,1]){
         grid(2,2,(i,j)=>V(x,y,z).addScaledVector(w,s).addScaledVector(u,s*(2*i-1)).addScaledVector(v,2*j-1).toArray(),c,k,false);
       }
     }
   }
   function bake(){
     let geo=new T.BufferGeometry();
     geo.setAttribute('position',new T.Float32BufferAttribute(ps,3));
     geo.setAttribute('paint',new T.Float32BufferAttribute(rgb,4));
     geo.setIndex(indices);geo.computeVertexNormals();
     return part(owner,geo,surface,name);
   }
   return {loft,egg,line,tube,box,bake,grid};
 }
// A single continuous virtual arena, sampled by ray direction. Horizontal
 // bands remain stationary in the world when the camera banks past the rafters.
 const sky=part(scene,new T.SphereGeometry(44,24,12),shader(`
   float bloom(float d,float sharp){return 1./(1.+d*d*sharp);}
   float band(float d,float w,float blur){return 1.-smoothstep(w,w+blur,abs(d));}
   vec3 LED(float h,float a,float height,float size,float blur,vec3 tint){
     float v=h-height;
     float x=a+v*.80,y=sin(a*1.02)*.012;
     float g=band(v+y,size,blur)*(.97+.07*sin(x*37.));
     return tint*(g+(.38+g*.13)*bloom(v,59.));
   }
   void main(){
     vec3 ray=normalize(worldP-cameraPosition);
     float r=length(ray.xy);
     vec2 dir=ray.xy/max(.0001,r);
     float b=dot(dir,cameraPosition.xy);
     float dist=-b+sqrt(max(0.,b*b+225.-dot(cameraPosition.xy,cameraPosition.xy)));
     vec2 hit=cameraPosition.xy+dir*dist;
     float a=atan(hit.y,hit.x)*15.;
     float h=cameraPosition.z+dist*ray.z/max(.0001,r);
     float blur=.042+.089*smoothstep(12.,19.,f)*(1.-.37*smoothstep(30.,43.,f));
     vec3 c=mix(vec3(.044,.084,.163),vec3(.079,.154,.265),sat((11.-h)*.12));
     if(h>9.3){
       float panel=fract(a*.619)-.5;
       float s=abs(panel)*.89;
       float truss=abs(fract(a*.97)-.5)*1.44-.34;
       float tr=mod(h-11.6,3.23);
       float steel=band(tr-.51+truss,.018,.058)+band(tr-.90,.025,.045)+band(tr-.13,.024,.047);
       c+=vec3(.032,.064,.107)*steel*sat((21.-h)*.16);
       float dy=h-10.65;
       float d=length(vec2(max(0.,s-.29),max(0.,abs(dy)-.128)));
       float edge=.95*band(d,0.,blur*1.14+.03);
       c+=vec3(.95,.985,1.)*edge+vec3(.43,.445,.49)*bloom(d,13.)+vec3(.099,.125,.187)*bloom(d,2.9);
       c+=vec3(.24,.43,.59)*band(h-9.72,.012,blur);
     }else if(h>.57){
       // Offset each row and each fan separately. Body silhouette, head,
       // phone glints and colored clothing are composited at different scales.
       vec2 st=vec2(a*4.42+.28*sin(h*3.37),h*3.59+.21*cos(a*1.784));
       st.x+=floor(st.y)*.37+.36*sin(floor(st.y)*9.12);
       vec2 ij=floor(st),q=fract(st)-.5;
       float n=hash2(ij),w=hash2(ij+19.),j=hash2(ij+139.4);
       q+=vec2((n-.5)*.36,(j-.5)*.263);
       float soft=blur*.92;
       vec3 base=mix(vec3(.015,.043,.096),vec3(.109,.216,.319),n*n);
       base=mix(base,vec3(.38,.10,.046),step(.81,w));
       base=mix(base,vec3(.32,.133,.11),step(.966,j));
       float body=1.-smoothstep(.211,.412+soft,length((q-vec2(.0,-.12))*vec2(1.12,.87)));
       float head=1.-smoothstep(.10,.163+soft,length((q-vec2(.003,.216))*vec2(1.04,.892)));
       c+=base*body*(.32+.30*w);
       c+=mix(vec3(.061,.076,.15),vec3(.219,.139,.113),w)*n*head;
       vec2 st2=vec2(a*5.36-.131*h,h*4.187+.12*sin(a*.56));
       st2.x+=.36*sin(floor(st2.y)*2.61);
       vec2 ii=floor(st2);
       float m=hash2(ii+5.9),l=hash2(ii+181.33);
       float circ=length(fract(st2)-.5+(vec2(m,l)-.5)*.29);
       if(m>.909){
         float sz=.024+(m-.909)*.551+blur*.74;
         vec3 tint=mix(vec3(.23,.48,.89),vec3(1.,.901,.741),step(.56,l));
         tint=mix(tint,vec3(.85,.913,.974),step(.962,m));
         c+=tint*(1.26*(1.-smoothstep(sz,sz+.023+blur*.78,circ))+.26*bloom(circ,39.));
       }
       c+=vec3(.068,.121,.208)*pow(sat(sin(a*.533+h*.29)),4.);
       c=mix(c,vec3(.027,.045,.087),band(h-5.08,.318,.186)*.91);
       c+=LED(h,a,5.46,.032,blur*.71,vec3(.47,.835,1.));
       c+=LED(h,a,4.746,.022,blur*.71,vec3(1.,.51,.133));
       c+=LED(h,a,9.04,.041,blur*.81,vec3(.54,.77,1.));
       c+=LED(h,a,1.026,.032,blur*.65,vec3(.34,.67,.923));
       c+=vec3(.55,.68,.91)*band(h-5.14,.012,blur*.8)*smoothstep(.49,.60,sin(a*8.19+h*.02));
     }else{
       c=vec3(.025,.047,.094)+vec3(.047,.080,.126)*sat(h+.71);
       c+=vec3(.145,.28,.5)*band(h-.465,.02,.027);
     }
     c+=accent*vec3(.127,.094,.059)*sat((h+1.)*.26);
     gl_FragColor=vec4(finish(c),1.);
   }`,s3,{side:T.BackSide,depthWrite:false}),'Midnight / 360');
 sky.renderOrder=-10;
 const leftSole={value:V()},rightSole={value:V()};
 const court=part(scene,new T.PlaneGeometry(27,27),shader(`
   uniform vec3 soleL,soleR;
   float shadow(vec3 pos){
     vec2 d=worldP.xy-pos.xy;
     float amp=exp(-sq(d.x/.146)-sq(d.y/.061))*.65;
     return amp*sat(1.05-pos.z*3.12)+exp(-sq(d.x/.36)-sq(d.y/.14))*.34;
   }
   void main(){
     vec2 p=worldP.xy;
     vec2 row=vec2(p.x*.53,p.y*6.54);
     row.x+=.5*mod(floor(row.y),2.);
     float wood=hash2(floor(row)),strand=hash2(vec2(floor(row.x*6.),floor(row.y*64.)));
     float planks=sin(p.y*511.+sin(p.x*14.)*1.7);
     float seam=1.-smoothstep(.001,.006,min(fract(row.x),fract(row.y)*.1));
     vec3 c=mix(vec3(.48,.27,.20),vec3(.71,.45,.268),.37+.26*wood+.126*strand+.036*planks);
     c-=seam*.051;
     float lane=1.-smoothstep(2.35,2.382,abs(p.x)),line=1.-smoothstep(.023,.028,abs(p.x+6.605));
     c=mix(c,vec3(.045,.137,.278),max(lane,step(1.43,p.y)));
     c=mix(c,vec3(.077,.46,.77),1.-smoothstep(.006,.009,abs(p.x+6.64)));
     c=mix(c,vec3(.96,.95,.86),max(line,1.-smoothstep(.017,.023,abs(p.y-1.397))));
     vec3 dir=normalize(worldP-cameraPosition);
     float h=sin(atan(dir.y,dir.x)*46.)*.5+.5;
     c+=vec3(.238,.34,.502)*pow(1.-abs(dir.z),2.)*(.54+.61*pow(h,3.));
     float gleam=exp(-sq((p.x+6.5)/2.36)-sq((p.y+.88)/1.73));
     c+=vec3(.19,.111,.052)*gleam;
     if(f<17.75){
       c*=1.-min(.89,shadow(soleL)+shadow(soleR));
       c*=mix(vec3(.83,.70,.68),vec3(1.,1.,1.),sat(1.-abs(p.x+6.4)*.25));
       c+=vec3(.106,.145,.188)*exp(-sq((p.y+1.02)/.22))*gleam;
     }else{
       // Defocused court, not a black void below the glass.
       float key=exp(-sq(p.x*.49)-sq(p.y*.157));
       float edge=1.-smoothstep(.014,.31,abs(abs(p.x)-2.396));
       float line=(1.-smoothstep(.018,.17,abs(p.y-1.427)));
       float flash=exp(-sq((p.x+.82)*3.5)-sq((p.y-4.3)*11.));
       c=mix(vec3(.051,.086,.152),vec3(.084,.137,.239),key);
       c+=vec3(.051,.066,.12)*(.5+.5*sin(p.x*1.5+p.y*.51));
       c+=vec3(.024,.039,.068)*(edge+.38*line);
       c+=vec3(.27,.46,.655)*flash;
       c+=vec3(.142,.203,.326)*pow(sat(h),2.)*.105;
       c+=vec3(.043,.059,.11)*accent;
     }
     gl_FragColor=vec4(finish(c),1.);
   }`,s3,{uniforms:{...common,soleL:leftSole,soleR:rightSole}}),'Lacquered maple');
 const sphere=part(scene,new T.SphereGeometry(.1195,56,36),shader(`
   void main(){
     vec3 p=normalize(localP),n=normalize(N),v=normalize(cameraPosition-worldP);
     vec3 key=normalize(vec3(-.53,-.51,1.)),rim=normalize(vec3(.87,.49,.35));
     vec3 R=reflect(-v,n);
     float groove=min(abs(p.x),abs(p.z));
     float u=p.z*p.z/max(.0001,dot(p.yz,p.yz));
     groove=min(groove,abs(abs(p.x)-(.25+.49*u))*.95);
     float seam=smoothstep(.014,.025,groove);
     float bead=hash2(floor((p.xy+p.zy*.4)*114.));
     float ridges=sin((p.z+p.x*.35)*414.)*cos((p.y+p.z*.2)*426.);
     float grain=.7*bead+.3*ridges;
     float nd=sat(dot(n,key)),back=sat(dot(n,rim)),edge=pow(1.-sat(dot(n,v)),2.);
     float ring=pow(sat(dot(R,normalize(vec3(.7,.2,.89)))),12.);
     float spec=pow(sat(dot(R,key)),18.);
     float top=sat(n.z*.57+.52);
     vec3 c=mix(vec3(.082,.047,.038),vec3(.852,.281,.059),seam);
     c*=.251+.29*sat(dot(n,v))+.803*nd+.078*top;
     c*=.95+.144*grain;
     c+=vec3(.82,.27,.065)*smoothstep(.012,.019,groove)*(1.-smoothstep(.02,.032,groove))*.32;
     c+=vec3(.94,.52,.225)*back*back*.46;
     c+=vec3(.71,.84,1.)*(ring*.55+spec*.13)*(.91+.23*grain);
     c+=mix(vec3(.29,.49,1.),vec3(1.,.54,.21),top)*edge*.41;
     c+=vec3(.17,.32,.59)*pow(max(0.,dot(n,normalize(vec3(-.44,.79,.32)))),4.);
     c+=vec3(.73,.83,1.)*pow(max(0.,dot(n,normalize(vec3(.15,.18,.98)))),19.)*.26;
     c*=mix(vec3(.856,.86,.92),vec3(1.09,1.09,.99),sat(top*1.12));
     c+=grain*.024;
     c+=vec3(.248,.38,.79)*pow(sat(dot(n,normalize(vec3(.02,.82,-.18)))),5.)*.64;
     c+=vec3(.39,.241,.104)*accent*(.21+edge);
     gl_FragColor=vec4(finish(c),1.);
   }`),'Size seven / pebble');
// 07: folded neck, fitted jersey, sewn varsity numbers, curls, tape, two separate
 // shooting hands and a final, distinct hand for the tap. All in game metres.
 let dressEdge;
 const torso=(()=>{
   const a=batch(actor,'Seven / away');
   let rows=[[-.733,.138,.198,.014],[-.69,.144,.207,.013],[-.626,.139,.198,.015],[-.56,.128,.185,.016],[-.50,.134,.195,.013],[-.45,.128,.183,.012],[-.36,.127,.187,.012],[-.29,.134,.197,.012],[-.231,.141,.212,.009],[-.185,.147,.221,.007],[-.14,.145,.223,.005],[-.083,.138,.221,.005],[-.042,.124,.205,.004],[-.01,.113,.194,.001],[.016,.104,.185],[.036,.085,.157],[.05,.075,.115],[.055,.063,.087]];
   function folds(x,y,z,t){
     let q=(.0051*sin(9*t+4*z)+.0031*cos(13*t-5*z)+.0043*sin(17*t+9*z+.72*sin(11*z))+ .002*sin(24*t+3*z))
       *(.23+.79*abs(sin(t))**2+.27*S(-.34,-.57,z))*S(.062,-.03,z);
     return [x+q*cos(t),y+q*sin(t),z];
   }
   a.loft(rows,navy,0,52,folds);
   function r(z,i){let j=1;while(j<rows.length-1&&rows[j][0]<z)j++;
     return mix(rows[j-1][i]||0,rows[j][i]||0,clamp((z-rows[j-1][0])/(rows[j][0]-rows[j-1][0])));}
   function jacket(t,z,m=.002){return folds((r(z,1)+m)*cos(t)+r(z,3),(r(z,2)+m)*sin(t),z,t)}
   function back(x,z,m){return jacket(PI+Math.asin(max(-.97,min(.97,x/r(z,2)))),z,m)}
   function mark(pts,wide,loop){
     for(let [color,w,offset] of [[ice,wide+.013,.0045],[ink,wide+.007,.007],[white,wide,.0095]]){
       const steps=8;
       const lanes=pts.map(([x,z],j)=>{
         let A=pts[j-1]||(loop?pts[pts.length-1]:pts[0]),B=pts[j+1]||(loop?pts[0]:pts[pts.length-1]);
         let dir=V(x-A[0],z-A[1]).normalize(),end=V(B[0]-x,B[1]-z).normalize();
         if(!dir.lengthSq())dir=end.clone();if(!end.lengthSq())end=dir.clone();
         let mid=dir.clone().add(end).normalize().multiplyScalar(w*.5/max(.48,dir.clone().add(end).normalize().dot(dir)));
         return [[x-mid.y,z+mid.x],[x+mid.y,z-mid.x]];
       });
       if(loop)lanes.push(lanes[0]);
       a.grid(4,steps*(lanes.length-1)+1,(i,j)=>{
         let q=min(lanes.length-2,Math.floor(j/steps)),f=j/steps-q;
         function point(d){return mix(mix(lanes[q][0][d],lanes[q][1][d],i/3),mix(lanes[q+1][0][d],lanes[q+1][1][d],i/3),f)}
         return back(point(0),point(1),offset)
       },color,0,false);
     }
   }
   mark([[-.09,-.126],[-.041,-.126],[-.024,-.145],[-.024,-.312],[-.042,-.331],[-.091,-.331],[-.111,-.311],[-.111,-.146]],.027,true);
   mark([[.027,-.157],[.027,-.126],[.119,-.126],[.119,-.147],[.058,-.298],[.058,-.345]],.029,false);
   for(let i=0;i<2;i++)a.line([[-.038,-.054],[0,-.065],[.038,-.054]].map(v=>back(v[0],v[1]-.013*i,.006)),.004,i?ice:gold);
   for(let s of [-1,1]){
     for(let [col,rad,delta] of [[gold,.0085,0],[ice,.0037,-.018],[white,.0027,-.012]]){
       const seam=[];
       for(let i=0;i<40;i++){let t=tau*i/40;seam.push(jacket(s*1.571+.89*sin(t),-.084+.122*cos(t)+delta,.005))}
       a.line(seam,rad,col,0,5,true);
     }
     if(s<0) dressEdge=(angle)=>{
       let t=-PI/2-angle;
       return V(...jacket(-1.571+.89*sin(t),-.084+.122*cos(t),.0065));
     };
     if(s>0)a.grid(44,10,(i,j)=>{
       let t=s*tau*i/44,u=1-.994*j/9;
       return jacket(s*1.571+.89*u*sin(t),-.084+.122*u*cos(t),.006+.037*(1-u*u));
     },skin,1);
     for(let [d,r,col] of [[-.077,.011,ice],[0,.006,gold],[.055,.004,white]]){
       let path=[];
       for(let j=0;j<14;j++){let z=-.70+.47*j/13;path.push(jacket(PI*.5*s+d+.106*sin(z*5.2),z,.004))}
       a.line(path,r,col);
     }
   }
   a.loft([[-.05,.102,.17],[-.009,.101,.175],[.022,.085,.17],[.051,.074,.11],[.068,.074,.087],[.116,.074,.071,.009],[.192,.073,.065,.019]],skin,1);
   for(let [z,r,c] of [[.03,.008,gold],[.019,.005,white],[.012,.007,navy]]){
     let path=[];
     for(let i=0;i<36;i++){let q=i/36*tau;path.push([cos(q)*.117,sin(q)*.17,z-.036*max(cos(q),0)**2-.009*max(-cos(q),0)**2])}
     a.line(path,r,c,0,6,true);
   }
   return a.bake();
 })();
 const skull=(()=>{
   const a=batch(actor,'Fade / 07');
   a.loft([[-.061,.04,.039,.071],[-.035,.085,.081,.039],[.005,.106,.089,.018],[.056,.114,.095,.005],[.116,.113,.097,.002],[.163,.088,.082],[.19,.051,.055],[.204,.005,.008]],skin,1,26);
   a.loft([[.019,.073,.053,-.033],[.038,.091,.072,-.023],[.061,.107,.091,-.007],[.084,.112,.098],[.155,.106,.095],[.185,.085,.081]],0x312029,0,30);
   for(let s of [-1,1]){
     a.egg(-.014,s*.095,.041,.021,.013,.037,skin,1);
     a.egg(-.014,s*.106,.043,.012,.005,.022,skinShade,1);
     let path=[];for(let i=0;i<16;i++){let t=tau*i/16;path.push([-.015+.015*cos(t)-.004*sin(t),.106*s,.043+.027*sin(t)])}
     a.line(path,.0033,skin,1,5,true);
   }
   let rows=[[.068,.109,.093],[.077,.12,.102],[.092,.121,.104],[.112,.121,.105],[.119,.113,.098]];
   a.loft(rows,white,0,36,(x,y,z,t)=>[x,y,z-.013*cos(t)+.0014*sin(3*t)]);
   for(let j=0;j<2;j++){
     let path=[];for(let i=0;i<36;i++){let t=tau*i/36;path.push([.121*cos(t),.103*sin(t),.079+.007*j-.013*cos(t)+.0014*sin(3*t)])}
     a.line(path,.0022,j?navy:gold,0,5,true);
   }
   a.egg(0,0,.158,.11,.098,.075,0x20171d,0,22,13);
   for(let i=0;i<165;i++){
     let t=tau*rand(),h=rand()*1.24-.24,r=sqrt(1-h*h),sz=.013+rand()*.008;
     a.egg(.108*r*cos(t),.093*r*sin(t),.151+.072*h,sz,sz,.87*sz,i%4?0x1b141d:0x30232a,0,6,5);
   }
   return a.bake();
 })();
 const pelvis=(()=>{
   const a=batch(actor,'Shorts / waist');
   a.loft([[-.14,.059,.104,.047],[-.103,.118,.198,.015],[-.065,.148,.214,.003],[-.006,.156,.219],[.071,.153,.208],[.107,.144,.194],[.131,.125,.181]],navy,0,30);
   return a.bake();
 })();
 function makeArm(owner,side,tap=false){
   let sleeve=side>0&&!tap;
   const a=batch(owner,'Shoulder'),b=batch(owner,'Elbow'),h=batch(owner,'Palm / fingertips');
   if(sleeve)a.loft([[-.045,.02,.026],[-.022,.075,.077],[.012,.087,.083],[.057,.091,.086],[.10,.083,.081],[.138,.073,.078],[.169,.067,.068],[.21,.071,.067],[.254,.066,.06],[.29,.053,.051],[.331,.045,.044],[.36,.041,.043],[.383,.026,.029],[.396,.006,.008]],skin,1,24);
   if(sleeve){
     a.loft([[.15,.075,.076],[.174,.073,.073],[.214,.076,.072],[.253,.07,.064],[.314,.056,.052],[.354,.052,.052],[.382,.043,.044],[.4,.018,.017]],ink,0,18);
     a.tube(0,0,.158,.076,.074,.004,gold);
   }
   if(sleeve)b.loft([[-.039,.018,.019],[-.022,.041,.043],[.005,.046,.049],[.042,.054,.052],[.075,.057,.053],[.107,.054,.049],[.146,.045,.044],[.209,.036,.039],[.248,.031,.036],[.29,.029,.035],[.322,.025,.033],[.351,.022,.026]],sleeve?ink:skin,sleeve?0:1,20);
   const z=sleeve?.273:.232;
   b.loft([[z,.033,.037],[z+.006,.036,.04],[z+.029,.034,.039],[z+.056,.031,.037],[z+.063,.027,.034]],sleeve?ice:tap?navy:white,0,18);
   if(!sleeve)for(let i=0;i<3;i++)b.tube(0,0,z+.01+.018*i,.036-.002*i,.039-.001*i,.0019,tap?[ice,gold,gold][i]:0xd5dce0,0,18,5);
   h.loft([[-.023,.021,.031],[-.003,.026,.035],[.035,.023,.044,-.004],[.063,.023,.049,-.005],[.089,.019,.048,-.005],[.108,.014,.046,-.004],[.124,.006,.038,-.003]],skin,1,18);
   h.egg(.003,-.023*side,.049,.023,.027,.046,skin,1);
   h.line([[.004,-.033*side,.04],[.012,-.052*side,.058],[.025,-.063*side,.076],[.039,-.078*side,.096],[.053,-.084*side,.11]],[.021,.016,.014,.012,.006],skin,1,10);
   for(let j=0;j<4;j++){
     let y=[.032,.0107,-.012,-.0334][j]*-side,l=[.100,.108,.101,.079][j],r=[.0118,.0122,.0114,.0102][j];
     let bend=tap?[.016,.012,.014,.02][j]:[.050,.048,.044,.036][j],spread=[.024,.006,-.013,-.033][j]*-side;
     let ps=[],rs=[];
     for(let [u,w] of [[-.105,.72],[.02,1.08],[.25,.93],[.41,1.01],[.52,.89],[.65,.84],[.73,.94],[.83,.81],[.94,.71],[1,.28]]){
       let d=max(0,u);
       ps.push([-.004+bend*d**1.68+.0015*sin(tau*d),y+spread*d**.85,.101+l*u-(j===3?.008:0)]);
       rs.push(r*w);
     }
     h.line(ps,rs,skin,1,9);
     h.line([[-.019,.006*side,.024],[-.022,y,.094]],.00255,0xb46137,1,5);
   }
   return {upper:sleeve?a.bake():null,fore:b.bake(),palm:h.bake()};
 }
 // Continuous shooting arm: one parallel-transport tube across shoulder, elbow
 // and wrist. The player and tipper share topology, not arm transforms.
 function articulatedSkin(parent,tipper){
   const sides=26,rows=tipper?22:26;
   let geo=new T.BufferGeometry();
   let attr=new T.BufferAttribute(new Float32Array(rows*sides*3),3).setUsage(T.DynamicDrawUsage);
   let colors=[],ids=[];
   for(let j=0;j<rows;j++)for(let i=0;i<sides;i++){
     let k=j*sides+i,h=j*sides+(i+1)%sides;
     if(j<rows-1)ids.push(k,h,k+sides,h,h+sides,k+sides);
     let t=i*tau/sides,l=.963+.026*sin(2*t+j*.17)+.031*cos(3*t-j*.07);
     colors.push(.715*l,.332*l,.208*l,1);
   }
   geo.setIndex(ids);geo.setAttribute('position',attr);geo.setAttribute('paint',new T.Float32BufferAttribute(colors,4));
   let o=part(parent,geo,surface,'Continuous shooting shoulder');o.frustumCulled=false;
   const d=Array.from({length:rows},()=>V()),width=new Float32Array(rows),depth=new Float32Array(rows);
   let tangent=V(),base=V(),second=V(),x=V(),y=V();
   const point=V(),bridge=V(),outward=V(),armPlane=V(),shoulderTurn=new T.Quaternion();
   const origin=Array.from({length:sides},(_,i)=>dressEdge(tau*i/sides));
   const space=Array.from({length:sides},()=>V());
   const wristSpace=Array.from({length:sides},()=>V());
   return function flex(shoulder,elbow,wrist){
     base.copy(elbow).sub(shoulder).normalize();second.copy(wrist).sub(elbow).normalize();
     let j=0;
     function add(start,bone,step,rx,ry){
       d[j].copy(start).addScaledVector(bone,step);width[j]=rx;depth[j]=ry;j++;
     }
     if(!tipper){
       for(let [x,y,z,rx,ry] of [[0,-.172,-.167,.031,.034],[0,-.19,-.132,.071,.044],[0,-.196,-.09,.086,.052],[0,-.201,-.046,.091,.069]]){
         d[j].set(x,y,z).applyQuaternion(torso.quaternion).add(torso.position);width[j]=rx;depth[j]=ry;j++;
       }
     }
     add(shoulder,base,.005,.09,.079);add(shoulder,base,.05,.086,.080);
     add(shoulder,base,.092,.078,.077);add(shoulder,base,.129,.069,.069);
     add(shoulder,base,.166,.067,.064);
     add(shoulder,base,.204,.07,.063);
     add(shoulder,base,.243,.065,.059);
     add(elbow,base,-.071,.056,.052);
     add(elbow,base,-.038,.049,.048);
     add(elbow,base,-.011,.046,.045);
     add(elbow,base,0,.044,.045);add(elbow,second,.016,.045,.046);
     add(elbow,second,.043,.052,.05);add(elbow,second,.075,.056,.052);
     add(elbow,second,.115,.052,.049);add(wrist,second,-.172,.044,.043);
     add(wrist,second,-.117,.037,.035);add(wrist,second,-.081,.031,.033);
     add(wrist,second,-.041,.027,.033);add(wrist,second,-.012,.026,.034);
     add(wrist,second,.009,.024,.032);add(wrist,second,.021,.011,.015);
     x.set(-1,0,0);
     if(!tipper){
       // Match every stitch on the jersey to the arm's cross-section. The
       // bend plane is transported from the sleeve-hole normal to the humerus.
       outward.set(0,-1,0).applyQuaternion(torso.quaternion);
       x.applyQuaternion(torso.quaternion);
       shoulderTurn.setFromUnitVectors(outward,base);x.applyQuaternion(shoulderTurn);
       y.crossVectors(base,x).normalize();
       for(let i=0;i<sides;i++){
         let t=tau*i/sides,w=1+.016*sin(3*t-.22*6)+.012*cos(5*t+.11*6);
         space[i].copy(origin[i]).applyQuaternion(torso.quaternion).add(torso.position);
         wristSpace[i].copy(d[6]).addScaledVector(x,width[6]*cos(t)*w).addScaledVector(y,depth[6]*sin(t)*w);
       }
     }
     let k=0;
     for(let j=0;j<rows;j++){
       if(!tipper&&j<6){
         let u=j/6,v=1-u;
         for(let i=0;i<sides;i++){
           let p=space[i],q=wristSpace[i],L=p.distanceTo(q);
           point.copy(p).lerp(q,u*u*(3-2*u));
           point.addScaledVector(outward,(.30+.44*L)*u*v*v);
           point.addScaledVector(base,-(.114+.36*L)*u*u*v);
           attr.setXYZ(k++,point.x,point.y,point.z);
         }
         continue;
       }
       tangent.copy(d[min(j+1,rows-1)]).sub(d[max(j-1,0)]).normalize();
       x.addScaledVector(tangent,-x.dot(tangent)).normalize();
       y.crossVectors(tangent,x);
       for(let i=0;i<sides;i++){
         let theta=i*tau/sides,w=1+.016*sin(3*theta-.22*j)+.012*cos(5*theta+.11*j);
         let e=width[j]*cos(theta)*w,g=depth[j]*sin(theta)*w;
         attr.setXYZ(k++,d[j].x+x.x*e+y.x*g,d[j].y+x.y*e+y.y*g,d[j].z+x.z*e+y.z*g);
       }
     }
     attr.needsUpdate=true;geo.computeVertexNormals();
   }
 }
 const shootingSkin=articulatedSkin(actor,false),tippingSkin=articulatedSkin(tapper,true);

 const right=makeArm(actor,-1),left=makeArm(actor,1),extra=makeArm(tapper,1,true);
 function makeLeg(side){
   let covered=side>0;
   const a=batch(actor,'Knee / hem'),b=batch(actor,'Calf / sock'),c=batch(actor,'High-top / sole');
   a.loft([[-.058,.025,.034],[-.037,.057,.062],[.012,.065,.069],[.075,.077,.075],[.14,.09,.088],[.258,.108,.103],[.37,.113,.115],[.46,.075,.082]],covered?ink:skin,covered?0:1,18);
   let folds=[[.079,.129,.131],[.088,.138,.139],[.134,.128,.132],[.197,.125,.128],[.294,.135,.138],[.38,.133,.136],[.44,.128,.128],[.496,.12,.116],[.532,.085,.087]];
   a.loft(folds,navy,0,32,(x,y,z,t)=>[x+.006*cos(t)*sin(t*11-z*3),y+.006*sin(t)*sin(t*11-z*3),z]);
   for(let [z,r,col] of [[.086,.138,gold],[.099,.137,white],[.112,.136,ice]])a.tube(0,0,z,r,r*1.025,.0055,col,0,28,5);
   for(let [delta,col,w] of [[-.10,ice,.005],[0,gold,.008],[.101,white,.005]]){
     let t=side*(PI/2+.20)+delta;
     let path=folds.slice(1,-1).map(([z,x,y])=>[(x+.004)*cos(t),(y+.004)*sin(t),z]);
     a.line(path,w,col);
   }
   b.loft([[-.025,.026,.032],[.034,.034,.035],[.146,.043,.038],[.201,.045,.041,-.003],[.247,.059,.053,-.009],[.31,.071,.065,-.014],[.37,.063,.056,-.01],[.436,.058,.055],[.475,.062,.058],[.51,.037,.041]],covered?ink:skin,covered?0:1,18);
   b.loft([[-.033,.036,.04],[.068,.046,.041],[.092,.042,.038],[.102,.047,.043],[.145,.052,.046],[.194,.051,.047]],white,0,16);
   for(let j=0;j<3;j++)b.tube(0,0,.157+.014*j,.051,.046,.005,[ice,navy,gold][j],0,16,5);
   let toe=(x,y,z,t)=>[x,y,z+.019*S(.149,.221,x)];
   c.loft([[.002,.147,.056,.061],[.009,.156,.065,.061],[.024,.154,.066,.061],[.038,.151,.061,.062]],white,0,26,toe);
   c.loft([[.002,.148,.057,.06],[.013,.156,.066,.061]],ice,0,26,toe);
   c.loft([[.031,.154,.066,.061],[.049,.15,.064,.059]],navy,0,26,toe);
   c.loft([[.042,.149,.063,.059],[.061,.146,.061,.059],[.081,.126,.056,.046],[.118,.086,.054,.008],[.159,.063,.053,-.005],[.166,.051,.046,-.005]],white,0,24,toe);
   c.loft([[.051,.023,.038,-.063],[.061,.027,.054,-.063],[.088,.023,.051,-.059],[.115,.017,.046,-.055]],navy,2,16);
   c.line([[-.061,0,.105],[-.077,0,.158],[-.06,0,.166]],.008,ink);
   c.tube(-.006,0,.15,.061,.052,.005,0xa3c8df);
   c.tube(-.006,0,.157,.061,.052,.003,navy);
   c.tube(-.006,0,.161,.061,.052,.002,gold);
   for(let s of [-1,1])for(let j=0;j<2;j++)c.line([[-.064,.044*s,.072+j*.01],[-.018,.054*s,.082+j*.01],[.05,.061*s,.051+j*.011],[.126,.055*s,.049+j*.01]],.005,j?ice:gold);
   for(let j=0;j<4;j++)c.line([[.054+j*.017,-.034,.134-.01*j],[.07+j*.017,.034,.134-.01*j]],.004,0xd5dee4);
   return {thigh:a.bake(),calf:b.bake(),foot:c.bake()};
 }
 const lead=makeLeg(-1),trail=makeLeg(1);
 const X=V(1,0,0),Y=V(0,1,0),up=V(0,0,1),mat=new T.Matrix4();
 function segment(o,a,b,nominal){
   let n=b.clone().sub(a);
   o.position.copy(a);o.scale.z=n.length()/nominal;
   n.normalize();let x=(abs(n.y)>.985?X:Y).clone().cross(n).normalize();
   let y=n.clone().cross(x);
   o.quaternion.setFromRotationMatrix(mat.makeBasis(x,y,n));
 }
 function pose(f){
   const k=min(18,max(0,f)),i=Math.floor(k),d=k-i,lo=rig[i],hi=rig[min(i+1,18)];
   function num(n){return mix(lo[n],hi[n],d)*.0001}
   function xyz(n){return V(num(n),num(n+1),num(n+2))}
   function put(o,n){
     o.position.copy(xyz(n));
     o.quaternion.fromArray(lo,n+3).normalize().slerp(new T.Quaternion().fromArray(hi,n+3).normalize(),d);
   }
   put(camera,0);camera.fov=2*Math.atan(18/(num(7)*100))*180/PI;
   camera.updateProjectionMatrix();
   camera.projectionMatrix.elements[8]=2*num(8)/camera.aspect;camera.projectionMatrix.elements[9]=2*num(9);
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
   put(sphere,10);put(torso,17);put(skull,24);put(pelvis,31);
   function arm(b,n){
     if(b.upper)segment(b.upper,xyz(n),xyz(n+3),.352);else shootingSkin(xyz(n),xyz(n+3),xyz(n+6));segment(b.fore,xyz(n+3),xyz(n+6),.332);put(b.palm,n+6);
   }
   arm(right,38);arm(left,51);
   function leg(b,n,shadow){
     segment(b.thigh,xyz(n+3),xyz(n),.48);segment(b.calf,xyz(n+6),xyz(n+3),.467);
     put(b.foot,n+9);
     shadow.value.set(.088,0,.012).applyQuaternion(b.foot.quaternion).add(b.foot.position);
   }
   leg(lead,64,rightSole);leg(trail,80,leftSole);
   if(real07)real07.pose({
     f, torso, skull, pelvis, ball:sphere,
     r:[xyz(38),xyz(41),xyz(44),right.palm.quaternion,xyz(64),xyz(67),xyz(70),lead.foot.quaternion,lead.foot.position],
     l:[xyz(51),xyz(54),xyz(57),left.palm.quaternion,xyz(80),xyz(83),xyz(86),trail.foot.quaternion,trail.foot.position]
   });
 }
// Rim plane lives at Z=3.048. The net is 24 interlaced three-dimensional
 // ropes whose cross-sections open for the ball, then spring past rest.
 hoop.position.z=Z;
 const iron=group(hoop,'Breakaway hinge');
 const oxide=0xf34210,hot=0xff5924;
 {
   let a=batch(iron,'Ring / lacing hooks');
   a.tube(0,0,0,.237,.237,.0096,hot,2,94,12);
   a.tube(0,0,-.0105,.235,.235,.0021,oxide,2,74,5);
   for(let i=0;i<12;i++){
     let v=tau*i/12;
     a.line([[-.057,-.007],[-.032,-.017],[0,-.019],[.032,-.017],[.057,-.007]].map(([d,h])=>[.235*cos(v+d),.235*sin(v+d),h]),.0027,oxide,2,6);
   }
   for(let s of [-1,1])a.line([[.149*s,.177,-.002],[.061*s,.325,-.068],[.061*s,.387,-.066]],.0087,oxide,2,7);
   a.box(0,.292,-.002,.142,.154,.021,hot,2);a.box(0,.338,-.048,.158,.085,.074,oxide,2);
   a.bake();
 }
 {
   let a=batch(hoop,'Tempered glass / brace');
   a.box(0,.375,-.042,.182,.023,.154,oxide,2);
   for(let i of [-1,1]){
     a.box(i*.902,.413,.377,.033,.061,1.07,ink,2);
     a.box(i*.875,.387,.377,.026,.002,1.025,white);
     a.box(i*.277,.388,.204,.045,.003,.365,white);
     a.box(i*.898,.399,-.016,.061,.115,.34,navy);
     a.line([[.84*i,.465,.82],[.25*i,1.94,0],[0,2.06,-.032]],.038,ink,2,9);
     a.line([[.84*i,.46,-.068],[.25*i,1.94,-.068],[0,2.05,-.03]],.046,ink,2,9);
     for(let z of [-.09,.01])a.egg(i*.067,.359,z,.009,.009,.009,0xd4e5ee,2,8,5);
     for(let z of [-.078,.042])a.egg(i*.103,.384,z,.012,.007,.012,0xacbed2,2,8,5);
     for(let j=0;j<3;j++)a.line([[(.658+j*.036)*i,.34,-.19],[(.631+j*.036)*i,.34,-.14]],.0055,white);
   }
   for(let z of [-.145,.899]){
     a.box(0,.414,z,1.82,.056,.042,ink,2);
     a.box(0,.387,z*.963,1.78,.002,.026,white);
   }
   for(let z of [0,.408])a.box(0,.388,z,.601,.003,.045,white);
   a.box(0,.399,-.167,1.856,.116,.091,navy);
   for(let z of [-.151,-.193])a.line([[-.908,.34,z],[.908,.34,z]],.0016,ink);
   a.box(0,.477,-.006,.301,.112,.211,ink);
   a.line([[0,.482,-.01],[0,2.59,-.01],[0,3.2,-1.4]],.125,ink,2,12);
   a.bake();
   const glass=part(hoop,new T.PlaneGeometry(1.83,1.07),shader(`
     void main(){
       vec3 R=reflect(normalize(worldP-cameraPosition),vec3(0.,1.,0.));
       vec2 uv=localP.xy;
       float col=sin((uv.x+uv.y*.54-R.x*.57)*14.)*.5+.5;
       float x=mod((uv.x-.41*R.x)*8.,1.)-.5;
       float dist=abs(uv.y+.17+R.z*.62-.092*uv.x);
       float led=(1.-smoothstep(.013,.026,dist))*(1.-smoothstep(.34,.44,abs(x)));
       float border=step(.90,abs(uv.x))+step(.52,abs(uv.y));
       float light=pow(col,23.)*.22+led*.52;
       float bloom=exp(-sq((uv.x+.419-R.x*.36)*3.01)-sq((uv.y-.054)*1.46));
       vec3 c=vec3(.064,.127,.246)+vec3(.38,.6,.866)*(light+.61*border);
       c+=vec3(.12,.231,.45)*bloom;
       c+=vec3(.09,.18,.255)*pow(sat(sin(18.*(uv.y+.1*uv.x+R.z*.27))),25.);
       c+=vec3(.048,.065,.086)*hash2(floor(uv*199.));
       gl_FragColor=vec4(c,.622+.31*light+.15*border);
     }`,s3,{transparent:true,depthWrite:false,side:T.DoubleSide}),'Plexi / rafter reflection');
   glass.rotation.x=PI/2;glass.position.set(0,.404,.377);
 }
 const folds=[[.232,.016],[.216,.067],[.193,.124],[.165,.177],[.143,.216],[.123,.25],[.107,.28],[.098,.309],[.094,.337],[.095,.365],[.1,.392],[.109,.412]];
 const ropeCount=24,knots=folds.length,edges=5;
 const pathCount=ropeCount*knots*edges;
 const ropePos=new T.BufferAttribute(new Float32Array(pathCount*3),3).setUsage(T.DynamicDrawUsage),
       ropeNor=new T.BufferAttribute(new Float32Array(pathCount*3),3).setUsage(T.DynamicDrawUsage);
 const ropeGeo=new T.BufferGeometry(),id=[],pigment=[];
 const vc=Array.from({length:knots},()=>V()),t1=V(),t2=V(),t3=V();
 for(let k=0;k<ropeCount;k++)for(let j=0;j<knots;j++)for(let m=0;m<edges;m++){
   let w=edges*(knots*k+j),u=w+m,v=w+(m+1)%edges;
   if(j<knots-1)id.push(u,v,u+edges,u+edges,v,v+edges);
   let l=.823+.061*sin(j*.52+k*3.6)+.036*cos(m*2.9);
   pigment.push(l,l,l*.982,0);
 }
 ropeGeo.setAttribute('position',ropePos);ropeGeo.setAttribute('normal',ropeNor);
 ropeGeo.setAttribute('paint',new T.Float32BufferAttribute(pigment,4));
 ropeGeo.setIndex(id);
 const cords=part(iron,ropeGeo,surface,'Chalk braid / active net');
 cords.frustumCulled=false;
 function nylon(f){
   const made=inside||tip,d=made?f-(inside?43:76):-200,q=max(0,d-10.5);
   let swing=S(-2,8,d)*cos(.37*q)*exp(-.135*q),flare=exp(-(((d-10.75)/2.42)**2));
   let p=sphere.position;
   const jolt=max(0,f-43);
   iron.rotation.x=inside?0:.019*exp(-.21*jolt)*sin(jolt*1.07);
   let count=0;
   for(let i=0;i<12;i++)for(let spin of [-1,1]){
     for(let j=0;j<knots;j++){
       let [r,depth]=folds[j],u=depth/.412;
       let a=tau*(i+.5*spin*j)/12;
       let dx=(inside?.118:.102)*swing*u**1.35,dy=-.018*swing*u**1.5;
       let z=-depth-(.041*swing-.107*flare)*u*u;
       if(made&&d>=-4&&d<=15){
         const dz=p.z-Z-z;
         r=max(r,sqrt(max(0,.124**2-dz*dz))+.003);
         let h=S(.20,.105,abs(dz))*S(0,.15,depth);
         dx=mix(dx,p.x,h);dy=mix(dy,p.y,h);
       }
       r=(r+.038*flare*u*u)*(1+.013*sin(5*a+.3*j)*u)+.00125*spin;
       a+=u*(.033*sin(2*a+1)+.279*swing);
       vc[j].set(dx+r*cos(a),dy+r*sin(a),z-.0024*u*cos(4*a));
     }
     for(let j=0;j<knots;j++){
       let p=vc[j];t1.copy(vc[min(j+1,knots-1)]).sub(vc[max(0,j-1)]).normalize();
       t2.crossVectors(t1,X).normalize();t3.crossVectors(t1,t2).normalize();
       for(let k=0;k<edges;k++){
         let c=cos(k*tau/edges),s=sin(k*tau/edges);
         let x=t2.x*c+t3.x*s,y=t2.y*c+t3.y*s,z=t2.z*c+t3.z*s;
         let r=.00237;
         ropeNor.setXYZ(count,x,y,z);
         ropePos.setXYZ(count++,p.x+r*x,p.y+r*y,p.z+r*z);
       }
     }
   }
   ropeNor.needsUpdate=ropePos.needsUpdate=true;
 }
 function tap(f){
   let u=clamp((f-47)/12),v=clamp((f-59)/12),A=.093+.21*u+.66*S(59,67,f);
   let p=V(-.797,-.162,Z+.04032-.118);
   if(f<=59)p.add(V(-.175*(1-u),-.12*(1-u),-1.08*(1-u)*(1-.32*u)));
   else p.add(V(.282*S(59,70,f),-.019*S(59,60,f),-.97*v*v+.081*sin(PI*1.65*v)));
   let z=V(sin(A),.04,cos(A)).normalize(),n=V(-.455,-.894,.094);
   let y=z.clone().cross(n).normalize(),x=y.clone().cross(z).normalize();
   let q=p.clone().addScaledVector(z,-.207).addScaledVector(n,-.009),elbow=q.clone().add(V(-.107-.075*v,-.018,-.342));
   extra.palm.position.copy(q);extra.palm.quaternion.setFromRotationMatrix(mat.makeBasis(x,y,z));
   extra.palm.rotateY(.185*S(60,68,f));
   segment(extra.fore,elbow,q,.332);tippingSkin(elbow.clone().add(V(-.18,-.025,-.365)),elbow,q);
 }

 // Lens response and a light scatter of backlit sweat/dust. These run on the
 // same WebGL surface, never a second composite renderer or animated image.
 const glint={value:new T.Vector3(0,0,0)},tint={value:V(1,.77,.43)};
 const lens=part(scene,new T.PlaneGeometry(2,2),shader(`
   uniform vec3 glint,tint;
   void main(){
     vec2 p=localP.xy;
     float v=dot(p*vec2(.88,1.),p*vec2(.88,1.));
     float edge=.025+.185*pow(v,1.35);
     vec2 d=(p-glint.xy)*vec2(.5625,1.);
     float punch=glint.z*(.236*exp(-dot(d,d)*8.)+
                  .26*exp(-sq(d.x/.61)-sq(d.y/.014))+
                  .52*exp(-dot(d,d)*193.));
     float a=max(.001,edge+punch);
     gl_FragColor=vec4((vec3(.016,.039,.091)*edge+tint*punch)/a,min(1.,a));
   }`,`varying vec3 localP,worldP,N;
     void main(){localP=position;worldP=position;N=position;gl_Position=vec4(position.xy,0.,1.);}`,
   {uniforms:{...common,glint,tint},transparent:true,depthWrite:false,depthTest:false}),'Courtside lens');
 lens.frustumCulled=false;lens.renderOrder=14;
 const seeds=[],directions=[],polys=[];
 for(let j=0;j<43;j++){
   let a=tau*rand(),r=.024+.067*rand(),z=.014+.045*rand(),phase=rand(),rad=.0013+.0021*rand();
   for(let i=0;i<4;i++){
     seeds.push(i<2?-1:1,i%2?1:-1,phase);directions.push(cos(a)*r,sin(a)*r,z,rad);
   }
   let i=j*4;polys.push(i,i+2,i+1,i+1,i+2,i+3);
 }
 const dustAge={value:0},dustOrigin={value:V()};
 const dustG=new T.BufferGeometry();
 dustG.setAttribute('position',new T.Float32BufferAttribute(seeds,3));
 dustG.setAttribute('flight',new T.Float32BufferAttribute(directions,4));dustG.setIndex(polys);
 const dust=part(scene,dustG,shader(`
   uniform vec3 tint;uniform float age;
   void main(){
     float bright=sat(1.-age*.077);
     float d=length(localP.xy);
     gl_FragColor=vec4(mix(tint,vec3(1.),.54),(1.-smoothstep(.13,1.,d))*bright*.83);
   }`,`varying vec3 localP,worldP,N;
     attribute vec4 flight;uniform vec3 base;uniform float age;
     void main(){
       float k=max(.0,age-position.z*1.1);
       vec3 d=flight.xyz;
       vec3 p=base+d*(k+1.)-vec3(0.,0.,k*k*.0048);
       vec4 center=viewMatrix*vec4(p,1.);
       vec2 dir=normalize((viewMatrix*vec4(d-vec3(0.,0.,.0096*k),0.)).xy+vec2(.00001));
       float radius=flight.w*(1.-.046*k);
       center.xy+=(position.x*dir*(2.78-.134*k)+position.y*vec2(-dir.y,dir.x))*radius;
       localP=position;worldP=p;N=d;
       gl_Position=projectionMatrix*center;
     }`,{uniforms:{...common,tint,age:dustAge,base:dustOrigin},blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide}),'Backlit droplets');
 dust.frustumCulled=false;dust.renderOrder=11;
 const point=V();
 function lensCue(f){
   let start=14;
   if(!inside&&f>=43)start=43;
   if(inside&&f>=49)start=49;
   if(tip&&f>=59)start=f>=82?82:59;
   let delta=f-start;
   const release=start===14,miss=start===43,put=start===59;
   if(release)point.set(-6.73,-1.18,2.738);
   else if(miss)point.set(-.236,-.016,Z+.012);
   else if(put)point.set(-.797,-.162,Z+.04032-.118);
   else point.set(.066,-.057,Z-.258);
   tint.value.set(...(release?[.65,.85,1.]:miss?[1,.38,.15]:put?[.45,.78,1.]:[1,.793,.456]));
   dust.visible=!release&&delta>=0&&delta<12.9;
   dustAge.value=delta;dustOrigin.value.copy(point);
   camera.updateMatrixWorld();
   point.project(camera);
   let energy=delta<0?0:exp(-.56*delta)*(release?.37:put?.68:miss?.62:.83);
   glint.value.set(point.x,point.y,energy);
 }
// The ball is a continuously integrated object. We reparameterise the flight
 // by the same calibrated exposure curve as the studio mock, keeping impact
 // times invariant even when Safari drops frames or seeks backwards.
 const ringCentre=V(0,0,Z),baseline=V(-6.03,-1.18,2.738);
 const arc=[[14,0,.015],[20,.179,.047],[27,.574,.06],[33,.845,.026],[38,.95,.014],[43,1,.008]];
 const rollAxis=V(-.173,.985,0).normalize(),qx=new T.Quaternion().setFromAxisAngle(X,.717),qz=new T.Quaternion().setFromAxisAngle(up,-.53);
 function drop(t,strength=1){
   return V(.108*strength*(1-exp(-.46*t)),.015*(1-exp(-.45*t)),Z-.051*t+.00067*t*t-.002*max(t-8,0)**2);
 }
 function shot(f){
   let u=K(f,arc),p=sphere.position,spin=1.04+16.5*u+max(f-43,0)*(inside?.163:-.225);
   if(f<=43){
     p.copy(baseline);p.x-=.7*(1-K(f,[[14,0],[15,.096],[16,.136],[17,.333],[18,.765],[19,1]]));
     let k=inside?0:S(18,19,f);p.lerp(V(-.301*k,-.018*k,Z+.112*k),u);
     p.z+=6.91*u*(1-u);
   }else{
     let t=f-43;
     if(inside)p.copy(drop(t));
     else if(out||t<=16)p.set(-.301-.031*t,-.018-.009*t,Z+.112+.060*t-.00403*t*t);
     else if(t<=33){
       const z=(t-16)/17;
       p.set(-.797*(1-z),-.162*(1-z),Z+.04032*(1-z)+1.432*z*(1-z));
     }else p.copy(drop(t-33,.91));
   }
   sphere.quaternion.setFromAxisAngle(rollAxis,-spin).multiply(qx).multiply(qz);
 }
 function track(f){
   let p=sphere.position;
   let lead=V(K(f,[[18,.127],[26,.024],[32,.052],[38,.116]]),-.012,K(f,[[18,.035],[22,-.078],[28,-.223],[33,-.268],[40,-.131]]));
   let g=S(32,43,f),preset=V(inside?-.10:-.185,0,Z+.028);
   if(inside){preset.z-=.368*S(43,65,f);preset.x+=.11*S(43,63,f)}
   else if(out){preset.x-=.29*S(43,64,f);preset.z+=.088*S(43,51,f)-.35*S(54,68,f)}
   else{
     let t=S(43,58,f)-S(60,77,f);
     preset.x-=.24*t;preset.z+=.052*S(43,51,f)-.174*S(51,59,f)+.245*S(59,69,f)-.412*S(70,95,f);
   }
   let target=p.clone().add(lead).lerp(preset,g);
   let az=K(f,[[16,-19],[25,-4],[34,16],[43,24],[68,37],[100,41]])*PI/180;
   let dist=K(f,[[16,1.48],[25,1.46],[35,2.17],[43,2.37],[68,2.03],[100,1.97]]);
   let elev=K(f,[[16,-.67],[26,-.48],[33,-.18],[42,.42],[65,.51],[100,.36]]);
   if(tip){
     dist+=.71*(S(44,57,f)-S(64,81,f));elev-=.53*(S(43,57,f)-S(65,81,f));
   }else if(out)dist+=.17*S(44,58,f);
   camera.position.copy(target).add(V(-sin(az)*dist,-cos(az)*dist,elev));
   let tilt=K(f,[[16,-14],[24,-8],[34,5],[43,2],[65,-3],[84,1],[100,-2]]);
   if(!inside&&f>=43){
     let j=exp(-.32*(f-43))*sin((f-43)*1.58);
     tilt+=1.13*j;target.z+=.018*j;
   }
   camera.up.copy(up);camera.lookAt(target);camera.rotateZ(tilt*PI/180);
   camera.fov=2*Math.atan(18/(54+S(36,52,f)))*180/PI;camera.updateProjectionMatrix();
 }
 return function draw(seconds){
   let f=max(0,min(tip?100:68,seconds*30));
   // At f18 the lens and sphere are already on the pursuit trajectory.
   fUniform.value=f;
   actor.visible=f<17.75&&!real07;
   if(real07)real07.visible(f<17.75);
   tapper.visible=tip&&f>=47&&f<71;
   court.visible=true;hoop.visible=f>=17.75;
   if(f<18)pose(f);else {shot(f);track(f)}
   if(hoop.visible)nylon(f);
   if(tapper.visible)tap(f);
   lensCue(f);
   // Light briefly catches the board and ball at each authored cue.
   function pulse(frame){let t=f-frame;return t<0?0:exp(-.39*t)}
   cue.value=inside?pulse(49):max(.46*pulse(43),tip?max(.37*pulse(59),pulse(82)):0);
 };
}
root.HLReachRefresh??={};
root.HLReachRefresh.corner={keys,durations,assets(key){return []},build};
})(window);

;
/* Optional live reach modules. Keep the shipping WebGL renderer and legacy clips. */
((root)=>{
  'use strict';
  const core=root.HoopThree, legacy=root.HLReach, extras=root.HLReachRefresh||{};
  if(!core||typeof legacy!=='function')throw Error('Load the existing HoopThree pack first');
  const active=Object.create(null), legacyAssets=key=>legacy.assets?.(key)||[];
  for(const [kind,m] of Object.entries(extras)){
    if(!m||typeof m.build!=='function'||!Array.isArray(m.keys))throw Error('Invalid live module '+kind);
    for(const key of m.keys){
      if(active[key]||key.split('-')[0]!==kind||!core.table[key]?.src.startsWith('media/reach/'))throw Error('Invalid or duplicate live key '+key);
      const d=m.durations?.[key];
      if(d!==undefined){
        if(!Number.isFinite(d)||d<=0||d>8)throw Error('Invalid duration '+key);
        core.table[key]={...core.table[key],duration:d};
      }
      active[key]=m;
    }
  }
  const reach=(ctx)=>{
    const m=active[ctx.key];
    return !m?legacy(ctx):m.build({...ctx,helpers:{...ctx.helpers,legacyBuild:legacy,legacyAssets}});
  };
  reach.assets=key=>{
    const m=active[key];if(!m)return legacyAssets(key);
    const inputs=m.assets?.(key,legacyAssets)??[];
    if(!Array.isArray(inputs)||inputs.some(x=>typeof x!=='string'||x.includes('..')||!x.match(/^(?:pack:)?[A-Za-z0-9_/-]+\.(webp|png|jpg|jpeg)$/i)))throw Error('Invalid live assets '+key);
    return [...new Set(inputs)];
  };
  root.HLReach=reach;
  root.HLReachRefreshKeys=Object.freeze(Object.keys(active));
})(window);