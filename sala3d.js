{
const D = Desenho, LX = 14, LZ = 9.3, ALT = 3.7, CX = LX / 2, CZ = LZ / 2, TAU = Math.PI * 2;
const PADRAO = { yaw: .62, pitch: .56 }, FRENTE = { yaw: .48, pitch: .2 }, RUA = { yaw: .5, pitch: .3 }, calmo = () => D.calmo();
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
  v = []; rot = null; y = 0; k = 1; o = [0, 0, 0];
  p(a, n, c, luz, u = -1, w = -1) {
    if (this.rot) { const { x, z, c: k, s, X, Z } = this.rot, dx = a[0] - x, dz = a[2] - z; a = [X + k * dx + s * dz, a[1], Z - s * dx + k * dz]; n = [k * n[0] + s * n[2], n[1], -s * n[0] + k * n[2]]; }
    const { k, o } = this; this.v.push(a[0] * k + o[0], (a[1] + this.y) * k + o[1], a[2] * k + o[2], n[0], n[1], n[2], c[0], c[1], c[2], luz, u, w);
  }
  quad(a, b, c, d, n, cor, luz = 0) { cor = rgb(cor); for (const q of [a, b, c, a, c, d]) this.p(q, n, cor, luz); }
  foto(a, b, c, d, n, [x, y, w, h], luz = 1) { const K = [1, 1, 1], q = [[a, x, y + h], [b, x + w, y + h], [c, x + w, y], [d, x, y]]; for (const i of [0, 1, 2, 0, 2, 3]) this.p(q[i][0], n, K, luz, q[i][1] / 2048, q[i][2] / 1024); }
  parte(x, y, z, k, faz) { const a = this.k, b = this.o; this.o = [b[0] + a * x, b[1] + a * y, b[2] + a * z]; this.k = a * k; faz(); this.k = a; this.o = b; }
  virado(ang, x, z, faz) {
    const antes = this.rot, c = Math.cos(ang), s = Math.sin(ang), f = this.soma && antes, dx = f ? x - f.x : 0, dz = f ? z - f.z : 0;
    this.rot = f ? { x, z, X: f.X + f.c * dx + f.s * dz, Z: f.Z - f.s * dx + f.c * dz, c: f.c * c - f.s * s, s: f.s * c + f.c * s } : { x, z, X: x, Z: z, c, s }; faz(); this.rot = antes;
  }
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

const FOTO = { quadro: [4, 4, 1016, 504], arte: [1028, 4, 1016, 504], cidade: [4, 516, 1016, 504], placa: [1028, 516, 1016, 120], arquivo: [1028, 648, 504, 118], vidro: [1028, 776, 1016, 244], ruas: [1540, 648, 504, 118] };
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
    else if (m.decoracao === "loja") { /* vitrine com toldo */
      for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? "#f3f4ff" : cor; g.beginPath(); g.roundRect(80 + k * 95, 50, 95, 96, [0, 0, 40, 40]); g.fill(); } g.strokeStyle = cor; g.lineWidth = 6; g.strokeRect(100, 170, 540, 290); g.strokeRect(690, 170, 210, 290);
      [[150, 150, "#6a62b5"], [280, 210, cor], [410, 120, "#b8a7ff"], [520, 180, mix(cor, "#ffffff", .3)]].forEach(([x, a, k]) => { g.fillStyle = k; g.beginPath(); g.roundRect(x, 452 - a, 90, a, 14); g.fill(); g.strokeStyle = k; g.lineWidth = 8; g.beginPath(); g.arc(x + 45, 452 - a, 24, Math.PI, 0); g.stroke(); }); g.fillStyle = cor; g.beginPath(); g.arc(720, 330, 10, 0, 7); g.fill(); }
    else if (m.decoracao === "consultorio") { /* sorriso e linha de pulso */
      for (const r of [120, 180, 240]) { g.strokeStyle = cor + "44"; g.lineWidth = 4; g.beginPath(); g.arc(300, h / 2, r, 0, 7); g.stroke(); } g.fillStyle = "#f3f4ff"; g.beginPath(); g.moveTo(300, 150); g.bezierCurveTo(360, 90, 450, 120, 430, 230); g.bezierCurveTo(420, 300, 400, 400, 360, 400); g.bezierCurveTo(330, 400, 340, 300, 300, 300); g.bezierCurveTo(260, 300, 270, 400, 240, 400); g.bezierCurveTo(200, 400, 180, 300, 170, 230); g.bezierCurveTo(150, 120, 240, 90, 300, 150); g.fill();
      linha([[560, 260], [650, 260], [685, 190], [730, 340], [775, 120], [820, 300], [850, 260], [960, 260]], cor, 9); }
    else if (m.decoracao === "lanchonete") { /* cardápio, sem preços */
      txt("Cardápio do dia", 60, 90, 56, "#fff6e6", 800); g.fillStyle = cor; g.fillRect(60, 112, 420, 6); ["Pão na chapa", "Café coado", "Bolo de milho", "Suco natural"].forEach((x, i) => { g.fillStyle = cor; g.beginPath(); g.arc(80, 178 + i * 80, 11, 0, 7); g.fill(); txt(x, 114, 192 + i * 80, 44, "#fff6e6", 600); });
      g.fillStyle = "#fff0d6"; g.beginPath(); g.roundRect(660, 230, 200, 170, [20, 20, 80, 80]); g.fill(); g.strokeStyle = "#fff0d6"; g.lineWidth = 22; g.beginPath(); g.arc(868, 300, 44, -1.3, 1.5); g.stroke(); for (let i = 0; i < 3; i++) { g.strokeStyle = cor; g.lineWidth = 9; g.beginPath(); g.moveTo(705 + i * 55, 205); g.bezierCurveTo(680 + i * 55, 170, 735 + i * 55, 145, 705 + i * 55, 105); g.stroke(); } }
    else if (m.decoracao === "varejo") { /* vasos e luminárias */
      const K = [cor, "#49d9ff", "#ffd76e", "#ff9fc4", "#8fe3a8"]; g.fillStyle = "#ffffff30"; g.fillRect(50, 440, w - 100, 10);
      for (let i = 0; i < 3; i++) { const x = 200 + i * 310, y = 90 + i % 2 * 40; g.strokeStyle = "#ffffff66"; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, y); g.stroke(); g.fillStyle = K[i + 1]; g.beginPath(); g.moveTo(x - 24, y); g.lineTo(x + 24, y); g.lineTo(x + 76, y + 74); g.lineTo(x - 76, y + 74); g.fill(); g.fillStyle = "#fff3d6"; g.beginPath(); g.arc(x, y + 80, 22, 0, Math.PI); g.fill(); }
      for (let i = 0; i < 6; i++) { const x = 125 + i * 155, a = 110 + (i * 53) % 80; g.fillStyle = K[i % 5]; g.beginPath(); g.ellipse(x, 440 - a * .45, 48, a * .45, 0, 0, 7); g.fill(); g.fillRect(x - 17, 440 - a - 8, 34, 34); g.fillRect(x - 28, 428, 56, 12); } }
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
  em(FOTO.ruas, (w, h) => { fundo(w, h, "#1b1b45", "#14142f"); for (let i = 0; i < 5; i++) { txt("RUA", i * 100 + 49, 32, 25, "#ffcf7d", 750, "center"); txt(String(i + 1), i * 100 + 49, 102, 78, "#ffffff", 800, "center"); } });
  em(FOTO.vidro, (w, h) => { fundo(w, h, "#1b1b45", "#14142f"); txt(m.nome, w / 2, 145, 86, cor, 800, "center", w - 80); });
  return c;
}

const folha = pinta => { const c = document.createElement("canvas"); c.width = 2048; c.height = 1024; pinta(c.getContext("2d")); return c; };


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

