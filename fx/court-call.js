/* Animated scoreboard lettering shared by the reels, the FX layer and the lab. */
(() => {
  'use strict';
  // 24 x 44 condensed athletic capitals. Outlines keep the lockup stable offline.
  const glyph = {
    O:'M5 0H19L24 5V39L19 44H5L0 39V5ZM9 8V36H15V8Z',
    N:'M0 44V0H8L16 23V0H24V44H16L8 21V44Z',
    E:'M0 0H23V8H9V18H21V26H9V36H23V44H0Z',
    M:'M0 44V0H8L14 19L20 0H28V44H20V21L15 36H13L8 21V44Z',
    R:'M0 44V0H19L24 5V22L20 26L25 44H16L12 27H9V44ZM9 8V19H15V8Z',
    C:'M5 0H19L24 5V16H15V8H9V36H15V28H24V39L19 44H5L0 39V5Z',
    L:'M0 0H9V36H22V44H0Z',
    U:'M0 0H9V36H15V0H24V39L19 44H5L0 39Z',
    T:'M0 0H25V8H17V44H8V8H0Z',
    H:'M0 0H9V18H15V0H24V44H15V26H9V44H0Z',
    I:'M0 0H9V44H0Z',
    '2':'M0 5L5 0H19L24 5V19L9 32V36H24V44H0V28L15 15V8H9V14H0Z',
    '3':'M0 5L5 0H19L24 5V18L20 22L24 26V39L19 44H5L0 39V30H9V36H15V26H7V18H15V8H9V14H0Z',
    '×':'M0 16L5 11L11 17L17 11L22 16L16 22L22 28L17 33L11 27L5 33L0 28L6 22Z'
  };
  const style = document.createElement('style');
  style.textContent = `
  .courtCall{position:absolute;left:50%;width:min(91vw,54vh,460px);transform:translate(-50%,-50%) rotate(-4deg);pointer-events:none;color:#fff;isolation:isolate}
  .courtCall::before{content:"";position:absolute;inset:-28% -30%;background:radial-gradient(ellipse,#050913fa 15%,#050913e8 41%,transparent 72%);z-index:-1}
  .courtCall svg{display:block;width:100%;height:auto;overflow:visible;filter:drop-shadow(0 3px 0 #060b16)}
  .courtCall .cc-line{height:3px;background:var(--cc);transform-origin:left}
  .courtCall .cc-note{display:flex;align-items:center;justify-content:center;gap:.65em;margin-top:2%;font:900 clamp(12px,min(4.3vw,2.55vh),21px)/1.3 "Noto Sans JP",sans-serif;letter-spacing:.1em;text-shadow:0 2px 4px #000}
  .courtCall .cc-note:before,.courtCall .cc-note:after{content:"";width:1.7em;height:.48em;transform:skewX(-20deg);background:repeating-linear-gradient(90deg,var(--cc) 0 22%,transparent 22% 35%)}
  .courtCall.cc-rain .cc-line{background:linear-gradient(90deg,#ff4545,#fb3,#fff483,#38eaad,#5acaff,#b88aff)}
  `;
  document.head.append(style);
  window.courtCall = (host,{count=0,rc=1,ability='',y=0,opposite,reduce=false,tl,ms=900}) => {
    const clutch = !count;
    const title = clutch ? 'CLUTCH TIME' : count===1 ? 'ONE MORE' : 'ONE MORE ×'+count;
    const ink = clutch ? ['#66b6ff','#66b6ff','#53efab','#ff5850','#ffcf51','#fff'][rc] : count===1?'#ff962d':'#ff5145';
    const el = document.createElement('div');
    el.className='courtCall'+(clutch && rc===5?' cc-rain':'');
    el.style.setProperty('--cc',ink);
    // Place the call on the opposite side of the last moving tile.
    if (opposite) {
      el.style.top = opposite.y+'px';
      el.style.maxWidth = opposite.h*2.55+'px';
    } else {
      el.style.top = clutch ? (y<innerHeight*.5?'68%':'31%') : '44%';
    }
    let x=0, accent=false, paths='';
    for(const ch of title){
      if(ch===' '){x+=10;accent=clutch;continue}
      if(ch==='×')accent=true;
      paths+='<path transform="translate('+x+' 0)" fill="'+(accent?ink:'#fff')+'" d="'+glyph[ch]+'"/>';
      x+=({M:28,I:9,L:22,'×':22}[ch]||24)+3;
    }
    el.innerHTML='<svg viewBox="0 0 '+(x+7)+' 54" aria-hidden="true"><g transform="translate(9 5) skewX(-11)" fill-rule="evenodd">'+paths+'</g></svg><div class="cc-line"></div><div class="cc-note"></div>';
    const [letters,line,note]=el.children;
    note.textContent=clutch ? (ability ? ability+' リーチ':'リーチ') : count===1?'もう一回転':'さらにもう一回転';
    host.append(el);
    if(tl){
      tl.from(letters,{opacity:0,xPercent:reduce?0:-16,duration:.18,ease:'power3.out'},.08)
        .from(line,{opacity:0,scaleX:reduce?1:0,duration:.22},.03)
        .from(note,{opacity:0,y:reduce?0:8,duration:.16},.18)
        .to(el,{opacity:0,duration:.16},ms/1000-.16);
    }else if(el.animate){
      const intro={duration:180,easing:'cubic-bezier(.15,.8,.25,1)',fill:'backwards'};
      letters.animate([{opacity:0,transform:reduce?'none':'translateX(-18%)'},{opacity:1,transform:'none'}],intro);
      line.animate([{opacity:0,transform:reduce?'none':'scaleX(0)'},{opacity:1,transform:'none'}],intro);
      note.animate([{opacity:0},{opacity:1}],{...intro,delay:85});
      el.animate([{opacity:1},{opacity:0}],{duration:140,delay:ms-140,fill:'forwards'});
    }
    return el;
  };
})();
