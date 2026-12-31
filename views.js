/* Telas. Todo texto do usuário passa por esc(). */
"use strict";
const btn=(label,act,attrs="",cls="")=>`<button type="button" class="btn ${cls}" data-act="${act}" ${attrs}>${label}</button>`;
const det=(id,title,body,cls="card")=>`<details class="${cls}" data-d="${id}"${ui["d_"+id]?" open":""}><summary>${title}</summary>${body}</details>`;
const ol=a=>`<ol>${a.map(s=>`<li>${esc(s)}</li>`).join("")}</ol>`;
const promptBox=(p,title="Prompt para o Copilot")=>p?`<div class="prompt"><b>${title}</b><code>${esc(p)}</code><div class="btns">${btn("📋 Copiar","copy",`data-t="${esc(encodeURIComponent(p))}"`,"sm")}</div></div>`:"";
const spk=(t,label="Ouvir")=>`<button type="button" class="spk" data-act="speak" data-t="${esc(encodeURIComponent(t))}" aria-label="${label}: ${esc(t)}">🔊</button>`;
const opts=(list,sel)=>list.map(([v,l])=>`<option value="${esc(v)}"${String(v)===String(sel)?" selected":""}>${esc(l)}</option>`).join("");

/* ---------- cartão de expressão ---------- */
function vocCard(v){
  const c=S.srs[v.k]||{},st=stateOf(v.k),open=ui["d_v"+v.k];
  return `<div class="card"><div class="ph"><div><b>${esc(v.term)}</b><span>${esc(v.lv)} · ${esc(v.cat)}${v.est?" (estimada)":""} · ${st}</span></div>${spk(v.term)}</div>
  ${det("v"+v.k,"Ver tradução, exemplo e praticar",`<p><b>${esc(v.tr)}</b></p><p class="sub">Tema: ${esc(v.themes[0])}</p>
   ${v.ex?`<div class="ex">${esc(v.ex)} ${spk(v.ex,"Ouvir exemplo")}</div>`:`<p class="sub">Sem exemplo no app para este termo. <a href="https://dictionary.cambridge.org/search/english/direct/?q=${encodeURIComponent(v.term)}" target="_blank" rel="noopener">Ver exemplos no Cambridge</a> (abre fora do app).</p>`}
   <label class="l">Minha frase<textarea data-input="sent" data-k="${esc(v.k)}">${esc(c.sentence||"")}</textarea></label>
   <label class="l">Dificuldade<select data-change="vdiff" data-k="${esc(v.k)}">${opts([["","Não marcada"],["facil","Fácil"],["media","Média"],["dificil","Difícil"]],c.diff||"")}</select></label>
   <div class="btns">${btn(c.fav?"★ Favorita":"☆ Favoritar","vfav",`data-k="${esc(v.k)}" aria-pressed="${!!c.fav}"`,"sm")}${btn(c.due?"✓ Na revisão":"Enviar para revisão","vsend",`data-k="${esc(v.k)}"`,"sm p")}</div>`,"")}</div>`;
}

