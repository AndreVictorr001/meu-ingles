/* Regras do aplicativo: fases, dias, vocabulário, revisão espaçada e biblioteca. */
"use strict";
let S=null;
const ui={tab:"hoje",open:null,ptab:"grammar",quiz:null,lib:{q:"",type:"all",dur:"all",lv:"all",cat:"all",folder:"all",fav:false},voc:{q:"",theme:"all",lv:"all",state:"all",n:20},vunit:null,rec:null};
const V1=window.V1,V2=window.V2,QZ=window.QZ;
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const midnight=d=>{const x=new Date(d);x.setHours(0,0,0,0);return x;};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x;};
const wdIdx=d=>(d.getDay()+6)%7;
const monday=d=>addDays(midnight(d),-wdIdx(d));
const today=()=>iso(new Date());
const fmtDate=k=>parseD(k).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"});
const yt=q=>"https://www.youtube.com/results?search_query="+encodeURIComponent(q);
const DAYN=V1.DAYN;
const safeUrl=u=>/^https?:\/\//i.test(u||"")?u:"";
const save=()=>Store.save(S);

/* ---------- unidades e fases ---------- */
const VT=[0,8,2,3,1,7,6,11,9,4,5,10];
const CATS={v:"verbo",pv:"phrasal verb",p:"phrasal verb",n:"substantivo",a:"adjetivo",d:"advérbio",c:"conector",f:"frase",x:"expressão"};
const PHASES={
 B1:{name:"Fase 1 · B1",goal:"Consolidar a comunicação intermediária.",focus:"Comunicação cotidiana, vocabulário frequente, construção de frases e conteúdos acessíveis."},
 B2:{name:"Fase 2 · B2",goal:"Desenvolver independência comunicativa.",focus:"Conversas longas, argumentação, inglês profissional, conteúdo autêntico e vocabulário abstrato."},
 C1:{name:"Fase 3 · C1",goal:"Desenvolver comunicação avançada.",focus:"Precisão, espontaneidade, nuances, argumentação complexa e discursos extensos."}
};
const B1=V1.WEEKS.map((w,i)=>{const t=V2.W[VT[i]];return Object.assign({},w,{x:w.ph.map((p,j)=>{const [c,ex]=window.EX1[i][j].split("|");return [p[0],p[1],c,ex];}),vt:VT[i],bk:t.bk,op:t.op,w2:t.w,rp2:t.rp,title:w.p,wr:w.wr});});
const adv=(u,lv)=>Object.assign({},u,{title:u.p,em:lv==="B2"?"🚀":"🎓",
 ai:"Let's practise "+u.e.toLowerCase()+" at "+lv+" level. Ask me one question at a time, push for longer answers and, at the end, correct my mistakes. Focus on: "+u.g.t+".",
 tu:u.rp,ch:"Gravar 3 minutos: "+u.op,mi:"Use hoje, em voz alta, duas expressões: "+u.x[0][0]+" e "+u.x[1][0]+".",
 yt:u.e+" English "+lv,pod:lv==="B2"?"BBC 6 Minute English, Planet Money":"Planet Money, TED Talks Daily",se:lv==="B2"?"Ted Lasso ou um documentário":"Black Mirror, debates e palestras",so:"uma música com letra mais elaborada",bk:lv==="B2"?"Um artigo de jornal ou um capítulo de ficção":"Um ensaio, relatório ou editorial longo",w2:u.wr,rp2:u.rp});
const UNITS={B1,B2:window.B2.map(u=>adv(u,"B2")),C1:window.C1.map(u=>adv(u,"C1"))};
const QOFF={B1:0,B2:12,C1:21};
function unitInfo(date=new Date()){
  const ph=S.settings.phase,list=UNITS[ph];
  const start=S.settings.phaseStart[ph]||S.settings.start;
  const wk=Math.max(0,Math.floor(Math.round((monday(date)-monday(parseD(start)))/864e5)/7));
  const manual=S.settings.unit[ph];
  const i=Number.isInteger(manual)&&list[manual]?manual:wk%list.length;
  return {ph,i,u:list[i],q:QZ[QOFF[ph]+i],week:wk+1,review:wk>=list.length&&!Number.isInteger(manual),manual:Number.isInteger(manual)};
}

