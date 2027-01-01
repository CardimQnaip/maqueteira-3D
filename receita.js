{
const LADOS = ["frente", "fundo", "esquerda", "direita"], ABERTURAS = { porta: 2.1, janela: 1.1, vitrine: 2.3, portao: 3.2, passagem: 2.2 };
const MOVEIS = {
  mesa: ["Mesa com computador e cadeira", 1.7, 1.6, 1.6], mesaReuniao: ["Mesa de reunião", 2.6, 2.2, 1.1], mesaRedonda: ["Mesa redonda com cadeiras", 2, 2, 1.1], cadeira: ["Cadeira", .6, .6, 1.1], banco: ["Banco", 1.5, .45, .5],
  sofa: ["Sofá", 2, .8, .8], poltrona: ["Poltrona", .9, .8, .8], balcao: ["Balcão de atendimento", 2.4, .7, 1.1], caixa: ["Balcão com caixa", 1.8, .7, 1.4], vitrineBalcao: ["Balcão vitrine", 2, .8, 1.3],
  prateleira: ["Prateleira de parede", 2, .5, 2], gondola: ["Gôndola", 2, .9, 1.6], armario: ["Armário", 1.2, .5, 2], arquivo: ["Arquivo de gavetas", .9, .5, 1.3], arara: ["Arara de roupas", 1.8, .5, 1.6], manequim: ["Manequim", .6, .6, 1.8],
  estante: ["Porta-paletes", 4.6, 1.2, 3.6], palete: ["Palete com carga", 1.1, 1.1, 1], caixas: ["Pilha de caixas", 1, .8, 1.2], esteira: ["Esteira", 4, .9, 1.1], empilhadeira: ["Empilhadeira", 2.5, 1.1, 2.1], bancada: ["Bancada de trabalho", 2, .7, 1],
  maca: ["Maca", 1.9, .7, .9], cadeiraDentista: ["Cadeira odontológica", 2.6, 2, 2], pia: ["Bancada com pia", 1.6, .6, 1.1], fogao: ["Fogão", .8, .6, 1], forno: ["Forno de lastro", 1.7, .9, 1.9], geladeira: ["Geladeira", .8, .7, 1.9], vaso: ["Vaso sanitário", .45, .7, .8],
  tv: ["TV na parede", 1.4, .12, 1.9], quadro: ["Quadro na parede", 1.2, .08, 1.9], tapete: ["Tapete", 2.4, 1.6, .05], planta: ["Planta", .6, .6, 1.3], pessoa: ["Pessoa", .6, .5, 1.75], divisoria: ["Divisória baixa", 2, .1, 1.3], espelho: ["Espelho", .8, .06, 1.9],
};
const FORA = { arvore: ["Árvore", 2, 2, 4], arbusto: ["Arbusto", .9, .9, 1.2], poste: ["Poste de luz", .5, .5, 4], banco: ["Banco", 1.5, .45, .5], mesaRedonda: ["Mesa com guarda-sol", 2, 2, 2.4], carro: ["Carro", 1.9, 4.2, 1.5], caminhao: ["Caminhão", 2.5, 7, 3], vaga: ["Vaga pintada", 2.5, 4.8, .02], caminho: ["Caminho de piso", 2, 3, .03], pessoa: ["Pessoa", .6, .5, 1.75], totem: ["Totem com o nome", 1, .4, 3] };
const ESTICAM = ["balcao", "vitrineBalcao", "prateleira", "gondola", "armario", "arara", "bancada", "esteira", "pia", "estante", "tapete", "divisoria", "sofa", "banco", "tv", "quadro", "espelho", "mesaReuniao", "caminho", "caminhao"];
const PADRAO = { principal: "#3fa9a0", parede: "#e9e4d8", piso: "#b99a74", telhado: "#4a4668" };
const MAX = { lado: 80, andares: 6, moveis: 400, zonas: 24, fora: 40, aberturas: 40, paredes: 60, logo: 400_000 };
const num = (v, a, b) => typeof v === "number" && Number.isFinite(v) && v >= a && v <= b, cor = v => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v), texto = (v, n, vazio) => typeof v === "string" && v.length <= n && (vazio || !!v.trim());
const r2 = v => Math.round(v * 100) / 100;

