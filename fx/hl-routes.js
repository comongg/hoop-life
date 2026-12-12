window.HOOPRoutes=function(FX){
 if(FX.__routes||!window.Encore||!window.Spotlight)return;
 const titles={'UBA優勝':'uba','全米大会':'qualify','州大会':'state_champ','全米ベスト4':'four','UBAファイナル':'ubaFinal'};
 const direct=['goat','legend','freeze','gekiatsu','allspin']; /* v1.6.14: allspin (全開花確定) too */

 const routes=[...direct,...Object.values(titles),'superstar','allstar'];
 FX.__routes=Promise.all([Spotlight.load('mvp','img/spotlight/'),...routes.map(k=>Encore.load(k,'img/encore/'))]);
 for(const name of [...direct,'title','blue','red','step']){
  const def=FX.scenes[name];if(!def)continue;
  const original=def.build;
  def.build=function(sc,p={}){
   let k=direct.includes(name)?name:name==='title'?titles[p.text]:name==='blue'&&p.logo==='allstar'?'allstar':name==='red'&&p.logo==='superstar'?'superstar':null;
   if(name==='title'&&p.text!=='UBA優勝'&&Object.hasOwn(Spotlight.titleKeys,p.text)&&Spotlight.attach(sc,Spotlight.titleKeys[p.text],{sub:p.sub}))return;
   if(name==='step'&&Spotlight.attach(sc,'step',{n:p.n}))return;
   if(typeof k==='string'&&Encore.attach(sc,k,{title:name==='title'?p.text:undefined,sub:name==='title'&&String(p.sub).replace(/\s/g,'')===p.text?'':p.sub}))return;
   return original.call(this,sc,p)
  }
 }
};


