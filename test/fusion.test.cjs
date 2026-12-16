const {test}=require("node:test");
const assert=require("node:assert/strict");
const {bench,plan,commit}=require("../fx/hl-fusion.js");
const names={first:["リク","アイザイア","ジャクソン","ノア"],last:["フロスト","グラント","リード"],faces:141};
const stats=["fin","sht","hdl","pas","def","reb","ath","iq"];
const player=(id,skill="sht",pos="SG",base=65)=>({id,name:"選手 "+id,pos,h:190,face:id==="b"?1:2,title:"UBA PLAYER",ovr:Math.round((7*base+95)/8),st:Object.fromEntries(stats.map(k=>[k,k===skill?95:base])),path:["高校"],tour:[{tier:1}],awards:["新人王"],rank:10,type:"晩成",talent:4});
const team=()=>{
 const s=player("s"),a=player("a","sht"),b=player("b","def","SF"),c=player("c");
 return {name:"テスト",lives:6,best:92,bt:5,rec:{w:12},inv:{s:1},eq:{s:3},nkc:{x:1},coll:[s,a,b,c],slots:{SG:s},other:42};
};
const mem=t=>({raw:JSON.stringify(t),writes:0,getItem(){return this.raw},setItem(k,v){this.writes++;this.raw=v}});
test("two donors become a new player with two distinct inherited traits; preview is order-independent",()=>{
 const t=team(),raw=JSON.stringify(t);
 const p=plan(t,["a","b"],names),q=plan(t,["b","a"],names);
 assert.deepEqual(q,p);
 assert.equal(JSON.stringify(t),raw);
 assert.equal(p.title,"FUSION");
 assert(!t.coll.some(c=>c.id===p.id||c.name===p.name||c.face===p.face));
 assert.deepEqual(p.fusion.parents.map(x=>x.name),["選手 a","選手 b"]);
 assert.equal(p.st.sht,95);assert.equal(p.st.def,95);
 assert.equal(p.ovr,Math.round(Object.values(p.st).reduce((a,b)=>a+b,0)/8));
 assert(!p.rank&&!p.nk&&!p.nb&&!p.lr);
 assert.deepEqual(p.awards,[]);assert.deepEqual(p.tour,[]);
 assert(p.path.some(v=>v.includes("選手 a"))&&p.path.some(v=>v.includes("選手 b")));
});
test("only distinct, unambiguous, playable, unequipped bench cards may be used",()=>{
 const t=team();assert.deepEqual(bench(t).map(x=>x.id),["a","b","c"]);
 for(const ids of [["s","a"],["a","a"],["a","x"],["b"],["a","b","c"]])assert.throws(()=>plan(t,ids,names));
 t.coll.push({...t.coll[1]});assert.throws(()=>plan(t,["a","b"],names));
 t.coll[2].demo=true;t.eq.c=1;assert.equal(bench(t).length,0);
});
test("legacy cards without IDs can be fused if their fallback identifiers are unique",()=>{
 const t=team();delete t.coll[1].id;delete t.coll[2].id;
 const p=plan(t,t.coll.slice(1,3).map(c=>c.name+"|"+c.pos+"|"+c.ovr),names);
 assert.equal(p.fusion.parents.length,2);
});
test("one write consumes precisely two cards; no changes to starters, badges, careers or other data",()=>{
 const t=team(),storage=mem(t),expected=storage.raw;
 const out=commit(storage,"TK",expected,t,["a","b"],names);
 const saved=JSON.parse(storage.raw);
 assert.equal(storage.writes,1);
 assert.deepEqual(saved.coll,[out.card,t.coll[0],t.coll[3]]);
 assert.deepEqual({...saved,coll:t.coll},t);
 assert.deepEqual(t,JSON.parse(expected));
 assert.throws(()=>commit(storage,"TK",expected,t,["a","b"],names));
 assert.equal(storage.writes,1);
});
test("stale saves, invalid inputs and failed writes never change the original roster",()=>{
 const t=team(),storage=mem(t),expected=storage.raw;
 t.slots.SF=t.coll[2];
 assert.throws(()=>commit(storage,"TK",expected,t,["a","b"],names));delete t.slots.SF;
 assert.throws(()=>commit(storage,"TK",expected,t,["s","a"],names));
 storage.raw=expected+" ";assert.throws(()=>commit(storage,"TK",expected,t,["a","b"],names));assert.equal(storage.writes,0);
 storage.raw=expected;storage.setItem=()=>{throw Error("QuotaExceededError")};
 assert.throws(()=>commit(storage,"TK",expected,t,["a","b"],names));
 assert.equal(storage.raw,expected);assert.equal(JSON.stringify(t),expected);
});
test("hundreds of repeated and mixed combinations stay in range and never compound a free rank boost",()=>{
 for(let i=0;i<1000;i++){
  const a=player("a"+i,stats[i%8],"PG",i%100),b=player("b"+i,stats[(i+3)%8],"C",99-i%100);
  const t={coll:[a,b],eq:{},slots:{}};
  const c=plan(t,[a.id,b.id],names);
  assert(Object.values(c.st).every(v=>Number.isInteger(v)&&v>=0&&v<=99));
  assert(c.ovr<=Math.round((a.ovr+b.ovr)/2)+4&&c.ovr<=99);
  assert.equal(c.ovr,Math.round(Object.values(c.st).reduce((a,b)=>a+b,0)/8));
  assert.equal(new Set(c.fusion.parents.map(x=>x.skill)).size,2);
  for(const x of c.fusion.parents)assert.equal(c.st[x.skill],x.value);
 }
 let a=player("root","sht","PG",66),b=player("root2","def","C",66);
 const cap=a.ovr+4;
 for(let i=0;i<50;i++){
  const c=plan({coll:[a,b],eq:{},slots:{}},[a.id,b.id],names);
  assert(c.ovr<=cap);assert(JSON.stringify(c).length<1600);
  a=c;b=player("p"+i,"def","C",66);
 }
});
test("the same two players pass on a given name and a surname without rerolling the card",()=>{
 const t=team();t.coll[1].name="マーカス・リード";t.coll[2].name="レオン・カーター";
 const p=plan(t,["a","b"],names);
 assert.equal(p.name,"マーカス・カーター");
 assert.deepEqual(plan(t,["b","a"],names),p);
 // Exact pre-change seed, including random draws after the old name picker.
 assert.deepEqual([p.id,p.face,p.h,p.pos,p.ovr],["f1-1qetylf-10na264",137,191,"SF",73]);
 assert.deepEqual(p.st,{sht:95,def:95,fin:64,hdl:64,pas:66,reb:67,ath:67,iq:66});
});
test("namesakes, mononyms and custom names still give a distinct, stable name",()=>{
 for(const [left,right,expected] of [
  ["マーカス・リード","レオン・リード","マーカス・レオン"],
  ["マーカス・リード","マーカス・カーター","リード・カーター"],
  ["エース","レオン・カーター","エース・カーター"],
  ["マーカス・リード","ライト","マーカス・ライト"],
  ["アイス","エース","アイス・エース"],
  ["  Mark  Reed  ","Leon　Carter","Mark・Carter"],
  ["ノア・リード","ノア・リード","ノア・リード Jr."],
  ["レン","レン","レン Jr."],
  ["・","・"],["パーカー・Jr.","パーカー・Jr."],
  ["A".repeat(16),"B".repeat(16)]
 ]){
  const t=team();t.coll[1].name=left;t.coll[2].name=right;
  const c=plan(t,["a","b"],names);
  assert.equal(c.name,plan(t,["b","a"],names).name);
  assert(![left,right].includes(c.name)&&c.name.trim()&&[...c.name].length<=16,c.name);
  if(expected)assert.equal(c.name,expected);
 }
});
test("an older fused starter is never renamed or rewritten by a new fusion",()=>{
 const t=team();const old=Object.assign(t.coll[0],{title:"FUSION",name:"アイザイア・コールマン",fusion:{generation:2,natural:80},ovr:84});
 const storage=mem(t),snapshot=JSON.parse(storage.raw);
 commit(storage,"TK",storage.raw,t,["a","b"],names);
 const saved=JSON.parse(storage.raw);
 assert.deepEqual(saved.slots.SG,snapshot.slots.SG);
 assert.deepEqual(saved.coll.find(c=>c.id===old.id),snapshot.coll[0]);
});
