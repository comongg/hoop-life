// Load as a normal script. Pass existing csReach's at(seconds), SFX and shake.
(function(root){
'use strict';
const CS={def:['block',.76,'ブロックリーチ'],pas:['assist',1.17,'アリウープリーチ'],reb:['rebound',1.27,'押し込みリーチ'],hdl:['cross',1.63,'クロスオーバーリーチ'],iq:['read',.87,'パスカットリーチ']};
const events={block:[],assist:[[.74,'catch']],rebound:[[.40,'rim'],[.94,'catch']],cross:[[.23,'bounce'],[.665,'bounce'],[.87,'whoosh']],read:[[.21,'whoosh']]};
function cues(nm,hit,e){
 const defense=nm==='block'||nm==='read';
 const seq=events[nm].slice();
 if(e==='in')seq.push([hit,defense?'stop':'score']);
 else{
  if(!defense)seq.push([hit,'rim']);
  else seq.push([hit,'whoosh']);
  if(e==='tip')seq.push([hit+.45,'hint'],[hit+1.08,defense?'stop':'score']);
  else{if(nm==='block')seq.push([hit+.30,'swish']);if(nm==='read')seq.push([hit+.45,'catch']);seq.push([hit+.55,'low'])}
 }
 return seq
}
async function play(nm,hit,e,at,sfx,shake,skip){
 for(const [t,key] of cues(nm,hit,e)){
   await at(t);if(skip())return;
   switch(key){
    case 'bounce':case 'catch':sfx.kick();break;
    case 'stop':sfx.hit();shake();break;
    case 'score':sfx.swish();if(nm!=='cross'){sfx.kick();shake()}break;
    case 'rim':sfx.rim();shake();break;
    default:sfx[key]();
   }
 }
 if(!skip()&&e!=='out')await at(hit+(e==='tip'?1.38:.35))
}
root.ReachFive={CS,cues,play};
})(globalThis);