/* ---------- dias ---------- */
const BLOCKS=[["input","Comprehensible Input","📺"],["vocab","Vocabulário e sentence mining","🧠"],["speak","Speaking e imersão ativa","🎙️"],["feedback","Feedback e consolidação","✍️"]];
const PLAN={full:{input:20,vocab:10,speak:20,feedback:10},essential:{vocab:10,speak:15}};
function statusOf(k){
  const d=S.days[k];if(!d)return "none";const b=d.blocks||{};
  let st=(b.input&&b.vocab&&b.speak>=20&&b.feedback)?"full":(b.vocab&&b.speak)?"essential":Object.values(b).some(Boolean)?"partial":"none";
  if(d.legacy&&RANK[d.legacy.status]>RANK[st])st=d.legacy.status;
  return st;
}
const minsOf=k=>{const d=S.days[k];if(!d)return 0;return Math.max(Object.values(d.blocks||{}).reduce((a,b)=>a+(+b||0),0),d.legacy?d.legacy.min:0);};
const counts=k=>["full","essential"].includes(statusOf(k));
function streak(){let d=midnight(new Date()),n=0;if(!counts(iso(d)))d=addDays(d,-1);while(counts(iso(d))){n++;d=addDays(d,-1);}return n;}
function bestStreak(){let best=0,cur=0,prev=null;Object.keys(S.days).filter(counts).sort().forEach(k=>{cur=prev&&iso(addDays(parseD(prev),1))===k?cur+1:1;prev=k;best=Math.max(best,cur);});return best;}
const STN={full:"Dia completo",essential:"Dia essencial",partial:"Parcial",none:"Sem estudo"};

