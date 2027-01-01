{
const R = Receita, S = Sala3D, { CX, CZ, mix, pecas: K } = S, TAU = Math.PI * 2, F = .75; /* as peças do motor têm cerca de 1,33 unidade por metro */
const ESP = .16, VIDRO = "#9fdcff", LUZ = "#ffe2b0", ESCURO = "#24244a", METAL = "#8a8bb8", CLARO = "#eceaf4", PLACA = [8, 8, 2032, 236];
const estilo = r => { const c = r.cores.principal; return { ...Desenho.estilo({ cor: c, decoracao: "loja" }), seat: mix("#4b4b73", c, .45) }; };
const completa = r => { const c = { ...R.PADRAO, ...r.cores }; return { ...r, cores: { ...c, parede: mix(c.parede, "#4a4560", .2), piso: mix(c.piso, "#2a2238", .32) } }; };
const produtos = c => [c, mix(c, "#ffffff", .45), "#e9c46a", "#7d8fc9", "#e58f7b"];

const eng = (Ms, faz) => Ms.reduceRight((f, m) => () => m.parte(0, 0, 0, F, f), faz)(); /* desenha na unidade das peças do motor */
const PECA = {
  mesa: ({ M, G }, s, m, l, f, c) => eng([M, G], () => K.mesa(M, G, { x: -1.12, y: -1.05 }, s, { aberto: true }, true, 1)),
  cadeira: ({ M }, s) => eng([M], () => K.cadeira(M, 0, 0, s, Math.PI)),
  mesaReuniao: ({ M }, s, m, l) => { M.caixa(-l / 2, .72, -.55, l, .06, 1.1, "#e7e2f0", .2); for (const a of [-l / 2 + .35, l / 2 - .45]) M.caixa(a, 0, -.3, .1, .72, .6, METAL, .03); const n = Math.max(1, Math.round(l / .8)); eng([M], () => { for (let i = 0; i < n; i++) { const x = (-l / 2 + (i + .5) * l / n) / F; K.cadeira(M, x, .86 / F, s, 0); K.cadeira(M, x, -.86 / F, s, Math.PI); } }); },
  mesaRedonda: ({ M }, s) => { M.cone(0, 0, 0, .26, .22, .04, METAL, 0, 18); M.cone(0, .04, 0, .04, .04, .68, METAL, 0, 8); M.cone(0, .72, 0, .48, .48, .05, "#eee8dc", 0, 28); M.cone(.1, .77, .08, .05, .08, .1, "#ffffff", 0, 12); eng([M], () => { for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + .5; K.cadeira(M, Math.sin(a) * .98, Math.cos(a) * .98, s, a); } }); },
  banco: ({ M }, s, m, l, f, c) => { M.caixa(-l / 2, .4, -f / 2, l, .07, f, c || "#a8703f", .05); for (const a of [-l / 2 + .15, l / 2 - .23]) M.caixa(a, 0, -f / 2 + .05, .08, .4, f - .1, METAL, .02); },
  sofa: ({ M }, s, m, l, f, c) => eng([M], () => K.sofa(M, -l / F / 2, -.5, l / F, c || mix("#5a5f8f", s.accent, .4), Math.PI)),
  poltrona: (A, s, m, l, f, c) => PECA.sofa(A, s, m, .9, f, c),
  balcao: ({ M }, s, m, l, f, c) => { M.caixa(-l / 2, 0, -f / 2 + .04, l, 1, f - .08, c || mix("#6d5a86", s.accent, .35), .06); M.caixa(-l / 2 - .04, 1, -f / 2, l + .08, .06, f + .02, CLARO, .06); M.caixa(-l / 2 + .1, .14, f / 2 - .035, l - .2, .04, .02, s.accent, .01, 1); },
  caixa: (A, s, m, l, f, c) => { const { M } = A; PECA.balcao(A, s, m, l, f, c); M.caixa(-.3, 1.06, -.12, .5, .08, .36, ESCURO, .03); M.caixa(-.28, 1.16, .02, .46, .32, .04, "#15152f", .02); M.caixa(-.24, 1.2, .0, .38, .24, .015, s.accent, .01, 1); M.caixa(l / 2 - .42, 1.06, -.1, .2, .05, .28, "#3a3a6a", .03); },
  vitrineBalcao: ({ M, X }, s, m, l, f, c) => { M.caixa(-l / 2, 0, -f / 2, l, .5, f, c || "#a8703f", .04); for (let n = 0; n < 2; n++) { M.caixa(-l / 2 + .05, .52 + n * .34, -f / 2 + .08, l - .1, .03, f - .2, "#f4efe4", .01); for (let i = 0; i < Math.floor((l - .2) / .22); i++) for (const z of [-.12, .14]) M.bola(-l / 2 + .2 + i * .22, .6 + n * .34, z, .075, ["#e2a55c", "#f0c27e", "#b86f36", "#ffd3dc"][(i + n) % 4], .1, .055, 8); } X.caixa(-l / 2, .5, -f / 2, l, .76, f, VIDRO, .03, .5); M.caixa(-l / 2, 1.24, -f / 2, l, .05, f, CLARO, .03); M.caixa(-l / 2 + .05, 1.2, f / 2 - .08, l - .1, .03, .03, LUZ, .01, 1); },
  prateleira: ({ M }, s, m, l, f, c) => { const q = produtos(s.accent); for (const a of [-l / 2, l / 2 - .05]) K.reta(M, a, 0, -f / 2, .05, 1.95, f, c || "#cfc8dc"); K.reta(M, -l / 2, 0, -f / 2, l, 1.95, .03, c || "#b9b2cc"); for (let n = 0; n < 4; n++) { const y = .12 + n * .46; K.reta(M, -l / 2, y, -f / 2, l, .04, f, CLARO); const t = Math.floor((l - .1) / .26); for (let i = 0; i < t; i++) if ((i * 3 + n) % 8 !== 5) K.reta(M, -l / 2 + .08 + i * .26, y + .04, -f / 2 + .08, .2, .2 + (i + n) % 3 * .06, f - .18, q[(Math.floor(i / 2) + n) % 5], .06); } },
  gondola: ({ M }, s, m, l, f, c) => eng([M], () => K.gondola(M, -l / F / 2, -.56, l / F, s, produtos(c || s.accent), 1)),
  armario: ({ M }, s, m, l, f, c) => { const k = c || "#cfcbe6", n = Math.max(1, Math.round(l / .6)); M.caixa(-l / 2, 0, -f / 2, l, 2, f - .03, mix(k, "#000000", .15), .03); for (let i = 0; i < n; i++) { const w = l / n; M.caixa(-l / 2 + i * w + .02, .06, f / 2 - .05, w - .04, 1.88, .04, k, .02); M.caixa(-l / 2 + i * w + (i % 2 ? .07 : w - .1), .9, f / 2 - .01, .03, .22, .02, METAL, .01); } },
  arquivo: ({ M }, s, m, l, f, c) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { M.caixa(-l / 2 + i * l / 2 + .01, .03 + j * .42, -f / 2, l / 2 - .02, .4, f, c || mix("#7f86b5", s.accent, .15), .03); M.caixa(-l / 2 + i * l / 2 + l / 4 - .07, .28 + j * .42, f / 2, .14, .03, .02, CLARO, .01); } },
  arara: ({ M }, s, m, l, f, c) => { for (const a of [-l / 2 + .06, l / 2 - .06]) { M.cone(a, 0, 0, .18, .18, .03, METAL, 0, 16); M.cone(a, .03, 0, .02, .02, 1.45, METAL, 0, 8); } M.caixa(-l / 2 + .04, 1.46, -.02, l - .08, .035, .035, METAL, .01); const q = produtos(c || s.accent); for (let i = 0; i < Math.floor((l - .3) / .13); i++) M.caixa(-l / 2 + .16 + i * .13, .6 + i % 3 * .08, -.2, .06, .86 - i % 3 * .08, .4, q[i % 5], .02); },
  manequim: ({ M }, s, m, l, f, c) => { const k = c || s.accent; M.cone(0, 0, 0, .26, .24, .05, ESCURO, 0, 24); M.cone(0, .05, 0, .02, .02, .7, METAL, 0, 8); M.cone(0, .62, 0, .26, .13, .42, k, 0, 20); M.cone(0, 1.03, 0, .13, .18, .34, k, 0, 20); M.bola(0, 1.37, 0, .18, k, 0, .07); M.cone(0, 1.4, 0, .04, .04, .1, CLARO, 0, 10); M.bola(0, 1.6, 0, .11, CLARO, 0, .14); },
  estante: ({ M }, s, m, l) => { const n = Math.max(1, Math.round(l / 2.3)), k = l / (n * 2.95); M.parte(0, 0, 0, k, () => K.estante(M, -n * 2.95 / 2, -.71, n, 3, s, ["#a37c50", "#c9a06a", s.accent, "#97724a", mix(s.accent, "#ffffff", .4)])); },
  palete: ({ M }, s, m) => eng([M], () => K.carga(M, -.65, 0, -.63, Math.round(m.x * 3 + m.z) & 3, ["#a37c50", "#c9a06a", "#97724a", "#b98f5c", s.accent])),
  caixas: ({ M }) => { for (const [x, y, z, w, h, d, k] of [[-.48, 0, -.35, .5, .42, .6, "#a37c50"], [.06, 0, -.3, .42, .36, .5, "#c9a06a"], [-.4, .42, -.28, .42, .36, .46, "#b98f5c"], [.08, .36, -.24, .34, .3, .4, "#97724a"], [-.34, .78, -.2, .32, .28, .34, "#c9a06a"]]) K.pacote(M, x, y, z, w, h, d, k); },
  esteira: ({ M, X }, s, m, l) => eng([M, X], () => K.esteira(M, X, -l / F / 2, -.5, l / F, s, ["#a37c50", "#c9a06a", s.accent, "#97724a", "#b98f5c"])),
  empilhadeira: ({ M }) => M.parte(0, 0, 0, .95, () => M.virado(Math.PI / 2, 0, 0, () => K.empilhadeira({ __proto__: M, caixa: (x, y, z, ...v) => M.caixa(x - 1.32, y, z - .5, ...v), bola: (x, y, z, ...v) => M.bola(x - 1.32, y, z - .5, ...v), aro: (x, y, z, ...v) => M.aro(x - 1.32, y, z - .5, ...v) }))),
  bancada: ({ M }, s, m, l, f, c) => { M.caixa(-l / 2, .86, -f / 2, l, .07, f, c || "#c69a63", .03); for (const a of [-l / 2 + .06, l / 2 - .14]) for (const b of [-f / 2 + .06, f / 2 - .14]) K.reta(M, a, 0, b, .08, .86, .08, METAL); K.reta(M, -l / 2 + .06, .25, -f / 2 + .06, l - .12, .04, f - .12, "#8f86b5"); M.caixa(-l / 2 + .2, .93, -.15, .4, .2, .3, s.accent, .03); M.caixa(l / 2 - .7, .93, -.1, .45, .1, .25, "#e9c46a", .02); K.pacote(M, -l / 2 + .25, .29, -.2, .5, .34, .4, "#a37c50"); },
  maca: ({ M }, s, m, l, f, c) => { for (const a of [-.75, .67]) for (const b of [-.28, .2]) M.caixa(a, 0, b, .07, .6, .07, METAL, .02); M.caixa(-.95, .6, -.35, 1.9, .14, .7, c || s.accent, .08); M.caixa(-.93, .74, -.34, 1.5, .02, .68, "#ffffff", .06); M.caixa(.58, .74, -.22, .32, .1, .44, "#ffffff", .05); },
  cadeiraDentista: ({ M }, s, m, l, f, c) => M.parte(0, 0, 0, .78, () => K.cadeiraDente(M, 0, 0, c || s.accent)),
  pia: ({ M }, s, m, l, f, c) => { M.caixa(-l / 2, 0, -f / 2, l, .85, f, c || "#dcd8ea", .03); M.caixa(-l / 2 - .02, .85, -f / 2 - .01, l + .04, .05, f + .03, "#8f93a8", .03); M.caixa(-.25, .88, -.18, .5, .03, .34, "#33354f", .05); M.cone(0, .9, -.22, .02, .02, .26, METAL, 0, 8); M.caixa(-.02, 1.14, -.22, .04, .03, .18, METAL, .01); for (let i = 1; i < Math.round(l / .5); i++) K.reta(M, -l / 2 + i * .5, .08, f / 2, .012, .7, .004, "#a9a5bd"); },
  fogao: ({ M }) => { M.caixa(-.38, 0, -.3, .76, .9, .6, "#d8dae6", .03); M.caixa(-.38, .9, -.3, .76, .03, .6, "#2a2c40", .03); for (const a of [-.18, .18]) for (const b of [-.13, .15]) M.aro(a, .95, b, .09, .015, "#ffb27a", .9, "y", 18); M.caixa(-.28, .2, .3, .56, .42, .02, "#15152f", .02); M.caixa(-.24, .26, .315, .48, .28, .01, "#ff9a4d", .01, .8); },
  forno: ({ M }) => M.parte(0, 0, 0, .75, () => K.forno({ __proto__: M, caixa: (x, y, z, w, h, ...v) => y < 2.3 && M.caixa(x, y, z, w, h, ...v) }, -1.1, -.6)),
  geladeira: ({ M }, s, m, l, f, c) => { M.caixa(-.39, 0, -.35, .78, 1.85, .66, c || "#e6e8f4", .05); K.reta(M, -.39, 1.25, .312, .78, .02, .006, "#9a9db5"); for (const [y, h] of [[1.35, .3], [.7, .4]]) M.caixa(-.32, y, .31, .04, h, .04, METAL, .01); },
  vaso: ({ M }) => { M.caixa(-.2, .3, -.34, .4, .42, .18, "#f4f5fb", .05); M.caixa(-.2, 0, -.16, .4, .4, .5, "#f4f5fb", .17); M.caixa(-.18, .4, -.15, .36, .03, .47, "#dfe1ee", .16); },
  tv: ({ M }, s, m, l) => { const h = l * .57, y = 1.9 - h; M.caixa(-l / 2, y, -.05, l, h, .07, "#15152f", .02); M.caixa(-l / 2 + .04, y + .04, .02, l - .08, h - .08, .012, mix(s.accent, "#1a1a42", .35), .01, 1); for (let i = 0; i < 3; i++) M.caixa(-l / 2 + .14, y + h - .2 - i * .15, .034, l * (.6 - i * .14), .05, .006, "#ffffff", .005, 1); },
  quadro: ({ M }, s, m, l, f, c) => { M.caixa(-l / 2, 1.15, -.04, l, .75, .05, "#a8703f", .01); M.caixa(-l / 2 + .06, 1.21, .01, l - .12, .63, .012, c || mix(s.accent, "#ffffff", .5), .01); M.caixa(-l / 2 + l * .2, 1.3, .022, l * .3, .3, .006, mix(s.accent, "#000000", .2), .01); M.bola(l * .2, 1.55, .02, .12, "#fff6e6", 0, .12, 14); },
  espelho: ({ M }, s, m, l) => { M.caixa(-l / 2, .2, -.03, l, 1.7, .04, "#c69a63", .03); M.caixa(-l / 2 + .05, .25, .01, l - .1, 1.6, .012, "#cfe3f4", .02, .55); },
  tapete: ({ M }, s, m, l, f, c) => { const k = c || mix(s.accent, "#ffffff", .15); M.caixa(-l / 2, .012, -f / 2, l, .02, f, k, .08); M.caixa(-l / 2 + .12, .03, -f / 2 + .12, l - .24, .006, f - .24, mix(k, "#ffffff", .25), .06); },
  planta: ({ M }) => M.parte(0, 0, 0, .72, () => K.planta(M, 0, 0, 1.05)),
  pessoa: ({ M, G }, s, m, l, f, c) => G.parte(0, 0, 0, F, () => K.pessoaEmPe(G, 0, 0, c || s.accent, Math.round((m.x + m.z) * 7) & 3, Math.PI)),
  divisoria: ({ M }, s, m, l, f, c) => { M.caixa(-l / 2, 0, -.05, l, 1.3, .1, c || "#b9b2cc", .02); M.caixa(-l / 2, 1.28, -.06, l, .04, .12, s.accent, .01, .4); },
};
const PECA_FORA = {
  arvore: ({ M }, s, m) => { M.cone(0, 0, 0, .16, .1, 1.7, "#7a5638", 0, 10); for (const [x, y, z, r, k] of [[0, 2.5, 0, .95, "#3d8f73"], [.5, 2.1, .25, .6, "#48a381"], [-.5, 2.2, -.2, .62, "#2f7a62"], [.1, 3.2, -.1, .6, "#58b48e"]]) M.bola(x, y, z, r, k, 0, r * .9, 14); },
  arbusto: ({ M }) => { for (const [x, z, r, k] of [[0, 0, .38, "#48a381"], [.2, .14, .26, "#6cc79c"], [-.2, .1, .28, "#3d8f73"]]) M.bola(x, r * .8, z, r, k, 0, r * .85, 12); },
  poste: ({ M }) => { M.cone(0, 0, 0, .16, .12, .2, ESCURO, 0, 14); M.cone(0, .2, 0, .05, .04, 3.3, METAL, 0, 8); M.bola(0, 3.65, 0, .24, LUZ, 1, .24, 14); },
  banco: (...v) => PECA.banco(...v), pessoa: (...v) => PECA.pessoa(...v),
  mesaRedonda: (A, s, m, l, f, c) => { PECA.mesaRedonda(A, s, m); const { M } = A; M.cone(0, .76, 0, .025, .025, 1.5, METAL, 0, 8); for (let k = 0; k < 8; k++) { const a = k * TAU / 8, b = (k + 1) * TAU / 8; M.quad([Math.cos(a) * 1.05, 1.95, Math.sin(a) * 1.05], [Math.cos(b) * 1.05, 1.95, Math.sin(b) * 1.05], [0, 2.35, 0], [0, 2.35, 0], [Math.cos((a + b) / 2) * .36, .93, Math.sin((a + b) / 2) * .36], k % 2 ? "#fff6e6" : c || s.accent, .12); } },
  carro: ({ M }, s, m, l, f, c) => M.parte(0, 0, 0, 1.3, () => K.carro(M, 0, 0, c || "#d9dcef")),
  caminhao: ({ M }, s) => M.parte(0, 0, 0, 1.5, () => K.caminhao({ __proto__: M, caixa: (x, y, z, ...v) => M.caixa(x, y, z - 2.1, ...v), aro: (x, y, z, ...v) => M.aro(x, y, z - 2.1, ...v), bola: (x, y, z, ...v) => M.bola(x, y, z - 2.1, ...v) }, s)),
  vaga: ({ M }) => { for (const x of [-1.25, 1.17]) K.reta(M, x, .012, -2.4, .08, .012, 4.8, "#f3f4ff", .5); K.reta(M, -1.25, .012, -2.4, 2.5, .012, .08, "#f3f4ff", .5); },
  caminho: ({ M }, s, m, l, f, c) => M.caixa(-l / 2, .005, -f / 2, l, .03, f, c || "#6a66a8", .04),
  totem: ({ M }, s) => { M.caixa(-.5, 0, -.14, 1, 2.9, .28, "#1b1b3e", .06); M.caixa(-.5, 2.82, -.15, 1, .1, .3, s.accent, .03, 1); for (const [a, b, n] of [[1, .155, 1], [-1, -.155, -1]]) M.virado(0, 0, 0, () => { const q = (u, y) => [u * a, y, b]; M.foto([q(0, 0)[0] - .2 * a, .5, b], [.2 * a + 0, .5, b], [.2 * a, 2.5, b], [-.2 * a, 2.5, b], [0, 0, n], [8, 270, 200, 740]); }); },
};
function poe(A, s, lista, pecas, tipos) { for (const m of lista ?? []) { const [l, f] = R.medida(m, tipos), Ms = [A.M, A.G, A.X], faz = () => pecas[m.tipo](A, s, m, l, f, m.cor); Ms.reduceRight((g, k) => () => k.parte(m.x, 0, m.z, 1, () => k.virado((m.giro ?? 0) * Math.PI / 180, 0, 0, g)), faz)(); } }

