/* Praticar, Progresso, eventos e inicialização. */
"use strict";
const PTABS=[["grammar","Grammar"],["vocabulary","Vocabulary"],["reading","Reading"],["listening","Listening"],["speaking","Speaking e Writing"]];
const shuffle=a=>{const x=a.slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};
const norm=s=>String(s).toLowerCase().replace(/[’‘]/g,"'").replace(/[.,!?;:"]/g,"").replace(/\s+/g," ").trim();
const hasTTS=()=>"speechSynthesis" in window&&"SpeechSynthesisUtterance" in window;
const curUnit=()=>{const i=unitInfo();const n=ui.vunit!=null&&UNITS[i.ph][ui.vunit]?ui.vunit:i.i;return {ph:i.ph,i:n,u:UNITS[i.ph][n],q:QZ[QOFF[i.ph]+n]};};

/* ---------- questionários ---------- */
function prep(q,skill,extra){
  const x=Object.assign({},q,{skill},extra);
  if(x.k==="mc"){x.right=x.o[0];x.shown=shuffle(x.o);}
  if(x.k==="ord"){x.words=x.a[0].split(" ");let s=shuffle(x.words);if(s.join(" ")===x.a[0])s=s.reverse();x.pool=s;x.pick=[];}
  return x;
}
function startQuiz(title,qs,meta){if(!qs.length){toast("Ainda não há itens para este exercício.");return;}ui.quiz=Object.assign({title,qs,i:0,res:[],answered:null},meta);render();scrollTo(0,0);}
function answer(value){
  const z=ui.quiz,q=z.qs[z.i];if(z.answered)return;let ok=false,right="";
  if(q.k==="mc"){ok=value===q.right;right=q.right;}
  else if(q.k==="gap"){ok=q.a.map(norm).includes(norm(value));right=q.a.join(" ou ");}
  else if(q.k==="err"){ok=+value===q.bad;right=q.parts[q.bad];}
  else if(q.k==="ord"){ok=norm(value)===norm(q.a[0]);right=q.a[0];}
  z.answered={ok,value,right};z.res.push({skill:q.skill,ok,q:q.q||q.a?.[0]||(q.parts||[]).join(" "),right,why:q.why||""});
  if(q.card&&S.srs[q.card])grade(q.card,ok?"good":"again");
  render();
}
function finishQuiz(){
  const z=ui.quiz,by={};z.res.forEach(r=>{const s=by[r.skill]||(by[r.skill]=[0,0]);s[1]++;if(r.ok)s[0]++;});
  const wrong=z.res.filter(r=>!r.ok).map(r=>({skill:r.skill,q:r.q,right:r.right}));
  Object.entries(by).forEach(([skill,[ok,total]])=>S.ex.push({date:today(),skill,unit:z.unit||"",ok,total,wrong:wrong.filter(w=>w.skill===skill),assess:z.assess||""}));
  if(z.assess){S.assess.push({id:"a"+Date.now(),date:today(),type:z.assess,unit:z.unit,scores:by});z.saved=S.assess[S.assess.length-1].id;}
  save();z.done=by;render();scrollTo(0,0);
}
const SKN={grammar:"Gramática",vocabulary:"Vocabulário",reading:"Reading",listening:"Listening",writing:"Writing",speaking:"Speaking",production:"Produção"};
const audioBox=text=>hasTTS()?`<div class="card"><b>Áudio (voz sintética do aparelho)</b><div class="btns">${btn("▶ Ouvir","say",`data-t="${esc(encodeURIComponent(text))}" data-r="0.95"`,"p")}${btn("🐢 Devagar","say",`data-t="${esc(encodeURIComponent(text))}" data-r="0.7"`)}${btn("⏹ Parar","shut")}</div></div>`:`<div class="note">Este navegador não tem voz sintética. O texto aparece abaixo, mas isso treina leitura, não listening.</div><div class="card">${esc(text)}</div>`;
function vQuiz(){
  const z=ui.quiz;
  if(z.done){
    let h=`<div class="card"><h3>${esc(z.title)}: resultado</h3>${Object.entries(z.done).map(([s,[a,b]])=>`<p><b>${SKN[s]}:</b> ${a} de ${b} (${Math.round(a/b*100)}%)</p>`).join("")}<p class="sub">Vale só para estas questões. Não é uma certificação CEFR.</p></div>`;
    const w=z.res.filter(r=>!r.ok);
    if(w.length)h+=`<h2>Revise</h2>`+w.map(r=>`<div class="card"><div>${esc(r.q)}</div><b>✔ ${esc(r.right)}</b><div class="sub">${esc(r.why)}</div></div>`).join("");
    if(z.listen)h+=det("tr","Ver transcrição do áudio",`<p>${z.listen.map(esc).join("</p><p>")}</p>`);
    if(z.assess==="semanal")h+=rubricForm(z.saved,"Desafio de produção",curUnit().u.ch);
    if(z.assess==="mensal")h+=`<div class="card"><h3>Writing (mensal)</h3><p>${esc(curUnit().u.wr)}</p><textarea data-input="draft" data-id="mensal">${esc(S.drafts.mensal||"")}</textarea></div>`+rubricForm(z.saved,"Writing","Peça correção e avalie o texto acima.","writing")+rubricForm(z.saved,"Speaking","Grave 3 minutos sem parar: "+curUnit().u.op,"speaking");
    return h+`<div class="btns">${btn("Fechar","qclose","","p full")}</div>`;
  }
  const q=z.qs[z.i],a=z.answered;
  let h=`<div class="row2"><div class="sub">${esc(z.title)} · ${z.i+1} de ${z.qs.length}</div>${btn("Sair","qclose","","sm")}</div>`;
  if(q.passage)h+=`<div class="card">${esc(q.passage)}</div>`;
  if(q.audio)h+=audioBox(q.audio);
  h+=`<div class="card">`;
  if(q.k==="mc")h+=`<h3>${esc(q.q)}</h3>`+q.shown.map(o=>`<button type="button" class="opt${a?(o===q.right?" ok":o===a.value?" no":""):""}" data-act="ans" data-v="${esc(o)}" ${a?"disabled":""}>${esc(o)}</button>`).join("");
  if(q.k==="gap")h+=`<h3>Complete a lacuna</h3><p>${esc(q.q)}</p><input id="gap" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Sua resposta" value="${esc(a?a.value:"")}" ${a?"disabled":""}>${a?"":`<div class="btns">${btn("Conferir","gapok","","p")}</div>`}`;
  if(q.k==="err")h+=`<h3>Toque na parte que tem erro</h3>`+q.parts.map((p,i)=>`<button type="button" class="opt${a?(i===q.bad?" ok":+a.value===i?" no":""):""}" data-act="ans" data-v="${i}" ${a?"disabled":""}>${esc(p)}</button>`).join("");
  if(q.k==="ord")h+=`<h3>Monte a frase</h3><div class="ans words">${q.pick.map((i,n)=>btn(esc(q.pool[i]),"unpick",`data-n="${n}"`,"sm")).join("")}</div><div class="words">${q.pool.map((w,i)=>q.pick.includes(i)?"":btn(esc(w),"pick",`data-n="${i}"`,"sm")).join("")}</div>${a?"":`<div class="btns">${btn("Conferir","ordok","","p")}</div>`}`;
  h+=`</div>`;
  if(a)h+=`<div class="${a.ok?"banner":"note"}" role="status"><b>${a.ok?"✔ Certo":"✘ Resposta: "+esc(a.right)}</b><div>${esc(q.why||"")}</div></div>${btn(z.i+1<z.qs.length?"Próxima":"Ver resultado","next","","p full")}`;
  return h;
}
const gqs=c=>c.q.g.map(q=>prep(q,"grammar"));
const rqs=c=>c.q.r.q.map(q=>prep(q,"reading",{passage:c.q.r.t}));
const lqs=c=>c.q.l.q.map(q=>prep(q,"listening",{audio:c.q.l.t}));
function vocabQs(kind,n=8){
  const c=curUnit(),ph=c.ph;
  let pool=ph==="B1"?[...c.u.x.map(x=>VMAP[x[0].toLowerCase()]),...V2.W[c.u.vt].list.map(x=>VMAP[x[0].toLowerCase()])]:c.u.x.map(x=>VMAP[x[0].toLowerCase()]);
  if(kind==="hard")pool=Object.keys(S.srs).filter(k=>VMAP[k]&&(S.srs[k].diff==="dificil"||S.srs[k].lapses>0)).map(k=>VMAP[k]);
  const lit=v=>v.ex&&v.ex.toLowerCase().includes(v.k);
  if(kind==="gap")pool=pool.filter(lit);
  return shuffle([...new Set(pool)]).slice(0,n).map(v=>{
    const others=shuffle(VOC.filter(o=>o.k!==v.k&&o.lv===v.lv&&o.tr!==v.tr)).slice(0,2);
    if((kind==="gap"||kind==="hard")&&lit(v)){const i=v.ex.toLowerCase().indexOf(v.k);return prep({k:"mc",q:v.ex.slice(0,i)+"_____"+v.ex.slice(i+v.k.length),o:[v.term,...others.map(o=>o.term)],why:v.term+" = "+v.tr},"vocabulary",{card:S.srs[v.k]?v.k:null});}
    return prep({k:"mc",q:v.ex?"Em \""+v.ex+"\", o que significa \""+v.term+"\"?":"O que significa \""+v.term+"\"?",o:[v.tr,...others.map(o=>o.tr)],why:""},"vocabulary",{card:S.srs[v.k]?v.k:null});
  });
}

/* ---------- PRATICAR ---------- */
function unitSelect(){
  const c=curUnit();
  return `<label class="l">Unidade (${PHASES[c.ph].name})<select data-change="vunit">${opts(UNITS[c.ph].map((u,i)=>[i,(i+1)+". "+u.title]),c.i)}</select></label>`;
}
function history(skill){
  const l=S.ex.filter(e=>e.skill===skill).slice(-8).reverse();
  return `<h2>Histórico</h2><div class="card">${l.length?`<table>${l.map(e=>`<tr><td>${fmtDate(e.date)}</td><td>${esc(e.unit)}</td><td>${e.ok}/${e.total}</td></tr>`).join("")}</table>`:`<p class="sub">Nenhum resultado ainda.</p>`}</div>`;
}
function vReview(){
  const due=dueCards(),k=due[0];
  if(!k)return `<div class="card"><h3>Revisão espaçada</h3><p class="sub">Nenhum cartão vencido. Envie expressões para revisão na aba Hoje ou na Biblioteca.</p></div>`;
  const v=cardInfo(k);
  return `<div class="card"><h3>Revisão espaçada · ${due.length} vencido(s)</h3><p class="sub">Diga a resposta em voz alta antes de revelar.</p><div class="xl">${esc(v.tr)}</div>${ui.flip===k?`<div class="ex"><b>${esc(v.term)}</b> ${spk(v.term)}<br>${esc(v.ex||"")}${S.srs[k].sentence?"<br>Minha frase: "+esc(S.srs[k].sentence):""}</div><div class="btns">${btn("Errei","grade",`data-k="${esc(k)}" data-g="again"`)}${btn("Difícil","grade",`data-k="${esc(k)}" data-g="hard"`)}${btn("Lembrei","grade",`data-k="${esc(k)}" data-g="good"`,"g")}</div>`:`<div class="btns">${btn("Revelar","flip",`data-k="${esc(k)}"`,"p full")}</div>`}</div>`;
}
const ROLE=[["Entrevista","a recruiter interviewing me for a junior analyst role at an asset manager"],["Aeroporto","an airline agent at check-in when my bag is overweight"],["Restaurante","a waiter when my order is wrong"],["Reunião","my manager in a weekly status meeting"],["Conversa informal","a new friend chatting about weekends and hobbies"],["Networking","a stranger at a financial industry event"],["Intercâmbio","a host family member on my first day in Europe"],["Apresentação profissional","an investor asking questions after my presentation about investment funds"]];
const rolePrompt=r=>"Role-play: you are "+r+". My level is "+S.settings.phase+". Speak naturally, one question at a time. After 8 turns, correct my mistakes and show better phrases.";
const TECH_MORE=[["Chorusing",["Escolha um refrão ou diálogo curto.","Fale junto, ao mesmo tempo, várias vezes.","Imite ritmo, entonação e connected speech."]],["Sentence mining",["Pegue frases de conteúdo real que você entendeu.","Prefira as reutilizáveis com 1 novidade.","Envie poucas para a revisão."]],["Leitura ativa",["Resuma sem olhar.","Responda: quem, o quê, por quê?","Explique uma ideia e recupere o vocabulário."]],["Escrita ativa",["Escreva sem consultar.","Peça correção.","Anote erros que se repetem."]],["Interação com cena (8 passos)",["Assista a uma cena conhecida.","Pause antes da resposta do personagem.","Responda em inglês.","Formule uma pergunta.","Expresse uma opinião.","Anote o que faltou.","Pesquise alternativas naturais.","Repita a cena."]]];
function vSpeaking(){
  const c=curUnit(),u=c.u,d=S.days[today()]||{};
  let h=unitSelect();
  const P=(id,t,show,prompt)=>det("s"+id,t,`<p>${esc(show)}</p>${promptBox(prompt)}`);
  h+=`<h2>Speaking</h2>`+P("conv","💬 Conversação",u.title,u.ai)+P("sim","🎭 Simulação da semana",u.rp2,u.rp)+P("int","💼 Entrevista profissional","5 perguntas, uma por vez.","You are an interviewer at an asset manager. Ask 5 questions, one at a time, about "+u.e+" and my career. Then give feedback and 5 better expressions.")+P("deb","⚖️ Debate",u.op,"Debate with me: "+u.op+" Disagree politely, one point at a time, then correct my English.")+P("tu","🧑‍🤝‍🧑 Conversa com pessoa real",u.tu,null)+P("ch","🏁 Desafio gravado",u.ch,"Here is a transcript of my speech. Give me 1 strength, 3 mistakes and 5 better expressions:");
  h+=det("roles","🌍 Roleplays por situação",ROLE.map(r=>`<p><b>${r[0]}</b></p>${promptBox(rolePrompt(r[1]))}`).join(""));
  const canRec=!!(navigator.mediaDevices&&window.MediaRecorder);
  h+=`<h2>Gravador</h2><div class="card">${canRec?`<p class="sub">A gravação fica só nesta sessão. Baixe se quiser comparar depois.</p><div class="btns">${ui.rec&&ui.rec.on?btn("⏹ Parar","recstop","","p"):btn("🎙️ Gravar","recstart","","p")}</div>${ui.recUrl?`<audio controls src="${ui.recUrl}" style="width:100%;margin-top:10px"></audio><a class="btn sm" download="fala-${today()}.${ui.recExt}" href="${ui.recUrl}">Baixar gravação</a>`:""}`:`<p class="sub">Este navegador não permite gravar. Use o gravador do celular.</p>`}</div>`;
  const text=S.drafts.writing||"";
  h+=`<h2>Produção escrita</h2><div class="card"><p>${esc(u.wr)}</p><textarea data-input="draft" data-id="writing" style="min-height:180px" aria-label="Seu texto">${esc(text)}</textarea><p class="sub" id="wc">${(text.trim().match(/\S+/g)||[]).length} palavras</p>
   <div class="btns">${btn("Salvar texto","wsave","","p sm")}${btn("📋 Copiar prompt + texto","wcopy","","sm")}</div></div>`;
  h+=det("wh","Textos salvos ("+S.writings.length+")",S.writings.slice().reverse().map(w=>`<p class="sub">${fmtDate(w.date)} · ${esc(w.prompt)}</p><p style="white-space:pre-wrap">${esc(w.text)}</p>`).join("")||"<p class='sub'>Nenhum.</p>");
  h+=`<h2>Caderno de lacunas</h2>`+promptBox("How would a native say these ideas, casually and professionally? My ideas in Portuguese: "+S.gaps.filter(g=>!g.en).map(g=>g.pt).join("; "),"Pedir a forma natural")+gapForm()+S.gaps.slice().reverse().map(g=>`<div class="card"><div class="sub">${esc(g.pt)}</div><label class="l">Em inglês<input data-input="gapen" data-id="${esc(g.id)}" value="${esc(g.en||"")}"></label><div class="btns">${g.en?spk(g.en):""}${btn(g.used?"✓ Usei em outra situação":"Usei em outra situação","gapused",`data-id="${esc(g.id)}"`,"sm")}${btn("Revisar","gapsend",`data-id="${esc(g.id)}"`,"sm")}${btn("Excluir","gapdel",`data-id="${esc(g.id)}"`,"sm")}</div></div>`).join("");
  const diffs=Object.keys(S.days).sort().reverse().flatMap(k=>Object.entries(S.days[k].notes||{}).filter(x=>x[1]).map(([b,t])=>[k,b,t]));
  h+=det("dh","Histórico de dificuldades ("+diffs.length+")",diffs.slice(0,40).map(x=>`<p><span class="sub">${fmtDate(x[0])} · ${(BLOCKS.find(b=>b[0]===x[1])||[0,x[1]])[1]}</span><br>${esc(x[2])}</p>`).join("")||"<p class='sub'>Nenhuma registrada.</p>");
  h+=`<h2>Atividades longas (35 min)</h2>`+V1.MAIN.map((f,i)=>{const a=f(u);return det("main"+i,a.ic+" "+esc(a.t),`<p class="sub">${esc(a.res)}</p>${ol(a.steps)}${promptBox(a.prompt)}`);}).join("");
  h+=`<h2>Técnicas de imersão</h2><p class="sub">"Usar hoje" troca o bloco de speaking do dia.</p>`+V1.IM_ORDER.map(k=>{const t=V1.IM[k];return det("t"+k,t.ic+" "+esc(t.t),`<p class="sub">${esc(t.res(u))}</p>${ol(t.steps)}${promptBox(t.prompt?t.prompt(u):null)}${btn(d.technique===k?"✓ Escolhida":"Usar hoje","usetech",`data-v="${k}"`,"p full")}`);}).join("")+TECH_MORE.map((t,i)=>det("tm"+i,t[0],ol(t[1]))).join("");
  return h;
}
function vPraticar(){
  if(ui.quiz)return vQuiz();
  let h=`<div class="filters" role="group" aria-label="Modalidade">${PTABS.map(t=>`<button type="button" class="f" data-act="ptab" data-v="${t[0]}" aria-pressed="${ui.ptab===t[0]}">${t[1]}</button>`).join("")}</div>`;
  const c=curUnit(),t=ui.ptab;
  if(t==="grammar")h+=unitSelect()+`<div class="card"><h3>${esc(c.u.g.t)}</h3><p>${esc(c.u.g.r)}</p><div class="ex">${esc(c.u.g.x)}</div>${btn("Começar 4 exercícios","quiz",`data-v="grammar"`,"p full")}<p class="sub">Múltipla escolha, lacuna, erro e ordem das palavras.</p></div>`+history("grammar");
  if(t==="vocabulary")h+=vReview()+unitSelect()+`<div class="card"><h3>Exercícios</h3><div class="btns">${btn("Tradução em contexto","quiz",`data-v="vtr"`,"p full")}${btn("Completar frases","quiz",`data-v="vgap"`,"full")}${btn("Recuperar palavras difíceis","quiz",`data-v="vhard"`,"full")}</div></div>`+history("vocabulary");
  if(t==="reading")h+=unitSelect()+`<div class="card"><h3>Texto e compreensão</h3><p class="sub">Ideia principal e informações do texto. São textos curtos; complemente com leituras longas da Biblioteca.</p>${btn("Ler e responder","quiz",`data-v="reading"`,"p full")}</div>`+history("reading");
  if(t==="listening")h+=unitSelect()+`<div class="card"><h3>Escutar e responder</h3><p class="sub">Usa a voz sintética do aparelho. A transcrição aparece no final. Para fala natural, use os conteúdos da Biblioteca.</p>${btn("Começar","quiz",`data-v="listening"`,"p full")}</div>`+history("listening");
  if(t==="speaking")h+=vSpeaking();
  return h;
}

/* ---------- PROGRESSO ---------- */
const CRIT=["Fluência","Vocabulário","Gramática","Clareza e cumprimento da tarefa"];
function rubricForm(aid,title,task,skill="production"){
  const a=S.assess.find(x=>x.id===aid);if(!a)return "";
  if(a.scores[skill])return `<div class="banner"><b>${title} registrado: ${a.scores[skill][0]}/${a.scores[skill][1]}</b>Autoavaliação.</div>`;
  return `<div class="card"><h3>${title}: autoavaliação</h3><p>${esc(task)}</p><p class="sub">O app não corrige fala nem escrita. Use o retorno do Copilot, professor ou parceiro. 0 = não consegui · 2 = com dificuldade · 4 = com folga.</p>${CRIT.map((c,i)=>`<label class="l">${c}<select id="r-${skill}-${i}">${opts([["","Escolha"],[0,0],[1,1],[2,2],[3,3],[4,4]],"")}</select></label>`).join("")}<div class="btns">${btn("Registrar","rubric",`data-id="${aid}" data-v="${skill}"`,"p")}</div></div>`;
}
const sum=a=>a.reduce((x,y)=>x+y,0);
function skillLine(skill){
  const l=S.ex.filter(e=>e.skill===skill).slice(-10),ok=sum(l.map(e=>e.ok)),t=sum(l.map(e=>e.total));
  const self=S.assess.filter(a=>a.scores&&a.scores[skill]).slice(-1)[0];
  const ext=S.assess.filter(a=>a.type==="externa"&&a.skill===skill).slice(-1)[0];
  let p=[];
  if(skill==="reading"||skill==="listening")p.push(t?`Exercícios do app: ${Math.round(ok/t*100)}% (${ok}/${t}, últimos resultados)`:"Sem exercícios ainda");
  else{p.push(self?`Autoavaliação: ${self.scores[skill][0]}/${self.scores[skill][1]} em ${fmtDate(self.date)}`:"Sem autoavaliação");p.push("O app não mede essa habilidade de forma objetiva.");}
  if(ext)p.push(`Externa: ${esc(ext.result)} (${esc(ext.source)}, ${fmtDate(ext.date)})`);
  return `<div class="card"><h3>${SKN[skill]}</h3>${p.map(x=>`<div class="sub">${x}</div>`).join("")}</div>`;
}
function phaseEvidence(){
  const ph=S.settings.phase,since=S.settings.phaseStart[ph]||"0000";
  const m=S.assess.filter(a=>a.type==="mensal"&&a.date>=since).slice(-2);
  const good=m.length>=2&&m.every(a=>["reading","listening","writing","speaking"].every(s=>a.scores[s]&&a.scores[s][0]/a.scores[s][1]>=.75));
  const ext=S.assess.some(a=>a.type==="externa"&&a.date>=since);
  return {good,ext};
}
function recos(){
  const out=[];
  ["grammar","vocabulary","reading","listening"].forEach(s=>{const l=S.ex.filter(e=>e.skill===s).slice(-6),ok=sum(l.map(e=>e.ok)),t=sum(l.map(e=>e.total));if(t>=4&&ok/t<.7)out.push(`${SKN[s]} está em ${Math.round(ok/t*100)}%: refaça as unidades ${[...new Set(l.filter(e=>e.ok<e.total).map(e=>e.unit))].slice(0,3).join(", ")}.`);});
  if(dueCards().length>20)out.push("Há muitos cartões vencidos: revise antes de adicionar novos.");
  const sp=[...Array(7)].filter((_,i)=>(S.days[iso(addDays(new Date(),-i))]||{blocks:{}}).blocks.speak).length;
  if(sp<5)out.push("Speaking em "+sp+" dos últimos 7 dias. É sua prioridade: tente todos os dias.");
  return out.length?out:["Sem alertas com os dados atuais."];
}
function vProgresso(){
  const keys=Object.keys(S.days),studied=keys.filter(k=>statusOf(k)!=="none").length,full=keys.filter(k=>statusOf(k)==="full").length,ess=keys.filter(k=>statusOf(k)==="essential").length;
  const ok=sum(S.ex.map(e=>e.ok)),tot=sum(S.ex.map(e=>e.total));
  const st=(v,l)=>`<div class="st"><b>${v}</b><span>${l}</span></div>`;
  let h=`<div class="card"><div class="stats">${st(streak()+" 🔥","sequência atual")}${st(bestStreak(),"melhor sequência")}${st(studied,"dias estudados")}${st(full,"dias completos")}${st(ess,"dias essenciais")}${st(sum(keys.map(minsOf)),"minutos registrados")}${st(S.ex.length,"séries de exercícios")}${st(tot?Math.round(ok/tot*100)+"%":"–","taxa de acertos")}${st(Object.values(S.srs).filter(c=>c.reviews).length,"expressões revisadas")}${st(Object.keys(S.srs).filter(k=>stateOf(k)==="dominada").length,"dominadas")}</div><p class="sub">Frequência mostra constância, não comprova mudança de nível.</p></div>`;
  const period=(title,keyFn,label)=>{const m={};keys.forEach(k=>{if(statusOf(k)==="none")return;const g=keyFn(k),r=m[g]||(m[g]=[0,0,0,0]);r[0]++;r[1]+=minsOf(k);});S.ex.forEach(e=>{const g=keyFn(e.date),r=m[g]||(m[g]=[0,0,0,0]);r[2]+=e.ok;r[3]+=e.total;});
    const g=Object.keys(m).sort().reverse().slice(0,8);return `<h2>${title}</h2><div class="card">${g.length?`<table><tr><th>Período</th><th>Dias</th><th>Min</th><th>Acertos</th></tr>${g.map(x=>`<tr><td>${label(x)}</td><td>${m[x][0]}</td><td>${m[x][1]}</td><td>${m[x][3]?Math.round(m[x][2]/m[x][3]*100)+"%":"–"}</td></tr>`).join("")}</table>`:`<p class="sub">Sem dados.</p>`}</div>`;};
  h+=period("Resultados semanais",k=>iso(monday(parseD(k))),x=>"sem. "+fmtDate(x))+period("Resultados mensais",k=>k.slice(0,7),x=>x.slice(5)+"/"+x.slice(0,4));
  h+=`<h2>As quatro habilidades</h2>`+["reading","listening","writing","speaking"].map(skillLine).join("");
  h+=`<h2>Avaliações</h2><div class="card"><p class="sub">Semanal: vocabulário, gramática, compreensão e produção. Mensal: reading, listening, writing e speaking.</p><div class="btns">${btn("Fazer semanal","assess",`data-v="semanal"`,"p")}${btn("Fazer mensal","assess",`data-v="mensal"`)}</div></div>`;
  const pend=S.assess.filter(a=>a.type!=="externa"&&(a.type==="semanal"?!a.scores.production:!a.scores.writing||!a.scores.speaking)).slice(-1)[0];
  if(pend)h+=det("pend","Completar autoavaliação pendente de "+fmtDate(pend.date),pend.type==="semanal"?rubricForm(pend.id,"Desafio de produção",curUnit().u.ch):rubricForm(pend.id,"Writing",curUnit().u.wr,"writing")+rubricForm(pend.id,"Speaking",curUnit().u.op,"speaking"));
  h+=det("ext","Registrar avaliação externa",`<div class="form"><select id="es" aria-label="Habilidade">${opts(["reading","listening","writing","speaking"].map(s=>[s,SKN[s]]),"speaking")}</select><input id="ef" placeholder="Fonte (EF SET, professor...)" aria-label="Fonte"><input id="er" placeholder="Resultado (ex.: B1+, 52/100)" aria-label="Resultado"><input id="ed" type="date" value="${today()}" aria-label="Data">${btn("Salvar","extadd","","p")}</div>`);
  h+=`<div class="card">${S.assess.length?`<table>${S.assess.slice().reverse().slice(0,20).map(a=>`<tr><td>${fmtDate(a.date)}</td><td>${esc(a.type)}</td><td>${a.type==="externa"?esc(SKN[a.skill]+": "+a.result+" ("+a.source+")"):Object.entries(a.scores||{}).map(([s,v])=>esc((SKN[s]||s)+" "+v[0]+"/"+v[1])).join(", ")}</td></tr>`).join("")}</table>`:`<p class="sub">Nenhuma avaliação ainda.</p>`}</div>`;
  const errs={};S.ex.slice(-60).forEach(e=>arr(e.wrong).forEach(w=>{const k=w.q+" → "+w.right;errs[k]=(errs[k]||0)+1;}));
  const top=Object.entries(errs).sort((a,b)=>b[1]-a[1]).slice(0,6);
  h+=`<h2>Erros frequentes</h2><div class="card">${top.length?top.map(e=>`<p>${esc(e[0])} <span class="tag">${e[1]}x</span></p>`).join(""):`<p class="sub">Nenhum erro registrado.</p>`}</div><h2>Recomendações</h2><div class="card">${recos().map(r=>`<p>• ${esc(r)}</p>`).join("")}</div>`;
  const ph=S.settings.phase,ev=phaseEvidence(),info=unitInfo();
  h+=`<h2>Jornada B1 → C1</h2><div class="card"><h3>${PHASES[ph].name}</h3><p>${PHASES[ph].goal}</p><p class="sub">${PHASES[ph].focus}</p>
   <p class="sub">Evidência para avançar: duas mensais seguidas com 75% ou mais nas quatro habilidades <b>${ev.good?"✔":"(ainda não)"}</b> e, de preferência, uma avaliação externa <b>${ev.ext?"✔":"(ainda não)"}</b>. Dias estudados não contam para isso.</p>
   <label class="l">Fase em estudo (pode voltar para revisar)<select data-change="phase">${opts(Object.entries(PHASES).map(([k,v])=>[k,v.name]),ph)}</select></label>
   <label class="l">Unidade da semana<select data-change="unit">${opts([["auto","Automática (pela data)"],...UNITS[ph].map((u,i)=>[i,(i+1)+". "+u.title])],info.manual?info.i:"auto")}</select></label>
   <label class="l">Início desta fase<input type="date" data-change="start" value="${esc(S.settings.phaseStart[ph]||S.settings.start)}"></label></div>`;
  h+=det("plan","Ver unidades das três fases",Object.keys(PHASES).map(k=>`<p><b>${PHASES[k].name}</b></p>${ol(UNITS[k].map(u=>u.title))}`).join(""));
  h+=det("est","Quanto tempo até o C1?",`<p>Referência de planejamento, com 60 min ativos por dia e imersão:</p><p>• B1 inicial → B2: cerca de 9 a 15 meses<br>• B2 → C1: mais 12 a 24 meses</p><p class="sub">Não é garantia. Muda com frequência de conversa, qualidade do feedback e diferenças pessoais. Reveja com as avaliações. C1 depende de demonstrar as competências do CEFR, não de cumprir horas.</p>`);
  h+=`<h2>Backup e dados</h2><div class="card"><p class="sub">Os dados ficam só neste navegador (${Store.idbOk?"IndexedDB + cópia local":"armazenamento local"}). Exporte um backup toda semana.</p><div class="btns">${btn("⬇ Exportar backup","export","","p")}<label class="btn">⬆ Importar<input type="file" id="imp" accept=".json,application/json" hidden></label>${btn("Exportar cartões (Anki)","anki")}${btn("Procurar dados antigos","mig")}${(()=>{try{return localStorage.getItem(LS_PREV)?btn("Desfazer importação","undoimp"):""}catch(e){return ""}})()}${btn("Zerar tudo","reset")}</div></div>`;
  return h;
}

/* ---------- render ---------- */
const TABS=[["hoje","📅","Hoje"],["rotina","⏰","Rotina"],["biblioteca","🗂️","Biblioteca"],["praticar","🎯","Praticar"],["progresso","📊","Progresso"]];
function renderHead(){
  const now=new Date(),h=now.getHours(),k=today(),m=minsOf(k),goal=S.settings.mode==="full"?60:25,s=streak(),i=unitInfo();
  $("#head").innerHTML=`<div class="row"><div><h1>${h<12?"Bom dia":h<18?"Boa tarde":"Boa noite"}, André! 👋</h1><div class="date">${esc(now.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"}))}</div></div><div class="ring" style="--p:${Math.min(100,m/goal*100)}" role="img" aria-label="${m} de ${goal} minutos"><div><span>${m}<small>de ${goal} min</small></span></div></div></div><div class="chips"><span class="chip">🔥 ${s} ${s===1?"dia seguido":"dias seguidos"}</span><span class="chip">${i.u.em} ${i.ph} · unidade ${i.i+1}</span></div>`;
}
function render(){
  renderHead();
  $("#nav").innerHTML=TABS.map(t=>`<button type="button" data-act="tab" data-v="${t[0]}" aria-selected="${ui.tab===t[0]}" ${ui.tab===t[0]?'aria-current="page"':""}><span aria-hidden="true">${t[1]}</span>${t[2]}</button>`).join("");
  try{$("#main").innerHTML=({hoje:vHoje,rotina:vRotina,biblioteca:vBiblioteca,praticar:vPraticar,progresso:vProgresso})[ui.tab]();}
  catch(e){console.error(e);$("#main").innerHTML=`<div class="note">Algo falhou nesta tela. Seus dados não foram apagados.</div>${btn("Exportar backup","export","","p")}`;}
  paintTimer();
}

/* ---------- utilidades ---------- */
function toast(t){const e=$("#toast");e.textContent=t;e.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("show"),2600);}
function speak(t,rate=.9){if(!hasTTS()){toast("Este navegador não tem síntese de voz.");return;}try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="en-US";u.rate=rate;u.onerror=e=>{if(!["interrupted","canceled"].includes(e.error))toast("Não consegui reproduzir a voz.");};speechSynthesis.speak(u);}catch(e){toast("Não consegui reproduzir a voz.");}}
function copy(t){const done=()=>toast("Copiado ✓"),fb=()=>{const a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand("copy");}catch(e){}a.remove();toast(ok?"Copiado ✓":"Não foi possível copiar. Selecione o texto.");};navigator.clipboard?.writeText?navigator.clipboard.writeText(t).then(done,fb):fb();}
function download(name,text,type){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);}
const exportBackup=()=>download("meu-ingles-backup-"+today()+".json",JSON.stringify({app:"meu-ingles-diario",version:3,exportedAt:new Date().toISOString(),state:S},null,1),"application/json");
function importText(text){
  let x;try{x=JSON.parse(text);}catch(e){toast("Arquivo inválido: não é um JSON.");return;}
  const v3=x&&x.app==="meu-ingles-diario"&&x.version===3&&isObj(x.state)&&isObj(x.state.days)&&isObj(x.state.settings);
  const kind=v3?null:detectFormat(x);
  if(!v3&&!kind){toast("Este arquivo não é um backup do Meu Inglês.");return;}
  const msg=v3?"Substituir os dados atuais pelo backup de "+String(x.exportedAt||"").slice(0,10)+" ("+Object.keys(x.state.days).length+" dias)? Uma cópia dos dados atuais fica guardada.":"Backup de versão antiga. Somar esses dados aos atuais?";
  if(!confirm(msg))return;
  try{localStorage.setItem(LS_PREV,JSON.stringify(S));}catch(e){if(!confirm("Não consegui guardar uma cópia dos dados atuais. Continuar?"))return;}
  if(v3)S=normalize(x.state);else migrateInto(S,kind,x);
  save();render();toast("Importado ✓");
}
function runMigration(manual){
  const old=readOld().filter(o=>manual||!S.migrated[o.kind]);
  old.forEach(o=>{try{migrateInto(S,o.kind,o.data);S.migrated[o.kind]=today();}catch(e){console.error(e);}});
  if(old.length){save();toast("Dados da versão anterior recuperados ✓");}else if(manual)toast("Nenhum dado antigo neste endereço.");
  return old.length;
}

