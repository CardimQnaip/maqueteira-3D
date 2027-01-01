{
const F = Ficha, $ = id => document.getElementById(id), LADO = 2000, PESO = 3_000_000;
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";"), diz = t => { $("resultado").textContent = t; };
const fotos = []; /* { g: grupo, blob, mini, nome: lugar no servidor, depois de enviada } */
let pedido = null, preparando = 0, enviando = false;

$("grupos").innerHTML = F.FOTOS.map(g => `<div class="grupo" role="group" aria-labelledby="g-${g.id}"><h3 id="g-${g.id}">${esc(g.nome)}</h3><p class="nota">${esc(g.dica)}</p><ul class="fotos" id="l-${g.id}"></ul>
<label class="bt anexa"><input type="file" id="a-${g.id}" data-grupo="${g.id}" accept="image/jpeg,image/png,image/webp" multiple aria-describedby="e-${g.id}"><span></span></label><span class="erro" id="e-${g.id}" role="status"></span></div>`).join("");

function mostra(id) {
  const g = F.FOTOS.find(x => x.id === id), l = fotos.filter(f => f.g === id), cheio = l.length >= g.max, a = $("a-" + id);
  $("l-" + id).innerHTML = l.map((f, i) => `<li><img src="${f.mini}" alt="${esc(g.nome)}, foto ${i + 1}"><button type="button" data-tira="${fotos.indexOf(f)}" aria-label="Tirar a foto ${i + 1} de ${esc(g.nome)}">×</button></li>`).join("");
  a.disabled = cheio; a.nextElementSibling.textContent = cheio ? "Limite de fotos atingido" : l.length ? "Anexar mais fotos" : "Anexar fotos";
  a.parentElement.classList.toggle("cheia", cheio);
}

const pinta = (img, lado) => { const w = img.width, h = img.height, k = Math.min(1, lado / Math.max(w, h)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); return c; };
const jpeg = (c, q) => new Promise((ok, ruim) => c.toBlob(b => b ? ok(b) : ruim(new Error("foto")), "image/jpeg", q));
async function prepara(arquivo) {
  const img = await createImageBitmap(arquivo, { imageOrientation: "from-image" });
  try { const c = pinta(img, LADO); let b = await jpeg(c, .82); if (b.size > PESO) b = await jpeg(c, .55); if (b.size > PESO) throw new Error("foto"); return { blob: b, mini: pinta(img, 320).toDataURL("image/jpeg", .7) }; }
  finally { img.close(); }
}
$("grupos").addEventListener("change", async ev => {
  const id = ev.target.dataset.grupo; if (!id) return;
  const g = F.FOTOS.find(x => x.id === id), e = $("e-" + id), escolhidas = [...ev.target.files], ruins = []; let sobra = 0; ev.target.value = "";
  preparando++; e.textContent = "Preparando as fotos…";
  for (const a of escolhidas) {
    if (fotos.filter(f => f.g === id).length >= g.max) { sobra++; continue; }
    try { const f = await prepara(a); if (fotos.filter(x => x.g === id).length < g.max) { fotos.push({ g: id, ...f }); mostra(id); } else sobra++; } catch { ruins.push(a.name); }
  }
  preparando--;
  e.textContent = [ruins.length && `Não consegui abrir: ${ruins.join(", ")}. Use fotos em JPG ou PNG.`, sobra && `Aqui cabem até ${g.max} fotos. ${sobra === 1 ? "1 ficou" : sobra + " ficaram"} de fora.`].filter(Boolean).join(" ");
});
$("grupos").addEventListener("click", ev => {
  const b = ev.target.closest("[data-tira]"); if (!b) return;
  const [f] = fotos.splice(Number(b.dataset.tira), 1); for (const g of F.FOTOS) mostra(g.id); $("e-" + f.g).textContent = ""; $("a-" + f.g).focus();
});

