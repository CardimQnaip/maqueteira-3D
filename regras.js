{
const pad = n => String(n).padStart(2, "0");
const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const hoje = (mais = 0) => { const d = new Date(); d.setDate(d.getDate() + mais); return iso(d); };
const dataOk = s => {
  if (!/^\d{4}-\d\d-\d\d$/.test(s || "")) return "";
  const [a, m, d] = s.split("-").map(Number), x = new Date(a, m - 1, d);
  return x.getMonth() === m - 1 && x.getDate() === d ? s : "";
};
const plural = (n, um, varios) => n + " " + (n === 1 ? um : varios);
const novoId = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, "0")).join("");

const SITUACOES = ["fazer", "fazendo", "feita"];
const REPETE = { semana: "Toda semana", quinzena: "A cada duas semanas", mes: "Todo mês", trimestre: "A cada três meses", ano: "Todo ano" };
const DECORACOES = { consultoria: "Serviços e consultoria", tecnologia: "Tecnologia", comercial: "Comercial e vendas", estoque: "Estoque e logística", loja: "Loja", galpao: "Galpão com docas e mezanino", varejo: "Loja de varejo com dois andares", consultorio: "Clínica de odontologia e estética", lanchonete: "Lanchonete e padaria" };
const PROPRIAS = { galpao: "Galpão", varejo: "Loja de varejo", consultorio: "Clínica", lanchonete: "Lanchonete e padaria" };
const propria = m => Object.hasOwn(PROPRIAS, m.decoracao), andares = e => e.empresas.filter(m => !propria(m));
const LIMITE = { empresas: 8, areas: 12, equipe: 30, tarefas: 5000, registros: 5000 };
const PASSOS = ["Pendente", "Em andamento", "Pronto"];
const area = (nome, dica, estados = PASSOS) => ({ nome, dica, estados });
const DECIDIR = area("Decisões", "O que já foi decidido e o que espera uma resposta.", ["Em aberto", "Em conversa", "Decidido"]);
const DOCS = area("Documentos", "Textos, contatos e links importantes.", null);
const MODELOS = {
  consultoria: [area("Clientes", "Quem está sendo atendido e em que ponto está."), area("Projetos", "Os trabalhos em andamento."), area("Propostas", "O que foi oferecido e espera resposta.", ["A enviar", "Enviada", "Fechada"]), area("Financeiro", "Contas, cobranças e pagamentos."), DECIDIR, DOCS],
  tecnologia: [area("Produto", "O que está sendo construído."), area("Correções", "Problemas encontrados.", ["A corrigir", "Em teste", "Corrigido"]), area("Suporte", "Pedidos de ajuda dos clientes."), area("Lançamento", "O caminho até colocar no ar."), DECIDIR, DOCS],
  comercial: [area("Oportunidades", "Quem pode comprar.", ["Contato", "Proposta", "Fechada"]), area("Campanhas", "Divulgação e datas.", ["Ideia", "Em preparação", "No ar"]), area("Atendimento", "Textos prontos e rotina de venda.", null), area("Metas", "O que precisa ser alcançado."), DECIDIR, DOCS],
  estoque: [area("Pedidos", "O que precisa ser separado.", ["A separar", "Separado", "Entregue"]), area("Compras", "O que está acabando.", ["A pedir", "Pedido", "Chegou"]), area("Entregas", "Rotas e combinados."), DECIDIR, DOCS],
  loja: [area("Vendas", "Pedidos e clientes que pedem atenção.", ["Novo", "Em atendimento", "Concluído"]), area("Reposição", "O que está acabando na prateleira.", ["A pedir", "Pedido", "Chegou"]), area("Fornecedores", "Combinados, prazos e trocas."), area("Caixa", "Contas, fechamento e pagamentos."), DECIDIR, DOCS],
  galpao: [area("Recebimento", "Cargas que vão chegar.", ["Previsto", "Descarregando", "Guardado"]), area("Conferência", "O que precisa ser contado e conferido.", ["A conferir", "Conferindo", "Conferido"]), area("Separação", "O que precisa ser separado.", ["A separar", "Separando", "Pronto"]), area("Expedição", "Saídas, rotas e transportadoras.", ["A sair", "Em rota", "Entregue"]), area("Manutenção", "Máquinas, empilhadeira e segurança."), area("Escritório", "Contas, contratos e decisões, no mezanino."), DOCS],
  varejo: [area("Vendas", "Pedidos e clientes da loja que pedem atenção.", ["Novo", "Em atendimento", "Concluído"]), area("Clientes fixos", "Quem compra sempre, propostas e entregas.", ["Contato", "Proposta", "Atendido"]), area("Reposição", "O que falta nas prateleiras da loja.", ["A repor", "Separado", "Reposto"]), area("Caixa", "Fechamento, contas e pagamentos."), area("Estoque", "O que está guardado no segundo andar.", ["A pedir", "Pedido", "Chegou"]), area("Reuniões", "Assuntos, datas e o que ficou combinado.", ["Marcada", "Em preparo", "Feita"]), DOCS],
  consultorio: [area("Agenda", "Organização dos dias e horários. Não escreva nome nem dado de paciente."), area("Retornos", "Contatos a fazer. Não escreva nome nem dado de paciente.", ["A fazer", "Aguardando", "Feito"]), area("Odontologia", "Equipamentos e rotina da sala. Não escreva nome nem dado de paciente."), area("Estética", "Equipamentos e rotina da sala. Não escreva nome nem dado de paciente."), area("Materiais", "O que está acabando.", ["A pedir", "Pedido", "Chegou"]), area("Contas", "Aluguel, impostos e pagamentos."), DOCS],
  lanchonete: [area("Encomendas", "Bolos, festas e pedidos com hora marcada.", ["Recebida", "Em preparo", "Entregue"]), area("Produção", "O que assar e preparar.", ["A fazer", "No forno", "Pronto"]), area("Salão", "Mesas, atendimento e equipe."), area("Ingredientes", "O que está acabando.", ["A pedir", "Pedido", "Chegou"]), area("Higiene", "Limpeza, validade e vigilância sanitária."), area("Caixa", "Contas, fechamento e pagamentos."), DOCS],
};
const areasDe = tipo => MODELOS[tipo].map(a => ({ id: novoId(), ...a, estados: a.estados && [...a.estados] }));

