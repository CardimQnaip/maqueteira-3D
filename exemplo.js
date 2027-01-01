{
const $ = id => document.getElementById(id);
function abre() {
  const x = EXEMPLOS3D.find(v => v.id === location.hash.slice(1)) ?? EXEMPLOS3D[0]; $("nome").textContent = x.receita.nome; document.title = x.receita.nome + " | Exemplo da Maqueteira 3D";
  $("visor").innerHTML = "<div></div>"; Visor.abrir($("visor").firstChild, x.receita);
  $("escolha").innerHTML = EXEMPLOS3D.map(v => `<a href="#${v.id}"${v === x ? ' aria-current="true"' : ""}>${Visor.esc(v.tipo)}</a>`).join("");
}
addEventListener("hashchange", () => { if (location.hash === "#conteudo") return; abre(); $("conteudo").focus({ preventScroll: true }); scrollTo(0, 0); }); abre();
}