const quadroEm = (F, x, y, k) => F.parte(x, y, 0, k, () => { F.caixa(0, 0, .01, 4.2, 2.2, .07, "#14142f", .03); F.foto([.1, .09, .09], [4.1, .09, .09], [4.1, 2.09, .09], [.1, 2.09, .09], [0, 0, 1], FOTO.quadro); });
const arquivoEm = (F, x, y, k) => F.parte(x, y, 0, k, () => { const cor = F.cor; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const a = i * .77, b = .08 + j * .62; F.caixa(a, b, .02, .73, .58, .5, mix("#3c3c74", cor, .1), .05); F.caixa(a + .24, b + .38, .52, .25, .04, .02, (i + j) % 3 ? cor : "#ffffff", .01, 1); } F.foto([.7, 2.68, .06], [2.4, 2.68, .06], [2.4, 3.08, .06], [.7, 3.08, .06], [0, 0, 1], FOTO.arquivo); });
function paredes(s, abre) {
  const P = [new Malha, new Malha, new Malha, new Malha], cor = s.accent, [fundo, frente, esq, dir] = P, base = mix(s.wallBack, "#3a3578", .28), rod = mix(base, "#ffffff", .14); fundo.cor = cor;
  fundo.quad([0, 0, 0], [LX, 0, 0], [LX, ALT, 0], [0, ALT, 0], [0, 0, 1], base); frente.quad([0, 0, LZ], [LX, 0, LZ], [LX, ALT, LZ], [0, ALT, LZ], [0, 0, -1], base);
  esq.quad([0, 0, 0], [0, 0, LZ], [0, ALT, LZ], [0, ALT, 0], [1, 0, 0], base); dir.quad([LX, 0, 0], [LX, 0, LZ], [LX, ALT, LZ], [LX, ALT, 0], [-1, 0, 0], base);
  for (const [M, z] of [[fundo, .01], [frente, LZ - .05]]) { M.caixa(0, 0, z, LX, .16, .04, rod, .01); M.caixa(.1, ALT - .12, z, LX - .2, .045, .04, cor, .01, 1); for (let x = 2; x < LX; x += 2) M.caixa(x, .16, z, .025, ALT - .3, .015, rod, .005); }
  for (const [M, x] of [[esq, .01], [dir, LX - .05]]) { M.caixa(x, 0, 0, .04, .16, LZ, rod, .01); M.caixa(x, ALT - .12, .1, .04, .045, LZ - .2, cor, .01, 1); }
  if (abre) {
    fundo.caixa(.7, 0, .02, 2.2, 2.7, .07, cor, .03, .75); fundo.caixa(.78, 0, .06, 1, 2.62, .06, "#30305e", .02); fundo.caixa(1.82, 0, .06, 1, 2.62, .06, "#30305e", .02); fundo.caixa(1.66, 1, .12, .05, .6, .04, cor, .02, 1); fundo.caixa(1.89, 1, .12, .05, .6, .04, cor, .02, 1);
    arquivoEm(fundo, 10.25, 0, 1);
  } else for (let i = 0; i < 2; i++) { const x = 10.4 + i * 1.7; fundo.caixa(x, 0, .02, 1.45, 2.75, .06, cor, .03, .75); for (const a of [.08, .76]) fundo.caixa(x + a, 0, .06, .62, 2.67, .05, "#8d8ec2", .02); fundo.caixa(x + .5, 2.86, .03, .45, .1, .04, cor, .02, 1); }
  quadroEm(fundo, 4.9, .86, 1); fundo.foto([5.2, 3.1, .07], [8.8, 3.1, .07], [8.8, 3.52, .07], [5.2, 3.52, .07], [0, 0, 1], FOTO.placa);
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
  loja(M, H, X, s) {
    const c = s.accent, cores = [c, "#b8a7ff", mix(c, "#ffffff", .45), "#7568bd", "#f3f4ff"]; tapete(M, s, 2.35, 1.75, 11.25, 7.6);
    for (let i = 0; i < 3; i++) { const z = 1.9 + i * 2.1; M.caixa(.3, 0, z, .1, 2.3, 1.96, ESCURO, .03); for (let l = 0; l < 3; l++) { const y = .2 + l * .72; M.caixa(.38, y, z, 1, .07, 1.96, CLARO, .03); M.caixa(1.37, y + .01, z + .05, .025, .04, 1.86, c, .01, 1); for (let k = 0; k < 5; k++) { const k2 = cores[(i * 2 + l + k) % 5], zz = z + .24 + k * .37; if ((i + l) % 3 === 0) { M.cone(.9, y + .07, zz, .12, .12, .3, k2, 0, 14); M.cone(.9, y + .37, zz, .12, .04, .1, k2, 0, 14); } else if ((i + l) % 3 === 1) M.caixa(.62, y + .07, zz - .14, .55, .3 + k % 2 * .14, .28, k2, .04); else M.bola(.9, y + .21, zz, .15, k2, 0, .14, 12); } } }
    for (let k = 0; k < 13; k++) { const k2 = k % 2 ? "#f3f4ff" : c; M.caixa(.28, 2.42, 1.86 + k * .475, 1.45, .07, .475, k2, .01); M.caixa(1.7, 2.24, 1.86 + k * .475, .05, .2, .475, k2, .01); }
    M.caixa(2.9, 0, 8.05, 4.7, 1, .8, mix("#4a4290", c, .2), .2); M.caixa(2.82, 1, 7.98, 4.86, .09, .94, CLARO, .25); M.caixa(3.1, .16, 8.86, 4.3, .04, .02, c, .01, 1); M.caixa(3.5, 1.09, 8.3, .7, .12, .5, ESCURO, .05); M.caixa(3.55, 1.24, 8.3, .6, .42, .06, "#15152f", .02); M.quad([4.1, 1.28, 8.295], [3.6, 1.28, 8.295], [3.6, 1.62, 8.295], [4.1, 1.62, 8.295], [0, 0, -1], c, 1);
    for (const [x, k, a] of [[5.3, c, .46], [5.95, "#b8a7ff", .36], [6.6, "#f3f4ff", .5]]) { M.caixa(x, 1.09, 8.28, .42, a, .26, k, .02); M.aro(x + .21, 1.09 + a, 8.41, .1, .015, k, .3, "z", 20); }
    for (const x of [8.7, 12.1]) { M.cone(x, 0, 8.5, .26, .26, .05, METAL, 0, 18); M.cone(x, .05, 8.5, .035, .035, 1.6, METAL, 0, 8); } M.caixa(8.7, 1.62, 8.475, 3.4, .05, .05, METAL, .02); for (let k = 0; k < 9; k++) M.caixa(9 + k * .33, .72 + k % 3 * .1, 8.26, .1, .88 - k % 3 * .1, .48, cores[k % 5], .04);
    for (const [z, k] of [[2.7, c], [7.1, "#b8a7ff"]]) { M.cone(12.7, 0, z, .55, .5, .14, ESCURO, 0, 28); M.aro(12.7, .14, z, .46, .02, c); M.cone(12.7, .14, z, .035, .035, .7, METAL, 0, 8); M.cone(12.7, .8, z, .36, .17, .55, k, 0, 20); M.cone(12.7, 1.35, z, .17, .24, .42, k, 0, 20); M.bola(12.7, 1.77, z, .24, k, 0, .1); M.cone(12.7, 1.82, z, .06, .06, .14, CLARO, 0, 10); M.bola(12.7, 2.1, z, .16, CLARO, 0, .2); }
    const x = 12.7, z = 4.9; H.eixo = [x, z]; M.cone(x, 0, z, .85, .75, .3, ESCURO, 0, 40); M.aro(x, .3, z, .7, .03, c); X.cone(x, .32, z, .4, .85, 1.5, c, .5, 32, false); H.caixa(x - .36, .85, z - .16, .72, .78, .32, c, .03, .5); H.aro(x, 1.63, z, .19, .022, "#ffffff", .9, "z", 28); for (const b of [-.175, .165]) H.caixa(x - .18, 1.16, z + b, .36, .08, .012, "#ffffff", .01, 1); H.aro(x, 1.2, z, .72, .012, "#b8a7ff", .9);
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
  loja(M, x, s) { M.caixa(x - .8, .22, CZ - .3, 1.6, .75, .6, mix("#4a4290", s.accent, .2), .1); for (let k = 0; k < 6; k++) M.caixa(x - .9 + k * .3, 1.75, CZ - .45, .3, .08, .9, k % 2 ? "#f3f4ff" : s.accent, .01, .3); for (const a of [-.85, .8]) M.caixa(x + a, .22, CZ - .03, .05, 1.54, .06, METAL, .01); for (const [a, k] of [[-.55, "#b8a7ff"], [0, s.accent], [.5, "#f3f4ff"]]) { M.caixa(x + a - .14, .97, CZ - .1, .32, .36, .2, k, .02); M.aro(x + a + .02, 1.33, CZ, .08, .014, k, .3, "z", 16); } },
};
function predioModelo(M, H, X, G, md) {
  const n = md.empresas.length, cor = md.cor, alto = piso3d(n), NOITE = "#14142f", volta = (i, faz) => i ? M.virado(Math.PI, CX, CZ, faz) : faz();
  praca(M, cor);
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

const AMARELO = "#ffcf7d", BRANCO = "#eef0ff", LARANJA = "#ffb27a";
const CASA = {
  galpao: { k: .62, alt: 7.2, alto: 6.7, quadro: [13.7, 4.35, 1], arquivo: [18.9, 3.2, 1], ribs: .55, tom: ["#3a3578", 0] },
  varejo: { k: .62, alt: 7.6, alto: 8.6, quadro: [12.1, 4.95, 1], arquivo: [18.9, 3.95, 1], ribs: 2.2, tom: ["#cfd3ff", .12] },
  consultorio: { k: .74, alt: 4.7, alto: 6.6, quadro: [2, 1.6, 1.1], arquivo: [15.3, 0, 1], ribs: 3.15, tom: ["#cfd3ff", .2] },
  lanchonete: { k: .74, alt: 4.7, alto: 6.4, quadro: [5.5, 1.75, 1.1], arquivo: [15.5, 0, 1], ribs: 3.15, tom: ["#a0604a", .3] },
};
const ESTACOES = {
  galpao: [{ de: "Recebimento", x: 2.5, z: 6.4 }, { de: "Conferência", x: 8.5, z: 9.5 }, { de: "Separação", x: 19.6, z: 8.7 }, { de: "Expedição", x: 8.3, z: 13 }, { de: "Manutenção", x: 20.6, z: 3.4 }, { de: "Escritório", x: 14.1, z: 1.9, y: 3.2, mesa: 1 }, { de: "Documentos", x: 18.3, z: 1.9, y: 3.2, mesa: 1 }],
  varejo: [{ de: "Vendas", x: 13.2, z: 11.6 }, { de: "Clientes fixos", x: 16.4, z: 1.6, mesa: 1 }, { de: "Reposição", x: 4.2, z: 9.4 }, { de: "Caixa", x: 21.4, z: 10 }, { de: "Estoque", x: 8.3, z: 4.6, y: 3.95 }, { de: "Reuniões", x: 11.2, z: 4.9, y: 3.95 }, { de: "Documentos", x: 19, z: 2.2, y: 3.95, mesa: 1 }],
  consultorio: [{ de: "Agenda", x: 3.5, z: 8.2 }, { de: "Retornos", x: 6, z: 8.2 }, { de: "Odontologia", x: 7.5, z: 4.6 }, { de: "Estética", x: 15.2, z: 4.5 }, { de: "Materiais", x: 14.4, z: 7.9 }, { de: "Contas", x: 11.1, z: 10, mesa: 1 }, { de: "Documentos", x: 14.9, z: 10, mesa: 1 }],
  lanchonete: [{ de: "Encomendas", x: 1.2, z: 5.6 }, { de: "Produção", x: 10.6, z: 2.9 }, { de: "Salão", x: 8.9, z: 11.3 }, { de: "Ingredientes", x: 14.7, z: 2.6 }, { de: "Higiene", x: 8.9, z: 1.1 }, { de: "Caixa", x: 11.3, z: 5.3 }, { de: "Documentos", x: 15, z: 5, mesa: 1 }],
};
function estacoes(m) {
  const L = ESTACOES[m.decoracao], k = CASA[m.decoracao].k, livre = [...L.keys()], a = m.areas.slice(0, L.length);
  const certo = a.map(x => { const i = livre.findIndex(j => L[j].de === x.nome); return i < 0 ? null : livre.splice(i, 1)[0]; });
  return certo.map(v => { const d = L[v ?? livre.shift()], y = d.y || 0; return { ...d, p: (d.mesa ? [d.x + 1.12, y + 1.4, d.z + .5] : [d.x, y + 1.56, d.z]).map(n => n * k) }; });
}
const luzDe = (st, s) => st?.atraso ? LARANJA : st?.trabalho || st?.aberto ? s.accent : null;
const juntos = (l, x, y, z, k, faz) => l.reduceRight((f, m) => () => m.parte(x, y, z, k, f), faz)();
function pessoaEmPe(M, x, z, cor, i, ang) { M.virado(ang, x, z, () => { const y = M.y; for (const a of [-.2, .04]) M.caixa(x + a, 0, z - .1, .17, 1.15, .22, "#2b2b55", .06); M.y = y + .42; pessoa(M, x, z, cor, i); M.y = y; }); }
function posto(M, G, d, s, st, viva, i) {
  const { x, z } = d, a = .5, luz = viva && luzDe(st, s); M.y = G.y = d.y || 0;
  M.cone(x, 0, z, .36, .3, .07, METAL, 0, 20); M.cone(x, .07, z, .055, .055, 1.15, METAL, 0, 10);
  M.virado(a, x, z, () => { M.caixa(x - .62, 1.16, z - .06, 1.24, .82, .12, "#15152f", .05); M.quad([x - .55, 1.22, z + .066], [x + .55, 1.22, z + .066], [x + .55, 1.91, z + .066], [x - .55, 1.91, z + .066], [0, 0, 1], luz ? mix(luz, "#1a1a42", .2) : "#26264e", luz ? 1 : .3);
    if (luz) for (let k = 0; k < 4; k++) { const l = .4 + (k * 37 + i * 13) % 50 / 100, y = 1.8 - k * .15; M.quad([x - .45, y - .05, z + .07], [x - .45 + l, y - .05, z + .07], [x - .45 + l, y, z + .07], [x - .45, y, z + .07], [0, 0, 1], k ? "#f3f4ff" : "#14142f", 1); } });
  M.bola(x, 2.1, z, .1, luz || "#5a5a86", luz ? 2 : .2, .1, 10); if (viva && st?.trabalho) pessoaEmPe(G, x + 1.05, z - .15, luz, i, Math.PI + a); M.y = G.y = 0;
}

const cargas = s => [mix("#8f7fd0", s.accent, .4), "#b9a4e8", mix(s.accent, "#ffffff", .25), "#7568bd", "#d8a878"];
function palete(M, x, y, z) { for (let a = 0; a < 3; a++) M.caixa(x, y, z + a * .52, 1.3, .1, .22, "#5b538f", .02); M.caixa(x, y + .1, z, 1.3, .05, 1.26, "#7a70b8", .03); }
function carga(M, x, y, z, i, K) { palete(M, x, y, z); if (i % 2) pacote(M, x + .06, y + .15, z + .05, 1.18, .74, 1.16, K[i % 5]); else for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) pacote(M, x + .06 + a * .6, y + .15, z + .05 + b * .6, .57, .42 + (a + b + i) % 2 * .22, .56, K[(i + a + b) % 5]); }
function estante(M, x, z, n, niveis, s, K) {
  const alto = niveis * 1.55 + .1;
  for (let i = 0; i <= n; i++) for (const b of [0, 1.3]) { M.caixa(x + i * 2.95 - .06, 0, z + b, .12, alto, .12, "#6e6bb4", .02); M.caixa(x + i * 2.95 - .1, 0, z + b - .04, .2, .5, .2, AMARELO, .02, .4); }
  for (let l = 0; l < niveis; l++) for (let i = 0; i < n; i++) { const y = l * 1.55, a = x + i * 2.95; if (l) for (const b of [.02, 1.32]) M.caixa(a, y - .14, z + b, 2.95, .13, .08, s.accent, .02, .8); for (let k = 0; k < 2; k++) if ((i * 3 + l * 2 + k) % 7 !== 6) carga(M, a + .13 + k * 1.4, y + .01, z + .06, i + l * 2 + k * 3, K); }
}
function esteira(M, X, x, z, w, s, K) {
  const n = Math.round(w / 1.6); for (let i = 0; i <= n; i++) M.caixa(x + .15 + i * (w - .4) / n, 0, z + .1, .1, .8, .8, METAL, .03); M.caixa(x, .8, z, w, .16, 1, ESCURO, .1); M.caixa(x + .08, .96, z + .1, w - .16, .02, .8, "#4a478c", .08); for (const b of [-.01, .97]) M.caixa(x + .1, .86, z + b, w - .2, .04, .04, s.accent, .01, 1);
  for (let i = 0; i < Math.floor(w / 1.45); i++) pacote(M, x + .35 + i * 1.45, .98, z + .2, .7 + i % 3 * .14, .36 + i % 2 * .16, .6, K[i % 5]); X.caixa(x + w * .6, .98, z - .05, .1, 1.05, 1.1, s.accent, .04, .7); M.caixa(x + w * .6 - .05, 2.03, z - .1, .2, .1, 1.2, CLARO, .05);
}
function caminhao(M, s) {
  M.caixa(-.84, .5, 0, 1.68, 1.9, 3, mix("#8d86d8", s.accent, .3), .06); for (const a of [-.86, .84]) M.caixa(a, 1.3, .1, .02, .1, 2.8, s.accent, .005, 1); M.caixa(-.7, .36, .05, 1.4, .14, 4, ESCURO, .03); M.caixa(-.78, .42, 3.08, 1.56, 1.5, 1.1, CLARO, .16);
  M.caixa(-.66, 1.06, 4.1, 1.32, .6, .1, "#15152f", .04); for (const a of [-.8, .77]) M.caixa(a, 1.1, 3.35, .03, .48, .55, "#15152f", .02); for (const a of [-.62, .38]) M.caixa(a, .6, 4.17, .24, .13, .03, AMARELO, .02, 1);
  for (const z of [.55, 1.15, 3.6]) for (const a of [-.72, .72]) { M.aro(a, .32, z, .22, .1, "#17172f", 0, "x", 18); M.bola(a, .32, z, .13, METAL, 0, .13, 8); }
}
function empilhadeira(M, z = 0) {
  M.caixa(1.2, .22, z, 1.45, .5, 1, AMARELO, .12); M.caixa(2.05, .7, z + .04, .6, .42, .92, AMARELO, .14); M.caixa(1.57, .72, z + .24, .46, .14, .52, ESCURO, .06); M.caixa(1.97, .84, z + .24, .1, .5, .52, ESCURO, .04); for (const x of [1.31, 2.45]) for (const b of [.04, .9]) M.caixa(x, .7, z + b, .06, 1.35, .06, ESCURO, .02); M.caixa(1.25, 2.03, z, 1.35, .07, 1, ESCURO, .05); M.bola(1.92, 2.16, z + .5, .08, AMARELO, 2, .08, 10);
  for (const x of [1.45, 2.35]) for (const b of [-.02, 1.02]) { M.aro(x, .24, z + b, .16, .085, "#17172f", 0, "z", 18); M.bola(x, .24, z + b, .08, METAL, 0, .08, 8); } for (const b of [.2, .74]) { M.caixa(1.05, .1, z + b, .08, 2.25, .07, METAL, .02); M.caixa(0, .42, z + b - .03, 1.1, .05, .13, METAL, .02); } M.caixa(1.01, .42, z + .12, .06, .5, .76, METAL, .02); pacote(M, .05, .47, z + .05, .92, .7, .9, "#b9a4e8");
}
function drone(H, x, y, z, s, cor) { H.caixa(x - .32, y, z - .32, .64, .16, .64, CLARO, .2); H.bola(x, y + .02, z + .3, .07, s.accent, 2, .07, 10); pacote(H, x - .27, y - .5, z - .27, .54, .42, .54, cor); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { H.virado(Math.atan2(-b, a), x, z, () => H.caixa(x + .2, y + .06, z - .03, .55, .05, .06, METAL, .02)); H.aro(x + a * .55, y + .14, z + b * .55, .3, .02, s.accent, 1, "y", 28); } }
function dente(M, x, y, z, t, cor) { M.bola(x, y, z, .5 * t, "#ffffff", .45, .4 * t); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { M.bola(x + a * .24 * t, y + .24 * t, z + b * .2 * t, .24 * t, "#ffffff", .45, .22 * t, 12); M.cone(x + a * .24 * t, y - .95 * t, z + b * .17 * t, .03 * t, .19 * t, .85 * t, "#ffffff", .45, 14); } M.aro(x, y - .1 * t, z, .85 * t, .025 * t, cor, 1); M.bola(x + .85 * t, y - .1 * t, z, .07 * t, "#ffffff", 2, .07 * t, 10); }
function xicara(M, x, y, z, t, cor) { M.cone(x, y - .06 * t, z, .5 * t, .62 * t, .06 * t, BRANCO, .3, 28); M.cone(x, y, z, .26 * t, .46 * t, .56 * t, BRANCO, .3, 28); M.cone(x, y + .55 * t, z, .4 * t, .4 * t, .02 * t, "#7a4526", .2, 24); M.aro(x + .5 * t, y + .3 * t, z, .17 * t, .05 * t, BRANCO, .3, "z", 20); for (let i = 0; i < 3; i++) M.aro(x, y + (.85 + i * .24) * t, z, (.2 - i * .05) * t, .02 * t, cor, 1, "y", 24); }
const MASSA = ["#e2a55c", "#cf8a43", "#f0c27e", "#b86f36"];
function pao(M, x, y, z, i) { const k = MASSA[i % 4]; if (i % 3 === 0) M.bola(x, y + .1, z, .17, k, 0, .12, 10); else if (i % 3 === 1) M.caixa(x - .2, y, z - .1, .4, .16, .2, k, .1); else { M.cone(x, y, z, .13, .17, .13, "#8a5638", 0, 12); M.bola(x, y + .16, z, .16, i % 2 ? "#ffd3dc" : "#fff0d6", 0, .1, 10); } }
function cadeiraDente(M, x, z, c) {
  M.cone(x, 0, z, .62, .52, .1, METAL, 0, 28); M.cone(x, .1, z, .2, .2, .5, METAL, 0, 16); M.caixa(x - 1.55, .6, z - .42, 1.75, .2, .84, c, .15); for (let i = 0; i < 6; i++) M.caixa(x + .02 + i * .21, .63 + i * .13, z - .42, .36, .2, .84, c, .1); M.caixa(x + 1.3, 1.4, z - .28, .42, .2, .56, BRANCO, .1); for (const b of [-.62, .5]) M.caixa(x - .55, .95, z + b, .8, .09, .12, BRANCO, .04);
  M.cone(x + 1, 0, z - 1.15, .24, .2, .06, METAL); M.cone(x + 1, .06, z - 1.15, .05, .05, 2.55, METAL, 0, 8); M.caixa(x, 2.54, z - 1.18, 1.04, .07, .07, METAL, .02); M.caixa(x, 2.54, z - 1.18, .07, .07, 1.2, METAL, .02); M.cone(x + .03, 2.34, z, .32, .14, .2, BRANCO, 0, 24); M.cone(x + .03, 2.32, z, .27, .27, .02, "#fff3d6", 1, 24);
  M.cone(x - .8, 0, z + 1, .24, .2, .05, METAL); M.cone(x - .8, .05, z + 1, .045, .045, 1.05, METAL, 0, 8); M.caixa(x - 1.25, 1.1, z + .72, .95, .06, .52, BRANCO, .06); for (let k = 0; k < 4; k++) M.caixa(x - 1.14 + k * .2, 1.16, z + .82, .05, .03, .32, k % 2 ? c : METAL, .01, .3);
}
function forno(M, x, z) { M.caixa(x, 0, z, 2.2, 2.35, 1.2, "#4a4878", .08); for (let l = 0; l < 3; l++) { const y = .2 + l * .7; M.caixa(x + .14, y, z + 1.18, 1.92, .56, .05, "#15152f", .03); M.caixa(x + .24, y + .08, z + 1.215, 1.72, .36, .02, "#ff9a4d", .02, l ? 1.4 : 1); for (let k = 0; k < 4; k++) M.bola(x + .48 + k * .42, y + .17, z + 1.24, .13, MASSA[(k + l) % 4], .25, .09, 8); M.caixa(x + .3, y + .5, z + 1.24, 1.6, .035, .05, METAL, .01); } M.caixa(x + .7, 2.35, z + .2, .7, 2.3, .6, METAL, .05); }
function mesinha(M, x, z, s, n = 2, i = 0) { M.cone(x, 0, z, .32, .28, .05, METAL, 0, 18); M.cone(x, .05, z, .05, .05, .95, METAL, 0, 8); M.cone(x, 1, z, .66, .66, .07, CLARO, 0, 28); M.cone(x - .2, 1.07, z + .1, .08, .12, .14, BRANCO, 0, 12); pao(M, x + .24, 1.08, z - .1, i); for (let k = 0; k < n; k++) cadeira(M, x + Math.sin(k * TAU / n + .5) * 1.15, z + Math.cos(k * TAU / n + .5) * 1.15, s, k * TAU / n + .5); }

function estanteAlta(M, x, z, n, niveis, s, K, v) {
  const alto = niveis * 1.55 + .1;
  for (let i = 0; i <= n; i++) for (const b of [0, 1.3]) M.caixa(x + i * 2.95 - .06, 0, z + b, .12, alto, .12, "#6e6bb4", .02); for (const b of [-.04, 1.26]) for (const a of [0, n]) M.caixa(x + a * 2.95 - .1, 0, z + b, .2, .5, .2, AMARELO, .02, .4);
  for (let l = 0; l < niveis; l++) { const y = l * 1.55; for (const b of [.02, 1.32]) M.caixa(x, y + .02, z + b, n * 2.95, .12, .08, s.accent, .02, .75); M.caixa(x, y + .02, z + .1, n * 2.95, .08, 1.24, "#5b538f", .02); for (let k = 0; k < n * 2; k++) if ((k * 3 + l * 5 + v) % 11 !== 4) pacote(M, x + .14 + k * 1.475, y + .14, z + .14, 1.2, .72 + (k * 5 + l * 3 + v) % 4 * .14, 1.14, K[(k + l * 2 + v) % 5]); }
}
function placaRua(M, x, y, z, i, cor) {
  const r = .52, [a, b, w, h] = FOTO.ruas, f = [a + i * 100, b, 98, h], y0 = y + .05, y1 = y + 1.13; M.caixa(x - r - .04, y, z - r - .04, 2 * r + .08, 1.18, 2 * r + .08, "#14142f", .06); M.caixa(x - r - .07, y - .05, z - r - .07, 2 * r + .14, .07, 2 * r + .14, cor, .06, 1); const e = r + .05;
  M.foto([x - r, y0, z + e], [x + r, y0, z + e], [x + r, y1, z + e], [x - r, y1, z + e], [0, 0, 1], f); M.foto([x + r, y0, z - e], [x - r, y0, z - e], [x - r, y1, z - e], [x + r, y1, z - e], [0, 0, -1], f); M.foto([x + e, y0, z + r], [x + e, y0, z - r], [x + e, y1, z - r], [x + e, y1, z + r], [1, 0, 0], f); M.foto([x - e, y0, z - r], [x - e, y0, z + r], [x - e, y1, z + r], [x - e, y1, z - r], [-1, 0, 0], f);
}
const LIMPEZA = c => [c, "#49d9ff", "#ffd76e", "#ff9fc4", "#8fe3a8"];
function produto(M, x, y, z, i, K) {
  const k = K[i % 5], v = i % 4;
  if (v === 0) { M.cone(x, y, z, .11, .11, .24, k, .1, 10); M.cone(x, y + .24, z, .11, .04, .08, k, .1, 10); M.caixa(x - .07, y + .32, z - .05, .18, .08, .1, BRANCO, .02); }
  else if (v === 1) { M.caixa(x - .16, y, z - .12, .32, .34, .24, k, .08, .1); M.cone(x - .06, y + .34, z, .05, .05, .07, BRANCO, 0, 8); }
  else if (v === 2) M.caixa(x - .14, y, z - .1, .28, .42, .2, k, .02, .1); else M.cone(x, y, z, .15, .15, .3, BRANCO, .1, 12);
}
function gondola(M, x, z, w, s, K, v = 0) {
  M.caixa(x, 0, z, w, .16, 1.1, ESCURO, .05); M.caixa(x, .16, z + .51, w, 1.75, .08, CLARO, .02); M.caixa(x, 1.86, z + .46, w, .16, .18, s.accent, .03, .8);
  for (let l = 0; l < 3; l++) { const y = .18 + l * .56; M.caixa(x, y, z + .03, w, .05, 1.04, BRANCO, .02); for (const b of [.01, 1.06]) M.caixa(x + .04, y, z + b, w - .08, .05, .02, s.accent, .01, .8); for (let k = 0; k < Math.floor((w - .2) / .42); k++) for (const b of [.25, .85]) produto(M, x + .3 + k * .42, y + .05, z + b, (k >> 1) + l + v, K); }
}
function vaso(M, x, z, t, cor) { M.cone(x, 0, z, .2 * t, .36 * t, .4 * t, cor, .05, 20); M.cone(x, .4 * t, z, .36 * t, .2 * t, .34 * t, cor, .05, 20); M.aro(x, .75 * t, z, .2 * t, .03 * t, BRANCO, .2, "y", 20); for (let i = 0; i < 5; i++) M.bola(x + Math.cos(i * 2.4) * .16 * t, (.92 + i * .1) * t, z + Math.sin(i * 2.4) * .16 * t, .17 * t, i % 2 ? "#48a381" : "#6cc79c", 0, .2 * t, 10); }
function sacola(M, x, y, z, t, cor) { M.caixa(x - .5 * t, y, z - .24 * t, t, 1.15 * t, .48 * t, cor, .05 * t, .45); M.caixa(x - .5 * t, y + .9 * t, z - .25 * t, t, .1 * t, .5 * t, BRANCO, .02, .5); for (const a of [-.25, .25]) M.aro(x, y + 1.15 * t, z + a * t, .24 * t, .035 * t, BRANCO, .5, "z", 28); for (const a of [-.255, .255]) M.bola(x, y + .48 * t, z + a * t, .2 * t, "#ffffff", .7, .2 * t, 14); }
function reta(M, x, y, z, w, h, d, k, luz = 0) { const X = x + w, Y = y + h, Q = z + d; M.quad([x, y, Q], [X, y, Q], [X, Y, Q], [x, Y, Q], [0, 0, 1], k, luz); M.quad([X, y, z], [x, y, z], [x, Y, z], [X, Y, z], [0, 0, -1], k, luz); M.quad([X, y, Q], [X, y, z], [X, Y, z], [X, Y, Q], [1, 0, 0], k, luz); M.quad([x, y, z], [x, y, Q], [x, Y, Q], [x, Y, z], [-1, 0, 0], k, luz); M.quad([x, Y, Q], [X, Y, Q], [X, Y, z], [x, Y, z], [0, 1, 0], k, luz); M.quad([x, y, z], [X, y, z], [X, y, Q], [x, y, Q], [0, -1, 0], k, luz); }

const INTERIOR = {
  galpao(M, H, X, G, s) {
    const c = s.accent, K = cargas(s); estante(M, .9, .35, 4, 3, s, K); estante(M, 4.6, 4.5, 2, 2, s, K);
    for (let i = 0; i < 20; i++) M.caixa(1.2 + i * 1.05, .006, 7.35, .65, .016, .14, AMARELO, .02, .7); for (let i = 0; i < 6; i++) M.caixa(11.1, .006, 2.4 + i * .85, .14, .016, .5, AMARELO, .02, .7);
    carga(M, 1.3, 0, 3, 1, K); carga(M, 1.3, 0, 4.5, 2, K); for (let i = 0; i < 4; i++) carga(M, 1 + i * 1.6, 0, 12.6, i + 1, K); for (let i = 0; i < 2; i++) carga(M, 1.8 + i * 1.6, 0, 11, i + 4, K);
    M.caixa(3.4, .006, 8.1, 6.2, .016, 2.55, c, .2, .6); M.caixa(3.5, .014, 8.2, 6, .016, 2.35, "#2b2b55", .16); M.caixa(4, 1, 8.7, 3.4, .1, 1.15, CLARO, .12); for (const a of [4.15, 7.15]) for (const b of [8.8, 9.65]) M.caixa(a, 0, b, .1, 1, .1, METAL, .02);
    pacote(M, 4.25, 1.1, 8.85, .8, .5, .7, K[4]); pacote(M, 5.25, 1.1, 8.9, .6, .36, .6, K[1]); M.caixa(6.2, 1.1, 8.85, .9, .1, .75, METAL, .08); pacote(M, 6.33, 1.2, 8.95, .62, .4, .55, K[2]); M.caixa(6.35, 1.13, 9.605, .6, .05, .02, c, .01, 2); X.cone(6.65, 1.2, 9.2, .5, .3, 1.2, c, .5, 24, false);
    esteira(M, X, 11.4, 8.4, 7, s, K); for (let i = 0; i < 3; i++) { const x = 13 + i * 1.7; M.caixa(x, 0, 10.35, 1.5, .5, .7, mix("#4a4290", c, .2), .06); for (let k = 0; k < 3; k++) M.caixa(x + .1 + k * .46, .5, 10.45, .38, .26, .5, K[(i + k) % 5], .05); }
    M.parte(14.6, 0, 12.2, 1.25, () => empilhadeira(M)); M.caixa(14.3, .006, 11.85, 4.4, .016, .1, AMARELO, .02, .6); M.caixa(14.3, .006, 13.85, 4.4, .016, .1, AMARELO, .02, .6);
    M.caixa(13.2, 2.95, .1, 9.25, .25, 5.4, mix("#3a3878", c, .15), .06); M.caixa(13.15, 3, 5.47, 9.35, .09, .07, c, .02, 1); M.caixa(13.13, 3, .1, .07, .09, 5.4, c, .02, 1); for (const x of [13.4, 17.8, 22.1]) M.caixa(x - .13, 0, 5.1, .26, 2.95, .26, "#6e6bb4", .04); M.caixa(13.27, 0, .3, .26, 2.95, .26, "#6e6bb4", .04);
    X.caixa(17.7, 3.2, 5.4, 4.7, 1, .06, "#9fdcff", .02, .6); X.caixa(13.2, 3.2, .15, .06, 1, 5.3, "#9fdcff", .02, .6); M.caixa(17.7, 4.2, 5.39, 4.7, .06, .08, METAL, .02); M.caixa(13.19, 4.2, .15, .08, .06, 5.3, METAL, .02); planta(M, 17.4, .8, 1, 3.2); planta(M, 21.7, 4.6, 1.1, 3.2);
    for (let i = 0; i < 10; i++) { M.caixa(12.9 + i * .47, i * .32 + .16, 5.62, .5, .1, 1.1, "#7a78c0", .02); M.caixa(12.9 + i * .47, i * .32 + .26, 6.68, .06, 1, .06, METAL, .01); } M.caixa(17.6, 2.95, 5.5, .9, .25, 1.25, mix("#3a3878", c, .15), .04);
    M.caixa(14.6, 0, .6, 4.6, .95, .95, "#4a4290", .06); M.caixa(14.5, .95, .55, 4.8, .1, 1.05, CLARO, .06); M.caixa(14.6, 1.3, .12, 4.6, 1.35, .08, "#2b2b5e", .03); for (let k = 0; k < 9; k++) M.caixa(14.85 + k * .48, 1.6 + k % 3 * .12, .2, .1, .7 - k % 3 * .15, .05, k % 3 ? METAL : AMARELO, .02, k % 3 ? 0 : .3); M.caixa(15, 2.72, .5, 3.8, .05, .12, "#fff3d6", .02, 1); M.caixa(15.4, 1.05, .8, .6, .3, .4, AMARELO, .06); M.caixa(17.6, 1.05, .8, .9, .22, .5, c, .06);
    H.eixo = [10.4, 7.7]; drone(H, 13.3, 5.2, 7.7, s, K[4]);
  },
  varejo(M, H, X, G, s) {
    const c = s.accent, K = LIMPEZA(c), P = cargas(s), Y = 3.95;
    tapete(M, s, .4, 8.3, 3.9, 13); for (let i = 0; i < 3; i++) gondola(M, 5, 7.9 + i * 2.35, 7, s, K, i);
    M.caixa(.4, 0, .12, 13, 2.7, .1, CLARO, .02); for (let l = 0; l < 4; l++) { M.caixa(.4, .15 + l * .62, .2, 13, .06, .62, BRANCO, .02); M.caixa(.45, .15 + l * .62, .82, 12.9, .05, .02, c, .01, .8); for (let k = 0; k < 30; k++) produto(M, .65 + k * .43, .21 + l * .62, .5, (k >> 2) + l, K); }
    for (const x of [14.6, 18]) { M.caixa(x, 0, 9.3, 2.6, .95, .95, mix("#4a4290", c, .2), .1); M.caixa(x - .05, .95, 9.25, 2.7, .08, 1.05, CLARO, .1); M.caixa(x + .1, 1.03, 9.45, 1.4, .02, .65, ESCURO, .05); M.caixa(x + 1.8, 1.03, 9.5, .6, .1, .5, ESCURO, .04); M.caixa(x + 1.85, 1.15, 9.7, .55, .42, .06, "#15152f", .02); M.caixa(x + .1, .3, 10.26, 2.4, .05, .02, c, .01, 1); produto(M, x + .4, 1.05, 9.75, 1, K); produto(M, x + .9, 1.05, 9.8, 4, K); }
    M.caixa(20.2, 0, 6.5, 2, .3, .9, ESCURO, .05); for (let k = 0; k < 5; k++) M.cone(20.45 + k * .38, .3, 6.95, .16, .16, 1.5 + k % 3 * .25, K[k], .05, 16); for (const [i, [x, z, t]] of [[20.7, 12.6, 1.3], [21.7, 12.9, 1.1], [21.1, 13.7, .9]].entries()) vaso(M, x, z, t, K[i + 1]);
    M.caixa(14.6, .004, .5, 7.6, .03, 4.6, s.rug, .2); M.caixa(20, 0, 1, 1.9, .8, 1.3, "#4a4290", .08); M.caixa(19.95, .8, .95, 2, .06, 1.4, CLARO, .08); for (let k = 0; k < 6; k++) M.caixa(20.1 + k % 3 * .58, .87, 1.1 + (k > 2) * .55, .46, .05, .42, K[k % 5], .03, .1); planta(M, 14.9, 1.1, 1.1);
    for (let i = 0; i < 12; i++) { M.caixa(.8 + i * .47, i * .32 + .16, 6.12, .5, .1, 1.1, "#7a78c0", .02); M.caixa(.8 + i * .47, i * .32 + .26, 7.16, .06, 1, .06, METAL, .01); } M.caixa(6.3, Y - .25, 6, 1, .25, 1.25, mix("#3a3878", c, .15), .04);
    M.caixa(.1, Y - .25, .1, 22.35, .25, 5.95, mix("#3a3878", c, .15), .06); M.caixa(.1, Y - .2, 6.03, 22.4, .09, .07, c, .02, 1); for (const x of [7.6, 14.2, 22]) M.caixa(x, 0, 5.6, .26, Y - .25, .26, "#6e6bb4", .04); X.caixa(7.4, Y, 5.95, 15, 1, .06, "#9fdcff", .02, .6); M.caixa(7.4, Y + 1, 5.94, 15, .06, .08, METAL, .02); X.caixa(.2, Y, 5.95, 6, 1, .06, "#9fdcff", .02, .6); M.caixa(.2, Y + 1, 5.94, 6, .06, .08, METAL, .02);
    M.y = Y; estanteAlta(M, .5, .3, 3, 2, s, P, 2); carga(M, 1, 0, 3.6, 1, P); carga(M, 2.7, 0, 3.7, 2, P); carga(M, 6, 0, 2.6, 3, P);
    M.caixa(10.3, .01, .4, 7, .03, 5.2, s.rug, .2); M.caixa(12, .95, 2.75, 4, .12, 1.4, CLARO, .5); for (const x of [12.9, 15]) M.cone(x, 0, 3.45, .35, .12, .95, METAL, 0, 16); for (const x of [12.7, 14, 15.3]) { cadeira(M, x, 4.65, s, 0); cadeira(M, x, 2.2, s, Math.PI); } for (const [x, a] of [[12.6, .1], [14.1, -.2], [15.3, .15]]) M.virado(a, x, 3.45, () => M.caixa(x - .22, 1.07, 3.3, .44, .02, .32, "#f3f4ff", .02)); planta(M, 10.9, 1, 1); planta(M, 17.4, 5, 1); M.y = 0;
    X.caixa(9.75, Y, .2, .07, 2.4, 5.7, "#9fdcff", .02, .6); M.caixa(9.74, Y + 2.4, .2, .09, .07, 5.7, c, .02, .9);
    H.eixo = [18.2, 13]; M.cone(18.2, 0, 13, .95, .85, .3, ESCURO, 0, 40); M.aro(18.2, .3, 13, .78, .035, c); X.cone(18.2, .32, 13, .45, 1, 1.9, c, .5, 32, false); sacola(H, 18.2, .75, 13, 1, c);
  },
  consultorio(M, H, X, G, s) {
    const c = s.accent, vidro = (x, z, w, d) => { X.caixa(x, .08, z, w, 2.4, d, "#bfe6ff", .02, .6); M.caixa(x, 0, z - .01, w, .08, d + .02, c, .02, .8); M.caixa(x, 2.48, z - .01, w, .06, d + .02, METAL, .02); };
    vidro(9.25, .2, .08, 6.3); vidro(.2, 6.5, 6, .08); vidro(12.3, 6.5, 6.4, .08); tapete(M, s, .7, 1.3, 8.7, 6.1); tapete(M, s, 9.8, 1.3, 14.4, 6.1);
    M.caixa(.5, 0, .15, 8, .95, .85, BRANCO, .06); M.caixa(.45, .95, .12, 8.1, .1, .95, CLARO, .06); for (let k = 0; k < 6; k++) M.caixa(.9 + k * 1.3, .72, 1.005, .7, .04, .02, c, .01, 1); M.caixa(6.9, 1.04, .35, .9, .04, .5, METAL, .1); M.cone(7.35, 1.05, .3, .04, .04, .4, METAL, 0, 8); M.caixa(7.32, 1.42, .3, .06, .05, .3, METAL, .02); for (let k = 0; k < 4; k++) M.cone(.9 + k * .28, 1.05, .5, .1, .1, .28 + k % 2 * .1, k % 2 ? c : "#9fdcff", .2, 14); cadeiraDente(M, 4.3, 3.9, c); M.cone(6.4, 0, 3.2, .32, .28, .05, METAL); M.cone(6.4, .05, 3.2, .05, .05, .55, METAL, 0, 8); M.cone(6.4, .6, 3.2, .36, .36, .14, s.seat, 0, 24);
    for (const x of [10.55, 12.95]) for (const z of [3.62, 4.48]) M.caixa(x, .06, z, .08, .62, .08, METAL, .02); M.caixa(10.4, .62, 3.5, 2.8, .14, 1.16, BRANCO, .1); M.caixa(10.48, .76, 3.58, 1.85, .15, 1, mix(c, "#ff9fc4", .5), .14); M.caixa(12.28, .8, 3.58, .85, .34, 1, "#ffd3e2", .14); M.caixa(12.5, 1.12, 3.76, .5, .12, .64, "#ffffff", .1); M.cone(13.7, 0, 3.4, .3, .26, .06, METAL); M.cone(13.7, .06, 3.4, .04, .04, 2, METAL, 0, 8); M.aro(13.1, 2.1, 3.7, .36, .05, "#fff3d6", 1, "y", 28); M.caixa(13.1, 2.07, 3.38, .62, .05, .05, METAL, .02);
    M.caixa(10, 0, .15, 4.6, .9, .7, BRANCO, .06); M.caixa(9.95, .9, .12, 4.7, .08, .78, "#ffd3e2", .06); for (let k = 0; k < 3; k++) { M.caixa(10.3 + k * 1.45, 1.25, .06, 1.1, 1.6, .06, "#8f9dff", .1, .35); M.aro(10.85 + k * 1.45, 2.05, .13, .62, .025, "#fff3d6", 1, "z", 32); } for (let k = 0; k < 9; k++) M.cone(10.3 + k * .47, .98, .45, .08, .06 + k % 2 * .02, .2 + k % 3 * .1, ["#ff9fc4", c, "#ffffff"][k % 3], .2, 12);
    M.caixa(2.3, 0, 8.9, 5, 1.05, .9, BRANCO, .3); M.caixa(2.22, 1.05, 8.82, 5.16, .09, 1.05, mix(CLARO, c, .25), .35); M.caixa(2.6, .1, 9.8, 4.4, .05, .02, c, .01, 1); M.foto([2.9, .32, 9.815], [6.7, .32, 9.815], [6.7, .8, 9.815], [2.9, .8, 9.815], [0, 0, 1], FOTO.placa); planta(M, 6.9, 9.3, .5, 1.14);
    sofa(M, -.55, 10.45, 3, mix("#5a4fa0", c, .4), -Math.PI / 2); M.cone(2.4, 0, 11, .4, .4, .42, METAL); M.cone(2.4, .42, 11, .5, .5, .06, CLARO, 0, 28); planta(M, .8, 8.1, 1.1); planta(M, 18, 7.4, 1.2); planta(M, 18, 11.8, 1.1);
    M.caixa(10.4, 0, 6.75, 3, 2.35, .6, mix(BRANCO, c, .1), .05); for (let l = 0; l < 3; l++) { M.caixa(10.55, .2 + l * .7, 7.33, 2.7, .56, .04, "#23234a", .02); for (let k = 0; k < 6; k++) M.caixa(10.68 + k * .42, .24 + l * .7, 7.36, .28, .26 + (k + l) % 3 * .09, .1, ["#9fdcff", c, "#ffffff", "#ff9fc4"][(k + l) % 4], .03, .2); }
    H.eixo = [9.2, 10.9]; M.cone(9.2, 0, 10.9, .95, .85, .3, ESCURO, 0, 40); M.aro(9.2, .3, 10.9, .78, .035, c); X.cone(9.2, .32, 10.9, .45, 1, 1.9, c, .5, 32, false); dente(H, 9.2, 1.75, 10.9, .85, c);
  },
  lanchonete(M, H, X, G, s) {
    const c = s.accent, madeira = "#a8703f";
    forno(M, .5, .2); forno(M, 2.95, .2); M.caixa(5.6, 0, .15, 2.7, .95, .85, CLARO, .05); M.caixa(5.55, .95, .12, 2.8, .1, .95, METAL, .05); M.caixa(6.2, 1.04, .32, 1, .04, .55, "#24244a", .1); M.cone(6.7, 1.05, .28, .04, .04, .5, CLARO, 0, 8); M.caixa(6.67, 1.52, .28, .06, .05, .32, CLARO, .02);
    M.caixa(4.4, .95, 2.35, 5.2, .12, 1.15, madeira, .1); for (const x of [4.6, 9.2]) for (const z of [2.5, 3.2]) M.caixa(x, 0, z, .14, .95, .14, METAL, .02); for (let k = 0; k < 5; k++) M.bola(5 + k * .5, 1.18, 2.75 + k % 2 * .3, .2, "#f6e3c0", 0, .14, 12); M.cone(8, 1.07, 2.9, .22, .36, .26, METAL, 0, 20); M.caixa(8.7, 1.07, 2.6, .5, .5, .5, "#f3f4ff", .1); M.virado(.4, 7.4, 2.9, () => M.caixa(7.05, 1.08, 2.85, .75, .12, .12, "#d8b27a", .06));
    M.caixa(10.9, 0, .2, 1.7, 2.8, 1, "#e6e8ff", .1); M.caixa(11.02, .25, 1.19, 1.46, 2.35, .03, "#9fdcff", .04, .75); for (let l = 0; l < 4; l++) for (let k = 0; k < 4; k++) M.caixa(11.12 + k * .34, .35 + l * .57, 1.2, .22, .34, .06, ["#ffffff", c, "#ff9d8a", AMARELO][(k + l) % 4], .04, .4); M.caixa(12.35, 1.2, 1.24, .05, .6, .05, METAL, .02);
    for (const [x, y, z, t] of [[13, 0, .4, 0], [13.9, 0, .4, 1], [13.45, .62, .42, 2], [13.1, 0, 1.35, 1]]) { M.caixa(x, y, z, .85, .62, .75, t ? "#e9d7b4" : "#f3ead2", .22); M.caixa(x + .2, y + .2, z + .74, .45, .2, .02, c, .02, .3); }
    M.caixa(2, 0, 5.4, 8, .85, 1.25, mix("#7a4a34", c, .15), .1); M.caixa(1.95, .85, 5.35, 8.1, .08, 1.35, madeira, .1); M.caixa(2.2, .12, 6.65, 7.6, .05, .02, c, .01, 1); M.foto([4, .24, 6.665], [8, .24, 6.665], [8, .72, 6.665], [4, .72, 6.665], [0, 0, 1], FOTO.placa);
    for (let l = 0; l < 2; l++) { M.caixa(2.15, .97 + l * .42, 5.55 + l * .1, 7.7, .03, .9 - l * .3, l ? "#cfd6ff" : BRANCO, .02); for (let k = 0; k < 16; k++) for (let b = 0; b < 2 - l; b++) pao(M, 2.42 + k * .475, 1 + l * .42, 6.2 - b * .42 - l * .2, k + (k >> 2) + b); } X.caixa(2.08, .93, 5.45, 7.84, .95, 1.15, "#dff3ff", .05, .5); M.caixa(2.08, 1.87, 5.42, 7.84, .05, .6, METAL, .02); M.caixa(2.2, 1.83, 6, 7.6, .03, .05, "#fff3d6", .01, 1);
    M.caixa(10.1, 0, 5.4, 1.9, 1.05, 1.25, mix("#7a4a34", c, .15), .1); M.caixa(10.05, 1.05, 5.35, 2, .08, 1.35, madeira, .1); M.caixa(10.3, 1.13, 5.9, .65, .14, .5, ESCURO, .05);
    M.caixa(.2, 0, 7.1, .1, 2.7, 4.6, madeira, .03); for (let l = 0; l < 3; l++) { M.caixa(.3, .35 + l * .78, 7.1, 1.05 - l * .15, .08, 4.6, madeira, .03); for (let k = 0; k < 4; k++) { const z = 7.25 + k * 1.12; M.caixa(.38, .43 + l * .78, z, .85 - l * .15, .2, .98, "#8a5638", .08); for (let b = 0; b < 4; b++) pao(M, .6 + b % 2 * .3, .58 + l * .78, z + .25 + (b >> 1) * .42, k + l); } }
    for (const [i, [x, z, n]] of [[4.1, 8.7, 3], [7.2, 8.9, 2], [5.4, 11.2, 3], [12.9, 10.7, 3], [16.4, 10.6, 3]].entries()) mesinha(M, x, z, s, n, i); for (const [x, z] of [[13, 7.3], [18.1, 4], [18.1, 8.7], [2, 11.8]]) planta(M, x, z, 1.1);
    H.eixo = [10.5, 8.8]; M.cone(10.5, 0, 8.8, .9, .8, .3, ESCURO, 0, 40); M.aro(10.5, .3, 8.8, .74, .035, c); X.cone(10.5, .32, 8.8, .45, .95, 1.7, c, .5, 32, false); xicara(H, 10.5, 1.1, 8.8, 1, c);
  },
};
function paredesCasa(tipo, s) {
  const { k, alt: A, quadro, arquivo, ribs, tom } = CASA[tipo], P = [new Malha, new Malha, new Malha, new Malha], [fundo, frente, esq, dir] = P, W = LX / k, Z = LZ / k, cor = fundo.cor = s.accent, base = mix(mix(s.wallBack, "#3a3578", .28), ...tom), rod = mix(base, "#ffffff", .14);
  juntos(P, 0, 0, 0, k, () => {
    fundo.quad([0, 0, 0], [W, 0, 0], [W, A, 0], [0, A, 0], [0, 0, 1], base); frente.quad([0, 0, Z], [W, 0, Z], [W, A, Z], [0, A, Z], [0, 0, -1], base); esq.quad([0, 0, 0], [0, 0, Z], [0, A, Z], [0, A, 0], [1, 0, 0], base); dir.quad([W, 0, 0], [W, 0, Z], [W, A, Z], [W, A, 0], [-1, 0, 0], base);
    for (const [M, z] of [[fundo, .01], [frente, Z - .06]]) { M.caixa(0, 0, z, W, .2, .05, rod, .01); M.caixa(.1, A - .15, z, W - .2, .06, .05, cor, .01, 1); for (let x = ribs; x < W; x += ribs) M.caixa(x, .2, z, .04, A - .4, .02, rod, .005); }
    for (const [M, x] of [[esq, .01], [dir, W - .06]]) { M.caixa(x, 0, 0, .05, .2, Z, rod, .01); M.caixa(x, A - .15, .1, .05, .06, Z - .2, cor, .01, 1); for (let z = ribs; z < Z; z += ribs) M.caixa(x, .2, z, .02, A - .4, .04, rod, .005); }
    quadroEm(fundo, ...quadro); arquivoEm(fundo, ...arquivo); frente.foto([W / 2 + 4, A * .42, Z - .08], [W / 2 - 4, A * .42, Z - .08], [W / 2 - 4, A * .42 + 1.92, Z - .08], [W / 2 + 4, A * .42 + 1.92, Z - .08], [0, 0, -1], FOTO.vidro);
    const y0 = { galpao: 4.1, varejo: 4.5 }[tipo] ?? 1, y1 = A - .6; dir.caixa(W - .1, y0 - .1, .8, .08, y1 - y0 + .2, Z - 1.6, rod, .03); dir.foto([W - .12, y0, .95], [W - .12, y0, Z - .95], [W - .12, y1, Z - .95], [W - .12, y1, .95], [-1, 0, 0], FOTO.cidade); for (let i = 1; i < 5; i++) dir.caixa(W - .17, y0, .95 + (Z - 1.9) * i / 5, .07, y1 - y0, .08, rod, .02);
    if (tipo === "galpao") for (const [z, a] of [[2.4, 1.5], [10.6, 1]]) { /* docas com o caminhão encostado */
      esq.caixa(.01, 0, z, .1, 3.9, 3.4, cor, .03, .8); esq.caixa(.05, 0, z + .14, .1, 3.76, 3.12, "#15152f", .02); esq.caixa(.09, .55, z + .4, .1, 2.5, 2.6, mix("#8d86d8", cor, .2), .04); esq.caixa(.13, .7, z + .55, .09, 2.2, 2.3, "#1d1d42", .03); for (let i = 0; i < 6; i++) pacote(esq, .2, .72 + (i > 2) * .72, z + .65 + i % 3 * .74, .5, .66, .68, cargas(s)[i % 5]); for (let y = 0; y < a; y += .26) esq.caixa(.16, 3.5 - y, z + .14, .07, .22, 3.12, "#56569a", .02);
      esq.caixa(.12, 4.05, z + .9, .06, .3, 1.6, "#15152f", .04); esq.bola(.2, 4.2, z + 1.25, .11, "#6effc9", 2, .11, 10); esq.bola(.2, 4.2, z + 2.15, .11, LARANJA, .3, .11, 10); }
    else if (tipo === "varejo") { /* porta da rua e, acima, o painel de produtos */
      esq.caixa(.01, 0, 8.5, .08, 3.2, 4.4, cor, .03, .85); for (const z of [8.65, 10.75]) { esq.caixa(.06, .05, z, .06, 3, 2, "#8fb6e6", .03, .5); esq.caixa(.12, 1.2, z === 8.65 ? 10.4 : 10.85, .05, .8, .06, "#ffffff", .02, 1); } esq.caixa(.01, 4.2, 7.3, .08, 3, 6, "#14142f", .03); esq.foto([.1, 4.3, 13.2], [.1, 4.3, 7.4], [.1, 7.1, 7.4], [.1, 7.1, 13.2], [1, 0, 0], FOTO.arte); }
    else { esq.caixa(.01, .9, 1.2, .08, 3, tipo === "lanchonete" ? 5 : 6, "#14142f", .03); const z1 = tipo === "lanchonete" ? 6.1 : 7.1; esq.foto([.1, 1, z1], [.1, 1, 1.3], [.1, 3.8, 1.3], [.1, 3.8, z1], [1, 0, 0], FOTO.arte); }
  });
  return P;
}

function praca(M, cor) { M.caixa(CX - 7.4, -.5, CZ - 5.8, 14.8, .5, 11.6, "#24244e", 1.2); M.caixa(CX - 7.43, -.28, CZ - 5.83, 14.86, .06, 11.66, cor, 1.22, 1); M.caixa(CX - 6.6, -.85, CZ - 5, 13.2, .36, 10, "#14142f", 1.2); }
function janelas(M, md, x, y, z, n, w, h, passo, linha) { md.situacoes.slice(0, 8).forEach((st, i) => { const a = x + i % n * passo, b = y - Math.floor(i / n) * linha, luz = luzDe(st, md.estilo); M.caixa(a - .05, b - .05, z, w + .1, h + .1, .05, "#15152f", .02); M.caixa(a, b, z + .04, w, h, .02, luz ? mix(luz, "#ffffff", .15) : "#4b4d92", .01, luz ? 1 : .35); }); }
const letreiro = (M, x, y, z, w) => { const h = w * 120 / 1016; M.caixa(x - .08, y - .08, z - .08, w + .16, h + .16, .1, "#14142f", .03); M.foto([x, y, z + .03], [x + w, y, z + .03], [x + w, y + h, z + .03], [x, y + h, z + .03], [0, 0, 1], FOTO.placa); };
function carro(M, x, z, cor) { M.caixa(x - .75, .2, z - 1.5, 1.5, .5, 3, cor, .3); M.caixa(x - .62, .68, z - .95, 1.24, .46, 1.7, "#1b1b3e", .28); M.caixa(x - .56, 1.12, z - .8, 1.12, .05, 1.4, cor, .24); for (const a of [-.6, .35]) M.caixa(x + a, .4, z + 1.48, .26, .12, .04, "#fff3d6", .02, 1); for (const a of [-.7, .7]) for (const b of [-.95, .95]) M.aro(x + a, .24, z + b, .16, .09, "#14142a", 0, "x", 16); }
const FACHADA = {
  galpao(M, H, X, G, md) {
    const s = md.estilo, c = s.accent, base = mix("#5b58a4", c, .16), rib = mix(base, "#ffffff", .16), K = cargas(s), z0 = -4.6, z1 = 1.2, zm = (z0 + z1) / 2, W = 5.5, y0 = 3.4, y1 = 5;
    M.caixa(-W, 0, z0, 2 * W, y0, z1 - z0, base, .04); for (let x = -W + .25; x < W; x += .32) for (const z of [z0 - .03, z1 - .01]) M.caixa(x, .1, z, .1, y0 - .15, .04, rib, .01); for (let z = z0 + .25; z < z1; z += .32) for (const x of [-W - .03, W - .01]) M.caixa(x, .1, z, .04, y0 - .15, .1, rib, .01);
    for (const l of [1, -1]) {
      const za = l > 0 ? z1 + .35 : z0 - .35, n = norma([0, za - zm > 0 ? za - zm : zm - za, l * (y1 - y0)]), no = (x, t, e = 0) => [x, y0 - .08 + (y1 - y0 + .08) * t + n[1] * e, za + (zm - za) * t + n[2] * e];
      const chapa = (a, b, t, u, e, cor, luz = 0) => M.quad(no(a, t, e), no(b, t, e), no(b, u, e), no(a, u, e), n, cor, luz); chapa(-W - .3, W + .3, 0, 1, 0, mix("#4a4790", c, .1)); for (let x = -W; x <= W; x += .5) chapa(x - .03, x + .03, 0, 1, .03, rib);
      for (const x of [-4.4, 3.2]) chapa(x, x + 1.2, .15, .88, .05, "#ffe9bd", .8); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = -2.6 + i * 1.35, t = .14 + j * .4; chapa(x, x + 1.25, t, t + .36, .07, "#1d2a6b", .1); for (let k = 1; k < 4; k++) chapa(x + k * .31, x + k * .31 + .02, t, t + .36, .085, "#7f9dff", .5); chapa(x, x + 1.25, t + .17, t + .19, .085, "#7f9dff", .5); }
      M.quad([l * W, y0, z1], [l * W, y0, z0], [l * W, y1 - .03, zm], [l * W, y1 - .03, zm], [l, 0, 0], base); M.caixa(-W - .3, y0 - .14, za - .04, 2 * W + .6, .08, .08, c, .02, 1); M.cone(l * (W + .02), y0 + .75, zm, .05, .05, .02, c); M.aro(l * (W + .03), y0 + .75, zm, .42, .04, c, 1, "x", 28);
    }
    M.caixa(-W - .3, y1 - .02, zm - .06, 2 * W + .6, .09, .12, c, .03, 1);
    for (let i = 0; i < 3; i++) { const x = -5 + i * 2.35; M.caixa(x, 0, z1, 2, 2.3, .1, c, .03, .8); M.caixa(x + .1, 0, z1 + .04, 1.8, 2.2, .1, "#15152f", .02); if (i !== 1) for (let y = .05; y < (i ? 2.1 : .5); y += .25) M.caixa(x + .1, 2 - y, z1 + .11, 1.8, .21, .05, "#6d6bb8", .02); else { for (let k = 0; k < 4; k++) pacote(M, x + .2 + k % 2 * .8, .02 + (k > 1) * .62, z1 + .06, .72, .58, .5, K[k]); } for (const a of [-.04, 1.9]) M.caixa(x + a, 0, z1 + .1, .14, .7, .2, AMARELO, .03, .4); }
    letreiro(M, -4.8, 2.52, z1 + .1, 6.4); M.parte(-4, 0, z1 + .2, .98, () => caminhao(M, s));
    M.parte(-1.7, 0, 3.3, .72, () => empilhadeira(M)); for (let i = 0; i < 3; i++) M.parte(-6.8 + (i % 2) * .1, 0, -2.4 + i * 1.3, .75, () => carga(M, 0, 0, 0, i + 1, K)); for (const x of [-2.75, -.4, 1.95]) M.caixa(x, .004, z1 + .5, .08, .014, 3.6, AMARELO, .01, .6);
    M.caixa(2.3, 0, z1 - .4, 3.4, 4, 1.7, "#3b3980", .1); M.caixa(2.25, 4, z1 - .45, 3.5, .14, 1.8, "#56529c", .1); M.caixa(2.23, 4.02, z1 - .47, 3.54, .06, 1.84, c, .1, 1); janelas(M, md, 2.5, 2.95, z1 + 1.29, 4, .66, .78, .78, 1.05); for (let k = 0; k < 2; k++) M.caixa(5.69, 1.95 + k * 1.05, z1 - .1, .03, .75, 1.1, "#4b4d92", .02, .5);
    M.caixa(3.5, 0, z1 + 1.28, 1, 1.6, .08, c, .03, .85); M.caixa(3.57, 0, z1 + 1.33, .86, 1.52, .05, "#3f3f86", .02); M.caixa(3.2, 1.68, z1 + 1.28, 1.6, .08, .6, "#56529c", .03); for (const [x, z, t] of [[6.5, 2.6, 1.5], [6.6, -1.5, 1.7], [6.5, -4, 1.4], [-6.5, 2, 1.3]]) planta(M, x, z, t); M.caixa(2.4, 0, 3.7, 3.4, .24, .8, "#3a3a76", .2); M.caixa(2.5, .2, 3.8, 3.2, .14, .6, "#2f7a62", .2);
    H.eixo = [0, -1]; drone(H, 3.4, 6, -1, s, K[4]);
  },
  varejo(M, H, X, G, md) {
    const s = md.estilo, c = s.accent, K = LIMPEZA(c), base = mix("#e4e2fa", c, .1), z0 = -4.3, z1 = 1.3, W = 4.9;
    M.caixa(-W - .2, 0, z0 - .2, 2 * W + .4, .16, z1 - z0 + .4, "#56529c", .2); M.caixa(-W, .16, z0, 2 * W, 3, 2.5, base, .05); for (const a of [-W, W - .28]) M.caixa(a, .16, z1 - .28, .28, 3, .28, base, .04);
    X.caixa(-W + .08, .16, z0 + 2.5, 2 * W - .16, 3, z1 - z0 - 2.55, "#bfe6ff", .04); M.parte(-4.4, .16, z0 + 3, .72, () => gondola(M, 0, 0, 4.4, s, K)); M.parte(-4.4, .16, z1 - 1.35, .72, () => gondola(M, 0, 0, 4.4, s, K, 2)); M.parte(1.9, .16, z1 - 1.5, .72, () => { M.caixa(0, 0, 0, 3, 1, .9, mix("#4a4290", c, .2), .15); M.caixa(-.05, 1, -.05, 3.1, .08, 1, CLARO, .15); M.caixa(1.9, 1.08, .3, .6, .45, .06, "#15152f", .02); }); G.parte(3.1, .16, z1 - 1.75, .75, () => pessoaEmPe(G, 0, 0, c, 1, Math.PI)); for (let l = 0; l < 3; l++) { M.caixa(1.5, .5 + l * .75, z0 + 2.5, 3.1, .05, .3, BRANCO, .01); for (let k = 0; k < 8; k++) produto(M, 1.7 + k * .38, .55 + l * .75, z0 + 2.66, k + l, K); }
    M.caixa(-.9, .16, z1 - .06, 1.9, 2.35, .1, c, .04, .85); for (const a of [-.8, .07]) M.caixa(a, .2, z1 + .02, .83, 2.2, .05, "#5a5fb0", .03); for (const a of [-.1, .11]) M.caixa(a, .95, z1 + .08, .05, .7, .04, "#ffffff", .02, 1); M.caixa(-W - .1, 2.72, z1, 2 * W + .2, .1, 1, c, .06, .35);
    M.caixa(-W - .1, 3.16, z0 - .1, 2 * W + .2, .22, z1 - z0 + .3, "#56529c", .1); M.caixa(-W, 3.38, z0, 2 * W, 3, z1 - z0, base, .05); letreiro(M, -4.4, 3.5, z1 + .12, 5.6); janelas(M, md, -4.5, 4.75, z1 + .01, 7, .66, 1.05, .84, 1);
    M.caixa(1.65, 3.7, z1 - .01, 2.95, 2.3, .06, "#15152f", .03); M.caixa(1.73, 3.78, z1 + .02, 2.79, 2.14, .05, "#ffe9bd", .02, .7); for (const a of [2.66, 3.59]) M.caixa(a, 3.78, z1 + .06, .06, 2.14, .03, "#56529c", .01); M.caixa(2.1, 4.35, z1 + .06, 2.1, .1, .03, "#4a4290", .02); for (const a of [2.35, 3.1, 3.85]) { M.bola(a, 5.02, z1 + .08, .16, "#4a4290", 0, .18, 12); M.caixa(a - .2, 4.45, z1 + .06, .4, .42, .04, "#4a4290", .1); }
    for (const x of [-W - .02, W - .02]) for (let k = 0; k < 3; k++) M.caixa(x, 4.2, z0 + .7 + k * 1.6, .05, 1.2, .9, "#9fb6ff", .03, .5); M.caixa(-W - .15, 6.38, z0 - .15, 2 * W + .3, .2, z1 - z0 + .3, "#56529c", .1); M.caixa(-W - .18, 6.44, z0 - .18, 2 * W + .36, .07, z1 - z0 + .36, c, .12, 1);
    M.cone(2.6, 6.58, -1.5, .95, .85, .22, ESCURO, 0, 36); M.aro(2.6, 6.8, -1.5, .8, .035, c); X.cone(2.6, 6.82, -1.5, .4, .95, 1.7, c, .5, 32, false); H.eixo = [2.6, -1.5]; sacola(H, 2.6, 7.05, -1.5, 1.05, c); M.caixa(-3.6, 6.58, -3, 1.6, .7, 1.2, "#7a78c0", .08); M.caixa(-1.6, 6.58, -3, 1.2, .5, 1, "#7a78c0", .08);
    for (const [k, x] of [-4.4, -3.5, -2.6].entries()) vaso(M, x, 2.7, .75 + k % 2 * .2, K[k + 1]); M.caixa(-4.5, .42, 3.75, 2.2, .1, .6, "#a8703f", .04); for (const x of [-4.3, -2.65]) M.caixa(x, 0, 3.85, .12, .42, .4, METAL, .02); M.caixa(-.85, .001, z1 + .25, 1.8, .03, 4, "#5a56a0", .05); for (const x of [1.9, 4.3]) M.caixa(x, .004, 2.5, .08, .014, 2.9, "#ffffff", .01, .7); carro(M, 3.15, 4, mix(c, "#ffffff", .5));
    for (const [x, z, t] of [[-6.4, 1.6, 1.6], [-6.4, -3, 1.6], [6.4, -.8, 1.6], [6.4, -4, 1.5]]) planta(M, x, z, t);
  },
  consultorio(M, H, X, G, md) {
    const s = md.estilo, c = s.accent, z0 = -4, z1 = 1.6, W = 4.9, rosa = mix(c, "#ff9fc4", .5);
    M.caixa(-W - .2, 0, z0 - .2, 2 * W + .4, .16, z1 - z0 + .4, "#56529c", .3); M.y = .16; M.caixa(-W, 0, z0, 2 * W, 3, 2.7, BRANCO, .1); for (const l of [-W, W - .22]) M.caixa(l, 0, z1 - .22, .22, 3, .22, BRANCO, .04); M.caixa(.9, 0, z1 - .16, .14, 3, .14, BRANCO, .03);
    for (let k = 0; k < 2; k++) { M.caixa(-W - .02, .9, z0 + .4 + k * 1.1, .05, 1.5, .8, "#9fb6ff", .05, .5); M.caixa(W - .03, .9, z0 + .4 + k * 1.1, .05, 1.5, .8, "#9fb6ff", .05, .5); }
    X.caixa(-W + .05, 0, z0 + 2.7, 2 * W - .1, 3, z1 - z0 - 2.75, "#bfe6ff", .05); const f = z0 + 2.72; M.caixa(-W + .3, 2.6, f, 2 * W - .6, .06, .03, c, .01, 1);
    M.parte(-4.3, 0, z1 - 1.55, .72, () => { M.caixa(0, 0, 0, 3.6, 1.05, .8, mix("#5a4fa0", c, .4), .3); M.caixa(-.06, 1.05, -.05, 3.72, .09, .92, CLARO, .3); M.caixa(.2, .2, .81, 3.2, .05, .02, c, .01, 1); M.caixa(.5, 1.14, .3, .8, .5, .05, "#15152f", .02); }); G.y = .16; G.parte(-2.6, 0, z1 - 1.75, .75, () => pessoaEmPe(G, 0, -.1, rosa, 0, Math.PI)); M.parte(3, 0, z1 - 1.3, .72, () => cadeiraDente(M, 0, 0, c)); planta(M, -.05, z1 - .7, .7);
    M.caixa(-1, 0, z1 - .06, 1.7, 2.25, .1, c, .04, .85); for (const a of [-.93, -.1]) M.caixa(a, .02, z1 + .02, .76, 2.13, .05, "#5a5fb0", .03); for (const a of [-.24, -.05]) M.caixa(a, .8, z1 + .08, .05, .7, .04, "#ffffff", .02, 1);
    M.y = 0; M.caixa(-W - .35, 3.16, z0 - .3, 2 * W + .7, .3, z1 - z0 + 1.1, BRANCO, .25); M.caixa(-W - .38, 3.24, z0 - .33, 2 * W + .76, .08, z1 - z0 + 1.16, c, .27, 1); M.caixa(-1.5, 2.5, z1 + .1, 2.7, .1, .9, rosa, .1, .3);
    M.caixa(-4.6, 3.46, z0 + .3, 5.8, 1.55, 3.6, mix(BRANCO, "#b9b4ef", .4), .12); M.caixa(-4.7, 5.01, z0 + .2, 6, .14, 3.8, BRANCO, .15); M.caixa(-4.72, 5.04, z0 + .18, 6.04, .06, 3.84, c, .16, 1); janelas(M, md, -4.35, 3.85, z0 + 3.88, 7, .62, .8, .76, 1);
    letreiro(M, -4.3, 3.56, z1 + .55, 5.4); for (const a of [-4.1, .9]) M.caixa(a, 3.44, z1 + .42, .1, .5, .08, METAL, .02);
    M.caixa(5.9, 0, 3.6, .16, 2.9, .16, METAL, .03); M.caixa(5.4, 2.3, 3.6, 1.16, 1.16, .16, "#14142f", .1); for (const z of [3.575, 3.755]) { M.caixa(5.87, 2.46, z, .22, .84, .03, c, .03, 1); M.caixa(5.56, 2.77, z, .84, .22, .03, c, .03, 1); }
    M.cone(3.1, 3.46, -1.4, .95, .85, .25, ESCURO, 0, 36); M.aro(3.1, 3.71, -1.4, .8, .035, c); X.cone(3.1, 3.72, -1.4, .4, .95, 1.9, c, .5, 32, false); H.eixo = [3.1, -1.4]; dente(H, 3.1, 5.15, -1.4, .95, c);
    M.caixa(-1.15, .001, z1 + .3, 2, .03, 3.7, "#5a56a0", .05); for (const x of [2, 4.4]) M.caixa(x, .004, 2.7, .08, .014, 2.7, "#ffffff", .01, .7); carro(M, 3.25, 4.05, rosa);
    M.caixa(-5.6, 0, 3.7, 3.9, .28, 1.1, "#3a3a76", .3); M.caixa(-5.45, .2, 3.82, 3.6, .16, .86, "#2f7a62", .25); for (let k = 0; k < 6; k++) M.bola(-5.1 + k * .58, .48, 4.2 + k % 2 * .2, .19, k % 2 ? "#ff9fc4" : "#6cc79c", 0, .18, 10); for (const [x, z, t] of [[-6.4, 1.4, 1.6], [-6.4, -3, 1.6], [6.4, -.8, 1.7], [6.4, -4, 1.5]]) planta(M, x, z, t);
  },
  lanchonete(M, H, X, G, md) {
    const s = md.estilo, c = s.accent, tijolo = mix("#a35d48", c, .12), claro = mix(tijolo, "#ffffff", .16), madeira = "#a8703f", z0 = -4.2, z1 = 1.1, W = 4.8;
    M.caixa(-W - .2, 0, z0 - .2, 2 * W + .4, .16, z1 - z0 + .4, "#56529c", .2); M.y = .16; M.caixa(-W, 0, z0, 2 * W, 3.2, 2.6, tijolo, .05);
    for (let l = 0; l < 8; l++) for (let k = 0; k < 9; k++) { const x = -W + .15 + k * 1.05 + l % 2 * .5; if (x < W - .7) M.caixa(x, .15 + l * .37, z0 - .025, .6, .16, .03, claro, .01); for (const a of [-W - .025, W - .005]) if (k < 2) M.caixa(a, .15 + l * .37, z0 + .2 + k * 1.05 + l % 2 * .4, .03, .16, .6, claro, .01); }
    for (const a of [-W, W - .35]) M.caixa(a, 0, z1 - .35, .35, 3.2, .35, tijolo, .04); X.caixa(-W + .1, 0, z0 + 2.6, 2 * W - .2, 2.9, z1 - z0 - 2.65, "#ffe2b0", .03); M.caixa(-W, 2.85, z0, 2 * W, .35, z1 - z0, tijolo, .05);
    for (const x of [-4.2, -2.5]) M.parte(x, 0, z0 + 1.9, .7, () => forno(M, 0, 0)); M.caixa(-W + .4, 0, z1 - .75, 5.2, .6, .6, madeira, .05); for (let l = 0; l < 2; l++) for (let k = 0; k < 12; k++) pao(M, -4.2 + k * .42, .6 + l * .4, z1 - .4 - l * .2, k + l + (k >> 2)); M.caixa(-W + .4, .96, z1 - .74, 5.2, .04, .3, madeira, .01); G.y = .16; G.parte(-.7, 0, z0 + 3.6, .75, () => pessoaEmPe(G, 0, 0, c, 1, Math.PI)); M.caixa(3, 0, z0 + 2.75, 1.4, 1.9, .5, "#e6e8ff", .06); M.caixa(3.1, .2, z0 + 3.24, 1.2, 1.55, .03, "#9fdcff", .03, .7);
    M.caixa(1.4, 0, z1 - .08, 1.5, 2.25, .12, madeira, .04); M.caixa(1.52, .1, z1 + .02, 1.26, 2.05, .05, "#6a4a7c", .03); M.caixa(1.62, .7, z1 + .05, 1.06, 1.35, .03, "#ffe2b0", .03, .7); M.caixa(1.6, .3, z1 + .08, .05, .7, .05, c, .02, 1);
    for (let k = 0; k < 20; k++) { const x = -W - .1 + k * .49, k2 = k % 2 ? "#fff6e6" : c; M.quad([x, 2.32, z1 + 1.35], [x + .49, 2.32, z1 + 1.35], [x + .49, 2.88, z1], [x, 2.88, z1], [0, .92, .38], k2, .12); M.caixa(x, 2.12, z1 + 1.33, .49, .22, .04, k2, .02, .12); } M.y = 0;
    M.caixa(-W - .25, 3.36, z0 - .2, 2 * W + .5, .26, z1 - z0 + .5, "#56406a", .1); M.caixa(-W - .28, 3.42, z0 - .23, 2 * W + .56, .07, z1 - z0 + .56, c, .12, 1); letreiro(M, -4.4, 3.84, z1 + .1, 6.2); for (const a of [-4.1, 1.4]) M.caixa(a, 3.6, z1 - .02, .1, .5, .08, METAL, .02); for (let k = 0; k < 15; k++) M.bola(-4.45 + k * .45, 4.72, z1 + .1, .055, "#ffe2b0", 2, .055, 8);
    M.caixa(-3.9, 3.6, z0 + .6, .9, 1.5, .9, tijolo, .04); M.caixa(-4, 5.1, z0 + .5, 1.1, .16, 1.1, claro, .04); for (let k = 0; k < 4; k++) X.bola(-3.45 + k * .16, 5.6 + k * .4, z0 + 1.05, .24 + k * .07, "#ffffff", .4, .2 + k * .06, 12); M.cone(3.3, 3.6, -1.6, .95, .85, .25, ESCURO, 0, 36); M.aro(3.3, 3.85, -1.6, .8, .035, c); X.cone(3.3, 3.86, -1.6, .4, .95, 1.6, c, .5, 32, false); H.eixo = [3.3, -1.6]; xicara(H, 3.3, 4.35, -1.6, 1.05, c);
    for (const x of [-6, 6]) { M.cone(x, 0, 4.7, .18, .14, .08, METAL); M.cone(x, .08, 4.7, .05, .05, 2.9, METAL, 0, 8); } const q = md.situacoes.slice(0, 8), n = q.length + 1, cai = t => 2.95 - Math.sin(t * Math.PI) * .45; for (let i = 0; i < 24; i++) { const a = i / 24, b = (i + 1) / 24; M.quad([-6 + 12 * a, cai(a), 4.7], [-6 + 12 * b, cai(b), 4.7], [-6 + 12 * b, cai(b) + .03, 4.7], [-6 + 12 * a, cai(a) + .03, 4.7], [0, 0, 1], METAL); }
    q.forEach((st, i) => { const t = (i + 1) / n, x = -6 + 12 * t, y = cai(t), luz = luzDe(st, s); M.cone(x, y - .12, 4.7, .06, .04, .12, METAL, 0, 10); M.bola(x, y - .25, 4.7, .16, luz || "#6b6796", luz ? 2 : .25, .18, 14); });
    for (const [i, x] of [-4.6, -1.8, 4.7].entries()) { M.parte(x, 0, 3.6, .72, () => mesinha(M, 0, 0, s, 2, i)); M.cone(x, .7, 3.6, .03, .03, 1.2, METAL, 0, 8); for (let k = 0; k < 8; k++) { const a = k * TAU / 8, b = (k + 1) * TAU / 8, R = 1.02, k2 = k % 2 ? "#fff6e6" : c; M.quad([x + Math.cos(a) * R, 1.68, 3.6 + Math.sin(a) * R], [x + Math.cos(b) * R, 1.68, 3.6 + Math.sin(b) * R], [x, 2.08, 3.6], [x, 2.08, 3.6], norma([Math.cos((a + b) / 2) * .4, 1, Math.sin((a + b) / 2) * .4]), k2, .12); } }
    M.caixa(1.3, .001, z1 + .3, 1.7, .03, 4.2, "#5a56a0", .05); for (const [x, z, t] of [[-6.4, .6, 1.6], [-6.4, -3.6, 1.6], [6.4, -.4, 1.6], [6.4, -3.9, 1.6], [.6, 2, .9]]) planta(M, x, z, t);
  },
};
function casaModelo(M, H, X, G, md) { praca(M, md.cor); X.aro(CX, -.6, CZ, 9.2, .03, md.cor, .9, "y", 120); juntos([M, H, X, G], CX, 0, CZ, 1, () => FACHADA[md.casa](M, H, X, G, md)); H.eixo = [H.eixo[0] + CX, H.eixo[1] + CZ]; }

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
const LOTE = 18, resto = (a, n) => (a % n + n) % n, volta = (d, n) => resto(d + n / 2, n) - n / 2;
const menor = (c, n) => { if (n > 1024) return c; const m = document.createElement("canvas"); m.width = 1024; m.height = 512; m.getContext("2d").drawImage(c, 0, 0, 1024, 512); return m; };
function quadra(v) {
  const M = new Malha, F = new Malha, x0 = CX - LOTE / 2; reta(M, x0, -.9, CZ - 15, LOTE, .4, 32, "#1d1d44"); reta(M, x0, -.52, CZ + 6.2, LOTE, .12, 1.3, "#4a4790"); reta(M, x0, -.52, CZ + 12.7, LOTE, .12, 1.3, "#4a4790"); reta(M, x0, -.52, CZ + 7.5, LOTE, .03, 5.2, "#14142f"); reta(M, x0, -.52, CZ - 7.6, LOTE, .05, 1.4, "#2b2b5e");
  for (let i = 0; i < 6; i++) reta(M, x0 + .8 + i * 3, -.49, CZ + 10, 1.4, .012, .14, "#ffcf7d", .7); for (let i = 1; i < 12; i++) { reta(M, x0 + i * 1.5, -.4, CZ + 6.2, .03, .004, 1.3, "#37356f"); }
  for (let i = 0; i < 6; i++) reta(M, x0 - .75, -.488, CZ + 7.8 + i * .8, 1.5, .012, .45, "#cfd0f0", .25); for (const z of [6.7]) { const x = x0 + 1.2; M.cone(x, -.4, CZ + z, .2, .14, .25, ESCURO, 0, 12); M.cone(x, -.15, CZ + z, .06, .05, 3.6, METAL, 0, 8); M.caixa(x - .05, 3.4, CZ + z, .1, .08, 1.3, METAL, .03); M.caixa(x - .16, 3.3, CZ + z + .8, .32, .1, .7, "#ffe2b0", .05, 1); }
  for (const [x, z, t] of v ? [[x0 + .5, -4.4, 1.4], [x0 + .4, 2.6, .9]] : [[x0 + .4, -1, 1.1], [x0 + .6, 4, .8], [x0 + .5, -5, 1.5]]) { M.cone(x, -.5, CZ + z, .13 * t, .1 * t, 1.2 * t, "#7a5638", 0, 8); for (const [a, b, r] of [[0, 1.5, .6], [.3, 1.9, .5], [-.25, 2, .45]]) M.bola(x + a * t, (b - .3) * t, CZ + z + a * .4, r * t, b > 1.6 ? "#58b48e" : "#3d8f73", 0, r * t, 10); }
  const P = v ? [[0, 4.1, 6.4, 3.4], [4.4, 3.4, 4.4, 3], [8.1, 5, 8.2, 3.6], [13.4, 4.2, 5.4, 3.2]] : [[.2, 5, 5, 3.4], [5.5, 3.6, 7.6, 3.2], [9.4, 4, 4.6, 3], [13.7, 3.9, 7, 3.6]];
  for (const [i, [x, w, h, d]] of P.entries()) { const z = CZ - 9 - d, k = ["#2c2b62", "#262554", "#312d6c"][(i + v) % 3]; reta(F, x0 + x, -.5, z, w, h, d, k); reta(F, x0 + x - .08, h - .5, z - .08, w + .16, .14, d + .16, mix(k, "#8f86d8", .35)); for (let y = .5; y < h - 1.3; y += 1.15) for (let j = 0; j < Math.floor((w - .5) / .8); j++) { const on = (i * 5 + j * 3 + Math.round(y * 7) + v) % 5 < 2; reta(F, x0 + x + .4 + j * .8, y, z + d, .42, .6, .03, on ? "#ffd9a0" : "#4a4890", on ? .75 : .1); } }
  return { chao: M, fundo: F };
}
let falhou = false; const SOL = norma([.5, 1, .38]), jaAbriu = new Set;
function Palco() {
let gl = null, tela = null, pg, ps, fb, cena = null, rua = null; const U = {};
function programa(v, f) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getProgramInfoLog(p)); return p; }
function preparar() {
  pg = programa(VERT, FRAG); ps = programa(VERT, SOMBRA); for (const n of ["VP", "M", "LP", "T", "S", "cam", "sol", "cor", "alfa", "vida", "tempo", "torre"]) U[n] = gl.getUniformLocation(pg, n); U.sVP = gl.getUniformLocation(ps, "VP"); U.sM = gl.getUniformLocation(ps, "M");
  fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
}
function iniciar() {
  if (gl || falhou) return !!gl;
  tela = document.createElement("canvas"); tela.className = "c3d"; tela.setAttribute("aria-hidden", "true");
  try { gl = tela.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true }); if (gl) preparar(); } catch (x) { console.warn("Sala em 3D indisponível:", x.message); gl = null; }
  if (!gl) { falhou = true; return false; }
  tela.addEventListener("webglcontextlost", ev => { ev.preventDefault(); cena = rua = null; });
  tela.addEventListener("webglcontextrestored", () => { preparar(); const a = atual; if (a) { cena = rua = null; carregar(a.modelo); pedir(); } });
  return true;
}
function enviar(m) { const vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.v), gl.STATIC_DRAW); [[3, 0], [3, 12], [4, 24], [2, 40]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, o); }); return { vao, b, n: m.v.length / 12 }; }
const desenha = (m, u, matriz = PARADO) => { if (!m.n) return; gl.uniformMatrix4fv(u, false, matriz); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.n); };
function novoMapa(n) {
  const m = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, m); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, n, n);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindTexture(gl.TEXTURE_2D, null); return m;
}
const solta = m => { gl.deleteBuffer(m.b); gl.deleteVertexArray(m.vao); };
function carregar(md) {
  if (md.rua) { carregarRua(md); return; }
  if (cena) for (const m of [cena.M, cena.H, cena.X, cena.G, ...cena.P]) solta(m);
  cena = construir(md, cena, 2048);
}
function construir(md, velha, n) {
  const s = md.estilo, M = new Malha, H = new Malha, X = new Malha, G = new Malha, r = md.predio ? 7.5 + md.alto * .5 : 10.5, meio = md.predio ? md.alto / 2 : 0, P = [0, 0, 0, 0].map(() => new Malha); if (md.monta) { H.eixo = [CX, CZ]; md.monta({ M, H, X, G, P }); } else if (md.casa) casaModelo(M, H, X, G, md); else if (md.predio) predioModelo(M, H, X, G, md); else { piso(M, s); orbita(X, s.accent); }
  const LP = mul(caixaOrto(r, 1, 80), olhar([CX + SOL[0] * 32, meio + SOL[1] * 32, CZ + SOL[2] * 32], [CX, meio, CZ]));
  if (md.monta || md.predio); else if (md.lista) recepcaoModelo(M, H, X, G, s); else if (CASA[md.decoracao]) { const k = CASA[md.decoracao].k; juntos([M, H, X, G], 0, 0, 0, k, () => { INTERIOR[md.decoracao](M, H, X, G, s); md.mesas.forEach((d, i) => { if (!d.mesa) return posto(M, G, d, s, md.situacoes[i], md.aberta, i); M.y = G.y = d.y || 0; mesa(M, G, { x: d.x, y: d.z }, s, md.situacoes[i], md.aberta, i); M.y = G.y = 0; }); }); H.eixo = H.eixo.map(v => v * k); }
  else { TIPOS[md.decoracao](M, H, X, s); md.mesas.forEach((d, i) => mesa(M, G, d, s, md.situacoes[i], md.aberta, i)); planta(M, 3.6, .75, 1.1); planta(M, 13.4, .95, 1.1); if (md.decoracao !== "estoque") planta(M, 13.3, 8.6, 1.1); }
  const tex = velha?.tex || gl.createTexture(), mapa = velha?.mapa || novoMapa(n), malhas = { M: enviar(M), H: enviar(H), X: enviar(X), G: enviar(G), P: md.monta ? (md.predio ? [] : P.map(enviar)) : md.predio ? [] : (CASA[md.decoracao] ? paredesCasa(md.decoracao, s) : paredes(s, !md.lista)).map(enviar), eixo: H.eixo, LP, tex, mapa };
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, menor(md.pinta ? folha(md.pinta) : telas(md), n)); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const af = gl.getExtension("EXT_texture_filter_anisotropic"); if (af) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, mapa, 0); gl.viewport(0, 0, n, n); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(ps); gl.uniformMatrix4fv(U.sVP, false, LP); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); desenha(malhas.M, U.sM); desenha(malhas.G, U.sM); gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return malhas;
}