const ultimoDia = (a, m) => new Date(a, m, 0).getDate();
const diaCerto = (data, dia) => { const [a, m, d] = data.split("-").map(Number); return Number.isInteger(dia) && dia <= 31 && Math.min(dia, ultimoDia(a, m)) === d ? dia : d; };
function proxima(t) {
  const [a, m, d] = t.data.split("-").map(Number), dias = { semana: 7, quinzena: 14 }[t.repete];
  if (dias) return iso(new Date(a, m - 1, d + dias));
  const x = new Date(a, m - 1 + { mes: 1, trimestre: 3, ano: 12 }[t.repete], 1), y = x.getFullYear(), n = x.getMonth() + 1;
  return iso(new Date(y, n - 1, Math.min(diaCerto(t.data, t.dia), ultimoDia(y, n))));
}
function concluir(e, t) {
  const nova = t.repete && t.data ? { ...structuredClone(t), id: novoId(), data: proxima(t), dia: diaCerto(t.data, t.dia), situacao: "fazer", feitaEm: 0, criada: Date.now() } : null;
  Object.assign(t, { situacao: "feita", feitaEm: Date.now(), repete: "" }); if (nova) e.tarefas.push(nova); return nova;
}

const txt = (v, n) => typeof v === "string" ? v.slice(0, n) : "";
const idOk = v => typeof v === "string" && /^[\w-]{1,64}$/.test(v) ? v : "";
const corOk = (v, p) => /^#[0-9a-f]{6}$/i.test(v || "") ? v.toLowerCase() : p;
const lista = (v, n) => Array.isArray(v) ? v.filter(x => x && typeof x === "object").slice(0, n) : [];
const numero = v => Number.isFinite(v) ? v : 0;
const linkOk = h => { try { const u = new URL(h); return u.protocol === "https:" && !u.username ? u.href : ""; } catch { return ""; } };
const links = v => lista(v, 10).map(l => ({ nome: txt(l.nome, 80).trim() || "Abrir link", href: linkOk(l.href) })).filter(l => l.href);
const unicos = l => { const s = new Set(); return l.filter(x => x.id && !s.has(x.id) && s.add(x.id)); };

