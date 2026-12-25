/* Load after spotlight.js. In a scene builder: if(Spotlight.attach(sc,k,p))return; */
(function(S){
 S.titleKeys=Object.freeze({'全米制覇':'national','UBA優勝':'uba','新人王':'rookie','MVP':'mvp','ファイナルMVP':'finals','限界突破':'limit'});
 S.attach=function(sc,k,p={}){
  if(!Object.hasOwn(S.scenes,k)||!S.ready(k))return false;
  if(k==='height'&&!(Number.isFinite(p.inc)&&p.inc>0))return false;
  if(k==='draft'&&!(Number.isInteger(p.pick)&&p.pick>=1&&p.pick<=60))return false;
  const c=document.createElement('canvas'),{key,duration}=S.timing(k,p),clock={t:0};
  c.className='hlc';c.width=864;c.height=1536;
  c.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;background:'+(window.HLBackdrop?'transparent':'#050611');
  const bd=window.HLBackdrop?.(sc.dom,c); /* v1.6.22: the bars of an iPad or iPhone screen show this picture blurred */
  const quiet=window.FX?.opts?.calm||window.FX?.opts?.flashSafe||p.still; /* v1.6.20: the game's own settings, not the device's reduce motion */
  const label=k==='draft'?'全体'+p.pick+'位指名':S.scenes[k][1],word=k!=='height'&&!!window.HLWords?.has(label),mode=word?'bg':'full'; /* v3.4.0: the word is a picture laid over the scene */
  const paint=()=>{S.draw(c,k,clock.t,p,mode);bd?.()};
  if(quiet){S.draw(c,k,Math.min(duration-.01,key+.97),{...p,still:true},mode);bd?.(true)}
  else paint();
  sc.dom.appendChild(c);
  if(word){const b=HLWords.stage(sc.dom,{text:label,name:p.name,team:p.team,sub:p.sub,stats:p.stats});if(quiet)b.hit(true);else{sc.tl.set(b,{opacity:1},key);sc.at(key,()=>b.hit())}}
  sc.key(quiet?0:key);
  for(const [t,name,o] of S.cues(k,p)){if(quiet&&(name==='riser'||name==='silence'||name==='heart'))continue;sc.sfx(quiet?Math.max(0,t-key):t,name,o||{})} /* v1.6.20: a still keeps the sound */
  sc.tl.to(clock,{t:duration,duration:quiet?Math.min(1.65,duration):duration,ease:'none',onUpdate:quiet?undefined:paint},0);
  return true
 }
})(globalThis.Spotlight)
