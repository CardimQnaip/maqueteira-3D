{
const D = Desenho, LX = 14, LZ = 9.3, ALT = 3.7, CX = LX / 2, CZ = LZ / 2, TAU = Math.PI * 2;
const PADRAO = { yaw: .62, pitch: .56 }, FRENTE = { yaw: .48, pitch: .2 }, calmo = () => D.calmo();
const limita = (v, a, b) => Math.max(a, Math.min(b, v));
const cache = {}, rgb = h => cache[h] ||= [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
const mix = (a, b, t) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");

const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const norma = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const ponto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function olhar(de, para) { const z = norma(de.map((v, i) => v - para[i])), x = norma(cruz([0, 1, 0], z)), y = cruz(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -ponto(x, de), -ponto(y, de), -ponto(z, de), 1]); }
const lente = (t, asp, n, f) => new Float32Array([1 / (t * asp), 0, 0, 0, 0, 1 / t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]);
const caixaOrto = (r, n, f) => new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
const gira = (a, x, z, sobe = 0) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, x - c * x - s * z, sobe, z + s * x - c * z, 1]); };
const PARADO = gira(0, 0, 0);

class Malha {
  v = []; rot = null; y = 0;
  p(a, n, c, luz, u = -1, w = -1) {
    if (this.rot) { const { x, z, c: k, s } = this.rot, dx = a[0] - x, dz = a[2] - z; a = [x + k * dx + s * dz, a[1], z - s * dx + k * dz]; n = [k * n[0] + s * n[2], n[1], -s * n[0] + k * n[2]]; }
    this.v.push(a[0], a[1] + this.y, a[2], n[0], n[1], n[2], c[0], c[1], c[2], luz, u, w);
  }
  quad(a, b, c, d, n, cor, luz = 0) { cor = rgb(cor); for (const q of [a, b, c, a, c, d]) this.p(q, n, cor, luz); }
  foto(a, b, c, d, n, [x, y, w, h], luz = 1) { const K = [1, 1, 1], q = [[a, x, y + h], [b, x + w, y + h], [c, x + w, y], [d, x, y]]; for (const i of [0, 1, 2, 0, 2, 3]) this.p(q[i][0], n, K, luz, q[i][1] / 2048, q[i][2] / 1024); }
  virado(ang, x, z, faz) { const antes = this.rot; this.rot = { x, z, c: Math.cos(ang), s: Math.sin(ang) }; faz(); this.rot = antes; }
  caixa(x, y, z, w, h, d, cor, r = .08, luz = 0) {
    r = Math.min(r, w / 2, d / 2); const b = Math.min(.035, h / 2, r), seg = r > .3 ? 8 : r > .1 ? 4 : 2, k = rgb(cor), borda = [];
    for (const [cx, cz, a0] of [[x + w - r, z + d - r, 0], [x + r, z + d - r, 1], [x + r, z + r, 2], [x + w - r, z + r, 3]]) for (let i = 0; i <= seg; i++) { const a = (a0 + i / seg) * Math.PI / 2; borda.push([cx, cz, Math.cos(a), Math.sin(a)]); }
    const anel = (i, yy, rr) => { const [cx, cz, nx, nz] = borda[i]; return [cx + nx * rr, yy, cz + nz * rr]; }, N = borda.length, meio = [x + w / 2, y + h, z + d / 2], base = [x + w / 2, y, z + d / 2];
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N, n = [borda[i][2], 0, borda[i][3]], m = [borda[j][2], 0, borda[j][3]], n2 = [n[0] * .7, .7, n[2] * .7], m2 = [m[0] * .7, .7, m[2] * .7];
      const A = anel(i, y, r), B = anel(j, y, r), C = anel(j, y + h - b, r), E = anel(i, y + h - b, r), F = anel(j, y + h, r - b), G = anel(i, y + h, r - b);
      for (const [q, o] of [[A, n], [B, m], [C, m], [A, n], [C, m], [E, n], [E, n2], [C, m2], [F, m2], [E, n2], [F, m2], [G, n2]]) this.p(q, o, k, luz);
      for (const q of [meio, G, F]) this.p(q, [0, 1, 0], k, luz); for (const q of [base, A, B]) this.p(q, [0, -1, 0], k, luz);
    }
  }
  cone(x, y, z, r0, r1, h, cor, luz = 0, seg = 24, tampa = true) {
    const k = rgb(cor), inc = (r0 - r1) / h;
    for (let i = 0; i < seg; i++) {
      const a = i / seg * TAU, b = (i + 1) / seg * TAU, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), na = norma([ca, inc, sa]), nb = norma([cb, inc, sb]);
      const A = [x + ca * r0, y, z + sa * r0], B = [x + cb * r0, y, z + sb * r0], C = [x + cb * r1, y + h, z + sb * r1], E = [x + ca * r1, y + h, z + sa * r1];
      for (const [q, n] of [[A, na], [B, nb], [C, nb], [A, na], [C, nb], [E, na]]) this.p(q, n, k, luz);
      if (tampa) { for (const q of [[x, y + h, z], E, C]) this.p(q, [0, 1, 0], k, luz); for (const q of [[x, y, z], A, B]) this.p(q, [0, -1, 0], k, luz); }
    }
  }
  bola(x, y, z, r, cor, luz = 0, ry = r, seg = 16) {
    const k = rgb(cor), f = (i, j) => { const a = i / seg * TAU, b = j / (seg / 2) * Math.PI, n = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; return [[x + n[0] * r, y + n[1] * ry, z + n[2] * r], n]; };
    for (let j = 0; j < seg / 2; j++) for (let i = 0; i < seg; i++) for (const [q, n] of [f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j), f(i + 1, j + 1), f(i, j + 1)]) this.p(q, n, k, luz);
  }
  aro(x, y, z, R, r, cor, luz = 1, eixo = "y", seg = 48) {
    const k = rgb(cor), g = (a, b) => { const c = Math.cos(a), s = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), q = [c * (R + r * cb), r * sb, s * (R + r * cb)], n = [c * cb, sb, s * cb], v = ([i, j, l]) => eixo === "y" ? [i, j, l] : eixo === "z" ? [i, l, j] : [j, i, l], o = v(q); return [[x + o[0], y + o[1], z + o[2]], v(n)]; };
    for (let i = 0; i < seg; i++) for (let j = 0; j < 6; j++) { const a = i / seg * TAU, a2 = (i + 1) / seg * TAU, b = j / 6 * TAU, b2 = (j + 1) / 6 * TAU; for (const [q, n] of [g(a, b), g(a2, b), g(a2, b2), g(a, b), g(a2, b2), g(a, b2)]) this.p(q, n, k, luz); }
  }
}

