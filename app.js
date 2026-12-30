{
const R = Regras, D = Desenho, tela = document.getElementById("tela"), topo = document.getElementById("topo");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
let e = null, vez = 0, so = "", obra = "", diaSel = "", busca = "", anim = 0, ultimo = 0, dia = R.hoje();
const abertos = new Set(), MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const edita = () => !!globalThis.Editor;
const rota = () => { const [t, id, a] = location.hash.slice(1).split("/"); return { t: t || "fachada", id: id || "", a: a || "geral" }; };
const ir = (...p) => { const h = "#" + p.filter(Boolean).join("/"); h === (location.hash || "#") ? mostrar() : location.hash = h; };
const contagem = id => { const o = R.abertas(e, id), l = o.filter(R.tarefaAtrasada).length; return { n: o.length, l, texto: (o.length ? R.plural(o.length, "tarefa", "tarefas") : "em dia") + (l ? ", " + R.plural(l, "atrasada", "atrasadas") : "") }; };
const situacoes = m => m.areas.map(a => R.situacaoArea(e, m.id, a.id));
const linkHtml = l => `<a class="ext" href="${esc(l.href)}" target="_blank" rel="noopener noreferrer">${esc(l.nome)} ↗</a>`;
const botao = (texto, dados, classe = "") => `<button type="button" class="bt ${classe}" ${dados}>${texto}</button>`;

function linhaTarefa(t, comEmpresa, nota = "") {
  const atras = R.tarefaAtrasada(t), feita = t.situacao === "feita", on = R.trabalhando(e, t), id = esc(t.id), m = R.empresa(e, t.empresa), ed = edita();
  const info = [comEmpresa ? m.nome + (m.aberta ? "" : " (fechado)") : R.areaDe(e, t.empresa, t.area)?.nome, t.data ? (atras ? "Atrasada: " : "") + R.quando(t.data) : "", t.repete ? R.REPETE[t.repete] : "", R.pessoa(e, t.quem), !comEmpresa && t.texto ? (t.texto.length > 110 ? t.texto.slice(0, 110) + "…" : t.texto) : ""].filter(Boolean).map(esc).join(" · ");
  const miolo = `${esc(t.titulo)}${info ? `<small class="${atras ? "atraso" : ""}">${info}</small>` : ""}${nota ? `<small>${esc(nota)}</small>` : ""}`;
  return `<li class="tarefa ${feita ? "feita" : ""}">` + (ed ? `<button type="button" class="marca" data-ed="concluir" data-id="${id}" data-k="c${id}" aria-label="${feita ? "Reabrir" : "Concluir"}: ${esc(t.titulo)}"><i></i></button><button type="button" class="txt" data-ed="tarefa" data-id="${id}" data-k="t${id}">${miolo}</button>` : `<div class="txt">${miolo}</div>`) +
    (feita ? "" : ed ? `<button type="button" class="st ${on ? "on" : ""}" data-ed="trabalhar" data-id="${id}" data-k="s${id}" aria-pressed="${on}">${on ? "Em trabalho" : "Trabalhar"}</button>` : on ? '<span class="st on">Em trabalho</span>' : "") + "</li>";
}
const grupo = (nome, l, comEmpresa, classe = "") => l.length ? `<h3 class="${classe}">${nome} (${l.length})</h3><ul class="tarefas">${l.map(t => linhaTarefa(t, comEmpresa)).join("")}</ul>` : "";
function registro(r) {
  const a = R.areaDe(e, r.empresa, r.area), id = esc(r.id), atras = R.registroAtrasado(e, r);
  const info = [r.data ? (atras ? "Atrasado: " : "") + R.quando(r.data) : "", R.pessoa(e, r.quem), r.meta ? "Meta principal" : ""].filter(Boolean).map(esc).join(" · ");
  return `<details class="reg" data-reg="${id}" ${abertos.has(r.id) ? "open" : ""}><summary data-k="r${id}"><span>${esc(r.titulo)}${info ? `<small class="${atras ? "atraso" : ""}">${info}</small>` : ""}</span>${a.estados ? `<b class="pilula p${r.passo}">${esc(a.estados[r.passo])}</b>` : ""}</summary><div class="dentro">` +
    (r.texto ? `<p>${esc(r.texto)}</p>` : edita() || r.links.length ? "" : "<p>Sem anotações.</p>") +
    (edita() && a.estados ? `<div class="linha" role="group" aria-label="Situação">${a.estados.map((n, k) => `<button type="button" class="bt ${k === r.passo ? "cheio" : ""}" data-ed="passo" data-passo="${k}" data-id="${id}" data-k="z${k}${id}" aria-pressed="${k === r.passo}">${esc(n)}</button>`).join("")}</div>` : "") +
    `<div class="linha">${r.links.map(linkHtml).join("")}${r.texto ? botao("Copiar texto", `data-copiar="${id}" data-k="y${id}"`) : ""}${edita() ? botao("Editar", `data-ed="registro" data-id="${id}" data-k="x${id}"`) : ""}</div></div></details>`;
}
function linhaRegistro(x, completa, nota = "") {
  const y = R.empresa(e, x.empresa), a = R.areaDe(e, x.empresa, x.area), atras = R.registroAtrasado(e, x);
  const info = [y.nome + (y.aberta ? "" : " (fechado)"), a.nome, completa && x.data ? (atras ? "Atrasado: " : "") + R.quando(x.data) : "", completa ? R.pessoa(e, x.quem) : "", x.meta ? "Meta principal" : ""].filter(Boolean).map(esc).join(" · ");
  return `<li class="tarefa"><button type="button" class="txt" data-reg-ir="${esc(x.id)}" data-k="g${esc(x.id)}">${esc(x.titulo)}<small class="${atras ? "atraso" : ""}">${info}</small>${nota ? `<small>${esc(nota)}</small>` : ""}</button>${a.estados ? `<b class="pilula p${x.passo}">${esc(a.estados[x.passo])}</b>` : ""}</li>`;
}
function achados() {
  const q = busca.trim(), l = R.buscar(e, q), max = 60, nota = c => c.titulo ? "" : R.trecho(c.item.texto, q);
  if (!l.length) return `<p class="sub" role="status">${q.length < 2 ? "Digite pelo menos duas letras. Não precisa de acento." : "Não achei nada. Tente menos palavras."}</p>`;
  const linha = c => {
    const x = c.item, id = esc(x.id), emp = c.tipo === "empresa";
    if (c.tipo === "tarefa") return linhaTarefa(x, true, nota(c));
    if (c.tipo === "registro") return linhaRegistro(x, true, nota(c));
    return `<li class="tarefa"><button type="button" class="txt" data-ir="${emp ? "sala/" + id : "equipe"}" data-k="b${id}">${esc(x.nome)}<small>${emp ? "Empresa · " + contagem(x.id).texto : "Equipe" + (x.papel ? " · " + esc(x.papel) : "")}</small></button></li>`;
  };
  return `<p class="sub" role="status">${R.plural(l.length, "resultado", "resultados")}${l.length > max ? ", mostrando os " + max + " primeiros" : ""}.</p><ul class="tarefas">${l.slice(0, max).map(linha).join("")}</ul>`;
}
function secretaria() {
  const { fala, tarefa } = R.recado(e, vez);
  return `<div class="secretaria"><img src="${D.RETRATO}" alt=""><div><b>${esc(e.predio.secretaria)}</b> <small>recepção</small><p role="status">${esc(fala)}</p><div class="linha">${tarefa && edita() ? botao("Trabalhar nisso", `data-ed="trabalhar" data-id="${esc(tarefa.id)}" data-k="rp"`, "escuro") : ""}${R.abertas(e).length > 1 ? botao("E o que mais?", 'data-a="mais" data-k="rn"', "claro") : ""}</div></div></div>`;
}
function resumo(r) {
  const h = new Date().getHours(), oi = h >= 5 && h < 12 ? "Bom dia" : h >= 12 && h < 18 ? "Boa tarde" : "Boa noite";
  return `<div class="secretaria"><img src="${D.RETRATO}" alt=""><div><b>${oi}!</b> <small>${esc(e.predio.secretaria)}, da recepção</small><p>${esc(R.fraseDoDia(r))}</p></div></div>` +
    (r.lista.length ? `<h2 tabindex="-1">Hoje</h2><ol class="dia">${r.lista.map((c, i) => { const x = c.item, id = esc(x.id), m = R.empresa(e, x.empresa); return `<li style="--c:${m.cor}"><b aria-hidden="true">${i + 1}</b><button type="button" class="txt" ${c.tipo === "registro" ? `data-reg-ir="${id}"` : `data-ir="sala/${esc(x.empresa)}/${esc(x.area || "geral")}"`} data-k="d${id}">${esc(x.titulo)}<small class="${c.nivel === 0 ? "atraso" : ""}">${esc(c.motivo)}</small><small>${esc(m.nome)}</small></button>${c.tipo === "tarefa" && edita() ? botao("Concluir", `data-ed="concluir" data-id="${id}" data-k="dc${id}" aria-label="Concluir: ${esc(x.titulo)}"`) : ""}</li>`; }).join("")}</ol>` : "") +
    (r.fechadas ? `<p class="sub">Há também ${R.plural(r.fechadas, "atraso", "atrasos")} em escritórios fechados.</p>` : "") +
    (r.lista.length && edita() ? `<div class="linha acoes">${botao("Copiar resumo", 'data-a="dia" data-k="dia"')}</div>` : "");
}
const vazio = t => `<p class="vazio">${t}</p>`;

function obras() { const l = e.empresas.filter(R.propria).map(m => [m.id, m.nome]); if (R.andares(e).length || !l.length) l.unshift(["", "Prédio comercial"]); if (!l.some(([k]) => k === obra)) obra = l[0][0]; return l; }
function fachadaDe(m) { const c = contagem(m.id), id = esc(m.id); return `<div class="torre casa" style="aspect-ratio:240/170"><canvas id="cena" aria-hidden="true"></canvas><button type="button" class="andar" style="top:14%;height:76%;--c:${m.cor}" data-ir="sala/${id}" data-k="f${id}" aria-label="Entrar em ${esc(m.nome)}, ${m.aberta ? "aberto" : "fechado"}, ${c.texto}"><span><b>Entrar</b> <small>${m.aberta ? "" : "fechado · "}${c.n || "em dia"}</small>${c.l ? `<em>${R.plural(c.l, "atrasada", "atrasadas")}</em>` : ""}</span></button></div>`; }

const TELAS = {
  fachada() {
    const n = e.empresas.length, locais = obras(), torre = R.andares(e), casa = obra && R.empresa(e, obra), f = D.faixas(torre.length), pos = x => `top:${x.topo}%;height:${x.altura}%`, todas = R.abertas(e), dia = R.resumoDoDia(e), ja = new Set(dia.lista.map(c => c.item.id)), work = todas.filter(t => R.trabalhando(e, t) && !ja.has(t.id)), l = todas.filter(R.tarefaAtrasada).length;
    return `<section class="duas fachada"><div>${locais.length > 1 ? `<div class="fichas" role="group" aria-label="Escolher o negócio">${locais.map(([k, t]) => `<button type="button" data-obra="${esc(k)}" data-k="w${esc(k)}" aria-pressed="${k === obra}">${esc(t)}</button>`).join("")}</div>` : ""}${casa ? fachadaDe(casa) : `<div class="torre" style="aspect-ratio:${D.larguraFachada}/${D.alturaFachada(torre.length)}"><canvas id="cena" aria-hidden="true"></canvas><div class="placa" style="${pos(f.placa)}">${esc(e.predio.nome)}</div>` + 
      torre.map((m, i) => { const c = contagem(m.id); return `<button type="button" class="andar" style="${pos(f.andares[i])};--c:${m.cor}" data-ir="sala/${esc(m.id)}" data-k="f${esc(m.id)}" aria-label="Entrar em ${esc(m.nome)}, ${m.aberta ? "aberto" : "fechado"}, ${c.texto}"><span><b>${esc(m.nome)}</b> <small>${m.aberta ? "" : "fechado · "}${c.n || "em dia"}</small>${c.l ? `<em>${R.plural(c.l, "atrasada", "atrasadas")}</em>` : ""}</span></button>`; }).reverse().join("") +
      `<button type="button" class="andar" style="${pos(f.recepcao)};--c:${e.predio.cor}" data-ir="recepcao" data-k="frec"><span>Recepção</span></button></div>`}</div><div>` + (n ? resumo(dia) : secretaria()) +
      `<h2 class="menor" tabindex="-1">${dia.lista.some(c => c.trabalho) ? "Também em trabalho" : "Em trabalho"}</h2><p class="sub">${n ? e.empresas.filter(m => m.aberta).length + " de " + R.plural(n, "empresa aberta", "empresas abertas") + "." : "Nenhuma empresa ainda."}</p>` +
      (work.length ? `<ul class="tarefas">${work.map(t => linhaTarefa(t, true)).join("")}</ul>` : vazio(dia.lista.some(c => c.trabalho) ? "Nada além do que está acima." : "Nada em trabalho agora.")) +
      `<div class="linha acoes">${n ? botao(`Ir para a recepção (${R.plural(todas.length, "pendência", "pendências")}${l ? ", " + R.plural(l, "atrasada", "atrasadas") : ""})`, 'data-ir="recepcao"', "cheio") : edita() ? botao("Criar a primeira empresa", 'data-ed="empresa"', "cheio") : ""}</div></div></section>`;
  },
  recepcao() {
    const todas = R.abertas(e); if (so && !R.empresa(e, so)) so = "";
    const v = todas.filter(t => !so || t.empresa === so), work = v.filter(t => R.trabalhando(e, t)), r = v.filter(t => !R.trabalhando(e, t)), T = R.hoje(), abertas = e.empresas.filter(m => m.aberta).length;
    return `<section class="duas"><div><h2 tabindex="-1">Recepção</h2><p class="sub">${edita() ? "Escolha quais escritórios ficam abertos e o que vai ser trabalhado." : "Todos os escritórios e as pendências em um lugar só."}</p><div class="cena"><canvas id="cena" width="1000" height="625" role="img" aria-label="Recepção com balcão, sofás, catracas e o painel dos escritórios"></canvas></div>` +
      e.empresas.slice().reverse().map(m => { const id = esc(m.id); return `<div class="emp ${m.aberta ? "on" : ""}" style="--c:${m.cor}"><div><b><i></i>${esc(m.nome)}</b><small>${m.aberta ? "Aberto" : "Fechado"} · ${contagem(m.id).texto}</small></div>${edita() ? botao(m.aberta ? "Fechar" : "Abrir", `data-ed="abrir" data-id="${id}" data-k="p${id}"`) + `<button type="button" class="bt" data-ed="soeste" data-id="${id}" data-k="o${id}" ${m.aberta && abertas === 1 ? "disabled" : ""}>Só este</button>` : ""}${botao("Entrar", `data-ir="sala/${id}" data-k="e${id}"`)}</div>`; }).join("") +
      `</div><div>${secretaria()}<h2>Pendências</h2><p class="sub">${todas.length ? R.plural(todas.length, "pendência", "pendências") + ", " + todas.filter(t => R.trabalhando(e, t)).length + " em trabalho." : "Nada pendente."}</p>` +
      (edita() && e.empresas.length ? `<div class="linha acoes">${botao("Nova tarefa", 'data-ed="tarefa"', "cheio")}</div>` : "") +
      `<div class="fichas">${[["", "Todas"], ...e.empresas.slice().reverse().map(m => [m.id, m.nome])].map(([id, n]) => `<button type="button" data-so="${esc(id)}" data-k="h${esc(id)}" aria-pressed="${so === id}">${esc(n)}</button>`).join("")}</div>` +
      ([grupo("Em trabalho", work, true), grupo("Atrasadas", r.filter(R.tarefaAtrasada), true, "atraso"), grupo("Hoje", r.filter(t => t.data === T), true), grupo("Próximas", r.filter(t => t.data > T), true), grupo("Sem prazo", r.filter(t => !t.data), true)].join("") || vazio("Nada pendente aqui.")) + "</div></section>";
  },
  sala({ id, a }) {
    const m = R.empresa(e, id); if (!m) return TELAS.perdida();
    const ar = R.areaDe(e, id, a), arq = a === "arquivo", geral = !ar && !arq, st = situacoes(m), dele = R.propria(m), i = R.andares(e).indexOf(m), sid = esc(id); obra = dele ? id : "";
    const mesa = (x, k) => { const d = D.mesas(m)[k]; if (!d) return ""; const p = D.pct(d.x + 1.1, d.y + .28, 79), s = st[k]; return `<button type="button" class="mesa ${m.aberta && s.atraso ? "m2" : m.aberta && s.aberto ? "m1" : ""}" style="left:${p.x}%;top:${p.y}%" data-ir="sala/${sid}/${esc(x.id)}" data-k="m${esc(x.id)}" ${ar === x ? 'aria-current="true"' : ""} aria-label="${esc(x.nome)}, ${s.aberto} em aberto${s.atraso ? ", " + R.plural(s.atraso, "atraso", "atrasos") : ""}"><span>${esc(x.nome)}</span></button>`; };
    const fixo = (n, x, y, z, w, h, d) => { const p = D.pct(x, y, z); return `<button type="button" class="mesa larga" style="left:${p.x}%;top:${p.y}%;width:${w}%;height:${h}%" data-ir="sala/${sid}/${d}" aria-label="${n}"></button>`; };
    const chips = [{ id: "geral", nome: "Visão geral" }, ...m.areas, { id: "arquivo", nome: "Arquivo" }].map(x => { const k = m.areas.indexOf(x), l = k < 0 ? 0 : st[k].atraso; return `<button type="button" data-ir="sala/${sid}/${esc(x.id)}" data-k="a${esc(x.id)}" aria-pressed="${x === ar || (geral && x.id === "geral") || (arq && x.id === "arquivo")}">${esc(x.nome)}${l ? ` <em aria-label="${R.plural(l, "atraso", "atrasos")}">${l}</em>` : ""}</button>`; }).join("");
    const acoes = [edita() ? botao("Nova tarefa", 'data-ed="tarefa"', "cheio") : "", edita() && ar ? botao("Novo registro", 'data-ed="registro"') : "", edita() ? botao("Levar para uma IA", 'data-ed="ia"') : ""].join("");
    return `<section class="duas sala"><div class="mapa"><div class="cabeca"><div><small>${dele ? R.PROPRIAS[m.decoracao] : "Andar " + String(i + 1).padStart(2, "0")}</small><h2 tabindex="-1">${esc(m.nome)}</h2></div><span class="estado ${m.aberta ? "on" : ""}">${m.aberta ? "Aberto" : "Fechado"} · ${contagem(id).texto}</span></div>` +
      `<div class="cena"><canvas id="cena" width="1000" height="625" aria-hidden="true"></canvas>${fixo("Visão geral", 7.1, .075, 76, 17.3, 13, "geral")}${fixo("Arquivo de entregas", 11.65, .08, 72, 11, 13, "arquivo")}${m.areas.map(mesa).join("")}</div>` +
      `<div class="linha rodape"><span><b class="dica">Arraste a sala para girar em 360º.</b> ${dele ? "Cada painel é uma área. Painel aceso tem algo em aberto, laranja tem atraso, pessoa ao lado tem tarefa em trabalho." : "Cada mesa é uma área. Tela acesa tem algo em aberto, laranja tem atraso, pessoa sentada tem tarefa em trabalho."}</span>${edita() ? botao((m.aberta ? "Fechar " : "Abrir ") + (dele ? "negócio" : "escritório"), `data-ed="abrir" data-id="${sid}" data-k="ab"`) : ""}</div></div>` +
      `<div id="conteudo"><nav class="fichas" aria-label="Áreas do escritório">${chips}</nav><h2 class="titulo">${ar ? esc(ar.nome) : arq ? "Arquivo" : "Visão geral"}</h2><p class="sub">${ar ? esc(ar.dica) : arq ? "Tarefas concluídas, da mais recente para a mais antiga." : esc(m.resumo) || "O que está acontecendo nesta empresa."}</p>${acoes ? `<div class="linha acoes">${acoes}</div>` : ""}` +
      (ar ? daArea(m, ar) : arq ? arquivo(m) : geralDe(m)) + "</div></section>";
  },
  calendario({ id }) {
    if (so && !R.empresa(e, so)) so = "";
    const T = R.hoje(), mes = /^\d{4}-(0[1-9]|1[0-2])$/.test(id) ? id : T.slice(0, 7), [ano, m] = mes.split("-").map(Number), l = R.agendaDoMes(e, mes, so), dias = new Date(ano, m, 0).getDate(), antes = new Date(ano, m - 1, 1).getDay();
    if (!diaSel.startsWith(mes)) diaSel = T.startsWith(mes) ? T : l[0]?.data || mes + "-01";
    const nome = MESES[m - 1], conta = f => l.filter(f).length, reais = conta(c => c.tipo !== "previsto"), atras = conta(c => c.atraso), prev = l.length - reais, diz = d => Number(d.slice(8)) + " de " + nome.toLowerCase();
    const ficha = c => { const x = R.empresa(e, c.item.empresa); return `<i class="${c.tipo === "previsto" ? "prev" : ""} ${c.atraso ? "tarde" : ""}" style="--c:${x.cor}">${esc(c.item.titulo)}</i>`; };
    const casa = k => { const d = mes + "-" + String(k).padStart(2, "0"), v = l.filter(c => c.data === d), a = v.filter(c => c.atraso).length; return `<button type="button" class="${d === T ? "hoje" : ""}" data-dia="${d}" data-k="q${d}" aria-pressed="${d === diaSel}" aria-label="${diz(d)}${d === T ? ", hoje" : ""}, ${v.length ? R.plural(v.length, "prazo", "prazos") : "livre"}${a ? ", " + R.plural(a, "atrasado", "atrasados") : ""}"><b>${k}</b>${v.slice(0, 3).map(ficha).join("")}${v.length > 3 ? `<small>+${v.length - 3}</small>` : ""}</button>`; };
    const linha = c => { const x = c.item, y = R.empresa(e, x.empresa); if (c.tipo === "tarefa") return linhaTarefa(x, true);
      if (c.tipo === "previsto") return `<li class="tarefa previsto"><div class="txt">${esc(x.titulo)}<small>${esc(y.nome)} · ${R.REPETE[x.repete]}. Aparece quando a anterior for concluída.</small></div></li>`;
      return linhaRegistro(x); };
    const doDia = l.filter(c => c.data === diaSel), seta = (n, t, s) => `<button type="button" class="bt x" data-ir="calendario/${R.mesMais(mes, n)}" data-k="cm${n}" aria-label="${t}">${s}</button>`;
    return `<section class="duas calendario"><div><div class="cabeca"><h2 tabindex="-1">${nome} de ${ano}</h2><div class="linha">${seta(-1, "Mês anterior", "‹")}${botao("Hoje", `data-dia="${T}" data-k="cmh"`)}${seta(1, "Próximo mês", "›")}</div></div>` +
      `<p class="sub" role="status">${l.length ? [reais ? R.plural(reais, "prazo", "prazos") : "", atras ? R.plural(atras, "atrasado", "atrasados") : "", prev ? R.plural(prev, "previsto", "previstos") : ""].filter(Boolean).join(", ") + "." : "Nenhum prazo neste mês."}</p>` +
      `<div class="fichas">${[["", "Todas"], ...e.empresas.slice().reverse().map(x => [x.id, x.nome, x.cor])].map(([k, n, c]) => `<button type="button" data-so="${esc(k)}" data-k="h${esc(k)}" aria-pressed="${so === k}">${c ? `<i class="cor" style="--c:${c}"></i>` : ""}${esc(n)}</button>`).join("")}</div>` +
      `<div class="semana" aria-hidden="true">${["dom", "seg", "ter", "qua", "qui", "sex", "sáb"].map(x => `<span>${x}</span>`).join("")}</div><div class="mes">${"<span></span>".repeat(antes)}${Array.from({ length: dias }, (_, k) => casa(k + 1)).join("")}</div>${prev ? '<p class="sub">Com borda tracejada: repetição prevista.</p>' : ""}</div>` +
      `<div><h2 class="titulo" id="dodia">${diaSel === T ? "Hoje, " : ""}${diz(diaSel)}</h2><p class="sub">${new Date(ano, m - 1, Number(diaSel.slice(8))).toLocaleDateString("pt-BR", { weekday: "long" })}</p>${edita() && e.empresas.length ? `<div class="linha acoes">${botao("Nova tarefa neste dia", `data-ed="tarefa" data-data="${diaSel}"`, "cheio")}</div>` : ""}` +
      (doDia.length ? `<ul class="tarefas">${doDia.map(linha).join("")}</ul>` : vazio("Nada marcado para este dia.")) + "</div></section>";
  },
  buscar: () => `<section class="larga"><h2 tabindex="-1">Buscar no prédio</h2><p class="sub">Procura em todas as empresas: tarefas, registros, arquivo e equipe.</p><div class="campos"><label>O que você procura?<input type="search" id="busca" data-k="busca" value="${esc(busca)}" maxlength="100" autocomplete="off" enterkeyhint="search"></label></div><div id="achados">${achados()}</div></section>`,
  equipe() {
    const l = R.abertas(e), sem = l.filter(t => !t.quem);
    return `<section class="larga"><h2 tabindex="-1">Equipe</h2><p class="sub">As tarefas abertas de cada pessoa, em todas as empresas.</p><div class="pessoas">${e.equipe.map(p => { const v = l.filter(t => t.quem === p.id); return `<section><h2 class="menor">${esc(p.nome)}</h2><p class="sub">${esc(p.papel)}</p>${v.length ? `<ul class="tarefas">${v.map(t => linhaTarefa(t, true)).join("")}</ul>` : vazio("Nenhuma tarefa.")}</section>`; }).join("")}${sem.length ? `<section><h2 class="menor">Sem responsável</h2><ul class="tarefas">${sem.map(t => linhaTarefa(t, true)).join("")}</ul></section>` : ""}</div>${!e.equipe.length && !sem.length ? vazio("Ninguém cadastrado ainda.") : ""}</section>`;
  },
  ajustes: () => globalThis.Editor ? Editor.ajustes(e) : TELAS.perdida(),
  perdida: () => `<section class="larga"><h2 tabindex="-1">Esta sala não existe mais</h2><div class="linha acoes">${botao("Voltar ao prédio", 'data-ir=""', "cheio")}</div></section>`,
};
function daArea(m, a) {
  const l = R.registrosDe(e, m.id, a.id), t = R.abertas(e, m.id).filter(x => x.area === a.id);
  const regs = a.estados ? a.estados.map((n, k) => { const v = l.filter(r => r.passo === k); return v.length ? `<h3>${esc(n)} (${v.length})</h3>${v.map(registro).join("")}` : ""; }).join("") : l.map(registro).join("");
  return grupo("Tarefas", t, false) + (regs || (t.length ? "" : vazio("Nada cadastrado aqui ainda.")));
}
const arquivo = m => { const l = e.tarefas.filter(t => t.empresa === m.id && t.situacao === "feita").sort((a, b) => b.feitaEm - a.feitaEm); return l.length ? `<ul class="tarefas">${l.slice(0, 200).map(t => linhaTarefa(t, false)).join("")}</ul>` + (l.length > 200 ? vazio("Mostrando as 200 mais recentes de " + l.length + ".") : "") : vazio("Nenhuma tarefa concluída ainda."); };
function geralDe(m) {
  const l = R.registrosDe(e, m.id), t = R.abertas(e, m.id), meta = l.find(r => r.meta && r.data && R.pendente(e, r)); let h = "";
  if (meta) { const n = R.diasAte(meta.data), x = esc(meta.titulo); h += `<p class="grande">${n > 1 ? "Faltam " + n + " dias: " + x : n === 1 ? "É amanhã: " + x : n === 0 ? "É hoje: " + x : x + ": a data passou há " + R.plural(-n, "dia", "dias")}</p>`; }
  const agenda = l.filter(r => r.data && !r.meta && R.pendente(e, r)).slice(0, 6);
  h += grupo("Em trabalho", t.filter(x => R.trabalhando(e, x)), false) + grupo("Outras tarefas", t.filter(x => !R.trabalhando(e, x)), false);
  if (agenda.length) h += `<h3>Próximas datas das áreas</h3><ul class="tarefas">${agenda.map(r => { const a = R.areaDe(e, m.id, r.area), atras = R.registroAtrasado(e, r); return `<li class="tarefa"><button type="button" class="txt" data-reg-ir="${esc(r.id)}" data-k="g${esc(r.id)}">${esc(r.titulo)}<small class="${atras ? "atraso" : ""}">${atras ? "Atrasado: " : ""}${R.quando(r.data)} · ${esc(a.nome)}</small></button><b class="pilula p${r.passo}">${esc(a.estados[r.passo])}</b></li>`; }).join("")}</ul>`;
  return h || vazio("Nada por aqui ainda.");
}

function cena(tempo = 0) {
  const c = document.getElementById("cena"), r = rota(); if (!c) return;
  if (r.t === "recepcao") return globalThis.Sala3D?.recepcao(c.parentElement, e) || D.recepcao(c, e, tempo);
  if (r.t === "sala") { const m = R.empresa(e, r.id), s = situacoes(m), q = R.abertas(e, m.id).map(t => ({ titulo: t.titulo, atraso: R.tarefaAtrasada(t), trabalho: R.trabalhando(e, t) })); return globalThis.Sala3D?.sala(c.parentElement, m, s, q) || D.sala(c, m, s, q, tempo); }
  const casa = r.t === "fachada" && obra && R.empresa(e, obra); if (casa) { const s = situacoes(casa); return globalThis.Sala3D?.casa(c.parentElement, casa, s) || D.casa(c, casa, s); }
  const p = { ...e, empresas: R.andares(e) }, s = Object.fromEntries(p.empresas.map(m => [m.id, situacoes(m)])); globalThis.Sala3D?.predio(c.parentElement, p, s) || D.fachada(c, p, s);
}
const movimenta = () => { const r = rota(), m = r.t === "sala" && R.empresa(e, r.id); return !!m && !!document.getElementById("cena") && m.aberta && !D.calmo() && (m.decoracao === "tecnologia" || R.abertas(e, m.id).some(t => R.trabalhando(e, t))); };
function quadro(t) { if (!e || !movimenta()) { anim = 0; return; } if (t - ultimo > 80) { cena(t); ultimo = t; } anim = requestAnimationFrame(quadro); }
function mostrar() {
  if (!e) { topo.hidden = true; tela.innerHTML = Editor.inicio(); globalThis.Dados?.pintar?.(); return; }
  topo.hidden = false;
  const r = rota(), k = document.activeElement?.dataset?.k;
  document.title = e.predio.nome; document.getElementById("nome").textContent = e.predio.nome; document.getElementById("frase").textContent = e.predio.frase;
  document.documentElement.style.setProperty("--predio", e.predio.cor);
  for (const b of topo.querySelectorAll("[data-ir]")) b.setAttribute("aria-current", String(b.dataset.ir === (r.t === "fachada" ? "" : r.t)));
  topo.querySelector("[data-ir=ajustes]").hidden = !edita(); topo.querySelector('[data-ir=""]').textContent = obras()[0][0] ? "Fachada" : "Prédio";
  tela.innerHTML = (Object.hasOwn(TELAS, r.t) ? TELAS[r.t] : TELAS.perdida)(r);
  if (k) tela.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true });
  if (R.empresa(e, r.id) || r.t !== "sala") cena(performance.now());
  if (!anim && movimenta()) anim = requestAnimationFrame(quadro);
}
let antes = rota();
addEventListener("hashchange", () => {
  if (!e) return mostrar();
  const r = rota(), mesma = r.t === antes.t && (r.id === antes.id || r.t === "calendario"); antes = r; mostrar();
  if (!mesma) { scrollTo(0, 0); (document.getElementById("busca") || tela.querySelector("h2"))?.focus({ preventScroll: true }); }
  else if (innerWidth <= 820) document.getElementById("conteudo")?.scrollIntoView();
});

