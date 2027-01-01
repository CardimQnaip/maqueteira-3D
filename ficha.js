{
const PARTES = [
  { titulo: "Quem é você", campos: [
    { n: "nome", r: "Seu nome", max: 60, obrig: 1, auto: "name" },
    { n: "contato", r: "Seu WhatsApp, com DDD", tipo: "tel", max: 20, obrig: 1, auto: "tel", ex: "(11) 90000-0000" },
    { n: "empresa", r: "Nome da empresa", max: 60, obrig: 1, auto: "organization" },
    { n: "cidade", r: "Cidade e estado", max: 60, obrig: 1, ex: "Campinas, SP" }] },
  { titulo: "O que a empresa faz", campos: [
    { n: "ramo", r: "Ramo", max: 60, obrig: 1, ex: "Padaria, clínica, transportadora" },
    { n: "atende", r: "O que você vende ou atende", tipo: "texto", max: 400, obrig: 1 },
    { n: "pessoas", r: "Quantas pessoas trabalham nela", tipo: "lista", op: ["Só eu", "2 a 5", "6 a 20", "21 a 50", "Mais de 50"] }] },
  { titulo: "Como é o espaço", campos: [
    { n: "tipo", r: "Tipo de espaço", tipo: "lista", obrig: 1, op: ["Loja", "Galpão", "Clínica ou consultório", "Escritório", "Lanchonete, padaria ou restaurante", "Outro", "Ainda não tenho espaço físico"] },
    { n: "andares", r: "Quantos andares", tipo: "lista", op: ["1", "2", "3 ou mais"] },
    { n: "ambientes", r: "Ambientes que não podem faltar", tipo: "texto", max: 400, ex: "Balcão, estoque, sala de reunião" }] },
  { titulo: "O que você quer", campos: [
    { n: "ideia", r: "Como você imagina a sua maquete", tipo: "texto", max: 600, obrig: 1 },
    { n: "cores", r: "Cores da empresa", max: 80, ex: "Azul e branco" },
    { n: "logo", r: "Já tem logotipo?", tipo: "lista", op: ["Sim", "Ainda não"] },
    { n: "intencao", r: "Para que você quer a maquete", tipo: "varias", obrig: 1, op: ["Mostrar a empresa para clientes", "Organizar a empresa", "Treinar a equipe", "Planejar uma mudança ou reforma", "Outro motivo"] },
    { n: "anual", r: "Quer saber do acompanhamento anual?", tipo: "lista", op: ["Sim", "Talvez depois", "Agora não"] }] },
];
const FOTOS = [
  { id: "fachada", nome: "Fachada", dica: "De frente, com a placa e a entrada. Até 3 fotos.", max: 3 },
  { id: "dentro", nome: "Ambientes por dentro", dica: "Cada ambiente visto de dois cantos opostos. Até 12 fotos.", max: 12 },
  { id: "detalhe", nome: "Logotipo e detalhes", dica: "O logotipo e o que não pode faltar. Até 3 fotos.", max: 3 },
];
const TODOS = PARTES.flatMap(p => p.campos), limpo = (v, c) => (Array.isArray(v) ? v : [v ?? ""]).map(x => String(x).replace(/\s+/g, " ").trim().slice(0, c.max ?? 120)).filter(Boolean).join(", ");
const falta = d => TODOS.filter(c => c.obrig && (!limpo(d[c.n], c) || (c.tipo === "tel" && !/^\d{10,13}$/.test(limpo(d[c.n], c).replace(/\D/g, ""))))).map(c => c.n);
const limpa = d => Object.fromEntries(TODOS.map(c => [c.n, c.op ? [d[c.n] ?? []].flat().filter(v => c.op.includes(v)) : limpo(d[c.n], c)]).map(([n, v]) => [n, Array.isArray(v) && TODOS.find(c => c.n === n).tipo !== "varias" ? v[0] ?? "" : v]));
const mensagem = d => ["Olá! Quero a minha empresa em uma maquete 3D.", ...PARTES.map(p => { const l = p.campos.map(c => [c, limpo(d[c.n], c)]).filter(([, v]) => v).map(([c, v]) => c.r.replace(/\?$/, "") + ": " + v); return l.length ? "*" + p.titulo + "*\n" + l.join("\n") : ""; }).filter(Boolean), "Vou mandar as fotos nesta conversa."].join("\n\n");
const link = (numero, d) => "https://wa.me/" + numero.replace(/\D/g, "") + "?text=" + encodeURIComponent(mensagem(d));
globalThis.Ficha = { PARTES, FOTOS, falta, limpa, mensagem, link };

if (globalThis.document?.getElementById("ficha")) {
  const $ = id => document.getElementById(id), f = $("ficha"), esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  const campo = c => {
    const opc = c.obrig ? "" : ' <small>(opcional)</small>', erro = `<span class="erro" id="e-${c.n}" hidden></span>`, liga = `id="c-${c.n}" name="${c.n}" aria-describedby="e-${c.n}"${c.obrig ? ' aria-required="true"' : ""}`, ex = c.ex ? ` placeholder="Ex.: ${esc(c.ex)}"` : "";
    if (c.tipo === "varias") return `<fieldset class="campo varias" id="c-${c.n}" tabindex="-1" aria-describedby="e-${c.n}"><legend>${esc(c.r)}${opc}<small>Pode marcar mais de uma</small></legend>${c.op.map(o => `<label><input type="checkbox" name="${c.n}" value="${esc(o)}"><span>${esc(o)}</span></label>`).join("")}${erro}</fieldset>`;
    const e = c.tipo === "texto" ? `<textarea ${liga} rows="3" maxlength="${c.max}"${ex}></textarea>` : c.tipo === "lista" ? `<select ${liga}><option value="">Escolha</option>${c.op.map(o => `<option>${esc(o)}</option>`).join("")}</select>` : `<input ${liga} type="${c.tipo === "tel" ? "tel" : "text"}" maxlength="${c.max}"${ex}${c.auto ? ` autocomplete="${c.auto}"` : ""}>`;
    return `<div class="campo"><label for="c-${c.n}">${esc(c.r)}${opc}</label>${e}${erro}</div>`;
  };
  $("partes").innerHTML = PARTES.map((p, i) => `<section class="parte" aria-labelledby="p${i}"><h2 id="p${i}">${esc(p.titulo)}</h2><div>${p.campos.map(campo).join("")}</div></section>`).join("");
  const dados = () => { const d = new FormData(f); return Object.fromEntries(TODOS.map(c => [c.n, c.tipo === "varias" ? d.getAll(c.n) : d.get(c.n)])); };
  const marca = (n, ruim) => { const c = TODOS.find(x => x.n === n), e = $("e-" + n); e.hidden = !ruim; e.textContent = ruim ? (c.tipo === "varias" ? "Marque pelo menos uma opção." : c.tipo === "lista" ? "Escolha uma opção." : c.tipo === "tel" ? "Escreva o número com DDD." : "Preencha este campo.") : ""; if (c.tipo !== "varias") $("c-" + n).setAttribute("aria-invalid", String(ruim)); };
  const confere = () => { const l = falta(dados()); for (const c of TODOS) marca(c.n, l.includes(c.n)); $("resultado").textContent = l.length ? (l.length === 1 ? "Falta 1 resposta. Ela está marcada acima." : `Faltam ${l.length} respostas. Elas estão marcadas acima.`) : ""; if (l.length) $("c-" + l[0]).focus(); return !l.length; };
  f.addEventListener("input", ev => { const n = ev.target.name, e = n && $("e-" + n); if (e && !e.hidden && !falta(dados()).includes(n)) marca(n, false); });
  const GUARDA = "ficha-maquete", DIAS = 7, loja = faz => { try { return faz(localStorage); } catch { return null; } };
  const guarda = () => loja(l => { const d = dados(); if (Object.values(d).some(v => v?.length)) l.setItem(GUARDA, JSON.stringify({ em: Date.now(), d })); else l.removeItem(GUARDA); });
  const esquece = () => { loja(l => l.removeItem(GUARDA)); $("guardado").hidden = true; };
  const volta = () => { const g = loja(l => JSON.parse(l.getItem(GUARDA))); if (!g?.d) return; if (!(Date.now() - g.em < DIAS * 864e5)) return esquece(); const d = limpa(g.d); for (const c of TODOS) if (c.tipo === "varias") for (const i of f.querySelectorAll(`[name="${c.n}"]`)) i.checked = d[c.n].includes(i.value); else $("c-" + c.n).value = d[c.n]; $("guardado").hidden = false; };
  f.addEventListener("input", guarda); $("limpar").addEventListener("click", () => { f.reset(); esquece(); for (const c of TODOS) marca(c.n, false); $("resultado").textContent = ""; $("c-nome").focus(); }); volta();
  Object.assign(Ficha, { esquece, dados: () => limpa(dados()), confere });
  $("copiar").addEventListener("click", async () => {
    if (!confere()) return; const t = mensagem(dados());
    try { await navigator.clipboard.writeText(t); $("resultado").textContent = "Respostas copiadas. Cole na conversa do WhatsApp e mande as fotos."; }
    catch { $("texto").hidden = false; $("texto").value = t; $("texto").focus(); $("texto").select(); $("resultado").textContent = "Selecione e copie o texto abaixo."; }
  });
}
}