/* ---------- timer ---------- */
const remaining=()=>{const t=S.timer;return !t?0:t.end?Math.max(0,t.end-Date.now()):t.left;};
function paintTimer(){
  const t=S.timer,el=$("#timerbar");el.hidden=!t;document.body.classList.toggle("timing",!!t);if(!t)return;
  const ms=remaining(),s=Math.ceil(ms/1000),over=ms<=0;
  const sig=[t.label,!!t.end,over].join();
  if(el.dataset.sig!==sig){el.dataset.sig=sig;el.innerHTML=`<b id="tm"></b><span>${over?"Tempo! Marque se concluiu.":esc(t.label)}</span>${over?"":t.end?btn("Pausar","tpause"):btn("Retomar","tresume","","p")}${btn("Fechar","tstop")}`;}
  $("#tm").textContent=pad(Math.floor(s/60))+":"+pad(s%60);
}
function beep(){try{const C=window.AudioContext||window.webkitAudioContext,c=new C(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=880;g.gain.value=.15;o.start();setTimeout(()=>{o.stop();c.close();},500);navigator.vibrate?.([300,150,300]);}catch(e){}}
setInterval(()=>{if(!S||!S.timer)return;if(S.timer.end&&remaining()<=0&&!S.timer.rang){S.timer.rang=true;S.timer.left=0;S.timer.end=0;save();beep();toast("⏱ Tempo!");}paintTimer();},500);

/* ---------- gravador ---------- */
async function recStart(){
  try{const stream=await navigator.mediaDevices.getUserMedia({audio:true}),chunks=[],mr=new MediaRecorder(stream);
    mr.ondataavailable=e=>chunks.push(e.data);
    mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());if(ui.recUrl)URL.revokeObjectURL(ui.recUrl);const type=mr.mimeType||"audio/webm";ui.recExt=type.includes("mp4")?"m4a":type.includes("ogg")?"ogg":"webm";ui.recUrl=URL.createObjectURL(new Blob(chunks,{type}));ui.rec=null;render();};
    mr.start();ui.rec={mr,on:true};render();
  }catch(e){toast("Sem acesso ao microfone. Verifique a permissão.");}
}

