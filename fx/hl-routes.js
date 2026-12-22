window.HOOPRoutes=function(FX){
 if(Object.hasOwn(FX,'__routes')||!window.Encore||!window.Spotlight)return;
 const titles={'UBA優勝':'uba','全米大会':'qualify','州大会':'state_champ','全米ベスト4':'four','UBAファイナル':'ubaFinal',
  /* v1.6.21 (owner: use every material): the match titles after a win, and the tournament rounds */
  'WIN':'win','ボス撃破':'boss','全ボス制覇':'clear','準決勝進出':'semi','決勝進出':'final','優勝':'champ','3位':'third'};
 const direct=['goat','legend','freeze','gekiatsu','allspin']; /* v1.6.14: allspin (全開花確定) too */

 const routes=[...direct,...Object.values(titles),'superstar','allstar'];
 /* the pictures load when __routes is first read; the matches' and the card's own ones are loaded by index.html (FX_ENC) */
 let all=null;Object.defineProperty(FX,'__routes',{get:()=>all=all||(FX.pics?.('old',{}),plate.src='img/spotlight/career.webp',plate.decode().then(()=>{plateOk=true},()=>{}),Promise.all([Spotlight.load('mvp','img/spotlight/'),...routes.map(k=>Encore.load(k,'img/encore/'))]))});
 /* v1.6.15 (owner's request: STEP climbs in order as before): STEP keeps the old climb of fx/scenes2.js (the chevrons lit one by
    one from the bottom, each STEP word slammed in while the one before flies up, the rising tones and shakes) over Codex's STEP
    picture as its background. Only the picture is drawn (img/spotlight/career.webp, top right), not Spotlight's own chevrons or medal. */
 const plate=new Image();let plateOk=false;plate.decoding='async';
 function stepPlate(sc){
  if(!plateOk||!FX.layer)return null;
  const c=document.createElement('canvas'),g=c.getContext('2d'),h=plate.width/2,side=765,top=83;c.width=540;c.height=960;c.className='stepplate';
  c.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;opacity:0';
  g.fillStyle='#070a16';g.fillRect(0,0,540,960);g.drawImage(plate,h+2,2,h-4,h-4,270-side/2,top,side,side);
  const f=g.createLinearGradient(0,top,0,top+side);['#050816','#06091208','#04071900','#04072100','#05081844','#060919ed','#060814'].forEach((x,i,a)=>f.addColorStop(i/(a.length-1),x));g.fillStyle=f;g.fillRect(0,0,540,960);
  FX.layer.insertBefore(c,FX.layer.firstChild);sc.tl.to(c,{opacity:1,duration:.2},0);
  const d0=sc.destroy.bind(sc);sc.destroy=()=>{c.remove();d0()};return c}
 for(const name of [...direct,'title','blue','red','step']){
  const def=FX.scenes[name];if(!def)continue;
  const original=def.build;
  def.build=function(sc,p={}){
   let k=direct.includes(name)?name:name==='title'?titles[p.text]:name==='blue'&&p.logo==='allstar'?'allstar':name==='red'&&p.logo==='superstar'?'superstar':null;
   if(name==='title'&&p.text!=='UBA優勝'&&Object.hasOwn(Spotlight.titleKeys,p.text)&&Spotlight.attach(sc,Spotlight.titleKeys[p.text],{sub:p.sub}))return;
   if(name==='step'){const c=stepPlate(sc),r=original.call(this,sc,c?{...p,plate:1}:p);if(c)sc.tl.to(c,{opacity:0,duration:.2},'out');return r}
   if(typeof k==='string'&&Encore.attach(sc,k,{title:name==='title'?p.text:undefined,sub:name==='title'&&String(p.sub).replace(/\s/g,'')===p.text?'':p.sub}))return;
   return original.call(this,sc,p)
  }
 }
};