function limpar(bruto) {
  if (!bruto || typeof bruto !== "object" || bruto.versao !== 1 || !Array.isArray(bruto.empresas)) return null;
  const p = bruto.predio || {};
  const e = {
    versao: 1,
    predio: { nome: txt(p.nome, 40).trim() || "Meu prédio", frase: txt(p.frase, 80), cor: corOk(p.cor, "#ffcf7d"), secretaria: txt(p.secretaria, 30).trim() || "Lia" },
    equipe: unicos(lista(bruto.equipe, LIMITE.equipe).map(x => ({ id: idOk(x.id), nome: txt(x.nome, 40).trim() || "Sem nome", papel: txt(x.papel, 120) }))),
    empresas: unicos(lista(bruto.empresas, LIMITE.empresas).map(x => ({
      id: idOk(x.id), nome: txt(x.nome, 40).trim() || "Sem nome", placa: txt(x.placa, 40).trim(), cor: corOk(x.cor, "#52dfc1"),
      decoracao: Object.hasOwn(DECORACOES, x.decoracao) ? x.decoracao : "consultoria", aberta: x.aberta !== false,
      resumo: txt(x.resumo, 1000), limites: txt(x.limites, 1000),
      areas: unicos(lista(x.areas, LIMITE.areas).map(a => ({
        id: idOk(a.id), nome: txt(a.nome, 30).trim() || "Área", dica: txt(a.dica, 200),
        estados: Array.isArray(a.estados) && a.estados.length === 3 ? a.estados.map((s, i) => txt(s, 24).trim() || PASSOS[i]) : null,
      }))),
    }))),
  };
  const emp = new Map(e.empresas.map(x => [x.id, new Set(x.areas.map(a => a.id))])), gente = new Set(e.equipe.map(x => x.id));
  const comum = x => ({
    id: idOk(x.id), empresa: x.empresa, area: emp.get(x.empresa).has(x.area) ? x.area : "", titulo: txt(x.titulo, 200).trim() || "Sem título",
    texto: txt(x.texto, 8000), data: dataOk(x.data), quem: gente.has(x.quem) ? x.quem : "", links: links(x.links), criada: numero(x.criada),
  });
  e.tarefas = unicos(lista(bruto.tarefas, LIMITE.tarefas).filter(x => emp.has(x.empresa)).map(x => {
    const t = { ...comum(x), situacao: SITUACOES.includes(x.situacao) ? x.situacao : "fazer", feitaEm: numero(x.feitaEm) };
    return t.data && t.situacao !== "feita" && Object.hasOwn(REPETE, x.repete) ? { ...t, repete: x.repete, dia: diaCerto(t.data, x.dia) } : t;
  }));
  e.registros = unicos(lista(bruto.registros, LIMITE.registros).filter(x => emp.has(x.empresa) && emp.get(x.empresa).has(x.area)).map(x => ({ ...comum(x), passo: [0, 1, 2].includes(x.passo) ? x.passo : 0, meta: x.meta === true })));
  return e;
}

