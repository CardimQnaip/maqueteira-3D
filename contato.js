globalThis.CONTATO = {
  whatsapp: "", // só números, com 55 e DDD
  email: "",
  empresa: "", // nome ou razão social de quem vende
  cnpj: "",
  endereco: "",
};
globalThis.PRECOS = { essencial: "", completa: "", medida: "" };
globalThis.faltaContato = c => [!c.whatsapp && "WhatsApp", !c.empresa && "nome da empresa", !c.cnpj && "CNPJ", !c.endereco && "endereço"].filter(Boolean);
if (globalThis.document) {
  const falta = faltaContato(CONTATO), faixa = document.getElementById("rascunho"), quem = document.getElementById("quem");
  if (falta.length && faixa) { faixa.hidden = false; faixa.textContent = "Prévia do site, ainda em construção. Nada é vendido nem enviado por aqui."; }
  if (quem) quem.replaceChildren(...[CONTATO.empresa || "Maqueteira 3D", CONTATO.cnpj && "CNPJ " + CONTATO.cnpj, CONTATO.endereco, CONTATO.email].filter(Boolean).map(t => { const s = document.createElement("span"); s.textContent = t; return s; }));
}