let pos = 0, andada = null;
function carregarRua(md) {
  if (!rua) {
    rua = { lotes: md.rua.map(() => null), vazio: novoMapa(4), tex: gl.createTexture(), LP: PARADO };
    gl.bindTexture(gl.TEXTURE_2D, rua.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255])); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, rua.vazio, 0); gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const T = [0, 1].map(quadra); rua.chao = T.map(t => enviar(t.chao)); rua.fundo = T.map(t => enviar(t.fundo)); rua.carros = ["#ff9fd6", "#ffcf7d"].map((c, i) => { const m = new Malha; m.virado(i ? -Math.PI / 2 : Math.PI / 2, 0, 0, () => carro(m, 0, 0, c)); return enviar(m); });
  }
  proximoLote(md);
}
function proximoLote(md) {
  const n = md.rua.length, alvoPos = andada ? andada.ate : pos, falta = rua.lotes.map((l, i) => l ? null : i).filter(i => i !== null).sort((a, b) => Math.abs(volta(a - alvoPos, n)) - Math.abs(volta(b - alvoPos, n))); if (!falta.length) return;
  rua.lotes[falta[0]] = construir(md.rua[falta[0]].md, null, 1024); pedir(); const r = rua; if (falta.length > 1) setTimeout(() => { if (rua === r && !gl.isContextLost()) proximoLote(md); }, 60);
}
function passoRua(t) { if (!andada) return; if (!andada.t) andada.t = t; const k = andada.dura ? limita((t - andada.t) / andada.dura, 0, 1) : 1, s = k * k * (3 - 2 * k); pos = andada.de + (andada.ate - andada.de) * s; if (k === 1) { pos = resto(andada.ate, atual.modelo.rua.length); andada = null; } }
function ir(i, lado = 0) {
  const n = atual.modelo.rua.length, daqui = andada ? andada.ate : pos; let d = volta(i - daqui, n); if (lado && Math.sign(d) !== Math.sign(lado) && Math.abs(d) > .01) d += lado * n;
  parar(); sozinho = false; zoom = 1; alvo = perto(); andada = { de: pos, ate: daqui + d, t: 0, dura: calmo() ? 0 : 1100 + 260 * Math.min(4, Math.max(0, Math.abs(d) - 1)) }; pedir();
}
const aqui = () => Math.round(resto(andada ? andada.ate : pos, atual.modelo.rua.length)) % atual.modelo.rua.length;
function pintarRua(tempo, W, Hh, asp) {
  const md = atual.modelo, n = md.rua.length, t = .24, i0 = Math.floor(pos), f = pos - i0, alto = k => md.rua[resto(k, n)].md.alto, A = alto(i0) * (1 - f) + alto(i0 + 1) * f, largura = atual.caixa.clientWidth < 560 ? 8.6 : 10.5;
  const dist = (Math.max(largura / (t * asp), ((A / 2 + 1.1) * Math.cos(pitch) + 8.6 * Math.sin(pitch)) / t) + 3) / zoom, foco = [CX, A / 2 - 1.1 - Math.max(0, A - 8) * .16, CZ], cp = Math.cos(pitch), dir = [Math.sin(yaw) * cp, Math.sin(pitch), Math.cos(yaw) * cp], cam = foco.map((v, i) => v + dir[i] * dist), VP = mul(lente(t, asp, 2, 190), olhar(cam, foco)), a = calmo() ? .6 : tempo, c = Math.cos(yaw);
  gl.viewport(0, 0, W, Hh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(pg); gl.enable(gl.DEPTH_TEST);
  const leva = (x, z = 0, y = 0) => { const T = new Float32Array(PARADO); T[12] = x; T[13] = y; T[14] = z; return [mul(VP, T), [cam[0] - x, cam[1] - y, cam[2] - z]]; }, ve = [], lados = Math.min(Math.floor(n / 2), Math.ceil(dist * t * asp / LOTE + .6));
  for (let k = Math.round(pos) - lados; k <= Math.round(pos) + lados; k++) ve.push([k, (k - pos) * LOTE]); ve.sort((p, q) => Math.abs(p[1]) - Math.abs(q[1]));
  const vizinho = limita((Math.abs(c) - .5) / .25, 0, 1), atras = limita((c - .05) / .35, 0, 1); atual.telas = []; /* de lado, os vizinhos tapariam a maquete; de trás, os prédios do fundo */
  for (const [k, x] of ve) {
    const i = resto(k, n), l = rua.lotes[i], perto = limita(1 - Math.abs(x) / LOTE, 0, 1), [v, olho] = leva(x), q = p => { const w = v[3] * p[0] + v[7] * p[1] + v[11] * p[2] + v[15]; return (v[0] * p[0] + v[4] * p[1] + v[8] * p[2] + v[12]) / w * 50 + 50; }; atual.telas.push([i, q([CX, 1, CZ])]);
    const base = { LP: l?.LP || rua.LP, tex: rua.tex, mapa: l?.mapa || rua.vazio };
    luzes(base, v, olho, "#6a5ad0", 1, a, 1); gl.uniform1f(U.alfa, 1); desenha(rua.chao[i % 2], U.M); if (atras) { gl.uniform1f(U.alfa, atras); desenha(rua.fundo[i % 2], U.M); }
    const alfa = Math.max(perto, vizinho); if (l && alfa) pintarCena(l, md.rua[i].md, v, olho, .5 + .5 * perto, a, alfa, null);
  }
  for (const [i, m] of rua.carros.entries()) { const L = LOTE * 5, x = resto((i ? -2.1 : 2.7) * a + i * 31 - pos * LOTE, L) - L / 2 + CX, [v, olho] = leva(x, CZ + (i ? 11.3 : 8.9), -.49); luzes({ LP: rua.LP, tex: rua.tex, mapa: rua.vazio }, v, olho, "#6a5ad0", 1, a, 0); gl.uniform1f(U.alfa, 1); desenha(m, U.M); }
  gl.bindTexture(gl.TEXTURE_2D, null); gl.bindVertexArray(null);
}



let atual = null, yaw = PADRAO.yaw, pitch = PADRAO.pitch, zoom = 1, abertura = 0, sozinho = false, impulso = 0, arrasto = null, visivel = true, quadroId = 0, ultimo = 0, medida = null, alvo = null;
const padrao = () => atual?.modelo.olhar || (atual?.modelo.casa ? RUA : atual?.modelo.predio ? FRENTE : CASA[atual?.modelo.decoracao]?.vista || PADRAO), sobeAte = () => atual?.modelo.predio ? .9 : 1.25, desceAte = () => atual?.modelo.predio ? .06 : .2;
const pedir = () => { if (!quadroId && atual) quadroId = requestAnimationFrame(passo); };
const mexendo = () => !!(andada || abertura || sozinho || arrasto?.on || alvo || Math.abs(impulso) > .0004);
function parar() { abertura = 0; impulso = 0; alvo = null; if (atual) atual.caixa.classList.remove("girando"); }
function passo(t) {
  quadroId = 0; if (!atual || !tela.isConnected || !(cena || rua)) return;
  const livre = !calmo(), rapido = mexendo(); if (!rapido && ultimo && t - ultimo < 32 && livre) return pedir();
  const dt = Math.min(60, t - (ultimo || t)); ultimo = t;
  if (abertura) { if (abertura === 1) abertura = t; const k = limita((t - abertura) / 3400, 0, 1); yaw = padrao().yaw - TAU * (1 - k) ** 3; if (k === 1) parar(); }
  else if (alvo) { const f = calmo() ? 1 : 1 - .988 ** dt; yaw += (alvo.yaw - yaw) * f; pitch += (alvo.pitch - pitch) * f; if (Math.abs(alvo.yaw - yaw) + Math.abs(alvo.pitch - pitch) < .002) { yaw = alvo.yaw; pitch = alvo.pitch; alvo = null; } }
  else if (sozinho && !arrasto) yaw += dt * .00032;
  else if (!arrasto?.on && impulso) { yaw += impulso * dt; impulso *= .994 ** dt; if (Math.abs(impulso) < .0004) impulso = 0; }
  passoRua(t); pintar(t / 1000); if (visivel && (livre || mexendo())) pedir();
}
function luzes(l, VP, cam, cor, vida, a, torre) {
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, l.tex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, l.mapa); gl.uniform1i(U.T, 0); gl.uniform1i(U.S, 1);
  gl.uniformMatrix4fv(U.VP, false, VP); gl.uniformMatrix4fv(U.LP, false, l.LP); gl.uniform3fv(U.cam, cam); gl.uniform3fv(U.sol, SOL); gl.uniform3fv(U.cor, rgb(cor)); gl.uniform1f(U.vida, vida); gl.uniform1f(U.tempo, a); gl.uniform1f(U.torre, torre);
}
function pintarCena(l, md, VP, cam, vida, a, alfa, forca) {
  luzes(l, VP, cam, md.cor, vida, a, md.predio ? 1 : 0); gl.uniform1f(U.alfa, alfa); desenha(l.M, U.M);
  l.P.forEach((p, i) => { if (forca[i]) { gl.uniform1f(U.alfa, forca[i]); desenha(p, U.M); } });
  gl.uniform1f(U.alfa, alfa); desenha(l.G, U.M, gira(0, 0, 0, Math.sin(a * 2.2) * .02)); if (md.aberta !== false) desenha(l.H, U.M, gira(a * .45, ...l.eixo, Math.sin(a * 1.3) * .05));
  gl.depthMask(false); gl.uniform1f(U.alfa, (md.predio ? .075 : .2) * alfa); if (md.aberta !== false) desenha(l.X, U.M); gl.depthMask(true);
}
function pintar(tempo) {
  const { caixa, modelo: md } = atual, w = tela.clientWidth, h = tela.clientHeight; if (!w || !h) return;
  const dpr = Math.min(md.rua ? 1.75 : 2, devicePixelRatio || 1), W = Math.round(w * dpr), Hh = Math.round(h * dpr); if (tela.width !== W || tela.height !== Hh) { tela.width = W; tela.height = Hh; }
  if (md.rua) return pintarRua(tempo, W, Hh, w / h);
  const t = .24, asp = w / h, sobra = md.sobra || 0, cheio = md.predio ? Math.max(9.4 / (t * asp), ((md.alto / 2 + .6) * Math.cos(pitch) + 8 * Math.sin(pitch)) / t) + 4 : Math.max(8.7 / (t * asp), ((CASA[md.decoracao]?.vista ? 9 : 7.9) * Math.sin(pitch) + (2.1 + sobra * .6) * Math.cos(pitch)) / t) + 3, dist = cheio / zoom, foco = [CX, md.predio ? md.alto / 2 - .5 : .75 + sobra * .3, CZ], cp = Math.cos(pitch), dir = [Math.sin(yaw) * cp, Math.sin(pitch), Math.cos(yaw) * cp], cam = foco.map((v, i) => v + dir[i] * dist), VP = mul(lente(t, asp, 2, 140), olhar(cam, foco)), a = calmo() ? .6 : tempo;
  gl.viewport(0, 0, W, Hh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(pg);
  const s = Math.sin(yaw), c = Math.cos(yaw); pintarCena(cena, md, VP, cam, md.aberta === false ? 0 : 1, a, 1, [c, -c, s, -s].map(v => limita((v + .02) / .16, 0, 1))); /* a parede de trás aparece, a da frente some */
  gl.bindTexture(gl.TEXTURE_2D, null); gl.bindVertexArray(null);
  const proj = (x, y, z) => { const q = VP[3] * x + VP[7] * y + VP[11] * z + VP[15]; return [(VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / q * 50 + 50, 50 - (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / q * 50, q]; };
  if (md.casa) for (const b of atual.andares) { const q = [-1, 1].flatMap(k => [[-4.6, 0], [2, 0], [-4.6, 1], [2, 1]].map(([l, a]) => proj(CX + k * 5.4, a * (md.alto - 1.6), CZ + l))), X = q.map(p => p[0]), Y = q.map(p => p[1]), x = Math.min(...X), y = Math.min(...Y); b.style.left = x + "%"; b.style.top = y + "%"; b.style.width = Math.max(...X) - x + "%"; b.style.height = Math.max(...Y) - y + "%"; }
  else atual.andares.forEach((b, i) => { /* cada botão cobre a frente do seu andar, qualquer que seja o lado */
    const n = md.empresas.length, f = i < n ? n - 1 - i : -1, y0 = piso3d(f), y1 = piso3d(f + 1), q = [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([k, l]) => proj(CX + k * (MX + .2), (y0 + y1) / 2, CZ + l * (MZ + .2))), xs = q.map(p => p[0]), v = Math.min(MX / Math.max(.01, Math.abs(s)), MZ / Math.max(.01, Math.abs(c))), X = CX + s * v, Z = CZ + c * v, a = proj(X, y1, Z)[1], z = proj(X, y0, Z)[1], x0 = Math.min(...xs);
    b.style.left = x0 + "%"; b.style.width = Math.max(...xs) - x0 + "%"; b.style.top = a + "%"; b.style.height = z - a + "%"; });
  atual.botoes.forEach((b, i) => { const d = md.mesas[i]; if (!d) return; const p = proj(...(d.p || [d.x + 1.12, 1.35, d.y + .5])); b.style.left = p[0] + "%"; b.style.top = p[1] + "%"; b.style.zIndex = 200 - Math.round(p[2] * 2); });
  atual.fixos.forEach((b, i) => { const [x1, x2, y1, y2] = (md.fixos || [[5, 9, .95, 2.95], [10.25, 13.3, .1, 3.05]])[i], v = [proj(x1, y1, .1), proj(x2, y1, .1), proj(x2, y2, .1), proj(x1, y2, .1)], X = v.map(p => p[0]), Y = v.map(p => p[1]), x = Math.min(...X), y = Math.min(...Y); b.style.visibility = c > .25 ? "visible" : "hidden"; b.style.left = (x + Math.max(...X)) / 2 + "%"; b.style.top = (y + Math.max(...Y)) / 2 + "%"; b.style.width = Math.max(...X) - x + "%"; b.style.height = Math.max(...Y) - y + "%"; b.style.zIndex = 0; });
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
function pintaGiro() { const b = atual?.giro.querySelector("[data-giro=auto]"); if (b) { b.textContent = sozinho ? "Parar" : (atual.modelo.predio && !atual.modelo.casa && !atual.modelo.monta ? "Girar sozinho" : "Girar sozinha"); b.setAttribute("aria-pressed", String(sozinho)); } }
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
  caixa.addEventListener("click", ev => { if (!atual?.modelo.rua || atual.caixa !== caixa || ev.target.closest("button")) return; const r = caixa.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 100, i = [...atual.telas ?? []].sort((a, b) => Math.abs(a[1] - x) - Math.abs(b[1] - x))[0]?.[0] ?? aqui(); caixa.dispatchEvent(new CustomEvent("lote", { detail: { i, frente: i === aqui() && !andada } })); });
  caixa.addEventListener("keydown", ev => { if (ev.target !== caixa) return; if (atual.modelo.rua && ["Enter", " "].includes(ev.key)) { ev.preventDefault(); return void caixa.dispatchEvent(new CustomEvent("lote", { detail: { i: aqui(), frente: true } })); }
    if (atual.modelo.rua && ["ArrowLeft", "ArrowRight"].includes(ev.key)) { ev.preventDefault(); return void caixa.dispatchEvent(new CustomEvent("lote", { detail: { i: resto(aqui() + (ev.key === "ArrowLeft" ? -1 : 1), atual.modelo.rua.length), frente: false } })); }
    const q = { ArrowLeft: "esq", ArrowRight: "dir", ArrowUp: "cima", ArrowDown: "baixo", "+": "mais", "=": "mais", "-": "menos", Home: "centro" }[ev.key]; if (q) { ev.preventDefault(); comando(q); } });
}
let medidor = null, olheiro = null;
function montar(caixa, modelo, chave) {
  if (!iniciar() || gl.isContextLost()) return false;
  const nova = atual?.chave !== chave; caixa.removeAttribute("aria-hidden"); if (modelo.predio && !modelo.rua) caixa.style.aspectRatio = limita(9.4 / (modelo.alto / 2 + 2.2), .6, modelo.casa || modelo.monta ? 1.35 : .92); caixa.classList.add("g3d"); caixa.querySelector("canvas:not(.c3d)")?.remove(); caixa.prepend(tela);
  if (atual?.caixa !== caixa) { caixa.tabIndex = 0; caixa.setAttribute("role", "group"); ligar(caixa); arrasto = null; }
  caixa.setAttribute("aria-label", `${modelo.titulo || modelo.casa ? modelo.titulo || "Fachada" : modelo.predio ? "Prédio" : modelo.lista ? "Recepção" : "Sala"} em 3D. ${modelo.rua ? "Use as setas do teclado para andar pela rua e Enter para entrar. Arraste para girar." : "Arraste para girar em 360 graus ou use as setas do teclado."}`);
  let giro = caixa.nextElementSibling; if (!giro?.classList.contains("giro")) { giro = document.createElement("div"); giro.className = "giro"; giro.setAttribute("role", "group"); giro.setAttribute("aria-label", modelo.monta ? "Girar a maquete" : modelo.casa ? "Girar a fachada" : modelo.predio ? "Girar o prédio" : "Girar a sala"); giro.innerHTML = [["esq", "↺", "Girar para a esquerda"], ["dir", "↻", "Girar para a direita"], ["auto", "Girar sozinha"], ["centro", "Centralizar"], ["menos", "−", "Afastar"], ["mais", "+", "Aproximar"]].filter(([q]) => !modelo.rua || q === "esq" || q === "dir" || q === "centro").map(([q, t, n]) => `<button type="button" data-giro="${q}"${n ? ` aria-label="${n}" title="${n}"` : ""}>${t}</button>`).join(""); caixa.after(giro); giro.addEventListener("click", ev => { const b = ev.target.closest("[data-giro]"); if (b) comando(b.dataset.giro, b); }); }
  caixa.querySelector(".fechada")?.remove(); if (modelo.aberta === false) caixa.insertAdjacentHTML("beforeend", `<b class="fechada">${modelo.casa || CASA[modelo.decoracao] ? "Fechado" : "Escritório fechado"}</b>`);
  atual = { caixa, giro, modelo, chave, andares: modelo.predio ? [...caixa.querySelectorAll(".andar")] : [], botoes: [...caixa.querySelectorAll(".mesa:not(.larga)")], fixos: [...caixa.querySelectorAll(".mesa.larga")] };
  carregar(modelo);
  if (nova) { parar(); sozinho = false; zoom = 1; yaw = padrao().yaw; pitch = padrao().pitch; if (!calmo() && !modelo.semAbertura && !(modelo.predio && jaAbriu.has(chave))) { jaAbriu.add(chave); abertura = 1; caixa.classList.add("girando"); } } else if (abertura) caixa.classList.add("girando");
  pintaGiro(); medidor ||= new ResizeObserver(() => { if (tela.isConnected) { pintar(performance.now() / 1000); pedir(); } }); medidor.disconnect(); medidor.observe(caixa);
  olheiro ||= new IntersectionObserver(l => { visivel = l.at(-1).isIntersecting; if (visivel) { if (abertura > 1) abertura = 1; pedir(); } }); olheiro.disconnect(); olheiro.observe(caixa);
  pintar(performance.now() / 1000); pedir(); return true;
}
return { montar, ir, livre: caixa => !tela?.isConnected || atual?.caixa === caixa };
}
const palcos = [], montar = (caixa, modelo, chave) => { let p = palcos.find(x => x.livre(caixa)); if (!p) palcos.push(p = Palco()); return p.montar(caixa, modelo, chave) && p; };
const modeloCasa = (m, situacoes) => ({ nome: m.placa || m.nome, cor: m.cor, decoracao: "predio", predio: true, casa: m.decoracao, aberta: m.aberta, alto: CASA[m.decoracao].alto, mesas: [], quadro: [], situacoes, estilo: D.estilo(m) });
const modeloPredio = (e, situacoes) => { const m = { nome: e.predio.nome, cor: e.predio.cor, decoracao: "consultoria" }; return { ...m, decoracao: "predio", predio: true, alto: piso3d(e.empresas.length) + 3.2, mesas: [], quadro: [], estilo: D.estilo(m), empresas: e.empresas.map(x => ({ ...x, estilo: D.estilo(x), situacoes: situacoes[x.id] })) }; };
globalThis.Sala3D = {
  montar, CX, CZ, mix, pecas: { praca, reta, planta, cadeira, pessoa, pessoaEmPe, sofa, pacote, palete, carga, estante, esteira, empilhadeira, caminhao, carro, forno, cadeiraDente, gondola, mesa },
  predio: (caixa, e, situacoes) => !!montar(caixa, modeloPredio(e, situacoes), "predio"),
  casa: (caixa, m, situacoes) => !!montar(caixa, modeloCasa(m, situacoes), "casa/" + m.id),
  modeloCasa, modeloPredio,
  rua: (caixa, lotes) => montar(caixa, { titulo: "Rua de maquetes", nome: "Rua", cor: "#6a5ad0", decoracao: "maquete", predio: true, monta: 1, semAbertura: true, rua: lotes, alto: 7, olhar: { yaw: .36, pitch: .19 }, mesas: [], quadro: [], situacoes: [], empresas: [] }, "rua") || null,
  sala: (caixa, m, situacoes, quadro, mais) => { const c = CASA[m.decoracao], area = ([x, y, z], w, h) => [x, x + w * z, y + .05, y + h * z].map(v => v * c.k); return !!montar(caixa, { nome: m.nome, placa: m.placa, cor: m.cor, decoracao: m.decoracao, aberta: m.aberta, mesas: c ? estacoes(m) : D.mesas(m), situacoes, quadro, estilo: D.estilo(m), ...(c && { sobra: Math.max(0, c.alt * c.k - ALT), fixos: [area(c.quadro, 4.2, 2.2), area(c.arquivo, 3.05, 3.05)] }), ...mais }, "sala/" + m.id); },
  recepcao: (caixa, e) => { const m = { nome: e.predio.nome, cor: e.predio.cor, decoracao: "consultoria" }; return !!montar(caixa, { ...m, decoracao: "recepcao", mesas: [], lista: e.empresas.slice().reverse(), estilo: D.estilo(m) }, "recepcao"); },
};
}