/* ---------- HOJE ---------- */
function vHoje(){
  const p=dayPlan(),k=today(),d=S.days[k]||{blocks:{},notes:{}},st=statusOf(k),mode=p.mode,ids=Object.keys(PLAN[mode]);
  const done=ids.filter(i=>d.blocks[i]>=PLAN[mode][i]).length,total=mode==="full"?60:25;
  let h=`<div class="seg" role="group" aria-label="Modo de estudo"><button type="button" data-act="mode" data-v="full" aria-pressed="${mode==="full"}">Completo · 60 min</button><button type="button" data-act="mode" data-v="essential" aria-pressed="${mode==="essential"}">Essencial · 25 min</button></div>`;
  if(st==="full"||st==="essential")h+=`<div class="banner"><b>✅ ${STN[st]} registrado</b>${st==="essential"?"Mantém sua sequência. Foram "+minsOf(k)+" minutos, não 60.":"Os quatro blocos foram feitos."}</div>`;
  h+=`<div class="card"><div class="sub">Tema da semana · ${PHASES[p.info.ph].name}${p.info.review?" · revisão":""}</div><div class="xl">${p.u.em} ${esc(p.u.e)}</div><div class="sub">${esc(p.u.title)} · Gramática: ${esc(p.u.g.t)}</div>
   <div class="bar" role="progressbar" aria-label="Progresso de hoje" aria-valuenow="${done}" aria-valuemin="0" aria-valuemax="${ids.length}"><i style="width:${done/ids.length*100}%"></i></div><div class="sub">${done} de ${ids.length} blocos do modo atual · ${minsOf(k)} min registrados</div></div>`;
  h+=`<h2>${DAYN[p.wd]} · ${total} minutos</h2>`;
  BLOCKS.filter(b=>ids.includes(b[0])).forEach(([id,name,ic])=>{
    const a=p.all[id],min=PLAN[mode][id],isDone=d.blocks[id]>=min,open=ui.open===id;
    h+=`<div class="item${isDone?" done":""}"><div class="top"><button type="button" class="check" data-act="block" data-id="${id}" aria-pressed="${isDone}" aria-label="Concluir ${name}">✓</button>
     <button type="button" class="open" data-act="open" data-id="${id}" aria-expanded="${open}"><span class="tx"><b>${ic} ${name}</b><span class="s">${esc(id==="speak"?a.title:a.obj)}</span></span><span class="min">${min} min</span><span class="chev" aria-hidden="true">▾</span></button></div>`;
    if(open){
      h+=`<div class="body"><div class="res"><b>Objetivo:</b> ${esc(a.obj)}</div><div class="res"><b>Material:</b> ${esc(a.mat)}</div>${ol(a.steps)}<div class="res"><b>Resultado esperado:</b> ${esc(a.out)}</div>${promptBox(a.prompt)}`;
      if(id==="input")h+=`<div class="btns"><a class="btn sm" href="${yt(p.u.yt)}" target="_blank" rel="noopener">Buscar vídeos</a>${btn("Abrir biblioteca","tab",`data-v="biblioteca"`,"sm")}</div>`;
      if(id==="vocab")h+=`<div class="btns">${btn("Praticar vocabulário","ptab",`data-v="vocabulary"`,"sm p")}</div>`;
      if(id==="speak")h+=`<div class="btns">${btn("Outras técnicas","ptab",`data-v="speaking"`,"sm")}${d.technique?btn("Voltar à atividade do dia","untech","","sm"):""}</div>`;
      h+=`<label class="l">Dificuldades deste bloco<textarea data-input="note" data-id="${id}">${esc((d.notes||{})[id]||"")}</textarea></label>
       <div class="btns">${btn("⏱ Timer de "+min+" min","tstart",`data-label="${name}" data-min="${min}"`,"p sm")}</div>
       <div class="btns">${btn(isDone?"Desmarcar":"✓ Concluir bloco","block",`data-id="${id}"`,"full "+(isDone?"":"g"))}</div></div>`;
    }
    h+=`</div>`;
  });
  h+=`<h2>5 expressões prioritárias</h2>`+dailyVoc().map(vocCard).join("");
  h+=`<h2>Registrar uma lacuna</h2>`+gapForm();
  h+=`<div class="card"><div class="sub">Micro-hábito (opcional)</div><b>${esc(p.u.mi)}</b></div>`;
  return h;
}
const gapForm=()=>`<div class="card form"><input id="gpt" placeholder="O que você quis dizer (português)" aria-label="Frase em português"><input id="gen" placeholder="Forma natural em inglês (se já souber)" aria-label="Frase em inglês">${btn("Salvar no caderno","gapadd","","p")}</div>`;