function vaos(ab, comp, alto) {
  const l = (ab ?? []).map(o => { const b = o.base ?? (o.tipo === "janela" ? 1 : o.tipo === "vitrine" ? .3 : 0), y = Math.min(b, alto - .2); return { ...o, y0: y, y1: Math.min(alto - .06, y + (o.altura ?? R.ABERTURAS[o.tipo])) }; }).sort((a, b) => a.em - b.em), cheios = []; let u = 0;
  for (const o of l) { if (o.em > u) cheios.push([u, 0, o.em - u, alto]); if (o.y0 > 0) cheios.push([o.em, 0, o.largura, o.y0]); if (o.y1 < alto) cheios.push([o.em, o.y1, o.largura, alto - o.y1]); u = Math.max(u, o.em + o.largura); }
  if (u < comp) cheios.push([u, 0, comp - u, alto]); return { cheios, l };
}
function parede(bloco, vidro, o, c, s, dentro) {
  const w = o.largura, h = o.y1 - o.y0, q = "#f4f1fa", mold = .07, t = ESP; if (o.tipo === "passagem") return;
  for (const [a, b, d, e] of [[o.em, o.y0, mold, h], [o.em + w - mold, o.y0, mold, h], [o.em, o.y1 - mold, w, mold], ...(o.y0 > .05 ? [[o.em, o.y0, w, mold]] : [])]) bloco(a, b, d, e, -t - .01, t + .04, q);
  if (o.tipo === "portao") { for (let y = o.y0; y < o.y1 - .05; y += .3) bloco(o.em + mold, y, w - 2 * mold, Math.min(.27, o.y1 - y), -t * .6, .08, mix("#8f93b5", s.accent, .15)); return; }
  if (o.tipo === "porta") { const n = w > 1.3 ? 2 : 1, l = (w - 2 * mold) / n; for (let i = 0; i < n; i++) { const a = o.em + mold + i * l; bloco(a + .02, o.y0, l - .04, h - mold, -t * .6, .05, mix("#54507f", s.accent, .3)); if (l > .5) bloco(a + .12, o.y0 + h * .35, l - .24, h * .5, -t * .6 - .01, .07, LUZ, .75); bloco(a + (i || n === 1 ? .07 : l - .11), o.y0 + .9, .04, .3, -t * .6 + .05, .05, "#ffcf7d", .6); } return; }
  const n = Math.max(1, Math.round(w / 1.3)); for (let i = 1; i < n; i++) bloco(o.em + i * w / n - .025, o.y0, .05, h, -t * .7, .06, q);
  if (o.tipo === "vitrine") vidro(o.em + mold, o.y0, w - 2 * mold, h - mold, -t * .5, .03); else { bloco(o.em, (o.y0 + o.y1) / 2 - .02, w, .04, -t * .7, .06, q); bloco(o.em + mold, o.y0 + mold, w - 2 * mold, h - 2 * mold, -t * .5, .02, dentro ? "#5b6fb8" : LUZ, dentro ? .7 : .85); if (!dentro) bloco(o.em - .05, o.y0 - .05, w + .1, .05, 0, .1, q); }
}
const faceDe = (M, lado, W, D) => lado === "frente" ? (u, y, w, h, fora, e, c, luz) => K.reta(M, u, y, D + fora, w, h, e, c, luz) : lado === "fundo" ? (u, y, w, h, fora, e, c, luz) => K.reta(M, u, y, -fora - e, w, h, e, c, luz) : lado === "direita" ? (u, y, w, h, fora, e, c, luz) => K.reta(M, W + fora, y, u, e, h, w, c, luz) : (u, y, w, h, fora, e, c, luz) => K.reta(M, -fora - e, y, u, e, h, w, c, luz);