const FOTO = { quadro: [4, 4, 1016, 504], arte: [1028, 4, 1016, 504], cidade: [4, 516, 1016, 504], placa: [1028, 516, 1016, 120], arquivo: [1028, 648, 504, 118], vidro: [1028, 776, 1016, 244] };
const LETRA = 'system-ui,-apple-system,"Segoe UI",sans-serif';
function telas(m) {
  const c = document.createElement("canvas"); c.width = 2048; c.height = 1024; const g = c.getContext("2d"), cor = m.cor;
  const em = (r, faz) => { g.save(); g.beginPath(); g.rect(...r); g.clip(); g.translate(r[0], r[1]); faz(r[2], r[3]); g.restore(); };
  const fundo = (w, h, a = "#17173a", b = "#0c0d22") => { const d = g.createLinearGradient(0, 0, w, h); d.addColorStop(0, a); d.addColorStop(1, b); g.fillStyle = d; g.fillRect(0, 0, w, h); };
  const txt = (t, x, y, tam, fill, peso = 700, lado = "left", max) => { g.font = `${peso} ${tam}px ${LETRA}`; g.textAlign = lado; g.fillStyle = fill; let s = t; if (max) while (s.length > 2 && g.measureText(s).width > max) s = s.slice(0, -2).trimEnd() + "…"; g.fillText(s, x, y); };
  em(FOTO.quadro, (w, h) => {
    fundo(w, h, mix("#1b1b45", cor, .16)); g.strokeStyle = cor; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    if (m.lista) { /* recepção: os escritórios */
      txt("Escritórios", 44, 74, 46, "#f3f4ff", 800); const p = Math.min(74, 390 / Math.max(1, m.lista.length));
      m.lista.forEach((x, i) => { const y = 100 + i * p; g.fillStyle = x.aberta ? mix("#14142f", x.cor, .3) : "#1b1b3a"; g.beginPath(); g.roundRect(40, y, w - 80, p - 8, 12); g.fill(); g.fillStyle = x.aberta ? x.cor : "#6a6c98"; g.beginPath(); g.arc(70, y + (p - 8) / 2, p * .13, 0, 7); g.fill(); const f = Math.min(34, p * .5); txt(x.nome, 98, y + p / 2 + f * .25, f, x.aberta ? "#f3f4ff" : "#a5a7cc", 700, "left", 640); txt(x.aberta ? "Aberto" : "Fechado", w - 64, y + p / 2 + f * .25, f * .85, x.aberta ? x.cor : "#a5a7cc", 600, "right"); });
    } else {
      const v = m.quadro.slice(0, 4); txt("Em aberto", 44, 78, 48, "#f3f4ff", 800); txt(String(m.quadro.length), w - 44, 78, 48, cor, 800, "right");
      if (!v.length) txt("Tudo em dia.", 44, 190, 44, "#b9bbe0", 500);
      v.forEach((t, i) => { const y = 112 + i * 94, k = t.atraso ? "#ffb27a" : t.trabalho ? cor : "#8385b8"; g.fillStyle = "#ffffff12"; g.beginPath(); g.roundRect(40, y, w - 80, 82, 14); g.fill(); g.fillStyle = k; g.beginPath(); g.roundRect(40, y, 10, 82, 5); g.fill(); txt(t.titulo, 72, y + 38, 33, "#f3f4ff", 650, "left", w - 150); txt(t.atraso ? "Atrasada" : t.trabalho ? "Em trabalho" : "A fazer", 72, y + 70, 24, k, 600); });
    }
  });
  em(FOTO.arte, (w, h) => {
    fundo(w, h, mix("#1a1a42", cor, .1)); g.lineWidth = 2; g.strokeStyle = "#ffffff12"; for (let x = 0; x < w; x += 56) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 56) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.lineCap = "round"; const linha = (pts, k, l) => { g.strokeStyle = k; g.lineWidth = l; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); };
    if (m.decoracao === "tecnologia") { for (const [i, r] of [70, 130, 190].entries()) { g.strokeStyle = cor + ["", "aa", "66"][i]; g.lineWidth = 5; g.beginPath(); g.arc(w / 2, h / 2, r, 0, 7); g.stroke(); } linha([[60, 400], [300, 330], [508, 252], [760, 180], [950, 90]], cor + "88", 6); for (const [x, y, k] of [[300, 330, cor], [508, 252, "#fff"], [760, 180, cor], [190, 130, "#b8a7ff"], [860, 390, "#ffb27a"]]) { g.fillStyle = k; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); } }
    else if (m.decoracao === "comercial") { [150, 210, 185, 270, 320, 390].forEach((a, i) => { const d = g.createLinearGradient(0, h - a, 0, h); d.addColorStop(0, i === 5 ? cor : mix("#4e4a8c", cor, .2 + i * .1)); d.addColorStop(1, "#1a1a42"); g.fillStyle = d; g.beginPath(); g.roundRect(90 + i * 145, h - 40 - a, 100, a, 16); g.fill(); }); linha([[140, 290], [285, 230], [430, 250], [575, 170], [720, 120], [865, 50]], "#fff", 6); }
    else if (m.decoracao === "estoque") { for (let l = 0; l < 3; l++) { g.fillStyle = cor; g.fillRect(60, 160 + l * 145, w - 120, 6); for (let k = 0; k < 9; k++) { const a = 60 + (k * 37 + l * 23) % 50; g.fillStyle = [mix(cor, "#2a2a5c", .35), "#6a62b5", mix(cor, "#ffffff", .2)][(k + l) % 3]; g.beginPath(); g.roundRect(76 + k * 98, 158 + l * 145 - a, 78, a, 8); g.fill(); } } }
    else if (m.lista) { g.strokeStyle = cor; g.lineWidth = 5; for (let i = 0; i < 5; i++) { const x = 130 + i * 160, a = 180 + (i * 67) % 170; g.beginPath(); g.roundRect(x, h - 40 - a, 116, a, 10); g.stroke(); for (let y = h - 20 - a; y < h - 80; y += 44) for (let k = 0; k < 2; k++) { g.fillStyle = (i * 3 + y + k) % 3 < 1 ? "#ffffff22" : cor + "cc"; g.fillRect(x + 22 + k * 44, y, 28, 20); } } }
    else { const n = [[150, 130], [420, 130], [690, 130], [420, 330], [690, 330], [890, 230]]; linha([n[0], n[1], n[2], n[5]], cor, 6); linha([n[1], n[3], n[4], n[5]], cor + "99", 6); n.forEach(([x, y], i) => { g.fillStyle = i === 5 ? cor : mix("#2b2b5e", cor, .22); g.beginPath(); g.roundRect(x - 85, y - 46, 170, 92, 22); g.fill(); g.fillStyle = i === 5 ? "#14142f" : "#f3f4ffcc"; g.fillRect(x - 52, y - 16, 104, 9); g.fillRect(x - 52, y + 8, 66, 9); }); }
  });
  em(FOTO.cidade, (w, h) => { /* noite do lado de fora */
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, "#12143a"); d.addColorStop(.7, "#4a3a86"); d.addColorStop(1, "#8b6fc4"); g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.fillStyle = "#efeaff"; g.beginPath(); g.arc(800, 110, 44, 0, 7); g.fill(); for (let i = 0; i < 40; i++) g.fillRect((i * 197) % w, (i * 83) % 230, 3, 3);
    for (let l = 0; l < 2; l++) for (let i = 0; i < 16; i++) { const a = 90 + (i * 71 + l * 130) % 210 - l * 40, x = i * 66 - l * 24; g.fillStyle = l ? "#0d0f28" : "#252358"; g.fillRect(x, h - a, 58, a); for (let y = h - a + 14; y < h; y += 24) for (let k = 0; k < 3; k++) if ((i * 5 + y + k * 7) % 4 < 2) { g.fillStyle = (i + k) % 3 ? "#ffd9a066" : cor + "aa"; g.fillRect(x + 9 + k * 15, y, 8, 10); } }
  });
  em(FOTO.placa, (w, h) => { fundo(w, h, mix("#1b1b45", cor, .3), "#14142f"); txt(m.nome, w / 2, 82, 62, "#ffffff", 800, "center", w - 60); g.fillStyle = cor; g.fillRect(0, h - 8, w, 8); });
  em(FOTO.arquivo, (w, h) => { fundo(w, h); txt("Arquivo", w / 2, 82, 64, "#f3f4ff", 750, "center"); });
  em(FOTO.vidro, (w, h) => { fundo(w, h, "#1b1b45", "#14142f"); txt(m.nome, w / 2, 145, 86, cor, 800, "center", w - 80); });
  return c;
}