const falha = (tipo, mais) => Object.assign(new Error(tipo), { tipo, ...mais });
async function pedir(caminho, metodo, corpo) {
  let r, j = {};
  try { r = await fetch("/api/pedido" + caminho, { method: metodo, cache: "no-store", signal: AbortSignal.timeout(90000), headers: pedido ? { "x-chave": pedido.chave } : {}, body: corpo }); } catch { throw falha("rede"); }
  try { j = await r.json(); } catch {}
  if (r.ok) return j;
  throw falha(r.status >= 500 ? "rede" : r.status === 429 ? "cheio" : r.status === 404 ? "sumiu" : j.erro || "recusado", j);
}
const livre = g => { for (let n = 1; ; n++) if (!fotos.some(f => f.nome === g + "-" + n)) return g + "-" + n; };
async function manda(d) {
  if (!pedido) pedido = await pedir("", "POST");
  for (const [i, f] of fotos.entries()) if (!f.nome) {
    diz(`Enviando a foto ${i + 1} de ${fotos.length}…`); const nome = livre(f.g);
    try { await pedir(`/${pedido.id}/foto/${nome}`, "PUT", f.blob); f.nome = nome; } catch (x) { if (x.tipo === "enviado") break; throw x; }
  }
  diz("Finalizando o pedido…");
  await pedir(`/${pedido.id}/fim`, "POST", JSON.stringify({ respostas: d, fotos: fotos.map(f => f.nome).filter(Boolean) }));
}
const recomeca = () => { pedido = null; for (const f of fotos) f.nome = undefined; };
const AVISOS = { rede: "A conexão falhou. Suas respostas e fotos continuam nesta tela. Toque em Enviar pedido de novo: ele segue de onde parou.", cheio: "Recebemos muitos pedidos agora. Suas respostas continuam nesta tela; tente de novo mais tarde." };
const trava = sim => { enviando = sim; $("partes").inert = $("anexos").inert = $("enviar").disabled = sim; };

$("ficha").addEventListener("submit", async ev => {
  ev.preventDefault(); if (enviando || !F.confere()) return;
  if (preparando) return diz("Espere as fotos terminarem de carregar e toque em Enviar pedido de novo.");
  const d = F.dados(); trava(true); $("reserva").hidden = true;
  try {
    try { await manda(d); } catch (x) { if (x.tipo !== "sumiu") throw x; recomeca(); await manda(d); }
    pronto(d);
  } catch (x) {
    console.error("envio:", x.tipo ?? x.message); trava(false);
    if (x.tipo === "fotos") for (const f of fotos) if (x.fotos?.includes(f.nome)) f.nome = undefined;
    diz(AVISOS[x.tipo] ?? (x.tipo === "fotos" ? AVISOS.rede : "O pedido não foi aceito. Confira as respostas e tente de novo.")); $("reserva").hidden = false;
  }
});
function pronto(d) {
  F.esquece();
  const n = fotos.length, m = `Olá! Enviei o pedido ${pedido.id} pelo site. Sou ${d.nome}, da empresa ${d.empresa}.`;
  $("folha").innerHTML = `<h1 tabindex="-1">Pedido recebido</h1><p class="lema">${n ? `Chegaram as suas respostas e ${n === 1 ? "1 foto" : n + " fotos"}.` : "Chegaram as suas respostas, sem fotos. A gente combina com você como mandar."} Vamos responder pelo WhatsApp ${esc(d.contato)}.</p>
<p>Número do pedido: <b>${esc(pedido.id)}</b></p><div class="linha fim">${CONTATO.whatsapp ? `<a class="bt cheio" href="https://wa.me/${esc(CONTATO.whatsapp.replace(/\D/g, ""))}?text=${encodeURIComponent(m)}" target="_blank" rel="noopener noreferrer">Avisar pelo WhatsApp</a>` : ""}<a class="bt" href="venda.html">Voltar ao site</a></div>`;
  enviando = false; fotos.length = 0; scrollTo(0, 0); $("folha").querySelector("h1").focus();
}
if (CONTATO.whatsapp) $("whats").hidden = false;
$("whats").addEventListener("click", () => { if (F.confere()) open(F.link(CONTATO.whatsapp, F.dados()), "_blank", "noopener,noreferrer"); });
addEventListener("beforeunload", ev => { if (enviando || fotos.length) ev.preventDefault(); });
for (const g of F.FOTOS) mostra(g.id);
}