/* ---------- ROTINA ---------- */
const MOM=V1.MOMENTS.concat([{id:"m7",ic:"🏋️",n:"Academia",t:"19:00",what:u=>"Só áudio: playlist ou podcast em inglês."}]);
const EXTRA_SETUP=["Pesquisar no YouTube em inglês","Assistir a vídeos dos seus interesses em inglês","Criar uma playlist internacional","Salvar vídeos úteis","Reduzir aos poucos a legenda em português"];
const SETUP=V1.SETUP.concat(EXTRA_SETUP);
const MICRO=[["Pensar em inglês",["What am I doing?","What do I need to do next?","How was my day?"]],["Narrar ações",["I'm getting ready for work.","I need to check my schedule.","I'm making dinner."]],["Nomear objetos",["Olhe ao redor e identifique um objeto.","Pesquise o nome em inglês.","Crie uma frase com ele."]],["Falar sozinho",["Explique uma decisão.","Conte um acontecimento.","Descreva um plano.","Defenda uma opinião."]],["Recuperar lacunas",["Anote a frase em português.","Pesquise a forma natural.","Ouça a pronúncia.","Repita em voz alta.","Use em outra situação."]]];
function momentText(m,u){
  const riding=S.settings.transport==="piloto"&&(m.id==="m2"||m.id==="m4");
  if(riding)return "Pilotando ou dirigindo: só áudio já conhecido, iniciado antes de sair, sem tocar na tela. Se atrapalhar a atenção, fique sem.";
  const extra={m1:" Pense nos planos do dia: \"Today I'm going to...\".",m6:" Resuma o dia em 3 frases e revise 3 expressões."}[m.id]||"";
  return m.what(u)+extra;
}
function vRotina(){
  const u=unitInfo().u,k=today(),d=S.days[k]||{moments:{}};
  const t=m=>/^\d\d:\d\d$/.test(S.times[m.id])?S.times[m.id]:m.t,list=[...MOM].sort((a,b)=>t(a).localeCompare(t(b)));
  const hm=pad(new Date().getHours())+":"+pad(new Date().getMinutes());const cur=list.filter(m=>t(m)<=hm).pop();
  let h=`<div class="note">Tudo aqui é opcional e <b>soma</b> aos 60 minutos, não os substitui.</div>
   <label class="l">Como é o seu trajeto?<select data-change="transport">${opts([["publico","Transporte público ou carona"],["piloto","Piloto moto ou dirijo"],["pe","A pé"]],S.settings.transport)}</select></label><h2>Tempos mortos</h2>`;
  h+=list.map(m=>`<div class="card moment${cur&&cur.id===m.id?" cur":""}"><div class="ic" aria-hidden="true">${m.ic}</div><div class="mid"><b>${m.n}</b><br><input type="time" data-change="time" data-id="${m.id}" value="${t(m)}" aria-label="Horário: ${m.n}"><p>${esc(momentText(m,u))}</p></div><button type="button" class="check" data-act="moment" data-id="${m.id}" aria-pressed="${!!d.moments[m.id]}" aria-label="Fiz: ${m.n}" style="width:48px;height:48px;font-size:1.3rem">✓</button></div>`).join("");
  h+=`<h2>Sugestões da semana</h2><div class="card"><p><b>Podcasts:</b> ${esc(u.pod)}</p><p><b>Vídeos:</b> ${esc(u.yt)}</p><p><b>Música:</b> ${esc(u.so)}</p><div class="btns"><a class="btn sm" href="${yt(u.yt)}" target="_blank" rel="noopener">Buscar vídeos</a>${btn("Ver biblioteca","tab",`data-v="biblioteca"`,"sm")}</div></div>`;
  h+=`<h2>Micro-hábitos</h2>`+MICRO.map((m,i)=>det("mh"+i,m[0],ol(m[1]))).join("");
  const n=SETUP.filter((x,i)=>S.setup[i]).length;
  h+=`<h2>Imersão digital (${n}/${SETUP.length})</h2><div class="card">${SETUP.map((x,i)=>`<button type="button" class="setup${S.setup[i]?" on":""}" data-act="setup" data-i="${i}" aria-pressed="${!!S.setup[i]}"><span class="box">✓</span><span class="l">${esc(x)}</span></button>`).join("")}</div>`;
  h+=det("algo","Como influenciar as recomendações",ol(["Pesquise temas em inglês (ex.: \"motorcycle review\").","Assista até o fim, curta e salve o que gostar em inglês.","Inscreva-se em canais internacionais.","Use \"Não tenho interesse\" no que não quer ver.","Considere um perfil separado só para inglês."])+`<p class="sub">Isso aumenta a chance de recomendações em inglês, mas ninguém controla o algoritmo.</p>`);
  const days=Object.keys(S.days).filter(x=>statusOf(x)!=="none"||Object.keys(S.days[x].moments).length).sort().reverse();
  h+=`<h2>Histórico</h2><div class="card">${days.length?`<table><tr><th>Data</th><th>Estudo</th><th>Min</th><th>Momentos</th></tr>${days.slice(0,ui.histAll?999:14).map(x=>`<tr><td>${fmtDate(x)}/${x.slice(2,4)}</td><td>${STN[statusOf(x)]}</td><td>${minsOf(x)}</td><td>${Object.values(S.days[x].moments).filter(Boolean).length}</td></tr>`).join("")}</table>${days.length>14&&!ui.histAll?btn("Ver tudo","histall","","sm"):""}`:`<p class="sub">Ainda sem registros.</p>`}</div>`;
  return h;
}