const CLARO = "#dcdcf2", ESCURO = "#24244a", METAL = "#8a8bb8";
function planta(M, x, z, t = 1, y = 0) { M.cone(x, y, z, .2 * t, .29 * t, .42 * t, CLARO, 0, 18); M.cone(x, y + .4 * t, z, .03 * t, .03 * t, .4 * t, "#3d7a63", 0, 6); for (const [i, k] of ["#2f7a62", "#48a381", "#6cc79c", "#3d8f73", "#58b48e", "#7ad4a9"].entries()) { const a = i * 2.4; M.bola(x + Math.cos(a) * .2 * t, y + (.78 + i * .09) * t, z + Math.sin(a) * .2 * t, .2 * t, k, 0, .25 * t, 10); } }
function cadeira(M, x, z, s, ang = 0) { M.virado(ang, x, z, () => { M.cone(x, 0, z, .34, .3, .05, METAL, 0, 20); M.cone(x, .05, z, .05, .05, .55, METAL, 0, 10); M.caixa(x - .36, .58, z - .34, .72, .13, .68, s.seat, .2); M.caixa(x - .34, .78, z + .27, .68, .78, .11, s.seat, .05); M.caixa(x - .2, 1.36, z + .385, .4, .04, .02, s.accent, .01, 1); }); }
const PELE = ["#f0c9a8", "#c98f68", "#8d5a3c", "#e3b18c"], CABELO = ["#2b1d2a", "#4a2d22", "#17141f", "#7a4b2c"];
function pessoa(M, x, z, cor, i = 0) { M.cone(x, .7, z, .25, .3, .55, cor, 0, 18); M.bola(x, 1.25, z, .3, cor, 0, .16); for (const l of [-1, 1]) { M.bola(x + l * .33, 1.1, z - .1, .1, cor, 0, .22, 10); M.bola(x + l * .27, .97, z - .36, .085, PELE[i % 4], 0, .085, 10); } M.bola(x, 1.62, z, .22, PELE[i % 4], 0, .25); M.bola(x, 1.7, z + .045, .245, CABELO[(i * 3 + 1) % 4], 0, .22); }
function sofa(M, x, z, w, cor, ang = 0) { M.virado(ang, x + w / 2, z + .5, () => { M.caixa(x, .12, z, w, .34, 1, cor, .2); M.caixa(x, .4, z + .72, w, .56, .28, cor, .14); for (const a of [x, x + w - .26]) M.caixa(a, .4, z, .26, .3, .95, cor, .13); const n = Math.max(1, Math.round((w - .5) / .9)), p = (w - .56) / n; for (let i = 0; i < n; i++) M.caixa(x + .28 + i * p, .44, z + .04, p - .04, .14, .68, mix(cor, "#ffffff", .16), .12); }); }
function pacote(M, x, y, z, w, h, d, cor) { M.caixa(x, y, z, w, h, d, cor, .04); M.caixa(x + w * .4, y + h, z, w * .2, .012, d, "#f1e8ff", .01); }
function mesa(M, G, d, s, st, viva, i) {
  const x = d.x, z = d.y, w = 2.25, p = 1.15, luz = st?.atraso ? "#ffb27a" : st?.trabalho || st?.aberto ? s.accent : null;
  for (const a of [x + .12, x + w - .2]) M.caixa(a, 0, z + .14, .08, 1.02, p - .28, METAL, .04);
  M.caixa(x, 1.02, z, w, .1, p, mix(CLARO, s.accent, .1), .2); M.caixa(x + .14, .985, z + p - .06, w - .28, .035, .035, s.accent, .015, viva ? 1 : .15);
  M.caixa(x + .24, .1, z + .16, .42, .8, .7, ESCURO, .08); M.caixa(x + .34, .7, z + .865, .22, .03, .015, s.accent, .005, 1);
  M.cone(x + w / 2, 1.12, z + .3, .2, .17, .03, METAL, 0, 18); M.caixa(x + w / 2 - .04, 1.14, z + .24, .08, .3, .05, METAL, .02);
  M.caixa(x + .47, 1.36, z + .24, 1.31, .76, .06, "#15152f", .03);
  const a = x + .52, b = x + 1.73, y0 = 1.41, y1 = 2.07, zz = z + .304; M.quad([a, y0, zz], [b, y0, zz], [b, y1, zz], [a, y1, zz], [0, 0, 1], viva && luz ? mix(luz, "#1a1a42", .25) : "#1c1c3e", viva && luz ? 1 : .3);
  if (viva && luz) for (let k = 0; k < 4; k++) { const l = .4 + (k * 37 + i * 13) % 50 / 100, yy = y1 - .14 - k * .13; M.quad([a + .1, yy - .05, zz + .004], [a + .1 + l, yy - .05, zz + .004], [a + .1 + l, yy, zz + .004], [a + .1, yy, zz + .004], [0, 0, 1], k ? "#f3f4ff" : "#14142f", k === 3 && st.trabalho ? 2 : 1); }
  M.caixa(x + .74, 1.12, z + .66, .78, .03, .27, "#3a3a6a", .04); M.caixa(x + 1.62, 1.12, z + .7, .13, .035, .2, "#3a3a6a", .06);
  if (i % 2) M.cone(x + 1.98, 1.12, z + .7, .075, .09, .16, s.accent, .25, 14); else planta(M, x + 1.98, z + .32, .42, 1.12);
  cadeira(M, x + w / 2, z + 1.62, s, st?.trabalho ? 0 : (i % 3 - 1) * .35); if (viva && st?.trabalho) pessoa(G, x + w / 2, z + 1.55, luz, i);
}

const XE = (x, a) => [x, a, 0];
function paredes(s, abre) {
  const P = [new Malha, new Malha, new Malha, new Malha], cor = s.accent, [fundo, frente, esq, dir] = P, base = mix(s.wallBack, "#3a3578", .28), rod = mix(base, "#ffffff", .14);
  fundo.quad([0, 0, 0], [LX, 0, 0], [LX, ALT, 0], [0, ALT, 0], [0, 0, 1], base); frente.quad([0, 0, LZ], [LX, 0, LZ], [LX, ALT, LZ], [0, ALT, LZ], [0, 0, -1], base);
  esq.quad([0, 0, 0], [0, 0, LZ], [0, ALT, LZ], [0, ALT, 0], [1, 0, 0], base); dir.quad([LX, 0, 0], [LX, 0, LZ], [LX, ALT, LZ], [LX, ALT, 0], [-1, 0, 0], base);
  for (const [M, z] of [[fundo, .01], [frente, LZ - .05]]) { M.caixa(0, 0, z, LX, .16, .04, rod, .01); M.caixa(.1, ALT - .12, z, LX - .2, .045, .04, cor, .01, 1); for (let x = 2; x < LX; x += 2) M.caixa(x, .16, z, .025, ALT - .3, .015, rod, .005); }
  for (const [M, x] of [[esq, .01], [dir, LX - .05]]) { M.caixa(x, 0, 0, .04, .16, LZ, rod, .01); M.caixa(x, ALT - .12, .1, .04, .045, LZ - .2, cor, .01, 1); }
  if (abre) {
    fundo.caixa(.7, 0, .02, 2.2, 2.7, .07, cor, .03, .75); fundo.caixa(.78, 0, .06, 1, 2.62, .06, "#30305e", .02); fundo.caixa(1.82, 0, .06, 1, 2.62, .06, "#30305e", .02); fundo.caixa(1.66, 1, .12, .05, .6, .04, cor, .02, 1); fundo.caixa(1.89, 1, .12, .05, .6, .04, cor, .02, 1);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = 10.25 + i * .77, y = .08 + j * .62; fundo.caixa(x, y, .02, .73, .58, .5, mix("#3c3c74", cor, .1), .05); fundo.caixa(x + .24, y + .38, .52, .25, .04, .02, (i + j) % 3 ? cor : "#ffffff", .01, 1); }
    fundo.foto([10.95, 2.68, .06], [12.65, 2.68, .06], [12.65, 3.08, .06], [10.95, 3.08, .06], [0, 0, 1], FOTO.arquivo);
  } else for (let i = 0; i < 2; i++) { const x = 10.4 + i * 1.7; fundo.caixa(x, 0, .02, 1.45, 2.75, .06, cor, .03, .75); for (const a of [.08, .76]) fundo.caixa(x + a, 0, .06, .62, 2.67, .05, "#8d8ec2", .02); fundo.caixa(x + .5, 2.86, .03, .45, .1, .04, cor, .02, 1); }
  fundo.caixa(4.9, .86, .01, 4.2, 2.2, .07, "#14142f", .03); fundo.foto([5, .95, .09], [9, .95, .09], [9, 2.95, .09], [5, 2.95, .09], [0, 0, 1], FOTO.quadro); fundo.foto([5.2, 3.1, .07], [8.8, 3.1, .07], [8.8, 3.52, .07], [5.2, 3.52, .07], [0, 0, 1], FOTO.placa);
  esq.caixa(.01, .5, 1.15, .07, 2.85, 7, "#14142f", .03); esq.foto([.09, .6, 8.05], [.09, .6, 1.25], [.09, 3.25, 1.25], [.09, 3.25, 8.05], [1, 0, 0], FOTO.arte);
  dir.caixa(LX - .08, .7, .7, .07, 2.6, 7.9, rod, .03); dir.foto([LX - .09, .8, .8], [LX - .09, .8, 8.5], [LX - .09, 3.2, 8.5], [LX - .09, 3.2, .8], [-1, 0, 0], FOTO.cidade); for (const z of [2.65, 4.57, 6.5]) dir.caixa(LX - .13, .75, z, .06, 2.5, .07, rod, .02);
  frente.foto([10, 1.35, LZ - .06], [4, 1.35, LZ - .06], [4, 2.8, LZ - .06], [10, 2.8, LZ - .06], [0, 0, -1], FOTO.vidro); for (const x of [1, 11.2]) { frente.caixa(x, .5, LZ - .08, 1.8, 2.4, .06, cor, .03, .5); frente.caixa(x + .08, .58, LZ - .1, 1.64, 2.24, .06, "#2b2b5e", .03); }
  return P;
}
function piso(M, s) {
  const cor = s.accent, a = mix(s.floor, "#2e2b63", .4), b = mix(s.floor2, "#3a367a", .4);
  M.caixa(-.35, -.55, -.35, LX + .7, .54, LZ + .7, "#1c1c40", .55); M.caixa(-.38, -.3, -.38, LX + .76, .06, LZ + .76, cor, .58, 1); M.caixa(.8, -.95, .8, LX - 1.6, .4, LZ - 1.6, "#14142f", .8);
  for (let x = 0; x < LX; x++) for (let z = 0; z < 9; z++) { const p = LZ / 9, k = .018; M.quad([x + k, .004, z * p + k], [x + 1 - k, .004, z * p + k], [x + 1 - k, .004, (z + 1) * p - k], [x + k, .004, (z + 1) * p - k], [0, 1, 0], (x + z) % 2 ? a : b); }
}
const tapete = (M, s, x, z, x2, z2) => { M.caixa(x - .03, .006, z - .03, x2 - x + .06, .014, z2 - z + .06, s.accent, .32, .7); M.caixa(x, .01, z, x2 - x, .025, z2 - z, s.rug, .3); };
const orbita = (M, cor) => { M.aro(CX, -.75, CZ, 8.95, .022, cor, .9, "y", 120); M.aro(CX, -.75, CZ, 9.35, .01, "#8f86d8", .6, "y", 120); for (const a of [.4, 2.6, 4.4]) M.bola(CX + Math.cos(a) * 8.95, -.75, CZ + Math.sin(a) * 8.95, .1, cor, 1); };