/* ---------- atividade do dia ---------- */
const WEEKLY=[
 ["Vídeo compreensível + resumo oral",u=>"Vídeo: "+u.yt,["Escolha um vídeo curto do tema.","Resuma em voz alta por 2 minutos sem olhar nada.","Grave o resumo de novo, usando 3 expressões de hoje."],"Um resumo oral de 2 minutos, melhor na segunda tentativa.",u=>"I will retell a video about "+u.e+". Ask me 3 follow-up questions, then correct my mistakes."],
 ["Conversação com IA + correções",u=>"Copilot em modo voz",["Cole o prompt e fale, sem escrever.","Quando travar, diga \"How do I say...?\".","Peça os 3 erros mais frequentes e repita as frases corrigidas."],"Conversa em inglês e 3 frases corrigidas repetidas em voz alta.",u=>u.ai],
 ["Leitura ou audiobook + sentence mining",u=>u.bk,["Leia ou ouça sem parar para pesquisar.","Conte o trecho em voz alta em 5 frases.","Minere até 5 frases com no máximo 1 ou 2 novidades cada."],"Trecho recontado e até 5 frases mineradas.",u=>"I just read a text. Ask me 4 questions about it, one at a time, and correct my answers. Theme: "+u.e+"."],
 ["Writing + feedback",u=>"Tarefa: "+u.wr,["Escreva sem consultar nada.","Peça correção com o prompt.","Leia a versão corrigida em voz alta."],"Um texto revisado e 3 erros anotados.",u=>"Correct my text, list each mistake, explain it in Portuguese, show the natural version and ask me to rewrite it. Focus on: "+u.g.t+".\n\nTask: "+u.wr],
 ["Roleplay e speaking",u=>u.rp2,["Cole o prompt no Copilot (voz).","Faça pelo menos 6 turnos sem português.","Repita o roleplay usando as correções."],"Dois roleplays; o segundo com menos pausas.",u=>u.rp],
 ["Conversa real ou simulação longa",u=>"Pessoa real (italki, Preply, HelloTalk, Tandem) ou IA por voz",["Tema: conte e pergunte, não só responda.","Sem parceiro, faça 20 minutos com o prompt.","Anote 3 palavras que faltaram."],"Conversa longa e lacunas registradas.",u=>"Have a 20-minute conversation with me about "+u.e+". Push me to give longer answers. At the end, list my vocabulary gaps."],
 ["Revisão, gravação e avaliação semanal",u=>"Gravador + aba Progresso",["Grave o desafio da semana.","Compare com a gravação anterior.","Faça a avaliação semanal na aba Progresso."],"Gravação comparada e avaliação registrada.",u=>"Here is a transcript of my free speech. Give me 1 strength, 3 mistakes and 5 better expressions:"]
];
function dayPlan(){
  const now=new Date(),wd=wdIdx(now),info=unitInfo(now),u=info.u,w=WEEKLY[wd],mode=S.settings.mode,d=S.days[today()]||{};
  const tk=d.technique&&V1.IM[d.technique]?d.technique:null,tech=tk&&V1.IM[tk];
  const input={obj:"Entender a mensagem (80–95% com apoio).",mat:["Vídeo: "+u.yt,"Podcast: "+u.pod,"Texto ou audiobook: "+u.bk,"Vídeo: "+u.yt,"Série: "+u.se,"Podcast: "+u.pod,"Música e série: "+u.so+" · "+u.se][wd],
    steps:["Consuma buscando a mensagem, sem pausar a cada palavra.","Diga a ideia principal em uma frase.","Repita os trechos difíceis com legenda ou transcrição em inglês.","Separe até 5 expressões úteis.","Resuma oralmente. Se entender menos de 80%, troque por um material mais fácil."],out:"Ideia principal, até 5 expressões e um resumo falado."};
  const vocab={obj:"Recuperar e usar as expressões, não só reconhecer.",mat:"Expressões de hoje + revisão do app (ou Anki)",steps:["Revise os cartões vencidos em Praticar → Vocabulary.","Para cada expressão de hoje, diga a tradução antes de revelar.","Crie uma frase sua e envie para revisão o que for útil."],out:"Revisão feita e pelo menos 3 frases suas."};
  const speak={obj:"Recuperar palavras e construir frases falando.",title:tech?"Técnica: "+tech.t:w[0],mat:tech?tech.res(u):w[1](u),steps:tech?tech.steps:w[2],out:tech?"Prática falada concluída.":w[3],prompt:tech?(tech.prompt?tech.prompt(u):null):w[4](u)};
  const feedback={obj:"Transformar erros em frases melhores.",mat:"Copilot, Caderno de lacunas e suas gravações",steps:["Corrija os erros do speaking.","Repita em voz alta as frases melhoradas.","Escreva um resumo de 2 ou 3 frases.","Registre as lacunas e decida o que fazer amanhã."],out:"Erros anotados e próximo passo definido."};
  return {wd,info,u,mode,all:{input,vocab,speak,feedback}};
}