const empresa = (e, id) => e.empresas.find(x => x.id === id);
const areaDe = (e, emp, id) => empresa(e, emp)?.areas.find(a => a.id === id);
const pessoa = (e, id) => e.equipe.find(x => x.id === id)?.nome || "";
const porData = (a, b) => (a.data || "9999").localeCompare(b.data || "9999") || a.criada - b.criada;
const abertas = (e, emp) => e.tarefas.filter(t => t.situacao !== "feita" && (!emp || t.empresa === emp)).sort(porData);
const trabalhando = (e, t) => t.situacao === "fazendo" && !!empresa(e, t.empresa)?.aberta;
const tarefaAtrasada = t => t.situacao !== "feita" && !!t.data && t.data < hoje();
const pendente = (e, r) => !!areaDe(e, r.empresa, r.area)?.estados && r.passo !== 2;
const registroAtrasado = (e, r) => pendente(e, r) && !!r.data && r.data < hoje();
const registrosDe = (e, emp, ar) => e.registros.filter(r => r.empresa === emp && (!ar || r.area === ar)).sort(porData);
function situacaoArea(e, emp, ar) {
  const r = registrosDe(e, emp, ar), t = abertas(e, emp).filter(x => x.area === ar);
  return { aberto: r.filter(x => pendente(e, x)).length + t.length, atraso: r.filter(x => registroAtrasado(e, x)).length + t.filter(tarefaAtrasada).length, trabalho: t.filter(x => trabalhando(e, x)).length };
}
function quando(d) {
  if (!d) return "";
  if (d === hoje()) return "Hoje"; if (d === hoje(1)) return "Amanhã"; if (d === hoje(-1)) return "Ontem";
  const [a, m, g] = d.split("-"); return g + "/" + m + (a === hoje().slice(0, 4) ? "" : "/" + a);
}
const diasAte = d => { const [a, m, g] = d.split("-"), n = new Date(); return Math.round((Date.UTC(a, m - 1, g) - Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); };

function recado(e, vez = 0) {
  const todas = abertas(e), resto = todas.filter(t => !trabalhando(e, t)), n = todas.length - resto.length;
  const atras = resto.filter(tarefaAtrasada), logo = resto.filter(t => t.data && t.data >= hoje() && t.data <= hoje(3));
  const cita = t => "“" + t.titulo + "” (" + empresa(e, t.empresa).nome + ")";
  if (!e.empresas.length) return { fala: "O prédio ainda está vazio. Crie a primeira empresa em Ajustes.", tarefa: null };
  if (!todas.length) return { fala: "Está tudo em dia. Nenhuma tarefa esperando.", tarefa: null };
  if (atras.length) { const t = atras[vez % atras.length]; return { fala: (atras.length > 1 ? "São " + atras.length + " tarefas atrasadas. Veja esta: " : "Há uma tarefa atrasada: ") + cita(t) + ". O prazo era " + quando(t.data).toLowerCase() + ".", tarefa: t }; }
  if (logo.length) { const t = logo[vez % logo.length]; return { fala: "Prazo chegando, " + quando(t.data).toLowerCase() + ": " + cita(t) + ".", tarefa: t }; }
  if (!n) { const t = resto[vez % resto.length]; return { fala: "Nada em trabalho ainda. Que tal começar por " + cita(t) + "?", tarefa: t }; }
  return { fala: plural(n, "tarefa em trabalho", "tarefas em trabalho") + " e " + resto.length + " esperando, sem prazo apertado.", tarefa: null };
}

function resumoDoDia(e, quantas = 3) {
  const T = hoje(), aberta = x => empresa(e, x.empresa).aberta, dias = x => x.data ? diasAte(x.data) : null;
  const nivel = c => { const d = c.dias; return d !== null && d < 0 ? 0 : d === 0 ? 1 : c.item.meta && d <= 7 ? 2 : d !== null && d <= 3 ? 3 : c.trabalho ? 4 : d !== null ? 5 : 6; };
  const motivo = c => { const d = c.dias, p = c.trabalho ? "Em trabalho, " : "", s = d === null ? "" : d < 0 ? (d === -1 ? "venceu ontem" : "venceu há " + -d + " dias") : d === 0 ? "vence hoje" : d === 1 ? "vence amanhã" : "vence em " + d + " dias"; const m = c.item.meta ? "Meta: " + s : s ? p + s : c.trabalho ? "Em trabalho, sem prazo" : "Sem prazo, esperando há mais tempo"; return m[0].toUpperCase() + m.slice(1); };
  const tudo = [
    ...abertas(e).map(item => ({ tipo: "tarefa", item, trabalho: item.situacao === "fazendo" })),
    ...e.registros.filter(r => pendente(e, r) && r.data).map(item => ({ tipo: "registro", item, trabalho: false })),
  ].map(c => ({ ...c, dias: dias(c.item) })).map(c => ({ ...c, nivel: nivel(c), motivo: motivo(c) }));
  const valem = tudo.filter(c => aberta(c.item)).sort((a, b) => a.nivel - b.nivel || porData(a.item, b.item)), lista = [], vistas = new Set();
  while (lista.length < quantas && valem.length) {
    const n = valem[0].nivel, i = Math.max(0, valem.findIndex(c => c.nivel === n && !vistas.has(c.item.empresa))), [c] = valem.splice(i, 1);
    lista.push(c); vistas.add(c.item.empresa);
  }
  const conta = f => tudo.filter(c => aberta(c.item) && f(c)).length;
  return { lista, atrasos: conta(c => c.nivel === 0), hoje: conta(c => c.item.data === T), fechadas: tudo.filter(c => !aberta(c.item) && c.nivel === 0).length };
}
function fraseDoDia(r) {
  if (!r.lista.length) return "Nada esperando por você hoje.";
  const p = [r.atrasos ? plural(r.atrasos, "atraso", "atrasos") : "nenhum atraso", r.hoje ? plural(r.hoje, "prazo hoje", "prazos hoje") : "nenhum prazo hoje"].join(" e ");
  return p[0].toUpperCase() + p.slice(1) + ". " + (r.lista.length > 1 ? "Comece por estas:" : "Comece por esta:");
}
function textoDoDia(e) {
  const r = resumoDoDia(e);
  return [e.predio.nome + ", " + hoje().split("-").reverse().join("/"), fraseDoDia(r), ...r.lista.map((c, i) => (i + 1) + ". " + c.item.titulo + " (" + empresa(e, c.item.empresa).nome + "): " + c.motivo[0].toLowerCase() + c.motivo.slice(1))].join("\n");
}

const mesMais = (mes, n) => { const [a, m] = mes.split("-").map(Number); return iso(new Date(a, m - 1 + n, 1)).slice(0, 7); };
function agendaDoMes(e, mes, emp = "") {
  const vale = x => !emp || x.empresa === emp, no = x => x.data.slice(0, 7) === mes, l = [];
  for (const t of abertas(e).filter(t => t.data && vale(t))) {
    if (no(t)) l.push({ tipo: "tarefa", data: t.data, item: t, atraso: tarefaAtrasada(t) });
    if (t.repete) for (let x = { ...t, data: proxima(t) }, n = 0; x.data.slice(0, 7) <= mes && n < 3000; x = { ...x, data: proxima(x) }, n++) if (no(x)) l.push({ tipo: "previsto", data: x.data, item: t, atraso: false });
  }
  for (const r of e.registros) if (r.data && vale(r) && no(r) && pendente(e, r)) l.push({ tipo: "registro", data: r.data, item: r, atraso: registroAtrasado(e, r) });
  const ordem = { tarefa: 0, registro: 1, previsto: 2 };
  return l.sort((a, b) => a.data.localeCompare(b.data) || ordem[a.tipo] - ordem[b.tipo] || a.item.criada - b.item.criada);
}

function prazos(e) {
  const g = { atrasadas: [], hoje: [], amanha: [], semana: [] }, vale = x => x.data && empresa(e, x.empresa).aberta;
  const l = [...abertas(e).filter(vale).map(item => ({ tipo: "tarefa", item })), ...e.registros.filter(r => vale(r) && pendente(e, r)).map(item => ({ tipo: "registro", item }))].sort((a, b) => porData(a.item, b.item));
  for (const c of l) { const d = diasAte(c.item.data); (d < 0 ? g.atrasadas : d === 0 ? g.hoje : d === 1 ? g.amanha : d <= 7 ? g.semana : []).push(c); }
  return g;
}
function adiar(e, t, data) {
  const nova = t.repete && t.data ? { ...structuredClone(t), id: novoId(), data: proxima(t), dia: diaCerto(t.data, t.dia), situacao: "fazer", feitaEm: 0, criada: Date.now() } : null;
  Object.assign(t, { data, repete: "" }); if (nova) e.tarefas.push(nova); return nova;
}
const icsTexto = s => s.replace(/[\\;,]/g, "\\$&").replace(/\r\n|\r|\n/g, "\\n");
function icsLinha(s) {
  const b = new TextEncoder(); let sai = "", n = 0;
  for (const c of s) { const k = b.encode(c).length; if (n + k > 74) { sai += "\r\n "; n = 1; } sai += c; n += k; }
  return sai;
}
const resumoCurto = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return (h >>> 0).toString(36); };
function lembretes(e, hora = 8) {
  const T = hoje(), fim = hoje(90), l = [], ids = new Set();
  const entra = (x, data, rep) => { if (data < T) return; let id = rep ? [x.empresa, resumoCurto(x.area + "|" + x.titulo), data].join("-") : x.id; while (ids.has(id)) id += "x"; ids.add(id); l.push({ id, data, item: x }); };
  for (const t of abertas(e)) {
    if (!t.data || !empresa(e, t.empresa).aberta) continue; entra(t, t.data, !!t.repete);
    if (t.repete) for (let x = { ...t, data: proxima(t) }, n = 0; x.data <= fim && n < 3000; x = { ...x, data: proxima(x) }, n++) entra(t, x.data, true);
  }
  for (const r of e.registros) if (r.data && empresa(e, r.empresa).aberta && pendente(e, r)) entra(r, r.data, false);
  l.sort((a, b) => a.data.localeCompare(b.data));
  const utc = d => d.toISOString().replace(/[-:]|\.\d+/g, ""), agora = utc(new Date());
  const texto = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Predio Online//Lembretes//PT", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", ...l.flatMap(({ id, data, item: x }) => {
    const [a, m, d] = data.split("-").map(Number), nome = empresa(e, x.empresa).nome, area = areaDe(e, x.empresa, x.area)?.nome, quem = pessoa(e, x.quem);
    const aviso = antes => ["BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + icsTexto(x.titulo), "TRIGGER:" + antes, "END:VALARM"];
    return ["BEGIN:VEVENT", "UID:" + id + "@predio-online", "DTSTAMP:" + agora, "DTSTART:" + utc(new Date(a, m - 1, d, hora)), "DTEND:" + utc(new Date(a, m - 1, d, hora, 15)), "SUMMARY:" + icsTexto("Prazo: " + x.titulo + " (" + nome + ")"),
      "DESCRIPTION:" + icsTexto([nome + (area ? ", " + area : ""), quem && "Responsável: " + quem].filter(Boolean).join("\n")), "TRANSP:TRANSPARENT", ...aviso("-P1D"), ...aviso("PT0S"), "END:VEVENT"];
  }), "END:VCALENDAR"].map(icsLinha).join("\r\n") + "\r\n";
  return { texto, quantos: l.length };
}