const TIPOS = {
  consultoria(M, H, X, s) {
    tapete(M, s, .76, 1.7, 13.15, 7.7); sofa(M, 2.9, 8.1, 3, mix("#5a4fa0", s.accent, .25), 0);
    M.cone(7.6, 0, 8.45, .3, .3, .05, METAL); M.cone(7.6, .05, 8.45, .06, .06, .6, METAL, 0, 10); M.cone(7.6, .65, 8.45, .68, .68, .07, CLARO, 0, 32); M.aro(7.6, .7, 8.45, .68, .02, s.accent);
    X.cone(7.6, .74, 8.45, .1, .55, 1, s.accent, .5, 28, false); H.eixo = [7.6, 8.45]; for (const [i, a] of [0, 2.1, 4.2].entries()) H.virado(a, 7.6, 8.45, () => { H.caixa(7.28, 1.25 + i * .22, 8.86, .64, .4, .03, i ? "#f3f4ff" : s.accent, .02, .9); for (let k = 0; k < 2; k++) H.caixa(7.36, 1.36 + i * .22 + k * .12, 8.89, .4 - k * .14, .04, .012, "#3a3578", .005, .6); });
  },
  tecnologia(M, H, X, s) {
    tapete(M, s, .6, 1.8, 8.95, 7.4); const x = 11.3, z = 4.9;
    M.cone(x, 0, z, 1.75, 1.6, .18, ESCURO, 0, 48); M.aro(x, .18, z, 1.55, .035, s.accent); M.cone(x, .18, z, .7, .5, .3, "#34346a", 0, 32); M.aro(x, .48, z, .48, .03, s.accent, 2);
    X.cone(x, .5, z, .35, 1.05, 1.1, s.accent, .5, 32, false); X.bola(x, 2, z, .92, s.accent, .5, .92, 28); H.eixo = [x, z];
    for (const [y, r] of [[0, .95], [.48, .82], [-.48, .82]]) H.aro(x, 2 + y, z, r, .014, "#dfe6ff"); for (const a of [0, 1.05, 2.1]) H.virado(a, x, z, () => H.aro(x, 2, z, .95, .014, s.accent, 1, "z")); for (const [a, y] of [[.5, .4], [2.2, -.3], [3.6, .55], [5.1, .05]]) { const r = Math.sqrt(.9 - y * y); H.bola(x + Math.cos(a) * r, 2 + y, z + Math.sin(a) * r, .075, "#ffffff", 2, .075, 10); }
    H.aro(x, 2, z, 1.35, .012, "#b8a7ff", .9); H.bola(x + 1.35, 2, z, .09, "#b8a7ff", 1);
    for (let i = 0; i < 3; i++) { M.caixa(9.6 + i * 1.2, 0, 8, 1.1, 2.1, .95, ESCURO, .1); for (let k = 0; k < 6; k++) { M.caixa(9.72 + i * 1.2, .24 + k * .3, 7.975, .86, .2, .03, "#15152f", .02); M.caixa(9.8 + i * 1.2, .32 + k * .3, 7.965, .12 + (i + k) % 3 * .14, .04, .02, k % 3 ? s.accent : "#b8a7ff", .01, 2); } for (const y of [.35, 1.05, 1.75]) M.caixa(9.75 + i * 1.2, y, 8.94, .8, .035, .025, s.accent, .01, 1); }
    M.caixa(2.6, .92, 8.05, 4.9, .1, .95, CLARO, .2); for (const a of [2.8, 7.2]) M.caixa(a, 0, 8.2, .1, .92, .65, METAL, .04); M.caixa(3, 1.02, 8.3, 1, .22, .5, ESCURO, .08); for (const a of [3.1, 3.88]) M.cone(a, 1.24, 8.4, .02, .02, .5, METAL, 0, 8); for (let k = 0; k < 4; k++) M.caixa(4.5 + k * .55, 1.02, 8.35 + k % 2 * .12, .36, .06, .3, ["#b8a7ff", CLARO, s.accent, "#6f6ac0"][k], .05, k === 2 ? .8 : 0);
  },
  comercial(M, H, X, s) {
    tapete(M, s, .6, 1.8, 6.05, 7.4); tapete(M, s, 10.35, 1.8, 13.4, 7.4); const x = 8.2, z = 4.9;
    M.cone(x, 0, z, 1.6, 1.45, .18, ESCURO, 0, 48); M.aro(x, .18, z, 1.42, .035, s.accent); H.eixo = [x, z];
    for (const [i, [a, b, k]] of [[.24, .46, s.accent], [.52, .74, mix(s.accent, "#b8a7ff", .4)], [.8, 1.02, mix(s.accent, "#b8a7ff", .75)], [1.08, 1.3, "#b8a7ff"]].entries()) { X.cone(x, .5 + i * .6, z, a, b, .48, k, .55, 40, false); M.aro(x, .98 + i * .6, z, b, .03, k); }
    for (let i = 0; i < 9; i++) { const a = i * 2.4, n = i % 4; H.bola(x + Math.cos(a) * (.2 + n * .27), 3 - (3 - n) * .6, z + Math.sin(a) * (.2 + n * .27), .09, i % 3 ? "#ffffff" : s.accent, 1, .09, 10); }
    sofa(M, 1.2, 8.05, 3, mix("#5a4fa0", s.accent, .3)); M.cone(5.4, 0, 8.5, .28, .28, .6, CLARO); M.cone(5.4, .6, 8.5, .14, .05, .12, s.accent, .3); M.cone(5.4, .72, 8.5, .06, .24, .34, s.accent, .3);
    M.cone(10.9, 0, 8.4, .4, .12, .8, METAL); M.cone(10.9, .8, 8.4, .85, .85, .07, CLARO, 0, 36); for (const [i, k] of [s.accent, "#b8a7ff", "#f3f4ff"].entries()) M.caixa(10.35 + i * .4, .87, 8.2 + i % 2 * .15, .26, .36, .2, k, .06);
  },
  estoque(M, H, X, s) {
    const cores = [mix("#8f7fd0", s.accent, .4), "#b9a4e8", mix(s.accent, "#ffffff", .25), "#7568bd", mix(s.accent, "#5a4fa0", .3)];
    for (let i = 0; i < 3; i++) { const x = .35, z = 1.9 + i * 2.1; for (const a of [0, 1.2]) for (const b of [0, 1.85]) M.caixa(x + a, 0, z + b, .07, 2.7, .07, METAL, .02); for (let l = 0; l < 4; l++) { M.caixa(x, .12 + l * .82, z, 1.27, .07, 1.92, "#3a3a6e", .03); M.caixa(x + 1.26, .14 + l * .82, z + .05, .025, .03, 1.82, s.accent, .01, 1); if (l < 3) for (let k = 0; k < 3; k++) pacote(M, x + .16, .19 + l * .82, z + .1 + k * .6, .92, .34 + (i + l * 2 + k) % 3 * .09, .5, cores[(i * 2 + l + k) % 5]); } }
    for (let i = 0; i < 12; i++) for (const z of [1.72, 7.45]) M.caixa(2.5 + i * .92, .005, z, .55, .012, .1, "#ffcf7d", .02, .7);
    const x = 3, z = 8.1, w = 8.6; for (let i = 0; i < 6; i++) M.caixa(x + .2 + i * 1.62, 0, z + .1, .1, .62, .7, METAL, .03); M.caixa(x, .62, z, w, .16, .9, ESCURO, .1); M.caixa(x + .08, .78, z + .1, w - .16, .02, .7, "#4a478c", .08); for (const b of [-.01, .87]) M.caixa(x + .1, .68, z + b, w - .2, .04, .04, s.accent, .01, 1);
    for (const [i, [a, b, h]] of [[.5, .9, .42], [2.3, .7, .34], [3.9, 1.05, .5], [6.1, .75, .36], [7.3, .85, .44]].entries()) pacote(M, x + a, .8, z + .18, b, h, .56, cores[i]); X.caixa(6.1, .8, z - .05, .1, 1.05, 1, s.accent, .04, .7); M.caixa(6.05, 1.85, z - .1, .2, .1, 1.1, CLARO, .05);
    for (let a = 0; a < 3; a++) M.caixa(10.7, .02, 5.15 + a * .62, 2, .1, .3, "#5b538f", .03); M.caixa(10.7, .12, 5.1, 2, .05, 1.65, "#7a70b8", .04); for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) pacote(M, 10.8 + a * .95, .17, 5.16 + b * .8, .86, .5, .72, cores[(a * 2 + b) % 5]);
    const dx = 11.7, dz = 5.9, y = 2.35; H.eixo = [dx, dz]; H.caixa(dx - .32, y, dz - .32, .64, .16, .64, CLARO, .2); H.bola(dx, y + .02, dz + .3, .07, s.accent, 2, .07, 10); pacote(H, dx - .27, y - .5, dz - .27, .54, .42, .54, cores[2]); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { H.virado(Math.atan2(-b, a), dx, dz, () => H.caixa(dx + .2, y + .06, dz - .03, .55, .05, .06, METAL, .02)); H.aro(dx + a * .55, y + .14, dz + b * .55, .3, .02, s.accent, 1, "y", 28); } X.cone(dx, .7, dz, .62, .25, 1.15, s.accent, .5, 28, false);
  },
};
function recepcaoModelo(M, H, X, G, s) {
  const c = s.accent; tapete(M, s, .8, 5.9, 4.6, 8.9); M.cone(7, 0, 6.3, 1.85, 1.8, .05, ESCURO, 0, 56); M.aro(7, .05, 6.3, 1.72, .035, c); M.aro(7, .05, 6.3, 1.25, .015, "#b8a7ff"); H.eixo = [7, 6.3]; X.cone(7, .06, 6.3, .5, 1, 1.1, c, .5, 32, false);
  for (let i = 0; i < 5; i++) { H.caixa(6.62, .75 + i * .27, 5.92, .76, .22, .76, i % 2 ? "#b8a7ff" : c, .1, .55); for (const z of [5.905, 6.675]) for (let k = 0; k < 3; k++) H.caixa(6.72 + k * .2, .81 + i * .27, z, .12, .09, .015, "#ffffff", .004, 1); } H.aro(7, 1.35, 6.3, .95, .014, c); H.bola(7.95, 1.35, 6.3, .07, "#ffffff", 1, .07, 10);
  M.caixa(5, 0, 2.6, 4, 1.05, .8, mix("#4a4290", c, .15), .35); M.caixa(4.9, 1.05, 2.52, 4.2, .09, .98, CLARO, .4); M.caixa(5.2, .2, 3.4, 3.6, .04, .02, c, .01, 1); M.caixa(5.2, .8, 3.4, 3.6, .04, .02, c, .01, 1); M.caixa(5.4, 1.14, 2.85, .8, .5, .05, "#15152f", .02); planta(M, 8.6, 3, .5, 1.14); cadeira(M, 7, 1.85, s, Math.PI); G.virado(Math.PI, 7, 1.9, () => pessoa(G, 7, 1.9, "#ef86a9", 0));
  sofa(M, 1.1, 7.8, 3.1, mix("#5a4fa0", c, .2)); sofa(M, 1.1, 5.7, 3.1, mix("#5a4fa0", c, .2), Math.PI); M.cone(2.65, .03, 7.25, .42, .42, .4, METAL); M.cone(2.65, .43, 7.25, .55, .55, .06, CLARO, 0, 32);
  for (let i = 0; i < 4; i++) { const x = 9.8 + i * 1.05; M.caixa(x, 0, 5.2, .24, .95, 1.6, "#56569a", .1); M.caixa(x - .01, .95, 5.19, .26, .05, 1.62, CLARO, .1); M.caixa(x + .06, .75, 6.8, .12, .06, .02, "#6effc9", .01, 2); if (i < 3) X.caixa(x + .28, .3, 5.95, .73, .6, .05, "#9fdcff", .02, .6); }
  sofa(M, 9.2, 8.1, 3, mix("#5a4fa0", c, .2)); for (const [x, z, t] of [[7.4, 8.6, 1.3], [.7, 8.7, 1.3], [3.6, .8, 1.3], [13.3, 8.6, 1.1]]) planta(M, x, z, t);
}