/* ---------- vocabulário ---------- */
const VOC=[],VMAP={};
function addVoc(term,tr,cat,ex,theme,lv,est){
  const k=term.toLowerCase();let v=VMAP[k];
  if(v){if(!v.ex&&ex){v.ex=ex;v.cat=CATS[cat]||v.cat;v.est=false;}if(!v.themes.includes(theme))v.themes.push(theme);return v;}
  v={k,term,tr,cat:est?cat:CATS[cat]||"expressão",est:!!est,ex:ex||"",themes:[theme],lv};VMAP[k]=v;VOC.push(v);return v;
}
function guessCat(term,tr){
  if(/^\S+ (up|out|off|over|back|down|in|on|away)( \S+)?$/.test(term)&&/^[a-zà-ú-]+(ar|er|ir)\b/i.test(tr))return "phrasal verb";
  if(/^[a-zà-ú]+(ar|er|ir|ôr)(-se)?\b/i.test(tr)&&!/^(jantar|lugar|celular|andar)\b/i.test(tr))return "verbo";
  return term.includes(" ")?"expressão":"palavra (substantivo/adjetivo)";
}
UNITS.B1.forEach(u=>u.x.forEach(x=>addVoc(x[0],x[1],x[2],x[3],u.title,"B1")));
V2.W.forEach((t,ti)=>{t.list=t.v.split(";").map(s=>s.split("="));let e=0;t.list.forEach(([a,b],j)=>{const ex=j%5===1&&window.EX2[ti][e]?window.EX2[ti][e++].split("|"):null;addVoc(a,b,ex?ex[0]:guessCat(a,b),ex?ex[1]:"",t.t,"B1",!ex);});t.exd=t.list.filter((x,j)=>j%5===1).map(x=>x[0].toLowerCase());});
["B2","C1"].forEach(lv=>UNITS[lv].forEach(u=>u.x.forEach(x=>addVoc(x[0],x[1],x[2],x[3],u.title,lv))));
function dailyVoc(){
  const p=dayPlan(),u=p.u,wd=p.wd;let list;
  if(p.info.ph==="B1"){
    const t=V2.W[u.vt];
    list=[...u.x.slice(wd*2,wd*2+2).map(x=>VMAP[x[0].toLowerCase()]),...[0,1,2].map(n=>VMAP[t.exd[(wd*3+n)%t.exd.length]])];
  }else list=[0,1,2,3,4].map(n=>VMAP[u.x[(wd*5+n)%u.x.length][0].toLowerCase()]);
  return [...new Set(list.filter(Boolean))];
}
const dueCards=()=>Object.keys(S.srs).filter(k=>VMAP[k]||S.srs[k].custom).filter(k=>S.srs[k].due&&S.srs[k].due<=today());
const cardInfo=k=>VMAP[k]||Object.assign({k,themes:["Caderno de lacunas"],lv:"meu",cat:"minha frase"},S.srs[k].custom);
const addedToday=()=>Object.values(S.srs).filter(c=>c.added===today()).length;
const newLimit=()=>{const n=dueCards().length;return n>40?0:n>20?2:5;};
function stateOf(k){const c=S.srs[k];if(!c||!c.due)return "nova";if(c.box>=5&&c.good>=4)return "dominada";return c.box>=3?"em revisão":"aprendendo";}
const INTERVAL=[1,1,3,7,14,30,60];
function sendReview(k,custom){
  const c=S.srs[k]||(S.srs[k]={});if(c.due)return "já está na revisão";
  if(addedToday()>=newLimit()&&!confirm("Você já atingiu o limite de cartões novos de hoje ("+newLimit()+", calculado pela carga de revisão). Adicionar mesmo assim?"))return "";
  Object.assign(c,{box:0,good:0,lapses:0,due:today(),added:today()});if(custom)c.custom=custom;save();return "enviada para revisão";
}
function grade(k,g){
  const c=S.srs[k];if(!c)return;const t=today(),same=c.last===t;
  if(g==="again"){c.box=0;c.good=0;c.lapses=(c.lapses||0)+1;c.due=iso(addDays(new Date(),1));}
  else if(g==="hard"){c.due=iso(addDays(new Date(),Math.max(1,Math.floor(INTERVAL[c.box||0]/2))));}
  else{if(!same){c.box=Math.min(6,(c.box||0)+1);c.good=(c.good||0)+1;}c.due=iso(addDays(new Date(),INTERVAL[c.box]));}
  c.last=t;c.reviews=(c.reviews||0)+1;save();
}