function recheio(A, r, f, s) {
  const { M, X } = A, { largura: W, fundo: D } = f, a = r.cores.piso, b = mix(a, "#ffffff", .1);
  for (let x = 0; x < Math.ceil(W); x++) for (let z = 0; z < Math.ceil(D); z++) M.quad([x, .004, z], [Math.min(W, x + .985), .004, z], [Math.min(W, x + .985), .004, Math.min(D, z + .985)], [x, .004, Math.min(D, z + .985)], [0, 1, 0], (x + z) % 2 ? a : b);
  K.reta(M, 0, -.02, 0, W, .02, D, mix(a, "#000000", .25));
  for (const z of f.zonas ?? []) { const c = z.cor || s.accent; if (z.cor) M.quad([z.x, .008, z.z], [z.x + z.largura, .008, z.z], [z.x + z.largura, .008, z.z + z.fundo], [z.x, .008, z.z + z.fundo], [0, 1, 0], mix(a, z.cor, .45)); for (const [x, y, w, d] of [[z.x, z.z, z.largura, .05], [z.x, z.z + z.fundo - .05, z.largura, .05], [z.x, z.z, .05, z.fundo], [z.x + z.largura - .05, z.z, .05, z.fundo]]) K.reta(M, x, .01, y, w, .008, d, c, .55); }
  for (const p of f.paredes ?? []) { /* baixas, para enxergar por cima */
    const deitada = p.de[1] === p.ate[1], u0 = Math.min(deitada ? p.de[0] : p.de[1], deitada ? p.ate[0] : p.ate[1]), c = Math.hypot(p.ate[0] - p.de[0], p.ate[1] - p.de[1]), alto = Math.min(p.altura ?? 1.25, f.altura), fixo = deitada ? p.de[1] : p.de[0], k = mix(r.cores.parede, "#8d86b5", .18);
    const bl = (N, u, y, w, h, e, cor, luz) => deitada ? K.reta(N, u0 + u, y, fixo - e / 2, w, h, e, cor, luz) : K.reta(N, fixo - e / 2, y, u0 + u, e, h, w, cor, luz), { cheios } = vaos(p.aberturas, c, alto);
    for (const [u, y, w, h] of cheios) { if (p.vidro && y === 0 && h > .5) { bl(M, u, 0, w, .12, .08, METAL); bl(X, u, .12, w, h - .12, .05, VIDRO, .6); } else bl(M, u, y, w, h, .1, k); if (y + h > alto - .01) bl(M, u, alto, w, .035, .12, s.accent, .5); }
  }
  poe(A, s, f.moveis, PECA, R.MOVEIS);
}
function textos(r, img) { return g => {
  const c = r.cores.principal, letra = 'system-ui,-apple-system,"Segoe UI",sans-serif', [x, y, w, h] = PLACA, d = g.createLinearGradient(0, 0, w, 0); d.addColorStop(0, mix("#1b1b45", c, .3)); d.addColorStop(1, mix("#14142f", c, .12)); g.fillStyle = d; g.fillRect(x - 6, y - 6, w + 12, h + 12);
  const t = r.placa || r.nome; let lw = 0; if (img) { const k = Math.min((h - 40) / img.height, w * .3 / img.width); lw = img.width * k + 50; } let tam = 150; const f = () => { g.font = `800 ${tam}px ${letra}`; }; f(); while (tam > 40 && g.measureText(t).width > w - 100 - lw) { tam -= 4; f(); }
  const tw = g.measureText(t).width, x0 = x + (w - tw - lw) / 2; if (img) { const k = (lw - 50) / img.width; g.drawImage(img, x0, y + (h - img.height * k) / 2, img.width * k, img.height * k); } g.textBaseline = "middle"; g.textAlign = "left"; g.fillStyle = "#ffffff"; g.fillText(t, x0 + lw, y + h / 2 + tam * .04); g.fillStyle = c; g.fillRect(x - 6, y + h - 10, w + 12, 16);
  g.save(); g.beginPath(); g.rect(4, 266, 208, 748); g.clip(); g.fillStyle = "#1b1b3e"; g.fillRect(4, 266, 208, 748); g.translate(108, 640); g.rotate(-Math.PI / 2); tam = 110; f(); while (tam > 24 && g.measureText(t).width > 690) { tam -= 4; f(); } g.textAlign = "center"; g.fillStyle = "#ffffff"; g.fillText(t, 0, 0); g.restore();
}; }

