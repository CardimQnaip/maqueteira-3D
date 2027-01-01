{
const W = 150, D = 92, n = v => Math.round(v * 10) / 10;
const P = (x, y, z) => [n(107 + x * .9 + z * .62), n(306 + x * .27 - z * .36 - y)];
const tracado = p => `M${p.map(q => P(...q).join(" ")).join("L")}z`, pol = (f, ...p) => `<path fill="${f}" d="${tracado(p)}"/>`;
const frente = (f, x0, x1, y0, y1) => pol(f, [x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]);
const lado = (f, z0, z1, y0, y1) => pol(f, [W, y0, z0], [W, y0, z1], [W, y1, z1], [W, y1, z0]);
const volta = m => [[-m, 0, -m], [W + m, 0, -m], [W + m, 0, D + m], [-m, 0, D + m]];
const topo = (f, y, m) => pol(f, ...volta(m).map(([a, , c]) => [a, y, c]));
const laje = (y, h, m, a, b, c) => pol(a, [-m, y, -m], [W + m, y, -m], [W + m, y + h, -m], [-m, y + h, -m]) + pol(b, [W + m, y, -m], [W + m, y, D + m], [W + m, y + h, D + m], [W + m, y + h, -m]) + topo(c, y + h, m);
const bola = (x, z, r) => { const [a, b] = P(x, 0, z); return `<path fill="#d9d0ff" d="M${n(a - r * .55)} ${n(b - 14)}h${n(r * 1.1)}l-${n(r * .2)} 16h-${n(r * .7)}z"/><circle cx="${a}" cy="${n(b - 14 - r * .8)}" r="${r}" fill="#2fa37f"/><circle cx="${n(a - r * .25)}" cy="${n(b - 14 - r * 1.05)}" r="${n(r * .62)}" fill="#7ff0c4"/>`; };
const pilar = (x, z, y0, y1) => pol("#cfc4ff", [x, y0, z], [x + 10, y0, z], [x + 10, y1, z], [x, y1, z]) + pol("#8f7cf0", [x + 10, y0, z], [x + 10, y0, z + 8], [x + 10, y1, z + 8], [x + 10, y1, z]);
const anel = (cor, t, c) => {
  const [ax, ay] = P(W / 2, 213, D / 2), ex = 74, ey = 17, cy = ay - 38, pt = (g, r, f) => `<circle cx="${n(ax + ex * Math.cos(g))}" cy="${n(cy + ey * Math.sin(g))}" r="${r}" fill="${f}"/>`;
  return `<ellipse cx="${ax}" cy="${n(cy)}" rx="${ex}" ry="${ey}" fill="none" stroke="${cor}" stroke-width="${t}"/>` + pt(-1.9, 8, c[0]) + pt(-.35, 9, c[1]) + pt(1.35, 11, c[2]) + pt(2.8, 9, c[3]);
};
const ANDARES = [["#7ff0c4", "#3fc79a"], ["#5fd4ff", "#2f9fd6"], ["#ffcf7d", "#e9a94a"], ["#ff9fd6", "#d96fb0"]];
const quadro = (tam, st, s) => `<svg xmlns="http://www.w3.org/2000/svg" width="${tam}" height="${tam}" viewBox="28 22 356 356" style="${st}">${s}</svg>`;

globalThis.simbolo = (tam, st = "", mini = false, andares = 4) => {
  let s = laje(-12, 12, 26, "#ffcf7d", "#e9a94a", "#4b3f96");
  if (!mini) s += pol("#8f7cf0", [55, 0, -26], [95, 0, -26], [95, 0, 0], [55, 0, 0]) + bola(-12, 60, 15);
  if (andares < 0) return quadro(tam, st, s + `<path fill="#3a3078" stroke="#ffcf7d" stroke-width="4" stroke-dasharray="11 8" d="${tracado(volta(0))}"/>` + bola(W + 14, -12, 17));
  s += frente("#2a2360", 0, W, 0, 44) + lado("#1f1a4b", 0, D, 0, 44) + frente("#ffcf7d", 50, 100, 0, 38) + (mini ? "" : frente("#17142f", 55, 73, 0, 33) + frente("#17142f", 77, 95, 0, 33));
  ANDARES.slice(0, andares).forEach(([c, e], i) => {
    const y = 44 + i * 40;
    if (mini) { s += frente(c, 0, W, y + 6, y + 40) + lado(e, 0, D, y + 6, y + 40); return; }
    s += laje(y, 7, 6, c, e, "#6d58d6") + frente("#2a2360", 0, W, y + 7, y + 40) + lado("#1f1a4b", 0, D, y + 7, y + 40);
    for (const x of [12, 58, 104]) s += frente(c, x, x + 34, y + 14, y + 33);
    s += lado(e, 14, 40, y + 14, y + 33) + lado(e, 52, 78, y + 14, y + 33);
  });
  if (andares < 4) { /* obra aberta: a laje do próximo andar e os pilares, de trás para a frente */
    const y = 44 + andares * 40, [c, e] = ANDARES[andares];
    s += laje(y, 7, 6, c, e, "#6d58d6"); for (const z of [D - 8, 0]) for (const x of [0, 70, W - 10]) s += pilar(x, z, y + 7, y + 36);
  } else s += laje(204, 9, 8, "#cfc4ff", "#8f7cf0", "#b7a5ff");
  if (!mini) s += bola(W + 14, -12, 17);
  return quadro(tam, st, s + (andares < 4 ? "" : anel("#ffcf7d", mini ? 11 : 6, ["#ff9fd6", "#5fd4ff", "#ffcf7d", "#7ff0c4"])));
};

globalThis.simboloUmaCor = (tam, cor) => {
  let s = `<path fill="${cor}" fill-rule="evenodd" d="${tracado(volta(26))}${tracado(volta(6))}"/>`;
  s += frente(cor, 0, 50, 0, 36) + frente(cor, 100, W - 5, 0, 36) + frente(cor, 50, 100, 30, 36) + lado(cor, 5, D, 0, 36);
  for (let i = 0; i < 4; i++) { const y = 46 + i * 40; s += frente(cor, 0, W - 5, y, y + 30) + lado(cor, 5, D, y, y + 30); }
  return quadro(tam, "", s + topo(cor, 212, 4) + anel(cor, 9, [cor, cor, cor, cor]));
};

globalThis.nomeMarca = (x, y, k, cor, cor3, linhas = 2) => `<path fill="${cor}" transform="translate(${x} ${y}) scale(${k})" d="${NOME.maqueteira}"/><path fill="${cor3}" transform="translate(${linhas === 2 ? x : n(x + 548 * k)} ${linhas === 2 ? n(y + 95 * k) : y}) scale(${k})" d="${NOME.tresd}"/>`;
const dentro = (svg, x, y) => svg.replace('<svg xmlns="http://www.w3.org/2000/svg"', `<svg x="${x}" y="${y}"`).replace(' style=""', "");
globalThis.logoEmpilhada = (cor, cor3, tinta) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 30 960 430" role="img" aria-label="Maqueteira 3D">${dentro(tinta ? simboloUmaCor(420, tinta) : simbolo(420), 30, 30)}${nomeMarca(430, 242, 1.08, cor, cor3)}</svg>`;
globalThis.logoLinha = (cor, cor3) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 316 64" role="img" aria-label="Maqueteira 3D">${dentro(simbolo(64, "", true), 0, 0)}${nomeMarca(68, 45, .36, cor, cor3, 1)}</svg>`;
}
