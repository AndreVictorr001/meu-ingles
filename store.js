/* Armazenamento: IndexedDB + cópia em localStorage; migração das versões anteriores; backup. */
"use strict";
const LS_KEY="meu-ingles-v3", LS_PREV="meu-ingles-v3-prev", OLD={v1:"meu-ingles-app-v1",v2:"meu-ingles-v1",rot:"roteiro-en-v1"};
const isObj=x=>x&&typeof x==="object"&&!Array.isArray(x);
const obj=x=>isObj(x)?x:{}, arr=x=>Array.isArray(x)?x:[];
const DATE_RE=/^\d{4}-\d{2}-\d{2}$/;
const pad=n=>String(n).padStart(2,"0");
const iso=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const parseD=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d);};
const clean=x=>Array.isArray(x)?x.map(clean):isObj(x)?Object.keys(x).reduce((o,k)=>{if(!["__proto__","constructor","prototype"].includes(k))o[k]=clean(x[k]);return o;},{}):x;

function blankState(){return {v:3,updatedAt:0,settings:{start:iso(new Date()),phase:"B1",phaseStart:{},unit:{},mode:"full",transport:"publico"},days:{},times:{},setup:{},fav:{},seen:{},meta:{},folders:[],custom:[],srs:{},gaps:[],writings:[],ex:[],assess:[],chal:{},drafts:{},timer:null,migrated:{}};}

function normalize(raw){
  const b=blankState(), s=Object.assign(b,clean(obj(raw)));
  s.settings=Object.assign(blankState().settings,obj(s.settings));
  if(!DATE_RE.test(s.settings.start))s.settings.start=iso(new Date());
  if(!["B1","B2","C1"].includes(s.settings.phase))s.settings.phase="B1";
  s.settings.phaseStart=obj(s.settings.phaseStart);s.settings.unit=obj(s.settings.unit);
  ["days","times","setup","fav","seen","meta","srs","chal","drafts","migrated"].forEach(k=>s[k]=obj(s[k]));
  ["folders","custom","gaps","writings","ex","assess"].forEach(k=>s[k]=arr(s[k]));
  Object.keys(s.days).forEach(k=>{if(!DATE_RE.test(k)||!isObj(s.days[k])){delete s.days[k];return;}const d=s.days[k];d.blocks=obj(d.blocks);d.moments=obj(d.moments);d.notes=obj(d.notes);});
  s.custom=s.custom.filter(c=>isObj(c)&&c.id&&c.t);s.folders=s.folders.filter(f=>typeof f==="string");
  ["gaps","writings","ex","assess"].forEach(k=>s[k]=s[k].filter(isObj));
  Object.keys(s.srs).forEach(k=>{if(!isObj(s.srs[k]))delete s.srs[k];});
  s.v=3;return s;
}