const escalaDentro = f => 16.4 / Math.hypot(f.largura, f.fundo);
function porDentro(r, n, img) {
  const f = r.andares[n], s = estilo(r), k = escalaDentro(f), W = f.largura, D = f.fundo, ox = CX - W * k / 2, oz = CZ - D * k / 2, alto = Math.min(f.altura, 5.5);
  return {
    titulo: "Maquete por dentro", nome: r.nome, cor: r.cores.principal, decoracao: "maquete", estilo: s, quadro: [], situacoes: [], olhar: { yaw: .55, pitch: .68 }, sobra: Math.max(0, alto * k - 3.7), fixos: [],
    mesas: (f.zonas ?? []).map(z => ({ p: [ox + (z.x + z.largura / 2) * k, 1.35 * k, oz + (z.z + z.fundo / 2) * k] })), pinta: textos(r, img),
    monta({ M, H, X, G, P }) {
      const A = { M, G, X }, todos = [M, G, X, ...P]; for (const m of todos) m.soma = true;
      todos.reduceRight((g, m) => () => m.parte(ox, 0, oz, k, g), () => {
        M.caixa(-.4, -.62, -.4, W + .8, .6, D + .8, "#1c1c40", .4); M.caixa(-.43, -.32, -.43, W + .86, .07, D + .86, s.accent, .42, 1); recheio(A, r, f, s);
        ["fundo", "frente", "esquerda", "direita"].forEach((lado, i) => {
          const N = P[i], b = faceDe(N, lado, W, D), comp = i < 2 ? W : D, { cheios, l } = vaos(f.aberturas?.filter(o => o.lado === lado), comp, alto), c = mix(r.cores.parede, "#6a66a8", .22);
          for (const [u, y, w, h] of cheios) b(u, y, w, h, 0, ESP, c); for (const o of l) parede(b, (u, y, w, h, fora, e) => b(u, y, w, h, fora, e, "#5b6fb8", .6), o, c, s, true); b(-(i < 2 ? ESP : 0), alto, comp + (i < 2 ? 2 * ESP : 0), .06, 0, ESP, s.accent, .7); for (const [u, y, w] of cheios) if (!y) b(u, 0, w, .1, -.025, .03, mix(c, "#ffffff", .3));
        });
        if (!n && W > 3) { const w = Math.min(W * .45, 4), h = w * PLACA[3] / PLACA[2], y = Math.min(alto - h - .25, 2.45), x = W / 2 - w / 2; if (!(f.aberturas ?? []).some(o => o.lado === "fundo" && o.em < x + w && o.em + o.largura > x)) { K.reta(P[0], x - .05, y - .05, .01, w + .1, h + .1, .03, "#14142f"); P[0].foto([x, y, .05], [x + w, y, .05], [x + w, y + h, .05], [x, y + h, .05], [0, 0, 1], PLACA); } }
      })();
    },
  };
}