/* ---------- eventos ---------- */
const val=id=>($("#"+id)?.value||"").trim();
const ACT={
  tab:t=>{ui.tab=t.dataset.v;ui.open=null;ui.quiz=null;render();scrollTo(0,0);},
  ptab:t=>{ui.tab="praticar";ui.ptab=t.dataset.v;ui.quiz=null;render();scrollTo(0,0);},
  mode:t=>{S.settings.mode=t.dataset.v;save();render();},
  open:t=>{ui.open=ui.open===t.dataset.id?null:t.dataset.id;render();},
  block:t=>{const id=t.dataset.id,m=PLAN[S.settings.mode][id],k=today(),d=dayObj(S,k),before=statusOf(k);
    if(d.blocks[id]>=m)delete d.blocks[id];else d.blocks[id]=m;save();render();const a=statusOf(k);if(a!==before&&(a==="full"||a==="essential"))toast(STN[a]+" registrado 🔥");},
  untech:()=>{delete dayObj(S,today()).technique;save();render();},
  usetech:t=>{dayObj(S,today()).technique=t.dataset.v;save();ui.tab="hoje";ui.open="speak";render();scrollTo(0,0);toast("Técnica escolhida para hoje");},
  moment:t=>{const d=dayObj(S,today()),id=t.dataset.id;if(d.moments[id])delete d.moments[id];else d.moments[id]=1;save();render();},
  setup:t=>{const i=t.dataset.i;S.setup[i]=!S.setup[i];save();render();},
  histall:()=>{ui.histAll=true;render();},
  speak:t=>speak(decodeURIComponent(t.dataset.t)),
  say:t=>speak(decodeURIComponent(t.dataset.t),+t.dataset.r),
  shut:()=>window.speechSynthesis?.cancel(),
  copy:t=>copy(decodeURIComponent(t.dataset.t)),
  tstart:t=>{if(S.timer&&remaining()>0&&!confirm("Substituir o timer em andamento?"))return;const ms=t.dataset.min*60000;S.timer={label:t.dataset.label,end:Date.now()+ms,left:ms};save();paintTimer();},
  tpause:()=>{S.timer.left=remaining();S.timer.end=0;save();paintTimer();},
  tresume:()=>{S.timer.end=Date.now()+S.timer.left;save();paintTimer();},
  tstop:()=>{S.timer=null;save();paintTimer();},
  vfav:t=>{const c=S.srs[t.dataset.k]||(S.srs[t.dataset.k]={});c.fav=!c.fav;save();render();},
  vsend:t=>{const m=sendReview(t.dataset.k);if(m){render();toast("Expressão "+m);}},
  vmore:()=>{ui.voc.n+=20;render();},
  flip:t=>{ui.flip=t.dataset.k;render();},
  grade:t=>{grade(t.dataset.k,t.dataset.g);ui.flip=null;render();},
  gapadd:()=>{const pt=val("gpt"),en=val("gen");if(!pt){toast("Escreva o que quis dizer.");return;}S.gaps.push({id:"g"+Date.now(),date:today(),pt,en});save();render();toast("Lacuna salva ✓");},
  gapused:t=>{const g=S.gaps.find(x=>x.id===t.dataset.id);g.used=!g.used;save();render();},
  gapdel:t=>{if(!confirm("Excluir esta lacuna?"))return;S.gaps=S.gaps.filter(x=>x.id!==t.dataset.id);delete S.srs["gap:"+t.dataset.id];save();render();},
  gapsend:t=>{const g=S.gaps.find(x=>x.id===t.dataset.id);if(!g.en){toast("Preencha primeiro a forma em inglês.");return;}const m=sendReview("gap:"+g.id,{term:g.en,tr:g.pt,ex:""});if(m){render();toast("Frase "+m);}},
  libvoc:t=>{ui.libVoc=t.dataset.v==="1";render();},
  libfav:()=>{ui.lib.fav=!ui.lib.fav;render();},
  fav:t=>{const id=t.dataset.id;S.fav[id]=!S.fav[id];save();render();},
  seen:t=>{const id=t.dataset.id;S.seen[id]=!S.seen[id];save();render();},
  delc:t=>{if(!confirm("Remover este conteúdo?"))return;S.custom=S.custom.filter(x=>x.id!==t.dataset.id);save();render();},
  addc:()=>{const title=val("nt"),url=val("nu");if(!title){toast("Digite um título.");return;}if(url&&!safeUrl(url)){toast("O link precisa começar com https://");return;}
    S.custom.push({id:"c"+Date.now(),type:val("ny"),t:title,cat:val("nc")||"Meu",min:Math.min(600,Math.max(1,parseInt(val("nm"),10)||10)),lv:+val("nl"),url});ui.d_add=false;save();render();toast("Adicionado ✓");},
  addf:()=>{const n=val("nf");if(!n){toast("Digite o nome da pasta.");return;}if(S.folders.includes(n)){toast("Essa pasta já existe.");return;}S.folders.push(n);save();render();},
  delf:t=>{const n=S.folders[+t.dataset.i];if(!confirm("Excluir a pasta? Os conteúdos continuam na biblioteca."))return;S.folders.splice(+t.dataset.i,1);Object.values(S.meta).forEach(m=>{if(m.folder===n)m.folder="";});ui.lib.folder="all";save();render();},
  quiz:t=>{const c=curUnit(),v=t.dataset.v,unit=c.ph+" "+(c.i+1),meta={unit};
    if(v==="grammar")startQuiz("Grammar",gqs(c),meta);
    if(v==="reading")startQuiz("Reading",rqs(c),meta);
    if(v==="listening")startQuiz("Listening",lqs(c),Object.assign({listen:[c.q.l.t]},meta));
    if(v==="vtr")startQuiz("Tradução em contexto",vocabQs("tr"),meta);
    if(v==="vgap")startQuiz("Completar frases",vocabQs("gap"),meta);
    if(v==="vhard")startQuiz("Palavras difíceis",vocabQs("hard"),meta);},
  assess:t=>{ui.vunit=null;const c=curUnit(),type=t.dataset.v,unit=c.ph+" "+(c.i+1);let qs,listen;
    if(type==="semanal"){qs=[...shuffle(vocabQs("tr",2).concat(vocabQs("gap",2))),...gqs(c),...rqs(c),...lqs(c)];listen=[c.q.l.t];}
    else{const n=UNITS[c.ph].length,cs=[0,1,2,3].map(x=>{const i=(c.i-x+n)%n;return {q:QZ[QOFF[c.ph]+i]};});qs=[...cs.flatMap(rqs),...cs.flatMap(lqs)];listen=cs.map(x=>x.q.l.t);}
    ui.tab="praticar";startQuiz("Avaliação "+type,qs,{unit,assess:type,listen});},
  ans:t=>answer(t.dataset.v),
  gapok:()=>{const v=val("gap");if(!v){toast("Digite uma resposta.");return;}answer(v);},
  pick:t=>{const q=ui.quiz.qs[ui.quiz.i];if(!ui.quiz.answered){q.pick.push(+t.dataset.n);render();}},
  unpick:t=>{const q=ui.quiz.qs[ui.quiz.i];if(!ui.quiz.answered){q.pick.splice(+t.dataset.n,1);render();}},
  ordok:()=>{const q=ui.quiz.qs[ui.quiz.i];if(q.pick.length<q.pool.length){toast("Use todas as palavras.");return;}answer(q.pick.map(i=>q.pool[i]).join(" "));},
  next:()=>{window.speechSynthesis?.cancel();const z=ui.quiz;if(z.i+1<z.qs.length){z.i++;z.answered=null;render();scrollTo(0,0);}else finishQuiz();},
  qclose:()=>{if(ui.quiz&&!ui.quiz.done&&ui.quiz.res.length&&!confirm("Sair sem salvar este exercício?"))return;window.speechSynthesis?.cancel();ui.quiz=null;render();},
  rubric:t=>{const a=S.assess.find(x=>x.id===t.dataset.id),sk=t.dataset.v,s=CRIT.map((_,i)=>val("r-"+sk+"-"+i));if(s.some(x=>x==="")){toast("Avalie os quatro critérios.");return;}a.scores[sk]=[sum(s.map(Number)),16];save();render();toast("Registrado ✓");},
  extadd:()=>{const source=val("ef"),result=val("er"),date=val("ed");if(!source||!result||!DATE_RE.test(date)){toast("Preencha fonte, resultado e data.");return;}S.assess.push({id:"a"+Date.now(),type:"externa",skill:val("es"),source,result,date,scores:{}});ui.d_ext=false;save();render();toast("Avaliação externa salva ✓");},
  wsave:()=>{const t=(S.drafts.writing||"").trim();if(!t){toast("Escreva o texto primeiro.");return;}S.writings.push({date:today(),prompt:curUnit().u.wr,text:t});save();render();toast("Texto salvo ✓");},
  wcopy:()=>{const t=(S.drafts.writing||"").trim();if(!t){toast("Escreva o texto primeiro.");return;}copy("Correct my text, explain each mistake in simple English (and Portuguese if needed), then rewrite it naturally.\n\nTask: "+curUnit().u.wr+"\n\n"+t);},
  recstart:recStart, recstop:()=>ui.rec?.mr.stop(),
  export:()=>{exportBackup();toast("Backup gerado. Guarde o arquivo.");},
  anki:()=>{const keys=Object.keys(S.srs).filter(k=>S.srs[k].due&&(VMAP[k]||S.srs[k].custom));const list=keys.length?keys.map(cardInfo):dailyVoc();const c=s=>String(s||"").replace(/[\t\r\n]+/g," ");
    download("anki-meu-ingles-"+today()+".txt","#separator:tab\n#html:false\n#columns:Front\tBack\tExample\tTags\n#tags column:4\n"+list.map(v=>[c(v.tr),c(v.term),c([v.ex,(S.srs[v.k]||{}).sentence].filter(Boolean).join(" | ")),"meu-ingles "+v.lv].join("\t")).join("\n"),"text/plain");toast(list.length+" cartões exportados"+(keys.length?"":" (expressões de hoje)"));},
  mig:()=>{runMigration(true);render();},
  undoimp:()=>{if(!confirm("Voltar aos dados de antes da última importação?"))return;try{S=normalize(JSON.parse(localStorage.getItem(LS_PREV)));localStorage.removeItem(LS_PREV);save();render();toast("Importação desfeita");}catch(e){toast("Não foi possível desfazer.");}},
  reset:()=>{if(!confirm("Apagar TODO o progresso deste aparelho?"))return;if(!confirm("Tem certeza? Exporte um backup antes. Apagar mesmo?"))return;const m=S.migrated;S=blankState();S.migrated=m;try{localStorage.removeItem(LS_PREV);}catch(e){}save();render();toast("Dados apagados");}
};
const meta=id=>S.meta[id]||(S.meta[id]={});
const card=k=>S.srs[k]||(S.srs[k]={});
document.addEventListener("click",e=>{const t=e.target.closest("[data-act]");if(!t||t.disabled||!S)return;ACT[t.dataset.act]?.(t);});
document.addEventListener("toggle",e=>{const d=e.target.dataset?.d;if(d!=null)ui["d_"+d]=e.target.open;},true);
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="gap"){e.preventDefault();ACT.gapok();}});
document.addEventListener("input",e=>{
  const t=e.target,k=t.dataset.input;if(!k)return;
  if(k==="lq"){ui.lib.q=t.value;$("#llist").innerHTML=libList();return;}
  if(k==="vq"){ui.voc.q=t.value;ui.voc.n=20;$("#vlist").innerHTML=vocList();return;}
  if(k==="note")dayObj(S,today()).notes[t.dataset.id]=t.value;
  if(k==="sent")card(t.dataset.k).sentence=t.value;
  if(k==="expr")meta(t.dataset.id).expr=t.value;
  if(k==="gapen"){const g=S.gaps.find(x=>x.id===t.dataset.id);g.en=t.value;if(S.srs["gap:"+g.id]?.custom)S.srs["gap:"+g.id].custom.term=t.value;}
  if(k==="draft"){S.drafts[t.dataset.id]=t.value;if($("#wc")&&t.dataset.id==="writing")$("#wc").textContent=(t.value.trim().match(/\S+/g)||[]).length+" palavras";}
  save();
});
document.addEventListener("change",e=>{
  const t=e.target,k=t.dataset.change,v=t.value;
  if(t.id==="imp"){const f=t.files[0];if(!f)return;if(f.size>5e6){toast("Arquivo grande demais.");return;}f.text().then(importText,()=>toast("Não consegui ler o arquivo."));t.value="";return;}
  if(!k)return;
  if(k==="time"){if(!/^\d\d:\d\d$/.test(v))return;S.times[t.dataset.id]=v;}
  else if(k==="transport")S.settings.transport=v;
  else if(k==="vdiff")card(t.dataset.k).diff=v;
  else if(k==="ldiff")meta(t.dataset.id).diff=v;
  else if(k==="lfolder")meta(t.dataset.id).folder=v;
  else if(k==="lf")ui.lib[t.dataset.f]=v;
  else if(k==="vf"){ui.voc[t.dataset.f]=v;ui.voc.n=20;}
  else if(k==="vunit")ui.vunit=+v;
  else if(k==="phase"){const ev=phaseEvidence(),order=["B1","B2","C1"];
    if(order.indexOf(v)>order.indexOf(S.settings.phase)&&!ev.good&&!confirm("Ainda não há evidência nas avaliações para avançar. Mudar de fase mesmo assim? Isso não significa que você atingiu o nível.")){render();return;}
    S.settings.phase=v;if(!S.settings.phaseStart[v])S.settings.phaseStart[v]=v==="B1"?S.settings.start:today();ui.vunit=null;}
  else if(k==="unit"){if(v==="auto")delete S.settings.unit[S.settings.phase];else S.settings.unit[S.settings.phase]=+v;ui.vunit=null;}
  else if(k==="start"){if(!DATE_RE.test(v))return;S.settings.phaseStart[S.settings.phase]=v;if(S.settings.phase==="B1")S.settings.start=v;}
  save();render();
});

/* ---------- início ---------- */
(async()=>{
  Store.onError=()=>toast("⚠ Não consegui salvar neste navegador. Exporte um backup.");
  S=await Store.load();
  runMigration(false);
  save();render();
  if(Store.warn)toast(Store.warn);
  navigator.storage?.persist?.().catch(()=>{});
  if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
  window.addEventListener("storage",e=>{if(e.key===LS_KEY&&e.newValue){try{S=normalize(JSON.parse(e.newValue));render();}catch(_){}}});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!ui.quiz&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName))render();});
  window.__ready=true;
})();