const TERREO = 3, ANDAR = 2.45, MX = 5.3, MZ = 3.6, piso3d = i => i < 0 ? 0 : TERREO + i * ANDAR;
function mesaLeve(M, G, x, z, s, st, i) {
  const luz = st?.atraso ? "#ffb27a" : st?.trabalho || st?.aberto ? s.accent : null;
  M.caixa(x, .98, z, 2.05, .09, 1, mix(CLARO, s.accent, .1), .12); for (const a of [x + .1, x + 1.87]) M.caixa(a, .2, z + .12, .08, .78, .76, METAL, .03);
  M.caixa(x + .42, 1.2, z + .22, 1.2, .7, .06, "#15152f", .02); M.caixa(x + .98, 1.05, z + .22, .08, .2, .05, METAL, .02);
  M.quad([x + .47, 1.25, z + .285], [x + 1.57, 1.25, z + .285], [x + 1.57, 1.85, z + .285], [x + .47, 1.85, z + .285], [0, 0, 1], luz ? mix(luz, "#1a1a42", .15) : "#23234a", luz ? 1 : .3);
  M.caixa(x + .72, .62, z + 1.15, .62, .1, .6, s.seat, .12); M.caixa(x + .74, .78, z + 1.7, .58, .62, .09, s.seat, .04); M.caixa(x + .99, .2, z + 1.4, .08, .44, .08, METAL, .02);
  if (st?.trabalho) pessoa(G, x + 1.03, z + 1.42, luz, i);
}
const CANTO = {
  consultoria(M, x, s) { M.cone(x, .22, CZ, .1, .1, .5, METAL, 0, 10); M.cone(x, .72, CZ, .6, .6, .06, CLARO, 0, 24); for (const l of [-1, 1]) M.caixa(x + l * .95 - .25, .22, CZ - .45, .5, .5, .9, mix("#5a4fa0", s.accent, .3), .16); M.caixa(x - .3, .78, CZ - .02, .6, .5, .04, s.accent, .02, .9); },
  tecnologia(M, x, s) { M.cone(x, .22, CZ, .5, .35, .4, ESCURO); for (const y of [-.28, 0, .28]) M.aro(x, 1.3 + y, CZ, y ? .46 : .55, .018, s.accent, 1, "y", 28); for (const e of ["x", "z"]) M.aro(x, 1.3, CZ, .55, .018, "#dfe6ff", 1, e, 28); },
  comercial(M, x, s) { for (let i = 0; i < 4; i++) M.caixa(x - .85 + i * .45, .22, CZ - .16, .34, .45 + i * .35, .32, i === 3 ? s.accent : mix("#5a4fa0", s.accent, .25 + i * .15), .06, i === 3 ? .8 : .2); },
  estoque(M, x, s) { for (const [a, y, k] of [[-.8, .22, .3], [0, .22, .1], [-.4, .8, .5]]) { M.y += y; pacote(M, x + a, 0, CZ - .36, .74, .56, .72, mix("#9a86dd", s.accent, k)); M.y -= y; } },
};
function predioModelo(M, H, X, G, md) {
  const n = md.empresas.length, cor = md.cor, alto = piso3d(n), NOITE = "#14142f", volta = (i, faz) => i ? M.virado(Math.PI, CX, CZ, faz) : faz();
  M.caixa(CX - 7.4, -.5, CZ - 5.8, 14.8, .5, 11.6, "#24244e", 1.2); M.caixa(CX - 7.43, -.28, CZ - 5.83, 14.86, .06, 11.66, cor, 1.22, 1); M.caixa(CX - 6.6, -.85, CZ - 5, 13.2, .36, 10, NOITE, 1.2);
  M.caixa(CX - 1.5, 0, CZ + MZ, 3, .03, 2.15, "#5a56a0", .05); for (const l of [-1, 1]) { M.caixa(CX + l * 1.62 - .04, .01, CZ + MZ + .3, .08, .05, 1.75, cor, .02, 1); M.caixa(CX + l * 4.4 - 2.2, 0, CZ + 4.35, 4.4, .28, .95, "#3a3a76", .3); M.caixa(CX + l * 4.4 - 2.05, .2, CZ + 4.5, 4.1, .16, .65, "#2f7a62", .25); }
  for (const [x, z, t] of [[-6.5, 2.6, 1.9], [6.5, 2.6, 1.9], [-6.5, -2.8, 1.7], [6.5, -2.8, 1.7], [-3.4, -4.9, 1.6], [3.4, -4.9, 1.6]]) planta(M, CX + x, CZ + z, t);
  for (let f = -1; f < n; f++) {
    const m = md.empresas[f], s = m ? m.estilo : md.estilo, k = m && !m.aberta, h = f < 0 ? TERREO : ANDAR, luz = k ? .12 : 1, c = s.accent; M.y = G.y = X.y = piso3d(f);
    M.caixa(CX - MX - .2, 0, CZ - MZ - .2, 2 * MX + .4, .22, 2 * MZ + .4, k ? "#2a2a50" : mix("#3a3878", c, .14), .5); M.caixa(CX - MX - .23, .07, CZ - MZ - .23, 2 * MX + .46, .06, 2 * MZ + .46, c, .52, luz);
    for (const a of [-1, 1]) for (const b of [-1, 1]) M.caixa(CX + a * (MX - .1) - .12, .2, CZ + b * (MZ - .1) - .12, .24, h - .2, .24, "#6e6bb4", .1);
    for (const b of [-1, 1]) for (const a of [-2.6, 0, 2.6]) if (f >= 0 || a) M.caixa(CX + a - .025, .2, CZ + b * MZ - .025, .05, h - .2, .05, "#6e6bb4", .01);
    if (k) { /* persianas fechadas */ for (let y = .28; y < h - .2; y += .24) M.caixa(CX - MX + .15, y, CZ - MZ + .15, 2 * MX - .3, .19, 2 * MZ - .3, "#2b2b52", .2); continue; }
    X.caixa(CX - MX, .22, CZ - MZ, 2 * MX, h - .24, 2 * MZ, "#8f9dff", .3);
    M.caixa(CX - 1.5, .2, CZ - .7, 3, h - .2, 1.4, mix("#3a377a", c, .12), .12); for (const b of [-.72, .7]) { M.caixa(CX - 1.2, h - .5, CZ + b, 2.4, .07, .02, c, .01, 1); for (const a of [-.62, .04]) M.caixa(CX + a, .22, CZ + b, .58, 1.65, .02, "#8d8ec2", .01); }
    if (f < 0) {
      for (const a of [-1, 1]) { sofa(M, CX + a * 3.6 - 1.2, CZ - 2.9, 2.4, mix("#5a4fa0", c, .2)); planta(M, CX + a * 4.7, CZ + 2.9, 1.15, .2); }
      M.caixa(CX + 1.9, .2, CZ + .9, 2.6, .95, .7, "#4a4290", .3); M.caixa(CX + 1.82, 1.15, CZ + .84, 2.76, .08, .84, CLARO, .35); M.caixa(CX + 2, .4, CZ + 1.6, 2.4, .04, .02, c, .01, 1); G.virado(Math.PI, CX + 3.2, CZ + .5, () => pessoa(G, CX + 3.2, CZ + .5, "#ef86a9")); M.cone(CX - 3.3, .2, CZ + 1.5, .7, .7, .5, "#5a4fa0", 0, 28);
      M.caixa(CX - 1.3, .2, CZ + MZ - .02, 2.6, 2.35, .08, c, .04, .85); for (const a of [-1.2, .04]) M.caixa(CX + a, .22, CZ + MZ + .05, 1.16, 2.22, .05, "#3f3f86", .03); for (const a of [-.14, .09]) M.caixa(CX + a, .95, CZ + MZ + .11, .05, .7, .04, c, .02, 1);
      M.caixa(CX - 1.9, 2.62, CZ + MZ, 3.8, .14, 1.15, "#56529c", .1); M.caixa(CX - 1.85, 2.6, CZ + MZ + 1.1, 3.7, .05, .06, c, .02, 1); continue;
    }
    for (const a of [-1, 1]) CANTO[m.decoracao](M, CX + a * 3.35, s);
    m.situacoes.slice(0, 8).forEach((st, i) => { const x = CX - 4.95 + i % 4 * 2.6, z = CZ + .95; volta(i > 3, () => { if (i > 3) G.rot = M.rot; mesaLeve(M, G, x, z, s, st, i + f); G.rot = null; }); });
  }
  M.y = G.y = X.y = alto; M.caixa(CX - MX - .25, 0, CZ - MZ - .25, 2 * MX + .5, .28, 2 * MZ + .5, "#45427f", .5); M.caixa(CX - MX - .28, .1, CZ - MZ - .28, 2 * MX + .56, .07, 2 * MZ + .56, cor, .52, 1);
  for (const a of [-1, 1]) { M.caixa(CX + a * 3.7 - 1.2, .28, CZ - .55, 2.4, .24, 1.1, CLARO, .2); for (const b of [-.75, 0, .75]) M.bola(CX + a * 3.7 + b, .72, CZ, .42, b ? "#48a381" : "#6cc79c", 0, .36, 12); for (const b of [-1, 1]) planta(M, CX + a * 4.7, CZ + b * 2.8, .9, .28); }
  for (const a of [-2.4, 2.35]) M.caixa(CX + a, .28, CZ - .05, .08, 1.5, .1, METAL, .02); M.caixa(CX - 3, .72, CZ - .1, 6, 1.02, .2, NOITE, .06); M.caixa(CX - 3.05, .68, CZ - .06, 6.1, 1.1, .12, cor, .06, .9);
  M.foto([CX - 2.9, .8, CZ + .105], [CX + 2.9, .8, CZ + .105], [CX + 2.9, 1.66, CZ + .105], [CX - 2.9, 1.66, CZ + .105], [0, 0, 1], FOTO.placa); M.foto([CX + 2.9, .8, CZ - .105], [CX - 2.9, .8, CZ - .105], [CX - 2.9, 1.66, CZ - .105], [CX + 2.9, 1.66, CZ - .105], [0, 0, -1], FOTO.placa);
  M.y = G.y = X.y = 0; H.eixo = [CX, CZ]; H.aro(CX, alto + 2.9, CZ, 2.5, .03, cor, 1, "y", 72); H.aro(CX, alto + 2.9, CZ, 2.15, .014, "#b8a7ff", .9, "y", 72); for (const [i, m] of md.empresas.entries()) { const a = i / n * TAU; H.bola(CX + Math.cos(a) * 2.5, alto + 2.9, CZ + Math.sin(a) * 2.5, .17, m.aberta ? m.cor : "#5a5a86", m.aberta ? 1 : .2, .17, 12); }
  X.aro(CX, -.6, CZ, 9.2, .03, cor, .9, "y", 120);
}