const semAcento = s => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const palavras = q => semAcento(q).split(/\s+/).filter(Boolean).slice(0, 10);
function buscar(e, q) {
  const p = palavras(q); if (p.join("").length < 2) return [];
  const tem = (...v) => { const s = semAcento(v.join(" ")); return p.every(w => s.includes(w)); }, l = [];
  for (const m of e.empresas) if (tem(m.nome, m.resumo)) l.push({ tipo: "empresa", item: m, titulo: tem(m.nome), aberto: true, vez: Infinity });
  for (const x of e.equipe) if (tem(x.nome, x.papel)) l.push({ tipo: "pessoa", item: x, titulo: tem(x.nome), aberto: true, vez: Infinity });
  const junta = (tipo, x, aberto) => { if (tem(x.titulo, x.texto, empresa(e, x.empresa).nome, areaDe(e, x.empresa, x.area)?.nome || "", pessoa(e, x.quem))) l.push({ tipo, item: x, titulo: tem(x.titulo), aberto, vez: x.feitaEm || x.criada }); };
  for (const t of e.tarefas) junta("tarefa", t, t.situacao !== "feita");
  for (const r of e.registros) junta("registro", r, pendente(e, r));
  return l.sort((a, b) => b.titulo - a.titulo || b.aberto - a.aberto || (a.vez === b.vez ? 0 : b.vez - a.vez));
}
function trecho(texto, q) {
  const s = texto.replace(/\s+/g, " ").trim().normalize("NFC"), n = semAcento(s), i = Math.min(...palavras(q).map(w => n.indexOf(w)).filter(k => k >= 0));
  if (!Number.isFinite(i)) return "";
  const de = Math.max(0, i - 40), ate = i + 80; return (de ? "…" : "") + s.slice(de, ate).trim() + (ate < s.length ? "…" : "");
}

