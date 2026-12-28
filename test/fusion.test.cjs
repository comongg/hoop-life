const {test}=require("node:test");
const assert=require("node:assert/strict");
const {bench,plan,commit,reach,odds,factors,blend,TITLE_IDS}=require("../fx/hl-fusion.js");
const names={faces:141};
const stats=["fin","sht","hdl","pas","def","reb","ath","iq"];
const avg=st=>Math.round(Object.values(st).reduce((a,b)=>a+b,0)/8);
const player=(id,skill="sht",pos="SG",base=65,title="UBA PLAYER")=>({id,name:"選手 "+id,pos,h:190,face:{a:1,b:2,c:3,d:4}[id]||5,title,ovr:Math.round((7*base+95)/8),st:Object.fromEntries(stats.map(k=>[k,k===skill?95:base])),path:["高校"],tour:[{tier:1}],awards:["新人王"],rank:40,nk:["x"],nb:0,lr:{g:1}});
const plain=(id,ovr,title="COLLEGE PLAYER",pos="SG")=>({id,name:"選手 "+id+"・"+id,pos,h:190,face:1+id.length%140,title,ovr,st:Object.fromEntries(stats.map((k,i)=>[k,Math.max(0,Math.min(99,ovr+(i===2?6:i===5?-6:0)))]))});
const team=()=>{
 const s=player("s"),a=player("a","sht","SG",70),b=player("b","def","SF",66),c=player("c","reb","C",60),d=player("d");
 return {name:"テスト",lives:6,best:92,bt:5,rec:{w:12},inv:{s:1},eq:{s:3},nkc:{x:1},coll:[s,a,b,c,d],slots:{SG:s},other:42};
};
const mem=t=>({raw:JSON.stringify(t),writes:0,getItem(){return this.raw},setItem(k,v){this.writes++;this.raw=v}});
const fuse=cards=>plan({coll:cards,eq:{},slots:{}},cards.map(c=>c.id),names);