function porFora(r, img) {
  const s = estilo(r), k = R.escala(r), t = r.andares[0], alto = r.andares.reduce((a, f) => a + f.altura, 0), ult = r.andares.at(-1), duas = r.telhado === "duas-aguas", cumeeira = duas ? Math.min(ult.fundo * .22, 3.2) : 0;
  const ox = CX - t.largura * k / 2, oz = CZ - t.fundo * k / 2 - R.RECUO;
  return {
    titulo: "Maquete por fora", nome: r.nome, cor: r.cores.principal, decoracao: "maquete", predio: true, estilo: s, quadro: [], situacoes: [], mesas: [], empresas: [], alto: Math.max(4.6, (alto + cumeeira) * k + 1.3), olhar: { yaw: .5, pitch: .32 }, pinta: textos(r, img),
    monta({ M, H, X, G }) {
      for (const m of [M, G, X]) m.soma = true; K.praca(M, s.accent); X.aro(CX, -.6, CZ, 9.2, .03, s.accent, .9, "y", 120);
      const A = { M, G, X }; let y = 0;
      const em = (sobe, faz) => [M, G, X].reduceRight((g, m) => () => m.parte(ox, sobe * k, oz, k, g), faz)();
      em(0, () => { K.reta(M, -.25, 0, -.25, t.largura + .5, .03, t.fundo + .5, "#56529c"); for (const o of t.aberturas ?? []) if (o.lado === "frente" && ["porta", "portao"].includes(o.tipo)) { const q = R.terreno(r)[3] - t.fundo; M.caixa(o.em - .1, .005, t.fundo, o.largura + .2, .04, Math.min(q - .3, 6), "#6a66a8", .04); } poe(A, s, r.fora, PECA_FORA, R.FORA); });
      for (const [n, f] of r.andares.entries()) {
        const W = f.largura, D = f.fundo, a = f.altura, c = n ? mix(r.cores.parede, "#ffffff", .08 * (n % 2)) : r.cores.parede;
        em(y + .03, () => {
          recheio(A, r, f, s);
          ["fundo", "frente", "esquerda", "direita"].forEach((lado, i) => {
            const b = faceDe(M, lado, W, D), vx = faceDe(X, lado, W, D), comp = i < 2 ? W : D, { cheios, l } = vaos(f.aberturas?.filter(o => o.lado === lado), comp, a), sob = i < 2 ? ESP : 0;
            for (const [u, yy, w, h] of cheios) b(u, yy, w, h, -ESP, ESP, c); for (const o of l) parede(b, (u, yy, w, h, fora, e) => vx(u, yy, w, h, fora, e, VIDRO, .6), o, c, s, false); b(-sob / 2, a - .14, comp + sob, .14, 0, .07, n === r.andares.length - 1 ? s.accent : mix(c, "#000000", .18), n === r.andares.length - 1 ? .6 : 0); if (!n) b(-sob / 2, 0, comp + sob, .28, 0, .05, mix(c, "#3a3560", .5));
          });
          K.reta(M, 0, a - .02, 0, W, .03, D, mix(r.cores.telhado, "#000000", .2));
          const cima = r.andares[n + 1]; if (cima && (cima.largura < W - .3 || cima.fundo < D - .3)) for (const [x, z, w, d] of [[0, D - .08, W, .08], [W - .08, 0, .08, D]]) K.reta(M, x, a, z, w, .5, d, mix(c, "#ffffff", .2)); /* mureta do terraço */
        });
        y += a;
      }
      em(y + .03, () => {
        const W = ult.largura, D = ult.fundo, c = r.cores.telhado, b = .35;
        if (duas) { const h = cumeeira, n = Math.hypot(h, D / 2), ny = D / 2 / n, nz = h / n, q = -.12; for (const z of [1, -1]) { const e = D / 2 + z * (D / 2 + b), ye = q - h * b / (D / 2); M.quad([-b, ye, e], [W + b, ye, e], [W + b, h, D / 2], [-b, h, D / 2], [0, ny, z * nz], c); M.quad([-b, ye - .1, e], [W + b, ye - .1, e], [W + b, h - .1, D / 2], [-b, h - .1, D / 2], [0, -ny, -z * nz], mix(c, "#000000", .3)); for (let i = 1; i < 12; i++) { const x = -b + i * (W + 2 * b) / 12; M.quad([x, ye + .03, e], [x + .06, ye + .03, e], [x + .06, h + .03, D / 2], [x, h + .03, D / 2], [0, ny, z * nz], mix(c, "#ffffff", .2)); } K.reta(M, -b, ye - .1, e - .03, W + 2 * b, .12, .06, s.accent, .6); } for (const x of [0, W]) M.quad([x, q, 0], [x, q, D], [x, h - .03, D / 2], [x, h - .03, D / 2], [x ? 1 : -1, 0, 0], r.cores.parede); }
        else { K.reta(M, -.06, 0, -.06, W + .12, .06, D + .12, c); for (const [x, z, w, d] of [[-.06, -.06, W + .12, .14], [-.06, D - .08, W + .12, .14], [-.06, -.06, .14, D + .12], [W - .08, -.06, .14, D + .12]]) K.reta(M, x, .06, z, w, .36, d, mix(c, "#ffffff", .16)); M.caixa(W * .68, .06, D * .2, Math.min(1.6, W * .2), .7, Math.min(1.1, D * .2), "#8f93a8", .06); M.cone(W * .2, .06, D * .28, .5, .5, .9, "#5f8fc9", 0, 24); }
      });
      const larg = Math.min(t.largura * .72, t.altura * 3.6, 9), ah = larg * PLACA[3] / PLACA[2], topo = Math.max(0, ...(t.aberturas ?? []).filter(o => o.lado === "frente").map(o => vaos([o], t.largura, t.altura).l[0].y1)), cabe = t.altura - topo > ah + .25 && !r.toldo, py = cabe ? topo + (t.altura - topo - ah) / 2 : r.andares.length > 1 && !r.toldo ? t.altura - ah / 2 : y + (duas ? .1 : .55), fz = cabe || (r.andares.length > 1 && !r.toldo) ? t.fundo : ult.fundo;
      em(0, () => { const x = t.largura / 2 - larg / 2, z = fz + .14; if (py > y) for (const a of [x + larg * .2, x + larg * .8]) K.reta(M, a, y, z - .1, .08, py - y + .1, .08, METAL); K.reta(M, x - .08, py - .08, z - .06, larg + .16, ah + .16, .14, "#14142f"); M.foto([x, py, z + .09], [x + larg, py, z + .09], [x + larg, py + ah, z + .09], [x, py + ah, z + .09], [0, 0, 1], PLACA);
        if (r.toldo) { const n = Math.max(4, Math.round(t.largura / .45)), w = t.largura / n, c2 = r.toldo.cor2 || "#fff6e6", y1 = Math.min(t.altura - .1, Math.max(2.5, topo + .45)), y0 = y1 - .45; for (let i = 0; i < n; i++) { const c = i % 2 ? c2 : r.toldo.cor; M.quad([i * w, y0, t.fundo + 1.1], [(i + 1) * w, y0, t.fundo + 1.1], [(i + 1) * w, y1, t.fundo + .02], [i * w, y1, t.fundo + .02], [0, .92, .38], c, .12); K.reta(M, i * w, y0 - .18, t.fundo + 1.08, w, .2, .03, c, .12); } } });
    },
  };
}
function terreno(l1, l2, cor = "#ffcf7d") {
  const s = estilo({ cores: { principal: cor } }), MADEIRA = "#a8703f", LAR = "#ff9a5c";
  return {
    titulo: "Terreno vazio", nome: l1, cor, decoracao: "maquete", predio: true, estilo: s, quadro: [], situacoes: [], mesas: [], empresas: [], alto: 5.6, olhar: { yaw: .5, pitch: .32 },
    pinta: g => { const [x, y, w] = PLACA, h = 620; g.fillStyle = "#14142f"; g.fillRect(x - 6, y - 6, w + 12, h + 12); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#ffffff"; let t = 300; const f = (p, n) => { g.font = `${p} ${n}px system-ui,-apple-system,"Segoe UI",sans-serif`; }; f(800, t); while (t > 40 && g.measureText(l1).width > w - 160) f(800, t -= 6); g.fillText(l1, x + w / 2, y + 230); f(650, 150); g.fillStyle = cor; g.fillText(l2, x + w / 2, y + 470); },
    monta({ M, H, X, G }) {
      for (const m of [M, G, X]) m.soma = true; K.praca(M, cor); X.aro(CX, -.6, CZ, 9.2, .03, cor, .9, "y", 120);
      const a = CX - 5, b = CX + 5, c = CZ - 4.4, d = CZ + 1.6; M.caixa(a, 0, c, b - a, .03, d - c, "#39367c", .1);
      for (let i = 0; i < 10; i++) for (const z of [c, d]) K.reta(M, a + i + .2, .035, z - .05, .6, .03, .1, cor, .9); for (let i = 0; i < 6; i++) for (const x of [a, b]) K.reta(M, x - .05, .035, c + i + .2, .1, .03, .6, cor, .9);
      for (const x of [a, b]) for (const z of [c, d]) { M.cone(x, 0, z, .07, .07, 1.1, MADEIRA, 0, 8); M.bola(x, 1.15, z, .12, cor, .8, .12, 10); }
      const w = 7.4, h = w * 620 / PLACA[2] * 1, y = 1.7, z = CZ - .6; for (const x of [CX - 2.9, CX + 2.7]) M.caixa(x, 0, z - .2, .2, y + h + .1, .2, MADEIRA, .03); M.caixa(CX - w / 2 - .12, y - .12, z - .02, w + .24, h + .24, .1, cor, .06, .6); M.foto([CX - w / 2, y, z + .1], [CX + w / 2, y, z + .1], [CX + w / 2, y + h, z + .1], [CX - w / 2, y + h, z + .1], [0, 0, 1], [PLACA[0], PLACA[1], PLACA[2], 620]);
      const cores = ["#7ff0c4", "#5fd4ff", "#ffcf7d", "#ff9fd6", "#b7a5ff"]; M.parte(CX - 5.6, 0, CZ + 2.6, .8, () => K.carga(M, 0, 0, 0, 1, cores)); M.parte(CX - 4.3, 0, CZ + 2.9, .8, () => K.carga(M, 0, 0, 0, 2, cores)); for (let i = 0; i < 5; i++) M.caixa(CX + 3.6, .02 + i * .13, CZ + 2.7 + i % 2 * .05, 2.2, .11, .5, i % 2 ? "#c08a52" : MADEIRA, .02);
      for (const [x, q] of [[CX - 2.2, 4.3], [CX + 1.9, 4.6], [CX + 5.9, 4]]) { M.caixa(x - .28, 0, CZ + q - .28, .56, .07, .56, LAR, .05); M.cone(x, .07, CZ + q, .2, .05, .72, LAR, .1, 16); M.cone(x, .3, CZ + q, .152, .11, .16, "#ffffff", .3, 16); }
      K.planta(M, CX - 6.5, CZ - 3.6, 1.5); K.planta(M, CX + 6.5, CZ - 3.6, 1.5); G.virado(.5 + Math.PI, CX + .3, CZ + 3.4, () => K.pessoaEmPe(G, CX + .3, CZ + 3.4, LAR, 1, 0)); M.virado(.5 + Math.PI, CX + .3, CZ + 3.4, () => M.bola(CX + .3, 2.24, CZ + 3.4, .27, cor, .2, .18, 14));
    },
  };
}
const imagem = src => new Promise(ok => { if (!src) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
let vez = 0;
async function montar(caixa, receita, { lado = "fora", andar = 0, chave = "maquete", semAbertura = false } = {}) {
  const minha = ++vez, r = completa(receita), img = await imagem(r.logo); if (minha !== vez) return true;
  const n = Math.min(andar, r.andares.length - 1), md = lado === "fora" ? porFora(r, img) : porDentro(r, n, img); let b = caixa.querySelector(".botoes3d");
  if (!b) caixa.insertAdjacentHTML("beforeend", '<div class="botoes3d"></div>'); b = caixa.querySelector(".botoes3d"); b.replaceChildren(...(lado === "fora" ? [] : r.andares[n].zonas ?? []).map((z, i) => { const e = document.createElement("button"), t = document.createElement("span"); e.type = "button"; e.className = "mesa zona"; e.dataset.zona = i; t.textContent = z.nome; e.append(t); return e; }));
  md.semAbertura = semAbertura; return !!S.montar(caixa, md, chave + "/" + lado);
}
globalThis.Maquete = { montar, terreno, modelo: receita => porFora(completa(receita), null) };
}
