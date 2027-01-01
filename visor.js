{
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
function abrir(onde, receita) {
  let r = receita, lado = "fora", andar = 0, aberta = -1;
  onde.innerHTML = '<div class="mostra"><div class="cena"></div></div><div class="controles"><div class="fichas" role="group" aria-label="Escolher a vista"></div></div><div class="ambiente" aria-live="polite"></div>';
  const cena = onde.querySelector(".cena"), vistas = onde.querySelector(".fichas"), texto = onde.querySelector(".ambiente");
  const conta = () => {
    const f = r.andares[andar], z = f?.zonas ?? [], x = z[aberta]; for (const b of cena.querySelectorAll(".zona")) b.setAttribute("aria-current", String(Number(b.dataset.zona) === aberta));
    texto.innerHTML = lado === "fora" ? (r.resumo ? `<p>${esc(r.resumo)}</p>` : "") + "<p>Toque na maquete para entrar.</p>" : x ? `<h2>${esc(x.nome)}</h2>${x.texto ? `<p>${esc(x.texto)}</p>` : ""}` : z.length ? "<p>Toque em um ambiente para ler sobre ele.</p>" : "";
  };
  async function mostra(semAbertura = false) {
    const nomes = [["fora", "Por fora"], ...r.andares.map((f, i) => ["andar" + i, r.andares.length > 1 ? f.nome : "Por dentro"])], qual = lado === "fora" ? "fora" : "andar" + andar;
    vistas.innerHTML = nomes.map(([k, n]) => `<button type="button" data-vista="${k}" aria-pressed="${k === qual}">${esc(n)}</button>`).join(""); cena.style.setProperty("--c", r.cores?.principal ?? Receita.PADRAO.principal); cena.parentElement.style.setProperty("--c", r.cores?.principal ?? Receita.PADRAO.principal);
    const deu = await Maquete.montar(cena, r, { lado, andar, semAbertura }); cena.style.aspectRatio = "";
    if (!deu) cena.innerHTML = '<p class="sem3d">Este aparelho ou navegador não mostra 3D. Abra o link em um celular ou computador mais novo.</p>';
    conta();
  }
  vistas.addEventListener("click", ev => { const b = ev.target.closest("[data-vista]"); if (!b) return; const v = b.dataset.vista; aberta = -1; lado = v === "fora" ? "fora" : "dentro"; if (lado === "dentro") andar = Number(v.slice(5)); mostra().then(() => vistas.querySelector("[aria-pressed=true]")?.focus()); });
  cena.addEventListener("click", async ev => { if (lado !== "fora" || ev.target.closest("button") || onde.querySelector(".entrando")) return; cena.parentElement.classList.add("entrando"); await new Promise(ok => setTimeout(ok, Desenho.calmo() ? 0 : 420)); lado = "dentro"; andar = 0; aberta = -1; await mostra(true); cena.parentElement.classList.remove("entrando"); });
  cena.addEventListener("keydown", ev => { if (ev.target === cena && lado === "fora" && ev.key === "Enter") cena.click(); });
  cena.addEventListener("click", ev => { const b = ev.target.closest(".zona"); if (b) { const i = Number(b.dataset.zona); aberta = aberta === i ? -1 : i; conta(); } });
  mostra();
  return { mudar: nova => { r = nova; if (andar >= r.andares.length) { andar = 0; } if (aberta >= (r.andares[andar].zonas ?? []).length) aberta = -1; return mostra(); } };
}
globalThis.Visor = { abrir, esc };
}