test("three donors become a new player that keeps each one's best skill; preview is order-independent",()=>{
 const t=team(),raw=JSON.stringify(t);
 const p=plan(t,["a","b","c"],names),q=plan(t,["c","a","b"],names);
 assert.deepEqual(q,p);
 assert.equal(JSON.stringify(t),raw);
 assert.equal(p.title,"FUSION");
 assert(!t.coll.some(c=>c.id===p.id||c.name===p.name||c.face===p.face));
 assert.deepEqual(p.fusion.parents.map(x=>x.name),["選手 a","選手 b","選手 c"]);
 assert.equal(new Set(p.fusion.parents.map(x=>x.skill)).size,3);
 for(const x of p.fusion.parents)assert(p.st[x.skill]>=x.value);
 assert(p.st.sht>=95&&p.st.def>=95&&p.st.reb>=95);
 assert.equal(p.ovr,avg(p.st));
 assert(p.ovr>=t.coll[1].ovr);
 // v1.6.42: no career title, rank, bonus or life record is carried over; only the fusion titles (x..) are given
 assert(!p.rank&&!p.nb&&!p.lr);
 assert(p.nks.length&&p.nks.every(k=>/^x0[1-8]$/.test(k))&&p.nk===p.nks[0]);
 assert.deepEqual(p.awards,[]);assert.deepEqual(p.tour,[]);
 assert(["選手 a","選手 b","選手 c"].every(n=>p.path.some(v=>v.includes(n))));
 assert.equal(p.fusion.pro,true);
});
test("only three distinct, unambiguous, playable, unequipped bench cards may be used",()=>{
 const t=team();assert.deepEqual(bench(t).map(x=>x.id),["a","b","c","d"]);
 for(const ids of [["s","a","b"],["a","a","b"],["a","b","x"],["a","b"],["a","b","c","d"]])assert.throws(()=>plan(t,ids,names));
 t.coll.push({...t.coll[1]});assert.throws(()=>plan(t,["a","b","c"],names));
 t.coll[2].demo=true;t.eq.c=1;assert.deepEqual(bench(t).map(x=>x.id),["d"]);
});
test("legacy cards without IDs can be fused if their fallback identifiers are unique",()=>{
 const t=team();for(const c of t.coll.slice(1,4))delete c.id;
 const p=plan(t,t.coll.slice(1,4).map(c=>c.name+"|"+c.pos+"|"+c.ovr),names);
 assert.equal(p.fusion.parents.length,3);
});
test("one write consumes precisely three cards; no changes to starters, badges, careers or other data",()=>{
 const t=team(),storage=mem(t),expected=storage.raw;
 const out=commit(storage,"TK",expected,t,["a","b","c"],names);
 const saved=JSON.parse(storage.raw);
 assert.equal(storage.writes,1);
 assert.deepEqual(saved.coll,[out.card,t.coll[0],t.coll[4]]);
 // v1.6.42: the fusion titles are counted in the same write; nothing else changes
 const nkc={...t.nkc};for(const k of out.card.nks)nkc[k]=(nkc[k]||0)+1;
 assert.deepEqual(saved.nkc,nkc);assert.deepEqual(out.nkc,nkc);assert(out.card.nks.includes("x01"));
 assert.deepEqual({...saved,coll:t.coll,nkc:t.nkc},t);
 assert.deepEqual(t,JSON.parse(expected));
 assert.throws(()=>commit(storage,"TK",expected,t,["a","b","c"],names));
 assert.equal(storage.writes,1);
});
test("stale saves, invalid inputs and failed writes never change the original roster",()=>{
 const t=team(),storage=mem(t),expected=storage.raw;
 t.slots.SF=t.coll[2];
 assert.throws(()=>commit(storage,"TK",expected,t,["a","b","c"],names));delete t.slots.SF;
 assert.throws(()=>commit(storage,"TK",expected,t,["s","a","b"],names));
 storage.raw=expected+" ";assert.throws(()=>commit(storage,"TK",expected,t,["a","b","c"],names));assert.equal(storage.writes,0);
 storage.raw=expected;storage.setItem=()=>{throw Error("QuotaExceededError")};
 assert.throws(()=>commit(storage,"TK",expected,t,["a","b","c"],names));
 assert.equal(storage.raw,expected);assert.equal(JSON.stringify(t),expected);
});
test("caps: no UBA player stays at 70, one UBA player stops at 80 until the base is past 80, two go beyond; never below the strongest",()=>{
 for(let i=0;i<1500;i++){
  const o=k=>20+((i*37+k*53)%80);
  const tt=[["COLLEGE PLAYER","HIGH SCHOOL PLAYER","YOUTH PLAYER"],["UBA PLAYER","COLLEGE PLAYER","SEMI-PRO"],["UBA STARTER","ALL-STAR","COLLEGE PLAYER"]][i%3];
  const cards=[plain("x"+i,o(1),tt[0]),plain("y"+i,o(2),tt[1]),plain("z"+i,o(3),tt[2])];
  const c=fuse(cards),top=Math.max(...cards.map(x=>x.ovr)),pros=i%3;
  assert(Object.values(c.st).every(v=>Number.isInteger(v)&&v>=0&&v<=999));
  assert.equal(c.ovr,avg(c.st));
  assert(c.ovr>=top,`${c.ovr} < ${top}`);
  if(pros===0)assert(c.ovr<=Math.max(70,top));
  if(pros===1&&top<=80)assert(c.ovr<=80);
  assert.equal(c.fusion.pro,pros>0);
  assert(JSON.stringify(c).length<1800);
 }
 assert(fuse([plain("p",80,"UBA STARTER"),plain("q",80,"UBA STARTER"),plain("r",80,"UBA STARTER")]).ovr>80);
 assert.equal(fuse([plain("p1",80,"UBA PLAYER"),plain("q1",80),plain("r1",80)]).ovr,80);
 assert(fuse([plain("p2",85,"ALL-STAR"),plain("q2",83),plain("r2",83)]).ovr>85);
});
test("stacking grows step by step, at most 3 a time; weak donors add little and strong donors end up far stronger",()=>{
 const gain=cards=>{const r=reach(cards);return r.raw-r.base};
 const uba76=plain("u76",76,"UBA PLAYER"),hs=i=>plain("h"+i,41,"HIGH SCHOOL PLAYER"),col=i=>plain("c"+i,58);
 assert(gain([uba76,hs(1),hs(2)])<.3,"two high school donors add under 0.3 to a UBA 76");
 const g=gain([uba76,col(1),col(2)]);assert(g>1&&g<3,"two college donors add 1 to 3: "+g);
 assert.equal(gain([plain("t85",85,"ALL-STAR"),plain("y1",21,"YOUTH PLAYER"),plain("y2",21,"YOUTH PLAYER")]),0,"donors 45 or more below the base add nothing");
 const gu=gain([plain("t85b",85,"ALL-STAR"),plain("v1",80,"UBA STARTER"),plain("v2",80,"UBA STARTER")]);assert(gu>.8&&gu<3,"UBA donors keep an 85 climbing: "+gu);
 assert.equal(gain([plain("a",60),plain("b",60),plain("c",60)]),3,"one fusion adds at most 3");
 let weak=uba76,strong=plain("s76",76,"UBA PLAYER");
 for(let i=0;i<14;i++){
  const bw=weak.ovr;weak=fuse([weak,plain("wa"+i,41,"HIGH SCHOOL PLAYER"),plain("wb"+i,41,"HIGH SCHOOL PLAYER")]);assert(weak.ovr>=bw&&weak.ovr-bw<=3);
  const bs=strong.ovr;strong=fuse([strong,plain("sa"+i,58),plain("sb"+i,58)]);assert(strong.ovr>=bs&&strong.ovr-bs<=3);
 }
 assert.equal(strong.ovr,80);assert(weak.ovr<=strong.ovr);
 let c=plain("c0",58);const seen=[c.ovr];
 for(let i=0;i<6;i++){c=fuse([c,plain("ca"+i,58),plain("cb"+i,58)]);seen.push(c.ovr)}
 assert.deepEqual(seen,[58,61,64,67,70,70,70]);
 let h=plain("h0",44,"HIGH SCHOOL PLAYER");
 for(let i=0;i<40;i++)h=fuse([h,plain("ha"+i,44,"HIGH SCHOOL PLAYER"),plain("hb"+i,44,"HIGH SCHOOL PLAYER")]);
 assert.equal(h.ovr,69,"high school donors never pass their average + 25");
 let u=plain("u90",90,"MVP");
 for(let i=0;i<200;i++)u=fuse([u,plain("ka"+i,65),plain("kb"+i,65)]);
 assert.equal(u.ovr,90,"college donors (average 65) never lift a 90: the ceiling is 90");
 let v=plain("v80",80,"UBA STARTER");
 for(let i=0;i<300;i++)v=fuse([v,plain("ga"+i,72,"UBA PLAYER"),plain("gb"+i,72,"UBA PLAYER")]);
 assert(v.ovr<=97,"donors at 72 stop at 97: "+v.ovr);
});
test("v3.0.0 tall parents have tall children, unknown heights count as usual",()=>{
 const H={PG:186,SG:193,SF:200,PF:205,C:211},go=h=>{for(let i=0;i<200;i++){const c=fuse(["a","b","c"].map((x,j)=>({...plain(x+i+"h"+h.join(""),50,"COLLEGE PLAYER","SG"),h:h[j]})));const d=c.h-H[c.pos],w=h.reduce((t,v)=>t+(v>100?Math.max(-14,Math.min(14,v-193)):0),0)/3;assert(Math.abs(d-Math.round(w))<=3,JSON.stringify([h,d,w]))}};
 go([203,203,203]);go([183,193,190]);go([0,0,0]);go([240,193,0]);
});
test("the new position is random and the height follows it",()=>{
 const pos={},H={PG:186,SG:193,SF:200,PF:205,C:211};
 for(let i=0;i<600;i++){const c=fuse(["a","b","c"].map(x=>({...plain(x+i,50,"COLLEGE PLAYER","C"),h:211})));pos[c.pos]=(pos[c.pos]||0)+1;assert(Math.abs(c.h-H[c.pos])<=3)}
 assert.deepEqual(Object.keys(pos).sort(),["C","PF","PG","SF","SG"]);
 assert(Object.values(pos).every(n=>n>60),JSON.stringify(pos));
});
test("reach() reports the base, the cap and the number of UBA players",()=>{
 const r=reach([plain("m",75,"UBA PLAYER"),plain("n",60),plain("o",60)]);
 assert.equal(r.base,75);assert.equal(r.cap,80);assert.equal(r.pros,1);assert(r.raw>75&&r.raw<80);
 assert.equal(reach([plain("m",60),plain("n",60),plain("o",60)]).cap,70);
 assert.equal(reach([plain("m",75,"UBA PLAYER"),plain("n",75,"UBA PLAYER"),plain("o",60)]).cap,999);
});
test("the two strongest players pass on a given name and a surname",()=>{
 const t=team();t.coll[1].name="マーカス・リード";t.coll[2].name="レオン・カーター";t.coll[3].name="ノア・グラント";
 const p=plan(t,["a","b","c"],names);
 assert.equal(p.name,"マーカス・カーター");
 assert.deepEqual(plan(t,["c","b","a"],names),p);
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
  const c=plan(t,["a","b","c"],names);
  assert.equal(c.name,plan(t,["c","b","a"],names).name);
  assert(![left,right].includes(c.name)&&c.name.trim()&&[...c.name].length<=16,c.name);
  if(expected)assert.equal(c.name,expected);
 }
});
test("an older fused starter is never renamed or rewritten by a new fusion",()=>{
 const t=team();const old=Object.assign(t.coll[0],{title:"FUSION",name:"アイザイア・コールマン",fusion:{generation:2,natural:80},ovr:84});
 const storage=mem(t),snapshot=JSON.parse(storage.raw);
 commit(storage,"TK",storage.raw,t,["a","b","c"],names);
 const saved=JSON.parse(storage.raw);
 assert.deepEqual(saved.slots.SG,snapshot.slots.SG);
 assert.deepEqual(saved.coll.find(c=>c.id===old.id),snapshot.coll[0]);
});
test("odds() gives the OVR values a fusion can give and their chances, matching what plan() draws",()=>{
 const cases=[[60,58,57,"UBA PLAYER"],[45,44,40,"COLLEGE PLAYER"],[83,81,80,"ALL-STAR"],[70,69,69,"COLLEGE PLAYER"],[79,78,78,"UBA PLAYER"]];
 for(const [x,y,z,t] of cases){
  const mk=i=>[plain("x"+x+"-"+i,x,t),plain("y"+x+"-"+i,y,t==="UBA PLAYER"?"COLLEGE PLAYER":t),plain("z"+x+"-"+i,z,t==="ALL-STAR"?"UBA STARTER":"COLLEGE PLAYER")];
  const o=odds(mk(0));
  assert(Math.abs(o.list.reduce((s,v)=>s+v.p,0)-1)<1e-9,JSON.stringify(o));
  assert(o.list.every(v=>v.ovr>=o.base&&v.ovr<=999));
  assert.equal(new Set(o.list.map(v=>v.ovr)).size,o.list.length);
  const seen={},N=2000;
  for(let i=0;i<N;i++){const c=fuse(mk(i));seen[c.ovr]=(seen[c.ovr]||0)+1}
  for(const k of Object.keys(seen))assert(o.list.some(v=>v.ovr===+k),`${k} not in ${JSON.stringify(o)}`);
  for(const v of o.list)assert(Math.abs((seen[v.ovr]||0)/N-v.p)<.04,`${x}: ${JSON.stringify(seen)} vs ${JSON.stringify(o)}`);
 }
 // the cap holds both values: no UBA player and a base of 70 gives 70 for sure
 assert.deepEqual(odds([plain("c1",70),plain("c2",69),plain("c3",69)]).list,[{ovr:70,p:1}]);
});
test("donors that cover the base's weak skills raise it a little more (at most 4 a time); the caps still hold",()=>{
 const shaped=(id,o,strong,weak,title)=>{const st=Object.fromEntries(stats.map(k=>[k,o]));st[strong]+=12;st[weak]-=12;return {id,name:"選手 "+id,pos:"SG",h:190,face:1+id.length%140,title,ovr:o,st}};
 const gain=cards=>{const r=reach(cards);return r.raw-r.base};
 for(const [b,x,y,t] of [[76,70,68,"UBA PLAYER"],[82,79,77,"ALL-STAR"],[88,84,83,"SUPERSTAR"],[60,58,57,"COLLEGE PLAYER"]]){
  const same=[shaped("a"+b,b,"sht","reb",t),shaped("b"+b,x,"sht","reb",t),shaped("c"+b,y,"sht","reb",t)];
  const cover=[shaped("a"+b,b,"sht","reb",t),shaped("d"+b,x,"reb","iq",t),shaped("e"+b,y,"def","fin",t)];
  assert.equal(reach(same).cover,0);
  assert(reach(cover).cover>.5,JSON.stringify(reach(cover).covers));
  assert(gain(cover)>gain(same),b+": "+gain(cover)+" vs "+gain(same));
  assert(gain(cover)<=4);
 }
 // full cover lifts one step to 4 at most, and the cap without UBA players stays 70
 const full=[shaped("f1",60,"sht","reb","COLLEGE PLAYER"),shaped("f2",59,"reb","sht","COLLEGE PLAYER"),shaped("f3",59,"def","fin","COLLEGE PLAYER")];
 assert(gain(full)>3&&gain(full)<=4,String(gain(full)));
 let c=shaped("g0",62,"sht","reb","COLLEGE PLAYER");
 for(let i=0;i<10;i++){const b=c.ovr;c=fuse([c,shaped("ga"+i,61,"reb","sht","COLLEGE PLAYER"),shaped("gb"+i,61,"def","fin","COLLEGE PLAYER")]);assert(c.ovr-b<=4&&c.ovr<=70)}
 assert.equal(c.ovr,70);
 // the preview of the covering skill shows how much it adds there
 const r=reach(cover4()); assert(r.covers.some(v=>v.skill==="reb"&&v.gap===24));
 function cover4(){return [shaped("h1",76,"sht","reb","UBA PLAYER"),shaped("h2",76,"reb","iq","UBA PLAYER"),shaped("h3",70,"def","fin","UBA PLAYER")]}
});
test("fusion titles: every fused card gets 三人分の魂, the rest follow the trio; rarest first, never at the end of a life",()=>{
 const shaped=(id,o,strong,weak,title,pos="SG",sw=12)=>{const st=Object.fromEntries(stats.map(k=>[k,o]));st[strong]+=sw;st[weak]-=12;return {id,name:"選手 "+id,pos,h:190,face:1+id.length%140,title,ovr:o,st}};
 assert.deepEqual(TITLE_IDS,["x08","x07","x06","x05","x04","x02","x03","x01"]);
 const order=ids=>ids.every((k,i)=>i===0||TITLE_IDS.indexOf(ids[i-1])<TITLE_IDS.indexOf(k));
 // weak, same position, first generation: 雑草の結束 and 三人分の魂
 const a=fuse([plain("w1",40,"HIGH SCHOOL PLAYER"),plain("w2",38,"HIGH SCHOOL PLAYER"),plain("w3",35,"YOUTH PLAYER")]);
 assert.deepEqual(a.nks,["x03","x01"]);assert.equal(a.nk,"x03");
 // three positions, three UBA players, the donors cover the base well: 完全補完, UBAの血統, 三位一体
 const b=fuse([shaped("u1",76,"sht","reb","UBA STARTER","SF"),shaped("u2",74,"reb","sht","UBA PLAYER","PG"),shaped("u3",73,"def","fin","UBA PLAYER","C",20)]);
 assert(["x06","x05","x02","x01"].every(k=>b.nks.includes(k)),b.nks.join());assert.equal(b.nk,b.nks[0]);assert(order(b.nks));
 // generations: the third and the tenth
 let g=plain("g0",50);for(let i=0;i<10;i++)g=fuse([g,plain("ga"+i,49),plain("gb"+i,49)]);
 assert.equal(g.fusion.generation,10);assert(g.nks.includes("x08")&&g.nks.includes("x04"));assert.equal(g.nk,"x08");
 // 化学反応 exactly when the OVR rose by 4
 for(let i=0;i<300;i++){const c=fuse([shaped("p"+i,60,"sht","reb","COLLEGE PLAYER"),shaped("q"+i,60,"reb","sht","COLLEGE PLAYER"),shaped("r"+i,59,"def","fin","COLLEGE PLAYER")]);assert.equal(c.nks.includes("x07"),c.ovr-60>=4)}
 // no OVR bonus field on fused cards
 assert(!("nb" in a)&&!("nb" in b));
});
test("v4.3.0 factors: best skill and body, stars grow only when shared, three stay with one body at most, the OVR never changes, the body comes by its chance",()=>{
 const traits=n=>n%4===0?["wing"]:n%4===1?["strong","hand"]:[];
 const card=(id,o,strong,face)=>{const st=Object.fromEntries(stats.map(k=>[k,o]));st[strong]+=14;st[strong==="iq"?"pas":"iq"]-=14;return {id,name:"選手 "+id+"・"+id,pos:"SG",h:190,face,title:"UBA PLAYER",ovr:o,st}};
 const go=cards=>plan({coll:cards,eq:{},slots:{}},cards.map(c=>c.id),{faces:141,traits});
 assert.deepEqual(factors(card("a",200,"sht",5),traits),[{k:"sht",s:1},{k:"b:strong",s:1},{k:"b:hand",s:1}]);
 assert.deepEqual(factors({title:"FUSION",fusion:{parents:[{skill:"fin"},{skill:"def"},{skill:"reb"}]}},traits).map(f=>f.k),["fin","def"]);
 assert.deepEqual(factors({title:"FUSION",fusion:{fac:[{k:"x",s:9},{k:"sht",s:9},{k:"sht",s:1},null]}}),[{k:"sht",s:3}]);
 const two=blend([card("a",200,"sht",4),card("b",199,"sht",8),card("c",198,"def",2)],traits);
 assert.deepEqual(two.map(f=>[f.k,f.s]),[["sht",2],["b:wing",2],["def",1]]);
 let out=0;const N=400;
 for(let i=0;i<N;i++){const t=[card("p"+i,200,"sht",4),card("q"+i,200,"sht",8),card("r"+i,196,"def",2)],c=go(t);
  assert.equal(c.ovr,avg(c.st));assert(c.ovr>=200&&c.ovr<=204);assert(c.st.sht>=214+13,JSON.stringify(c.st));assert.deepEqual(c.fusion.fac,[{k:"sht",s:2},{k:"b:wing",s:2},{k:"def",s:1}]);if(traits(c.face).includes("wing"))out++}
 assert(Math.abs(out/N-.7)<.08,String(out/N));
 // handed on for ten generations: three stars, a skill stays within half as much again as the OVR, no skill below 70 % of it
 let g=card("g",200,"sht",4);for(let i=0;i<10;i++)g=go([g,card("x"+i,200,"sht",4),card("y"+i,200,"def",8)]);
 assert(g.fusion.fac.every(f=>f.s===3)&&g.fusion.fac.length===3,JSON.stringify(g.fusion.fac));assert(traits(g.face).includes("wing"));
 assert(Math.max(...Object.values(g.st))<=g.ovr*1.24&&Math.min(...Object.values(g.st))>=g.ovr*.78,JSON.stringify([g.ovr,g.st]));
 console.log(g.ovr,JSON.stringify(g.st));
});