/* ---------- BIBLIOTECA ---------- */
function libCard(x){
  const m=S.meta[x.id]||{};
  return `<div class="card bi${S.seen[x.id]?" seen":""}"><div class="ic" aria-hidden="true">${TYPES[x.type][0]}</div><div class="mid"><b>${esc(x.t)}</b><span class="sub">${esc(x.by)}</span>
  <div class="badges"><span class="bd">~${x.min} min</span><span class="bd">${LVN[x.lv]||LVN[0]}</span><span class="bd">${esc(x.cat)}</span>${m.folder?`<span class="bd">📁 ${esc(m.folder)}</span>`:""}</div>
  <div class="btns">${x.url?`<a class="btn sm p" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${x.search?"Buscar":"Abrir link"}</a>`:""}${btn(S.seen[x.id]?"✓ Visto":"Marcar visto","seen",`data-id="${esc(x.id)}"`,"sm")}${x.custom?btn("Remover","delc",`data-id="${esc(x.id)}"`,"sm"):""}</div>
  ${det("l"+x.id,"Expressões, dificuldade e pasta",`<label class="l">Expressões aprendidas<textarea data-input="expr" data-id="${esc(x.id)}">${esc(m.expr||"")}</textarea></label>
   <label class="l">Para mim foi<select data-change="ldiff" data-id="${esc(x.id)}">${opts([["","Não avaliado"],["facil","Fácil"],["ok","Na medida"],["dificil","Muito difícil"]],m.diff||"")}</select></label>
   <label class="l">Pasta<select data-change="lfolder" data-id="${esc(x.id)}">${opts([["","Nenhuma"],...S.folders.map(f=>[f,f])],m.folder||"")}</select></label>`,"")}</div>
  <button type="button" class="star" data-act="fav" data-id="${esc(x.id)}" aria-pressed="${!!S.fav[x.id]}" aria-label="Favorito: ${esc(x.t)}">${S.fav[x.id]?"★":"☆"}</button></div>`;
}
function libList(){
  const f=ui.lib,q=f.q.trim().toLowerCase();
  const l=libAll().filter(x=>(f.type==="all"||x.type===f.type)&&(f.cat==="all"||x.cat===f.cat)&&(f.lv==="all"||x.lv===+f.lv)&&(f.dur==="all"||(f.dur==="c"?x.min<=10:f.dur==="m"?x.min>10&&x.min<=30:x.min>30))&&(f.folder==="all"||(S.meta[x.id]||{}).folder===f.folder)&&(!f.fav||S.fav[x.id])&&(!q||(x.t+" "+x.by+" "+x.cat+" "+((S.meta[x.id]||{}).expr||"")).toLowerCase().includes(q)));
  return `<p class="sub">${l.length} ${l.length===1?"item":"itens"}</p>`+(l.map(libCard).join("")||`<p class="sub">Nada com esses filtros.</p>`);
}
function vocList(){
  const f=ui.voc,q=f.q.trim().toLowerCase();
  const l=VOC.filter(v=>(f.theme==="all"||v.themes.includes(f.theme))&&(f.lv==="all"||v.lv===f.lv)&&(f.state==="all"||(f.state==="fav"?(S.srs[v.k]||{}).fav:f.state==="dificil"?(S.srs[v.k]||{}).diff==="dificil":stateOf(v.k)===f.state))&&(!q||v.term.toLowerCase().includes(q)||v.tr.toLowerCase().includes(q)));
  return `<p class="sub">${l.length} expressões</p>`+l.slice(0,f.n).map(vocCard).join("")+(l.length>f.n?btn("Mostrar mais","vmore","","full"):"");
}
function vBiblioteca(){
  const f=ui.lib,voc=ui.libVoc;
  let h=`<div class="seg"><button type="button" data-act="libvoc" data-v="0" aria-pressed="${!voc}">Conteúdos</button><button type="button" data-act="libvoc" data-v="1" aria-pressed="${!!voc}">Vocabulário (${VOC.length})</button></div>`;
  if(voc){const themes=[...new Set(VOC.flatMap(v=>v.themes))].sort();
    return h+`<div class="form card"><input type="search" data-input="vq" value="${esc(ui.voc.q)}" placeholder="Buscar palavra ou tradução" aria-label="Buscar vocabulário"><select data-change="vf" data-f="theme" aria-label="Tema">${opts([["all","Todos os temas"],...themes.map(t=>[t,t])],ui.voc.theme)}</select><select data-change="vf" data-f="lv" aria-label="Nível">${opts([["all","Todos os níveis"],["B1","B1"],["B2","B2"],["C1","C1"]],ui.voc.lv)}</select><select data-change="vf" data-f="state" aria-label="Estado">${opts([["all","Qualquer estado"],["nova","Nova"],["aprendendo","Aprendendo"],["em revisão","Em revisão"],["dominada","Dominada"],["fav","Favoritas"],["dificil","Marcadas difíceis"]],ui.voc.state)}</select></div><div id="vlist">${vocList()}</div>`;}
  h+=`<h2>Recomendados hoje</h2><p class="sub">Regra: seus interesses, nível da fase, ainda não vistos; favoritos primeiro. Categoria marcada como muito difícil recebe opções mais fáceis.</p>${recommend().map(x=>`<div class="card row2"><div><b>${TYPES[x.type][0]} ${esc(x.t)}</b><div class="sub">${esc(x.cat)} · ${LVN[x.lv]||LVN[0]}</div></div>${x.url?`<a class="btn sm p" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${x.search?"Buscar":"Abrir"}</a>`:""}</div>`).join("")}`;
  const cats=[...new Set(libAll().map(x=>x.cat))].sort();
  const sel=(k,o,l)=>`<select data-change="lf" data-f="${k}" aria-label="${l}">${opts(o,f[k])}</select>`;
  h+=`<h2>Barril de conteúdos</h2><div class="form card"><input type="search" data-input="lq" value="${esc(f.q)}" placeholder="Pesquisar" aria-label="Pesquisar conteúdos">
   ${sel("type",[["all","Todos os tipos"],...Object.entries(TYPES).map(([k,v])=>[k,v[1]])],"Tipo")}${sel("cat",[["all","Todas as categorias"],...cats.map(c=>[c,c])],"Categoria")}${sel("dur",[["all","Qualquer duração"],["c","Até 10 min"],["m","11 a 30 min"],["l","Mais de 30 min"]],"Duração")}${sel("lv",[["all","Qualquer dificuldade"],[1,LVN[1]],[2,LVN[2]],[3,LVN[3]]],"Dificuldade")}${sel("folder",[["all","Todas as pastas"],...S.folders.map(x=>[x,x])],"Pasta")}
   ${btn(f.fav?"★ Só favoritos (ligado)":"☆ Só favoritos","libfav",`aria-pressed="${f.fav}"`)}</div>
   <p class="sub">"Buscar" abre uma pesquisa, não um link direto. Durações e níveis são estimativas.</p>`;
  h+=det("add","➕ Adicionar conteúdo",`<div class="form"><input id="nt" placeholder="Título" aria-label="Título"><select id="ny" aria-label="Tipo">${opts(Object.entries(TYPES).map(([k,v])=>[k,v[1]]),"v")}</select><input id="nc" placeholder="Categoria (ex.: Motos)" aria-label="Categoria"><input id="nm" type="number" min="1" max="600" placeholder="Minutos" aria-label="Minutos"><select id="nl" aria-label="Dificuldade">${opts([1,2,3].map(i=>[i,LVN[i]]),2)}</select><input id="nu" type="url" placeholder="Link https:// (opcional)" aria-label="Link">${btn("Salvar item","addc","","p")}</div>`);
  h+=det("folders","📁 Minhas pastas",`<div class="form"><input id="nf" placeholder="Nome da pasta" aria-label="Nome da pasta">${btn("Criar pasta","addf","","p")}</div>${S.folders.map((x,i)=>`<div class="row2"><span>📁 ${esc(x)}</span>${btn("Excluir","delf",`data-i="${i}"`,"sm")}</div>`).join("")}`);
  return h+`<div id="llist">${libList()}</div>`;
}