const VERT = `#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec4 c;layout(location=3) in vec2 u;
uniform mat4 VP,M,LP;out vec3 w,nn;out vec4 cc;out vec2 uu;out vec4 ls;
void main(){vec4 q=M*vec4(p,1.);w=q.xyz;nn=mat3(M)*n;cc=c;uu=u;ls=LP*vec4(q.xyz+nn*.05,1.);gl_Position=VP*q;}`;
const FRAG = `#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 w,nn;in vec4 cc;in vec2 uu;in vec4 ls;out vec4 o;
uniform sampler2D T;uniform sampler2DShadow S;uniform vec3 cam,sol,cor;uniform float alfa,vida,tempo,torre;
float pe(vec3 a,vec3 b){a*=b;return a.x+a.y+a.z;}
void main(){vec3 N=normalize(nn),V=normalize(cam-w);if(pe(N,V)<0.)N=-N;
vec3 b=uu.x<0.?cc.rgb:pow(texture(T,uu).rgb,vec3(2.2));
vec3 q=ls.xyz*.5+.5;float s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(S,vec3(q.xy+vec2(i,j)/1400.,q.z-.0012));s/=9.;
float d=max(pe(N,sol),0.)*s,f=pow(1.-max(pe(N,V),0.),3.);vec3 ld=vec3(7.,torre>0.?w.y+1.2:2.6,4.65)-w;float perto=torre>0.?1.1/(1.+.03*pe(ld,ld)):1./(1.+.07*pe(ld,ld));
vec3 l=mix(vec3(.3,.26,.5),vec3(.66,.64,.95),N.y*.5+.5)+d*vec3(1.55,1.42,1.36)+cor*perto*.75*max(pe(N,normalize(ld)),.15);
vec3 r=b*l+vec3(.42,.33,.95)*f*.22+pow(max(pe(reflect(-sol,N),V),0.),40.)*.22*s;
float e=min(cc.a,1.),k=cc.a>1.?.72+.28*sin(tempo*3.+w.x*2.+w.y*5.):1.;
r=mix(r,b*(uu.x<0.?1.35:1.)*k,e);r=mix(r*vec3(.16,.16,.24),r,vida);
o=vec4(pow(min(r,vec3(1.)),vec3(1./2.2))*alfa,alfa);}`;
const SOMBRA = "#version 300 es\nprecision mediump float;void main(){}";
let falhou = false; const SOL = norma([.5, 1, .38]), jaAbriu = new Set;
function Palco() {
let gl = null, tela = null, pg, ps, tex, mapa, fb, malhas = null, LP; const U = {};
function programa(v, f) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getProgramInfoLog(p)); return p; }
function preparar() {
  pg = programa(VERT, FRAG); ps = programa(VERT, SOMBRA); for (const n of ["VP", "M", "LP", "T", "S", "cam", "sol", "cor", "alfa", "vida", "tempo", "torre"]) U[n] = gl.getUniformLocation(pg, n); U.sVP = gl.getUniformLocation(ps, "VP"); U.sM = gl.getUniformLocation(ps, "M");
  tex = gl.createTexture(); mapa = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, mapa); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, mapa, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
}
function iniciar() {
  if (gl || falhou) return !!gl;
  tela = document.createElement("canvas"); tela.className = "c3d"; tela.setAttribute("aria-hidden", "true");
  try { gl = tela.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true }); if (gl) preparar(); } catch (x) { console.warn("Sala em 3D indisponível:", x.message); gl = null; }
  if (!gl) { falhou = true; return false; }
  tela.addEventListener("webglcontextlost", ev => { ev.preventDefault(); malhas = null; });
  tela.addEventListener("webglcontextrestored", () => { preparar(); const a = atual; if (a) { malhas = null; carregar(a.modelo); pedir(); } });
  return true;
}
function enviar(m) { const vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.v), gl.STATIC_DRAW); [[3, 0], [3, 12], [4, 24], [2, 40]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, o); }); return { vao, b, n: m.v.length / 12 }; }
const desenha = (m, u, matriz = PARADO) => { if (!m.n) return; gl.uniformMatrix4fv(u, false, matriz); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.n); };
function carregar(md) {
  if (malhas) for (const m of [malhas.M, malhas.H, malhas.X, malhas.G, ...malhas.P]) { gl.deleteBuffer(m.b); gl.deleteVertexArray(m.vao); }
  const s = md.estilo, M = new Malha, H = new Malha, X = new Malha, G = new Malha, r = md.predio ? 7.5 + md.alto * .5 : 10.5, meio = md.predio ? md.alto / 2 : 0; if (md.predio) predioModelo(M, H, X, G, md); else { piso(M, s); orbita(X, s.accent); }
  LP = mul(caixaOrto(r, 1, 80), olhar([CX + SOL[0] * 32, meio + SOL[1] * 32, CZ + SOL[2] * 32], [CX, meio, CZ]));
  if (md.predio); else if (md.lista) recepcaoModelo(M, H, X, G, s); else { TIPOS[md.decoracao](M, H, X, s); md.mesas.forEach((d, i) => mesa(M, G, d, s, md.situacoes[i], md.aberta, i)); planta(M, 3.6, .75, 1.1); planta(M, 13.4, .95, 1.1); if (md.decoracao !== "estoque") planta(M, 13.3, 8.6, 1.1); }
  malhas = { M: enviar(M), H: enviar(H), X: enviar(X), G: enviar(G), P: md.predio ? [] : paredes(s, !md.lista).map(enviar), eixo: H.eixo };
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, telas(md)); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const af = gl.getExtension("EXT_texture_filter_anisotropic"); if (af) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(ps); gl.uniformMatrix4fv(U.sVP, false, LP); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); desenha(malhas.M, U.sM); desenha(malhas.G, U.sM); gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}

