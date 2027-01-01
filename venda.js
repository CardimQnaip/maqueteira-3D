{
const R = Regras, D = Desenho, $ = id => document.getElementById(id), esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const e = predioDemo();
const situa = m => m.areas.map(a => R.situacaoArea(e, m.id, a.id));

const predio = { ...e, empresas: R.andares(e) }, receita = id => { const x = EXEMPLOS3D.find(v => v.id === id); return { id, nome: x.tipo, receita: x.receita }; };
const LOTES = [receita("restaurante"), { id: "clinica", nome: "Clínica" }, receita("roupas"), { id: "galpao", nome: "Galpão" }, receita("salao"), { id: "padaria", nome: "Padaria" }, receita("escritorio"), { id: "predio", nome: "Prédio", sala: "nuvem" },
  { id: "terreno", nome: "A sua empresa", terreno: { nome: "Este terreno está esperando a sua empresa", resumo: "Mande as fotos e veja a maquete dela tomar forma.", cor: "#ffcf7d" } }];
const empresa = x => x.terreno ?? x.receita ?? R.empresa(e, x.sala ?? x.id), fachada = x => x.terreno ? Maquete.terreno("Sua empresa aqui", "Toque e peça a sua") : x.receita ? Maquete.modelo(x.receita) : x.sala ? Sala3D.modeloPredio(predio, Object.fromEntries(predio.empresas.map(v => [v.id, situa(v)]))) : Sala3D.modeloCasa(empresa(x), situa(empresa(x)));
let onde = 0, dentro = false, andar = 0, trocando = false; const rua = Sala3D.rua($("passeio"), LOTES.map(x => ({ md: fachada(x) })));

function conta() {
  const x = LOTES[onde], m = empresa(x);
  $("palco").style.setProperty("--c", x.receita ? x.receita.cores.principal : x.sala && !dentro ? e.predio.cor : m.cor);
  $("legenda").innerHTML = `<b>${esc(!dentro && x.sala ? e.predio.nome : m.nome)}</b> ${esc(!dentro && x.sala ? "Um andar para cada empresa." : m.resumo)} ${x.terreno ? "" : "<small>Exemplo inventado.</small>"}`;
  $("abrir").href = "exemplo.html#" + (x.receita ? x.id : EXEMPLOS3D[0].id); $("abrir").textContent = x.receita ? "Abrir esta maquete como o cliente recebe" : "Abrir uma maquete pronta, como o cliente recebe";
  $("entrar").textContent = x.terreno ? "Quero a minha maquete" : "Entrar na maquete"; $("abrir").parentElement.hidden = !!x.terreno;
  for (const b of $("escolha").children) b.setAttribute("aria-pressed", String(Number(b.dataset.lote) === onde));
  const pisos = dentro && x.receita?.andares.length > 1 ? x.receita.andares : []; $("pisos").hidden = !pisos.length; $("pisos").innerHTML = pisos.map((f, i) => `<button type="button" data-piso="${i}" aria-pressed="${i === andar}">${esc(f.nome)}</button>`).join("");
}
function vai(i, lado = 0) { onde = (i + LOTES.length) % LOTES.length; if (dentro) sai(); rua?.ir(onde, lado); conta(); }
async function monta() {
  const x = LOTES[onde], m = empresa(x), c = $("sala");
  if (x.receita) await Maquete.montar(c, x.receita, { lado: "dentro", andar, chave: x.id, semAbertura: true });
  else { c.querySelector(".botoes3d")?.remove(); const s = situa(m), q = R.abertas(e, m.id).map(t => ({ titulo: t.titulo, atraso: R.tarefaAtrasada(t), trabalho: R.trabalhando(e, t) })); Sala3D.sala(c, m, s, q, { semAbertura: true }); }
  c.style.aspectRatio = "";
}
const espera = ms => new Promise(ok => setTimeout(ok, D.calmo() ? 0 : ms));
async function entra() {
  if (dentro || trocando || !rua) return; if (LOTES[onde].terreno) return void (location.href = "ficha.html"); trocando = true; $("rua").classList.add("entrando"); await espera(420);
  dentro = true; andar = 0; $("dentro").hidden = false; $("rua").hidden = true; await monta(); conta(); $("dentro").classList.add("chegou"); $("sair").focus({ preventScroll: true }); trocando = false;
}
function sai() { dentro = false; $("dentro").hidden = true; $("dentro").classList.remove("chegou"); $("rua").hidden = false; $("rua").classList.remove("entrando"); conta(); }

$("escolha").innerHTML = LOTES.map((x, i) => `<button type="button" data-lote="${i}">${esc(x.nome)}</button>`).join("");
$("escolha").onclick = ev => { const b = ev.target.closest("button"); if (b && !trocando) vai(Number(b.dataset.lote)); };
$("antes").onclick = () => vai(onde - 1, -1); $("depois").onclick = () => vai(onde + 1, 1); $("entrar").onclick = entra;
$("sair").onclick = () => { sai(); $("entrar").focus({ preventScroll: true }); };
$("passeio").addEventListener("lote", ev => { if (trocando) return; if (ev.detail.frente) entra(); else if (ev.detail.i !== onde) vai(ev.detail.i); });
$("pisos").onclick = async ev => { const b = ev.target.closest("button"); if (!b) return; andar = Number(b.dataset.piso); await monta(); conta(); $("pisos").children[andar]?.focus({ preventScroll: true }); };
$("sala").addEventListener("click", ev => { const b = ev.target.closest(".zona"); if (!b) return; const z = LOTES[onde].receita.andares[andar].zonas[b.dataset.zona]; for (const o of $("sala").querySelectorAll(".zona")) o.setAttribute("aria-current", String(o === b)); $("legenda").innerHTML = `<b>${esc(z.nome)}</b> ${esc(z.texto)}`; });
if (!rua) $("rua").innerHTML = '<p class="sem3d">Este aparelho ou navegador não mostra 3D. Veja as maquetes em um celular ou computador mais novo.</p>';
conta();

for (const c of document.querySelectorAll("[data-obra]")) c.innerHTML = simbolo(260, "", false, Number(c.dataset.obra));

for (const p of document.querySelectorAll("[data-preco]")) if (PRECOS[p.dataset.preco]) p.textContent = PRECOS[p.dataset.preco];

if (CONTATO.whatsapp) $("falar").insertAdjacentHTML("beforeend", `<a class="bt claro" href="https://wa.me/${esc(CONTATO.whatsapp.replace(/\D/g, ""))}?text=${encodeURIComponent("Olá! Tenho uma dúvida sobre a maquete 3D.")}" target="_blank" rel="noopener noreferrer">Tirar uma dúvida</a>`);
}