/* ---------- biblioteca ---------- */
const TYPES={v:["📺","Vídeos"],p:["🎧","Podcasts"],s:["🎬","Séries"],f:["🍿","Filmes"],b:["📚","Livros"],t:["📰","Textos"],m:["🎵","Músicas"]};
const LVN=["Sem nível","B1 · fácil","B1+/B2 · médio","B2+/C1 · desafio"];
const searchUrl=(w,q)=>w==="y"?yt(q):w==="s"?"https://open.spotify.com/search/"+encodeURIComponent(q):"https://www.google.com/search?q="+encodeURIComponent(q);
const LIB=V1.BARREL.map((b,i)=>({id:"b"+i,type:b[0]==="t"&&b[5]==="Ficção"?"b":b[0],t:b[1],by:b[2],min:b[3],lv:b[4],cat:b[5],url:searchUrl(b[6],b[7]),search:true}));
(function(){
  const has=t=>LIB.some(x=>x.t.toLowerCase()===t.toLowerCase()||x.by.toLowerCase()===t.toLowerCase());
  const CAT={"Jeff Nippard":["Academia",2],"Mark Wiens":["Viagens",2],"Good Mythical Morning":["Comédia",2],"The Plain Bagel":["Finanças",2],"English Learning for Curious Minds":["Curiosidades",2],"Suits":["Trabalho",3],"News in Levels":["Idiomas",1],"Breaking News English":["Idiomas",1],"BBC Learning English":["Idiomas",1],"Atomic Habits":["Motivação",3],"The Psychology of Money":["Finanças",3],"Friends: cenas curtas":["Comédia",1]};
  V2.B.forEach((b,i)=>{const [ty,du,title,note,url]=b;if(!CAT[title]||(has(title)&&ty!=="Texto"))return;const type=ty==="Vídeo"?"v":ty==="Podcast"?"p":ty==="Série"?"s":/Habits|Money/.test(title)?"b":"t";
    const direct=url&&!/results\?search_query|open\.spotify\.com\/search/.test(url);
    LIB.push({id:"v2-"+i,type,t:title,by:note,min:[8,20,40][du],lv:CAT[title][1],cat:CAT[title][0],url:url||searchUrl("g",title+" book"),search:!direct});});
  [["f","The Intern","Filme · trabalho",121,2,"Trabalho"],["f","The Pursuit of Happyness","Filme · motivação e finanças",117,2,"Motivação"],["f","Up","Filme · animação",96,1,"Viagens"],["f","The Big Short","Filme · mercado financeiro",130,3,"Finanças"],["b","Penguin Readers","Leitura graduada",20,1,"Ficção"],["b","Oxford Bookworms","Leitura graduada",20,1,"Ficção"],["v","Artist interviews","Entrevistas com artistas",12,2,"Música"]].forEach((x,i)=>LIB.push({id:"n"+i,type:x[0],t:x[1],by:x[2],min:x[3],lv:x[4],cat:x[5],url:searchUrl(x[0]==="v"?"y":"g",x[1]+(x[0]==="f"?" film":x[0]==="v"?" music":"")),search:true}));
})();
const libAll=()=>LIB.concat(S.custom.map(c=>({id:c.id,type:TYPES[c.type]?c.type:"v",t:c.t,by:"Meu item",min:+c.min||10,lv:+c.lv||0,cat:c.cat||"Meu",url:safeUrl(c.url),custom:true})));
function recommend(){
  const ph=S.settings.phase,max=ph==="B1"?2:3,min=ph==="C1"?2:1,all=libAll();
  const hard=new Set(all.filter(x=>(S.meta[x.id]||{}).diff==="dificil").map(x=>x.cat));
  const ok=all.filter(x=>!S.seen[x.id]&&(S.meta[x.id]||{}).diff!=="dificil"&&(!x.lv||(x.lv>=min&&x.lv<=(hard.has(x.cat)?Math.max(1,max-1):max))));
  const score=x=>(S.fav[x.id]?2:0)+(hard.has(x.cat)?3:0)+((S.meta[x.id]||{}).diff==="ok"?1:0);
  let seed=parseD(today()).getTime()/864e5;const rot=x=>(x.id.split("").reduce((a,c)=>a*31+c.charCodeAt(0),7)+seed*97)%101;
  const out=[],cats=new Set();
  ok.sort((a,b)=>score(b)-score(a)||rot(a)-rot(b)).forEach(x=>{if(out.length<3&&!cats.has(x.cat)){out.push(x);cats.add(x.cat);}});
  return out;
}