const medida = (m, lista = MOVEIS) => { const [, l, f, a] = lista[m.tipo]; return [ESTICAM.includes(m.tipo) ? m.largura ?? l : l, ["tapete", "caminho"].includes(m.tipo) ? m.fundo ?? f : f, a]; };
function ocupa(m, lista) { const [l, f] = medida(m, lista), g = (m.giro ?? 0) * Math.PI / 180, c = Math.abs(Math.cos(g)), s = Math.abs(Math.sin(g)), w = (l * c + f * s) / 2, d = (l * s + f * c) / 2; return [m.x - w, m.z - d, m.x + w, m.z + d]; }

function conferir(r) {
  const erros = [], avisos = [], e = t => { if (erros.length < 40) erros.push(t); }, a = t => { if (avisos.length < 40) avisos.push(t); };
  if (!r || typeof r !== "object" || Array.isArray(r)) return { erros: ["A receita precisa ser um arquivo JSON."], avisos };
  if (r.versao !== 1) e('Falta "versao": 1.');
  if (!texto(r.nome, 60)) e("Falta o nome da empresa (até 60 letras).");
  if (r.resumo !== undefined && !texto(r.resumo, 200, 1)) e("O resumo passa de 200 letras.");
  if (r.placa !== undefined && !texto(r.placa, 40)) e("O texto da placa passa de 40 letras ou está vazio.");
  for (const [k, v] of Object.entries(r.cores ?? {})) if (!(k in PADRAO)) e(`Cor desconhecida: ${k}.`); else if (!cor(v)) e(`A cor "${k}" precisa ser como #2b78b5.`);
  if (r.telhado !== undefined && !["plano", "duas-aguas"].includes(r.telhado)) e('O telhado é "plano" ou "duas-aguas".');
  if (r.toldo !== undefined && !(r.toldo && cor(r.toldo.cor) && (r.toldo.cor2 === undefined || cor(r.toldo.cor2)))) e("O toldo precisa de uma cor.");
  if (r.logo !== undefined && !(texto(r.logo, MAX.logo) && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(r.logo))) e("O logotipo precisa ser uma imagem PNG, JPG ou WebP de até 300 KB, dentro do arquivo.");
  const L = Array.isArray(r.andares) ? r.andares : []; if (!L.length || L.length > MAX.andares) e(`A maquete precisa ter de 1 a ${MAX.andares} andares.`);
  let total = 0;
  const abre = (lista, comp, alt, onde) => {
    if (lista === undefined) return; if (!Array.isArray(lista) || lista.length > MAX.aberturas) return e(`${onde}: lista de aberturas inválida.`); const por = {};
    for (const [i, o] of lista.entries()) {
      const q = `${onde}, abertura ${i + 1}`; if (!o || !(o.tipo in ABERTURAS)) { e(`${q}: tipo desconhecido. Use ${Object.keys(ABERTURAS).join(", ")}.`); continue; }
      const c = comp(o); if (c === null) { e(`${q}: lado desconhecido. Use ${LADOS.join(", ")}.`); continue; }
      if (!num(o.em, 0, MAX.lado) || !num(o.largura, .4, 20)) { e(`${q}: "em" vai de 0 a 80 m e "largura" de 0,4 a 20 m.`); continue; }
      if (o.em + o.largura > c + .001) { e(`${q}: passa do fim da parede, que tem ${r2(c)} m.`); continue; }
      const b = o.base ?? (o.tipo === "janela" ? 1 : o.tipo === "vitrine" ? .3 : 0), h = o.altura ?? ABERTURAS[o.tipo]; if (!num(b, 0, 10) || !num(h, .3, 10)) { e(`${q}: altura inválida.`); continue; }
      if (b + h > alt - .05) a(`${q}: é mais alta que a parede e será cortada.`);
      for (const v of por[o.lado] ?? []) if (o.em < v.em + v.largura - .001 && v.em < o.em + o.largura - .001) e(`${q}: fica em cima de outra abertura da mesma parede.`);
      (por[o.lado] ??= []).push(o);
    }
  };
  for (const [n, f] of L.entries()) {
    const q = f?.nome && texto(f.nome, 40) ? f.nome : "Andar " + (n + 1);
    if (!f || !num(f.largura, 2, MAX.lado) || !num(f.fundo, 2, MAX.lado) || !num(f.altura, 2.2, 15)) { e(`${q}: largura e fundo vão de 2 a ${MAX.lado} m, e altura de 2,2 a 15 m.`); continue; }
    if (!texto(f.nome, 40)) e(`${q}: falta o nome do andar (até 40 letras).`);
    if (n && num(L[0]?.largura, 2, MAX.lado) && (f.largura > L[n - 1].largura + 1.5 || f.fundo > L[n - 1].fundo + 1.5)) e(`${q}: é maior que o andar de baixo e ficaria no ar.`);
    abre(f.aberturas, o => o.lado === "frente" || o.lado === "fundo" ? f.largura : o.lado === "esquerda" || o.lado === "direita" ? f.fundo : null, f.altura, q);
    for (const k of ["paredes", "zonas", "moveis"]) if (f[k] !== undefined && !Array.isArray(f[k])) { e(`${q}: "${k}" precisa ser uma lista.`); }
    const P = Array.isArray(f.paredes) ? f.paredes : [], Z = Array.isArray(f.zonas) ? f.zonas : [], M = Array.isArray(f.moveis) ? f.moveis : [], caixas = [];
    if (P.length > MAX.paredes) e(`${q}: paredes demais.`); if (Z.length > MAX.zonas) e(`${q}: no máximo ${MAX.zonas} ambientes.`); total += M.length;
    for (const [i, p] of P.slice(0, MAX.paredes).entries()) {
      const w = `${q}, parede ${i + 1}`, ponto = v => Array.isArray(v) && v.length === 2 && num(v[0], 0, f.largura + .01) && num(v[1], 0, f.fundo + .01);
      if (!p || !ponto(p.de) || !ponto(p.ate)) { e(`${w}: "de" e "ate" precisam ficar dentro do andar.`); continue; }
      const reta = p.de[0] === p.ate[0] || p.de[1] === p.ate[1], c = Math.hypot(p.ate[0] - p.de[0], p.ate[1] - p.de[1]); if (!reta || c < .2) { e(`${w}: precisa ser reta, de um lado ao outro ou da frente ao fundo.`); continue; }
      if (p.altura !== undefined && !num(p.altura, .3, 15)) e(`${w}: altura inválida.`); abre(p.aberturas, () => c, p.altura ?? 9, w);
    }
    for (const [i, z] of Z.slice(0, MAX.zonas).entries()) {
      const w = `${q}, ambiente ${i + 1}`; if (!z || !texto(z.nome, 40)) e(`${w}: falta o nome.`); if (z?.texto !== undefined && !texto(z.texto, 300, 1)) e(`${w}: o texto passa de 300 letras.`); if (z?.cor !== undefined && !cor(z.cor)) e(`${w}: cor inválida.`);
      if (!z || ![z.x, z.z].every(v => num(v, 0, MAX.lado)) || !num(z.largura, .5, MAX.lado) || !num(z.fundo, .5, MAX.lado) || z.x + z.largura > f.largura + .01 || z.z + z.fundo > f.fundo + .01) e(`${w}: passa do tamanho do andar.`);
    }
    for (const [i, m] of M.slice(0, MAX.moveis).entries()) {
      if (!m || !Object.hasOwn(MOVEIS, m.tipo)) { e(`${q}, móvel ${i + 1}: tipo desconhecido${m?.tipo ? ` (${String(m.tipo).slice(0, 30)})` : ""}.`); continue; }
      const w = `${q}, móvel ${i + 1} (${MOVEIS[m.tipo][0]})`; if (!movel(m, w, e)) continue;
      const b = ocupa(m); if (b[0] < -.05 || b[1] < -.05 || b[2] > f.largura + .05 || b[3] > f.fundo + .05) { e(`${w}: atravessa a parede de fora.`); continue; }
      if (medida(m)[2] > f.altura) a(`${w}: é mais alto que a parede.`);
      if (["tapete", "tv", "quadro", "espelho", "pessoa", "cadeira", "divisoria"].includes(m.tipo)) continue;
      const c = caixas.find(([, v]) => b[0] < v[2] - .1 && v[0] < b[2] - .1 && b[1] < v[3] - .1 && v[1] < b[3] - .1); if (c) a(`${w}: encosta ou entra em outro móvel (${c[0]}).`); caixas.push([MOVEIS[m.tipo][0], b]);
    }
  }
  if (total > MAX.moveis) e(`São ${total} móveis; o limite é ${MAX.moveis}, para abrir bem no celular.`);
  if (r.fora !== undefined) {
    if (!Array.isArray(r.fora) || r.fora.length > MAX.fora) e(`Do lado de fora cabem até ${MAX.fora} itens.`);
    else if (!erros.length) { const t = terreno(r); for (const [i, m] of r.fora.entries()) {
      if (!m || !Object.hasOwn(FORA, m.tipo)) { e(`Lado de fora, item ${i + 1}: tipo desconhecido.`); continue; } const w = `Lado de fora, item ${i + 1} (${FORA[m.tipo][0]})`; if (!movel(m, w, e, -MAX.lado)) continue;
      const b = ocupa(m, FORA), f = L[0]; if (b[0] < t[0] || b[1] < t[1] || b[2] > t[2] || b[3] > t[3]) e(`${w}: sai do terreno, que vai de x ${r2(t[0])} a ${r2(t[2])} e de z ${r2(t[1])} a ${r2(t[3])}.`);
      else if (b[0] < f.largura - .1 && b[2] > .1 && b[1] < f.fundo - .1 && b[3] > .1) a(`${w}: está dentro do prédio.`); } }
  }
  return { erros, avisos };
}
function movel(m, w, e, min = 0) {
  if (!num(m.x, min, MAX.lado * 2) || !num(m.z, min, MAX.lado * 2)) { e(`${w}: faltam x e z.`); return false; }
  if (m.giro !== undefined && !num(m.giro, -360, 360)) { e(`${w}: giro inválido.`); return false; }
  for (const k of ["largura", "fundo"]) if (m[k] !== undefined && !num(m[k], .3, 30)) { e(`${w}: ${k} inválida.`); return false; }
  if (m.cor !== undefined && !cor(m.cor)) { e(`${w}: cor inválida.`); return false; } return true;
}
const PRACA = [14.2, 11], RECUO = .9;
function escala(r) { const f = r.andares[0], h = r.andares.reduce((s, x) => s + x.altura, 0); return Math.min(9.6 / f.largura, 6.6 / f.fundo, 9 / h); }
function terreno(r) { const k = escala(r), f = r.andares[0], w = PRACA[0] / k / 2, d = PRACA[1] / k / 2, cx = f.largura / 2, cz = f.fundo / 2 + RECUO / k; return [cx - w, cz - d, cx + w, cz + d]; }