const av = document.getElementById("aviso"); let volta = null, relogio = 0;
function aviso(texto, desfazer) {
  if (av.matches(":popover-open")) av.hidePopover();
  (document.querySelector("dialog[open]") || document.body).append(av);
  av.firstElementChild.textContent = texto; volta = desfazer || null; av.lastElementChild.hidden = !volta; av.showPopover();
  clearTimeout(relogio); relogio = setTimeout(fecharAviso, 7000);
}
const fecharAviso = () => { volta = null; if (av.matches(":popover-open")) av.hidePopover(); };
av.lastElementChild.onclick = () => { const v = volta; fecharAviso(); v?.(); };
async function copiar(v) {
  try { await navigator.clipboard.writeText(v); return true; } catch {}
  const t = document.createElement("textarea"); t.value = v; t.style.cssText = "position:fixed;opacity:0"; (document.querySelector("dialog[open]") || document.body).append(t); t.select();
  let ok = false; try { ok = document.execCommand("copy"); } catch {} t.remove(); return ok;
}

document.addEventListener("click", async ev => {
  const b = ev.target.closest("button"); if (!b || b.disabled) return; const d = b.dataset;
  if (d.ir !== undefined) return ir(...d.ir.split("/"));
  if (d.a === "dia") { const t = R.textoDoDia(e); return aviso(await copiar(t) ? "Resumo copiado. É só colar onde quiser." : "Não consegui copiar neste navegador."); }
  if (d.a === "mais") { vez++; return mostrar(); }
  if (d.obra !== undefined) { obra = d.obra; return mostrar(); }
  if (d.so !== undefined) { so = d.so; return mostrar(); }
  if (d.dia) { diaSel = d.dia; ir("calendario", d.dia.slice(0, 7)); if (innerWidth <= 820) document.getElementById("dodia")?.scrollIntoView({ block: "nearest" }); return; }
  if (d.regIr) { const r = e.registros.find(x => x.id === d.regIr); if (r) { abertos.add(r.id); ir("sala", r.empresa, r.area); } return; }
  if (d.copiar) { const r = e.registros.find(x => x.id === d.copiar); if (r) aviso(await copiar(r.texto) ? "Texto copiado." : "Não consegui copiar. Selecione o texto e use Ctrl+C."); return; }
  if (d.ed) globalThis.Editor?.acao(d.ed, d, b);
});
document.addEventListener("input", ev => { if (ev.target.id === "busca") { busca = ev.target.value; document.getElementById("achados").innerHTML = achados(); } });
document.addEventListener("toggle", ev => { const id = ev.target.dataset?.reg; if (id) ev.target.open ? abertos.add(id) : abertos.delete(id); }, true);
setInterval(() => { if (R.hoje() !== dia) { dia = R.hoje(); mostrar(); } }, 30000);

globalThis.Predio = { get estado() { return e; }, set estado(v) { e = v; }, mostrar, ir, rota, aviso, fecharAviso, copiar, esc, botao };
addEventListener("DOMContentLoaded", () => {
  if (globalThis.Editor) Editor.comecar(); else { e = predioDemo(); mostrar(); }
});
}