let atual = null, yaw = PADRAO.yaw, pitch = PADRAO.pitch, zoom = 1, abertura = 0, sozinho = false, impulso = 0, arrasto = null, visivel = true, quadroId = 0, ultimo = 0, medida = null, alvo = null;
const padrao = () => atual?.modelo.predio ? FRENTE : PADRAO, sobeAte = () => atual?.modelo.predio ? .9 : 1.25, desceAte = () => atual?.modelo.predio ? .06 : .2;
const pedir = () => { if (!quadroId && atual) quadroId = requestAnimationFrame(passo); };
const mexendo = () => !!(abertura || sozinho || arrasto?.on || alvo || Math.abs(impulso) > .0004);
function parar() { abertura = 0; impulso = 0; alvo = null; if (atual) atual.caixa.classList.remove("girando"); }
function passo(t) {
  quadroId = 0; if (!atual || !tela.isConnected || !malhas) return;
  const livre = !calmo(), rapido = mexendo(); if (!rapido && ultimo && t - ultimo < 32 && livre) return pedir();
  const dt = Math.min(60, t - (ultimo || t)); ultimo = t;
  if (abertura) { if (abertura === 1) abertura = t; const k = limita((t - abertura) / 3400, 0, 1); yaw = padrao().yaw - TAU * (1 - k) ** 3; if (k === 1) parar(); }
  else if (alvo) { const f = calmo() ? 1 : 1 - .988 ** dt; yaw += (alvo.yaw - yaw) * f; pitch += (alvo.pitch - pitch) * f; if (Math.abs(alvo.yaw - yaw) + Math.abs(alvo.pitch - pitch) < .002) { yaw = alvo.yaw; pitch = alvo.pitch; alvo = null; } }
  else if (sozinho && !arrasto) yaw += dt * .00032;
  else if (!arrasto?.on && impulso) { yaw += impulso * dt; impulso *= .994 ** dt; if (Math.abs(impulso) < .0004) impulso = 0; }
  pintar(t / 1000); if (visivel && (livre || mexendo())) pedir();
}
function pintar(tempo) {
  const { caixa, modelo: md } = atual, w = tela.clientWidth, h = tela.clientHeight; if (!w || !h) return;
  const dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(w * dpr), Hh = Math.round(h * dpr); if (tela.width !== W || tela.height !== Hh) { tela.width = W; tela.height = Hh; }
  const t = .24, asp = w / h, cheio = md.predio ? Math.max(9.4 / (t * asp), ((md.alto / 2 + .6) * Math.cos(pitch) + 8 * Math.sin(pitch)) / t) + 4 : Math.max(8.7 / (t * asp), (7.9 * Math.sin(pitch) + 2.1 * Math.cos(pitch)) / t) + 3, dist = cheio / zoom, foco = [CX, md.predio ? md.alto / 2 - .5 : .75, CZ], cp = Math.cos(pitch), dir = [Math.sin(yaw) * cp, Math.sin(pitch), Math.cos(yaw) * cp], cam = foco.map((v, i) => v + dir[i] * dist), VP = mul(lente(t, asp, 2, 140), olhar(cam, foco)), a = calmo() ? .6 : tempo;
  gl.viewport(0, 0, W, Hh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(pg);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, mapa); gl.uniform1i(U.T, 0); gl.uniform1i(U.S, 1);
  gl.uniformMatrix4fv(U.VP, false, VP); gl.uniformMatrix4fv(U.LP, false, LP); gl.uniform3fv(U.cam, cam); gl.uniform3fv(U.sol, SOL); gl.uniform3fv(U.cor, rgb(md.cor)); gl.uniform1f(U.vida, md.aberta === false ? 0 : 1); gl.uniform1f(U.tempo, a); gl.uniform1f(U.torre, md.predio ? 1 : 0);
  const s = Math.sin(yaw), c = Math.cos(yaw), forca = [c, -c, s, -s].map(v => limita((v + .02) / .16, 0, 1)); /* a parede de trás aparece, a da frente some */
  gl.uniform1f(U.alfa, 1); desenha(malhas.M, U.M);
  malhas.P.forEach((p, i) => { if (forca[i]) { gl.uniform1f(U.alfa, forca[i]); desenha(p, U.M); } });
  gl.uniform1f(U.alfa, 1); desenha(malhas.G, U.M, gira(0, 0, 0, Math.sin(a * 2.2) * .02)); if (md.aberta !== false) desenha(malhas.H, U.M, gira(a * .45, ...malhas.eixo, Math.sin(a * 1.3) * .05));
  gl.depthMask(false); gl.uniform1f(U.alfa, md.predio ? .075 : .2); if (md.aberta !== false) desenha(malhas.X, U.M); gl.depthMask(true);
  gl.bindTexture(gl.TEXTURE_2D, null); gl.bindVertexArray(null);
  const proj = (x, y, z) => { const q = VP[3] * x + VP[7] * y + VP[11] * z + VP[15]; return [(VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / q * 50 + 50, 50 - (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / q * 50, q]; };
  atual.andares.forEach((b, i) => { /* cada botão cobre a frente do seu andar, qualquer que seja o lado */
    const n = md.empresas.length, f = i < n ? n - 1 - i : -1, y0 = piso3d(f), y1 = piso3d(f + 1), q = [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([k, l]) => proj(CX + k * (MX + .2), (y0 + y1) / 2, CZ + l * (MZ + .2))), xs = q.map(p => p[0]), v = Math.min(MX / Math.max(.01, Math.abs(s)), MZ / Math.max(.01, Math.abs(c))), X = CX + s * v, Z = CZ + c * v, a = proj(X, y1, Z)[1], z = proj(X, y0, Z)[1], x0 = Math.min(...xs);
    b.style.left = x0 + "%"; b.style.width = Math.max(...xs) - x0 + "%"; b.style.top = a + "%"; b.style.height = z - a + "%"; });
  atual.botoes.forEach((b, i) => { const d = md.mesas[i]; if (!d) return; const p = proj(d.x + 1.12, 1.35, d.y + .5); b.style.left = p[0] + "%"; b.style.top = p[1] + "%"; b.style.zIndex = 200 - Math.round(p[2] * 2); });
  atual.fixos.forEach((b, i) => { const [x1, x2, y1, y2] = [[5, 9, .95, 2.95], [10.25, 13.3, .1, 3.05]][i], v = [proj(x1, y1, .1), proj(x2, y1, .1), proj(x2, y2, .1), proj(x1, y2, .1)], X = v.map(p => p[0]), Y = v.map(p => p[1]), x = Math.min(...X), y = Math.min(...Y); b.style.visibility = c > .25 ? "visible" : "hidden"; b.style.left = (x + Math.max(...X)) / 2 + "%"; b.style.top = (y + Math.max(...Y)) / 2 + "%"; b.style.width = Math.max(...X) - x + "%"; b.style.height = Math.max(...Y) - y + "%"; b.style.zIndex = 0; });
}
const perto = () => { const v = Math.round((yaw - padrao().yaw) / TAU) * TAU + padrao().yaw; return { yaw: v, pitch: padrao().pitch }; };
function comando(q, b) {
  parar(); const era = sozinho; if (q !== "mais" && q !== "menos") sozinho = false;
  if (q === "esq" || q === "dir") alvo = { yaw: yaw + (q === "esq" ? -1 : 1) * Math.PI / 4, pitch };
  if (q === "cima" || q === "baixo") alvo = { yaw, pitch: limita(pitch + (q === "cima" ? .15 : -.15), desceAte(), sobeAte()) };
  if (q === "centro") { alvo = perto(); zoom = 1; }
  if (q === "mais") zoom = Math.min(2.2, zoom * 1.25); if (q === "menos") zoom = Math.max(1, zoom / 1.25);
  if (q === "auto") sozinho = !era; pintaGiro(); pedir();
}
function pintaGiro() { const b = atual?.giro.querySelector("[data-giro=auto]"); if (b) { b.textContent = sozinho ? "Parar" : (atual.modelo.predio ? "Girar sozinho" : "Girar sozinha"); b.setAttribute("aria-pressed", String(sozinho)); } }
function ligar(caixa) {
  let soltou = 0;
  caixa.addEventListener("pointerdown", ev => { if (ev.button) return; parar(); arrasto = { x: ev.clientX, y: ev.clientY, on: false, t: ev.timeStamp }; });
  caixa.addEventListener("pointermove", ev => {
    if (!arrasto) return; const dx = ev.clientX - arrasto.x, dy = ev.clientY - arrasto.y; if (!arrasto.on) { if (Math.hypot(dx, dy) < 6) return; arrasto.on = true; sozinho = false; pintaGiro(); caixa.setPointerCapture(ev.pointerId); caixa.classList.add("pegando"); }
    const g = -dx * TAU / Math.max(320, caixa.clientWidth); yaw += g; if (ev.pointerType !== "touch") pitch = limita(pitch + dy * .005, desceAte(), sobeAte()); impulso = calmo() ? 0 : limita(g / Math.max(8, ev.timeStamp - arrasto.t), -.006, .006); arrasto.x = ev.clientX; arrasto.y = ev.clientY; arrasto.t = ev.timeStamp; pedir();
  });
  const fim = ev => { if (arrasto?.on) { soltou = ev.timeStamp; if (ev.timeStamp - arrasto.t > 90) impulso = 0; } arrasto = null; caixa.classList.remove("pegando"); pedir(); };
  caixa.addEventListener("pointerup", fim); caixa.addEventListener("pointercancel", fim); caixa.addEventListener("dragstart", ev => ev.preventDefault());
  caixa.addEventListener("click", ev => { if (soltou && ev.timeStamp - soltou < 80) { ev.preventDefault(); ev.stopPropagation(); } }, true);
  caixa.addEventListener("keydown", ev => { if (ev.target !== caixa) return; const q = { ArrowLeft: "esq", ArrowRight: "dir", ArrowUp: "cima", ArrowDown: "baixo", "+": "mais", "=": "mais", "-": "menos", Home: "centro" }[ev.key]; if (q) { ev.preventDefault(); comando(q); } });
}
let medidor = null, olheiro = null;
function montar(caixa, modelo, chave) {
  if (!iniciar() || gl.isContextLost()) return false;
  const nova = atual?.chave !== chave; caixa.removeAttribute("aria-hidden"); if (modelo.predio) caixa.style.aspectRatio = limita(9.4 / (modelo.alto / 2 + 2.2), .6, .92); caixa.classList.add("g3d"); caixa.querySelector("canvas:not(.c3d)")?.remove(); caixa.prepend(tela);
  if (atual?.caixa !== caixa) { caixa.tabIndex = 0; caixa.setAttribute("role", "group"); ligar(caixa); arrasto = null; }
  caixa.setAttribute("aria-label", `${modelo.predio ? "Prédio" : modelo.lista ? "Recepção" : "Sala"} em 3D. Arraste para girar em 360 graus ou use as setas do teclado.`);
  let giro = caixa.nextElementSibling; if (!giro?.classList.contains("giro")) { giro = document.createElement("div"); giro.className = "giro"; giro.setAttribute("role", "group"); giro.setAttribute("aria-label", modelo.predio ? "Girar o prédio" : "Girar a sala"); giro.innerHTML = [["esq", "↺", "Girar para a esquerda"], ["dir", "↻", "Girar para a direita"], ["auto", "Girar sozinha"], ["centro", "Centralizar"], ["menos", "−", "Afastar"], ["mais", "+", "Aproximar"]].map(([q, t, n]) => `<button type="button" data-giro="${q}"${n ? ` aria-label="${n}" title="${n}"` : ""}>${t}</button>`).join(""); caixa.after(giro); giro.addEventListener("click", ev => { const b = ev.target.closest("[data-giro]"); if (b) comando(b.dataset.giro, b); }); }
  caixa.querySelector(".fechada")?.remove(); if (modelo.aberta === false) caixa.insertAdjacentHTML("beforeend", '<b class="fechada">Escritório fechado</b>');
  atual = { caixa, giro, modelo, chave, andares: modelo.predio ? [...caixa.querySelectorAll(".andar")] : [], botoes: [...caixa.querySelectorAll(".mesa:not(.larga)")], fixos: [...caixa.querySelectorAll(".mesa.larga")] };
  carregar(modelo);
  if (nova) { parar(); sozinho = false; zoom = 1; yaw = padrao().yaw; pitch = padrao().pitch; if (!calmo() && !(modelo.predio && jaAbriu.has(chave))) { jaAbriu.add(chave); abertura = 1; caixa.classList.add("girando"); } } else if (abertura) caixa.classList.add("girando");
  pintaGiro(); medidor ||= new ResizeObserver(() => { if (tela.isConnected) { pintar(performance.now() / 1000); pedir(); } }); medidor.disconnect(); medidor.observe(caixa);
  olheiro ||= new IntersectionObserver(l => { visivel = l.at(-1).isIntersecting; if (visivel) { if (abertura > 1) abertura = 1; pedir(); } }); olheiro.disconnect(); olheiro.observe(caixa);
  pintar(performance.now() / 1000); pedir(); return true;
}
return { montar, livre: caixa => !tela?.isConnected || atual?.caixa === caixa };
}
const palcos = [], montar = (caixa, modelo, chave) => { let p = palcos.find(x => x.livre(caixa)); if (!p) palcos.push(p = Palco()); return p.montar(caixa, modelo, chave); };
globalThis.Sala3D = {
  predio: (caixa, e, situacoes) => { const m = { nome: e.predio.nome, cor: e.predio.cor, decoracao: "consultoria" }; return montar(caixa, { ...m, decoracao: "predio", predio: true, alto: piso3d(e.empresas.length) + 3.2, mesas: [], quadro: [], estilo: D.estilo(m), empresas: e.empresas.map(x => ({ ...x, estilo: D.estilo(x), situacoes: situacoes[x.id] })) }, "predio"); },
  sala: (caixa, m, situacoes, quadro) => montar(caixa, { nome: m.nome, cor: m.cor, decoracao: m.decoracao, aberta: m.aberta, mesas: D.mesas(m), situacoes, quadro, estilo: D.estilo(m) }, "sala/" + m.id),
  recepcao: (caixa, e) => { const m = { nome: e.predio.nome, cor: e.predio.cor, decoracao: "consultoria" }; return montar(caixa, { ...m, decoracao: "recepcao", mesas: [], lista: e.empresas.slice().reverse(), estilo: D.estilo(m) }, "recepcao"); },
};
}