const TIPOS = {
  "Loja": { l: 10, f: 8, a: 3.2, amb: ["Loja", "Caixa", "Estoque"], toldo: 1 }, "Galpão": { l: 24, f: 16, a: 7, amb: ["Recebimento", "Estoque", "Separação", "Expedição"], portao: 1, telhado: "duas-aguas" },
  "Clínica ou consultório": { l: 13, f: 9, a: 3, amb: ["Recepção", "Consultório 1", "Consultório 2", "Esterilização"] }, "Escritório": { l: 12, f: 9, a: 3, amb: ["Recepção", "Equipe", "Reunião", "Diretoria"] },
  "Lanchonete, padaria ou restaurante": { l: 12, f: 9, a: 3.4, amb: ["Salão", "Balcão", "Cozinha", "Estoque"], toldo: 1 }, "Outro": { l: 11, f: 8, a: 3.2, amb: ["Atendimento", "Trabalho", "Estoque"] },
};
TIPOS["Ainda não tenho espaço físico"] = TIPOS.Outro;
const ACHA = [
  [/estoq|dep[oó]sito|almox|armaz/i, ["prateleira", "caixas", "prateleira", "palete"]], [/receb|exped|doca|carga/i, ["palete", "palete", "caixas", "palete"]], [/separ|confer|embal|produ[cç]|oficina|ateli|marcen|montag/i, ["bancada", "caixas", "prateleira", "bancada"]],
  [/caixa/i, ["caixa", "prateleira", "planta"]], [/recep|espera|atend/i, ["balcao", "sofa", "planta", "poltrona"]], [/dent|odont/i, ["cadeiraDentista", "armario", "pia"]], [/consult|est[eé]tica|maca|massag|proced/i, ["maca", "mesa", "armario"]], [/esteril|higien|lavand/i, ["pia", "armario"]],
  [/cozinh|copa|refeit/i, ["pia", "fogao", "geladeira", "mesaRedonda"]], [/banheir|lavabo|wc|sanit/i, ["vaso", "pia"]], [/balc/i, ["vitrineBalcao", "geladeira", "prateleira"]], [/sal[aã]o|mesas/i, ["mesaRedonda", "mesaRedonda", "mesaRedonda", "planta"]], [/reuni|treina/i, ["mesaReuniao", "tv", "planta"]],
  [/loja|venda|vitrine|mostru|exposi/i, ["gondola", "gondola", "prateleira", "manequim"]], [/provador/i, ["espelho", "banco"]], [/diretor|ger[eê]n|escrit|equipe|admin|financ|sala/i, ["mesa", "arquivo", "planta", "mesa"]], [/./, ["mesa", "prateleira", "planta"]],
];
const CORES = { azul: "#2f7fd0", verde: "#2f9e6b", vermelh: "#d0404a", amarel: "#e5b22e", laranja: "#e98232", rosa: "#e36a9e", rox: "#7d5bd0", lil: "#a98be0", marrom: "#8a5a3c", pret: "#3a3d4a", cinza: "#8a8f9c", bege: "#cdb48e", dourad: "#d9a93a", turquesa: "#2fb3b0", branc: "#dfe3ee" };
function daFicha(d = {}) {
  const t = TIPOS[d.tipo] ?? TIPOS.Outro, n = { 2: 2, "3 ou mais": 3 }[d.andares] ?? 1, partido = String(d.ambientes ?? "").split(/[,;\n]/), citados = [...partido.slice(0, -1), ...(partido.at(-1) ?? "").split(/\s+e\s+/)].map(s => s.trim().slice(0, 40)).filter(Boolean).slice(0, 12), nomes = (citados.length ? citados : t.amb).map(s => s[0].toUpperCase() + s.slice(1));
  const baixa = String(d.cores ?? "").toLowerCase(), achadas = Object.entries(CORES).map(([k, v]) => [baixa.indexOf(k), v]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]).map(([, v]) => v), viva = achadas.find(c => c !== CORES.branc) ?? PADRAO.principal;
  const por = Math.ceil(nomes.length / n), andares = [];
  for (let i = 0; i < n; i++) {
    const g = nomes.slice(i * por, (i + 1) * por), q = g.length ? g : ["Sala " + (i + 1)], cols = Math.ceil(q.length / 2), W = Math.max(t.l, cols * 4), F = t.f, meio = q.length > cols, zonas = [], moveis = [], paredes = [];
    q.forEach((nome, j) => {
      const linha = j < cols ? 1 : 0, c = linha ? cols : q.length - cols, k = linha ? j : j - cols, w = W / c, fz = meio ? F / 2 : F, x0 = k * w, z0 = linha && meio ? F / 2 : 0;
      zonas.push({ nome, x: r2(x0 + .15), z: r2(z0 + .15), largura: r2(w - .3), fundo: r2(fz - .3) });
      if (k) paredes.push({ de: [r2(x0), r2(z0)], ate: [r2(x0), r2(z0 + fz - 1.2)] });
      let x = x0 + .3; const itens = ACHA.find(([re]) => re.test(nome))[1]; for (const tipo of t.portao ? [...itens, ...itens].map(v => v === "prateleira" ? "estante" : v) : itens) { const [, l, f] = MOVEIS[tipo]; if (x + l > x0 + w - .3 || f > fz - .8) continue; moveis.push({ tipo, x: r2(x + l / 2), z: r2(z0 + .3 + f / 2) }); x += l + .5; }
    });
    if (meio) for (let k = 0; k < cols; k++) { const w = W / cols; paredes.push({ de: [r2(k * w), F / 2], ate: [r2((k + 1) * w), F / 2], aberturas: [{ tipo: "passagem", em: r2(w - 1.4), largura: 1 }] }); }
    const ab = []; if (!i && t.portao) ab.push({ lado: "frente", tipo: "portao", em: r2(W / 2 - 2.2), largura: 4.4, altura: 4.2 }, { lado: "frente", tipo: "porta", em: 1, largura: 1 });
    else if (!i) ab.push({ lado: "frente", tipo: "porta", em: r2(W / 2 - .8), largura: 1.6 }, { lado: "frente", tipo: "vitrine", em: .8, largura: r2(W / 2 - 2.2) }, { lado: "frente", tipo: "vitrine", em: r2(W / 2 + 1.4), largura: r2(W / 2 - 2.2) });
    else for (let k = 0; k < 3; k++) ab.push({ lado: "frente", tipo: "janela", em: r2(W * (k + .5) / 3 - .8), largura: 1.6 });
    for (const lado of ["esquerda", "direita"]) ab.push({ lado, tipo: "janela", em: r2(F / 4 - .7), largura: 1.4, base: t.portao ? 4 : 1 }, { lado, tipo: "janela", em: r2(F * 3 / 4 - .7), largura: 1.4, base: t.portao ? 4 : 1 });
    andares.push({ nome: i ? i + 1 + "º andar" : "Térreo", largura: W, fundo: F, altura: t.a, aberturas: ab, zonas, paredes, moveis });
  }
  for (let i = 1; i < n; i++) if (andares[i].largura > andares[i - 1].largura) for (let j = 0; j < i; j++) andares[j].largura = Math.max(andares[j].largura, andares[i].largura);
  const r = { versao: 1, nome: String(d.empresa || "Nova maquete").slice(0, 60), resumo: String(d.atende ?? "").slice(0, 200), cores: { ...PADRAO, principal: viva }, telhado: t.telhado ?? "plano", ...(t.toldo && { toldo: { cor: viva, cor2: "#fff6e6" } }), andares };
  const k = terreno(r), f = andares[0]; r.fora = [{ tipo: "arvore", x: r2(k[0] + 1.3), z: r2(f.fundo * .7) }, { tipo: "arvore", x: r2(k[2] - 1.3), z: r2(f.fundo * .7) }, { tipo: "poste", x: r2(k[0] + .8), z: r2(k[3] - .8) }];
  return r;
}
globalThis.Receita = { MOVEIS, FORA, ABERTURAS, PADRAO, LADOS, PRACA, RECUO, medida, ocupa, conferir, escala, terreno, daFicha };
}