/* ---------- migração ---------- */
const RANK={none:0,partial:1,essential:2,full:3};
function legacyDay(S,date,min,status){
  if(!DATE_RE.test(date)||!min)return;
  const d=S.days[date]||(S.days[date]={blocks:{},moments:{},notes:{}});
  const old=d.legacy||{min:0,status:"none"};
  d.legacy={min:Math.max(old.min,min),status:RANK[status]>RANK[old.status]?status:old.status};
}
const dayObj=(S,k)=>S.days[k]||(S.days[k]={blocks:{},moments:{},notes:{}});
function detectFormat(x){
  if(!isObj(x))return null;
  if(isObj(x.log))return "v1";
  if(isObj(x.done))return "rot";
  if(isObj(x.days)&&(Array.isArray(x.mine)||isObj(x.times)))return "v2";
  return null;
}
/* Soma dados antigos ao estado atual sem apagar nada. */
function migrateInto(S,kind,raw){
  const x=clean(raw);
  if(kind==="v1"){
    if(DATE_RE.test(x.start||"")&&(!Object.keys(S.days).length||x.start<S.settings.start))S.settings.start=x.start;
    Object.entries(obj(x.log)).forEach(([date,l])=>{
      if(!DATE_RE.test(date)||!isObj(l))return;
      const c=obj(l.c),min=(c.anki?10:0)+(c.im?15:0)+(c.main?35:0);
      legacyDay(S,date,min,c.anki&&c.im&&c.main?"full":c.anki&&c.im?"essential":min?"partial":"none");
      Object.entries(obj(l.t)).forEach(([m,v])=>{if(v)dayObj(S,date).moments[m]=1;});
      if(l.alt)dayObj(S,date).technique=l.alt;
    });
    ["fav","seen","setup","chal"].forEach(k=>Object.entries(obj(x[k])).forEach(([a,v])=>{if(v)S[k][k==="chal"?"B1-"+(a-1):a]=true;}));
    arr(x.custom).forEach(c=>{if(isObj(c)&&c.id&&c.t&&!S.custom.some(y=>y.id===c.id))S.custom.push(c);});
    Object.entries(obj(x.times)).forEach(([k,v])=>{if(!S.times[k])S.times[k]=v;});
  }else if(kind==="v2"){
    Object.entries(obj(x.days)).forEach(([date,d])=>{
      if(!DATE_RE.test(date)||!isObj(d))return;
      const min=(d.a?10:0)+(d.b?35:0)+(d.c?15:0);
      legacyDay(S,date,min,d.a&&d.b&&d.c?"full":d.a&&d.c?"essential":min?"partial":"none");
      const map={wake:"m1",go:"m2",lunch:"m3",back:"m4",home:"m5",bed:"m6",gym:"m7"};
      Object.entries(obj(d.t)).forEach(([m,v])=>{if(v&&map[m])dayObj(S,date).moments[map[m]]=1;});
    });
    const map={wake:"m1",go:"m2",lunch:"m3",back:"m4",home:"m5",bed:"m6",gym:"m7"};
    Object.entries(obj(x.times)).forEach(([k,v])=>{if(map[k]&&!S.times[map[k]])S.times[map[k]]=v;});
    const T={"Vídeo":"v","Podcast":"p","Série":"s","Texto":"t"};
    arr(x.mine).forEach((m,i)=>{if(!Array.isArray(m)||!m[2])return;if(S.custom.some(c=>c.t===m[2]&&c.url===m[3]))return;S.custom.push({id:"c2-"+i+"-"+String(m[2]).slice(0,20),type:T[m[0]]||"v",t:String(m[2]),min:[8,20,40][m[1]]||10,url:String(m[3]||"")});});
  }else if(kind==="rot"){
    Object.keys(obj(x.done)).forEach(key=>{const [w,d]=key.split("-").map(Number);if(!x.done[key]||isNaN(w)||isNaN(d))return;const date=new Date(2027,0,4+w*7+d);legacyDay(S,iso(date),60,"full");});
  }
}
function readOld(){
  const out=[];
  Object.entries(OLD).forEach(([kind,key])=>{try{const t=localStorage.getItem(key);if(t){const x=JSON.parse(t);if(detectFormat(x)===kind)out.push({kind,data:x});}}catch(e){}});
  return out;
}

/* ---------- persistência ---------- */
const Store={
  db:null, warn:"", idbOk:false,
  open(){return new Promise(res=>{try{const r=indexedDB.open("meu-ingles",1);r.onupgradeneeded=()=>r.result.createObjectStore("kv");r.onsuccess=()=>{this.db=r.result;this.idbOk=true;res();};r.onerror=r.onblocked=()=>res();setTimeout(res,2500);}catch(e){res();}});},
  idbGet(){return new Promise(res=>{if(!this.db)return res(null);try{const r=this.db.transaction("kv").objectStore("kv").get("state");r.onsuccess=()=>res(r.result||null);r.onerror=()=>res(null);}catch(e){res(null);}});},
  async load(){
    await this.open();
    let ls=null;const t=(()=>{try{return localStorage.getItem(LS_KEY);}catch(e){return null;}})();
    if(t){try{ls=JSON.parse(t);}catch(e){try{localStorage.setItem(LS_KEY+"-corrompido",t);}catch(_){}this.warn="Os dados locais estavam ilegíveis. Guardei uma cópia do original.";}}
    const db=await this.idbGet();
    const best=[ls,db].filter(isObj).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0))[0];
    return normalize(best);
  },
  save(S){
    S.updatedAt=Date.now();let ok=false;
    try{localStorage.setItem(LS_KEY,JSON.stringify(S));ok=true;}catch(e){}
    if(this.db){try{const tx=this.db.transaction("kv","readwrite");tx.objectStore("kv").put(clean(S),"state");tx.onerror=tx.onabort=()=>{if(!ok&&this.onError)this.onError();};ok=true;}catch(e){}}
    if(!ok&&this.onError)this.onError();
  }
};