function textoParaIA(e, empId, arId, pedido) {
  const m = empresa(e, empId), a = areaDe(e, empId, arId), br = d => d.split("-").reverse().join("/"), corta = s => { s = s.replace(/\s+/g, " ").trim(); return s.length > 300 ? s.slice(0, 300) + "…" : s; };
  const quem = x => pessoa(e, x.quem), extra = x => (x.data ? ", " + br(x.data) : "") + (x.repete ? ", " + REPETE[x.repete].toLowerCase() : "") + (quem(x) ? ", " + quem(x) : "") + (x.texto ? ": " + corta(x.texto) : "");
  const rs = a ? registrosDe(e, empId, a.id) : registrosDe(e, empId).filter(r => pendente(e, r)), ts = abertas(e, empId).filter(t => !a || t.area === a.id);
  return ["Ajude com a empresa " + m.nome + (a ? ", área " + a.nome : "") + ".", "", "PEDIDO", pedido.trim() || "(escreva aqui o que você quer)", "", "SITUAÇÃO EM " + br(hoje()),
    ...(m.resumo ? [m.resumo] : []), ...(m.limites ? ["Limites: " + m.limites] : []),
    ...(rs.length ? ["", a ? a.nome.toUpperCase() : "EM ABERTO", ...rs.map(r => { const x = areaDe(e, empId, r.area); return "- " + r.titulo + (x.estados ? " [" + x.estados[r.passo] + "]" : "") + extra(r); })] : []),
    ...(ts.length ? ["", "TAREFAS ABERTAS", ...ts.map(t => "- " + t.titulo + (trabalhando(e, t) ? " [em trabalho]" : "") + extra(t))] : []),
    "", "COMO RESPONDER", "Português simples. Não publique, cobre, contrate nem envie nada sem minha autorização. No final, resuma o que foi feito, o que foi decidido e o que falta."].join("\n");
}
globalThis.Regras = { hoje, dataOk, plural, novoId, SITUACOES, REPETE, DECORACOES, PROPRIAS, propria, andares, LIMITE, PASSOS, areasDe, proxima, concluir, linkOk, limpar, empresa, areaDe, pessoa, abertas, trabalhando, tarefaAtrasada, pendente, registroAtrasado, registrosDe, situacaoArea, quando, diasAte, recado, resumoDoDia, fraseDoDia, textoDoDia, mesMais, agendaDoMes, prazos, adiar, lembretes, buscar, trecho, textoParaIA };
}
