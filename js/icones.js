// Ícones desenhados à mão no canvas (nada de texto: ele ainda não precisa ler).
const cam = {
  c: (x, a, b, r, cor) => { x.fillStyle = cor; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); },
  r: (x, a, b, w, h, r, cor) => { x.fillStyle = cor; caixa(x, a, b, w, h, r); x.fill(); },
  p: (x, pts, cor) => { x.fillStyle = cor; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); },
  l: (x, pts, cor, w) => { x.strokeStyle = cor; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); },
  e: (x, a, b, rx, ry, cor) => { x.fillStyle = cor; x.beginPath(); x.ellipse(a, b, rx, ry, 0, 0, 7); x.fill(); }
};
export function caixa(x, a, b, w, h, r) { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
export function pontas(n, R, r, ox = 0, oy = 0, g = -Math.PI / 2) { return Array.from({ length: n * 2 }, (_, i) => { const a = g + i * Math.PI / n, k = i % 2 ? r : R; return [ox + Math.cos(a) * k, oy + Math.sin(a) * k]; }); }
const { c, r, p, l, e } = cam;
// cada ícone cabe em -50..50
const I = {
  davi: x => { r(x, -36, -26, 72, 62, 18, '#dba883'); p(x, [[-38, -4], [-40, -26], [-30, -40], [-20, -32], [-12, -48], [0, -34], [12, -48], [20, -32], [30, -40], [40, -26], [38, -4], [26, -16], [-26, -16]], '#1f1512'); c(x, -14, 6, 5, '#22160f'); c(x, 14, 6, 5, '#22160f'); l(x, [[-11, 20], [0, 26], [11, 20]], '#8a3b2e', 5); },
  heloisa: x => { r(x, -40, -38, 80, 76, 20, '#1f1512'); r(x, 26, 8, 15, 38, 7, '#1f1512'); r(x, -30, -20, 60, 56, 16, '#b97f58'); p(x, [[-32, -6], [-30, -28], [0, -36], [30, -28], [32, -6], [6, -18]], '#1f1512'); [[-22, '#ff9fd0'], [-7, '#c9a6ff'], [8, '#ff9fd0'], [23, '#c9a6ff']].forEach(([a, k]) => c(x, a, -31 - (Math.abs(a) < 10 ? 3 : 0), 7.5, k)); c(x, -13, 8, 5, '#22160f'); c(x, 13, 8, 5, '#22160f'); l(x, [[-10, 21], [0, 27], [10, 21]], '#8a3b2e', 5); r(x, 25, 38, 17, 6, 3, '#ff5a36'); },
  dois: x => { x.save(); x.translate(-19, 6); x.scale(.56, .56); I.davi(x); x.restore(); x.save(); x.translate(20, 4); x.scale(.56, .56); I.heloisa(x); x.restore(); },
  mic: x => { r(x, -14, -42, 28, 50, 14, '#31408f'); l(x, [[-25, -6], [-20, 14], [0, 22], [20, 14], [25, -6]], '#31408f', 7); l(x, [[0, 22], [0, 38]], '#31408f', 7); l(x, [[-15, 39], [15, 39]], '#31408f', 7); },
  micNao: x => { I.mic(x); l(x, [[-32, -36], [32, 36]], '#fff', 15); l(x, [[-32, -36], [32, 36]], '#ff4f5e', 8); },
  pulo: x => { p(x, [[0, -42], [34, -4], [14, -4], [14, 12], [-14, 12], [-14, -4], [-34, -4]], '#fff'); r(x, -26, 24, 52, 14, 7, '#fff'); },
  casa: x => { r(x, -28, -8, 56, 44, 6, '#fff4dc'); p(x, [[0, -44], [44, -4], [-44, -4]], '#ff6b57'); r(x, -9, 10, 18, 26, 5, '#8a5a3c'); },
  estrela: x => { p(x, pontas(5, 44, 20, 0, 3), '#ffc61a'); p(x, pontas(5, 26, 12, 0, 1), '#ffe783'); },
  estrelaVazia: x => { p(x, pontas(5, 44, 20, 0, 3), 'rgba(20,40,80,.28)'); },
  ovo: x => { e(x, 0, 4, 35, 44, '#f08fc4'); e(x, 0, 4, 30, 39, '#fff'); [[-12, -10, '#ff7fb0'], [12, 2, '#5ac8fa'], [-8, 18, '#ffd23f'], [10, -20, '#7ad36b']].forEach(a => c(x, a[0], a[1], 7, a[2])); },
  nuvem: x => { r(x, -44, 14, 34, 14, 7, '#ff8a3c'); r(x, 8, -8, 34, 14, 7, '#7ad36b'); l(x, [[-30, 4], [-16, -30], [8, -36], [22, -20]], '#fff', 7); p(x, [[30, -12], [12, -20], [30, -32]], '#fff'); },
  carro: x => { r(x, -42, -8, 84, 28, 12, '#ff4f5e'); r(x, -20, -30, 42, 30, 12, '#ff4f5e'); r(x, -12, -22, 26, 16, 6, '#d8f3ff'); c(x, -24, 22, 12, '#273043'); c(x, 24, 22, 12, '#273043'); c(x, -24, 22, 5, '#ffe066'); c(x, 24, 22, 5, '#ffe066'); },
  picareta: x => { l(x, [[-26, 34], [14, -14]], '#a8683a', 10); x.strokeStyle = '#7fe0ff'; x.lineWidth = 13; x.lineCap = 'round'; x.beginPath(); x.arc(-8, 6, 40, -1.45, -.05); x.stroke(); },
  gema: x => { p(x, [[-24, -26], [24, -26], [40, -6], [0, 38], [-40, -6]], '#35d0ff'); p(x, [[-24, -26], [0, -6], [24, -26]], '#c9f5ff'); p(x, [[-14, -6], [14, -6], [0, 38]], '#8be8ff'); },
  bloco: x => { p(x, [[0, -40], [36, -20], [0, 0], [-36, -20]], '#ffe066'); p(x, [[-36, -20], [0, 0], [0, 42], [-36, 20]], '#ff9f1c'); p(x, [[36, -20], [0, 0], [0, 42], [36, 20]], '#f27a1a'); },
  esconde: x => { c(x, 0, 0, 38, '#dba883'); p(x, [[-38, -6], [-34, -28], [0, -42], [34, -28], [38, -6], [20, -20], [-20, -20]], '#1f1512'); r(x, -34, -10, 30, 24, 10, '#f2c7a4'); r(x, 4, -10, 30, 24, 10, '#f2c7a4'); l(x, [[-12, 24], [0, 29], [12, 24]], '#8a3b2e', 5); },
  bolo: x => { r(x, -38, 6, 76, 32, 8, '#ff9ec4'); r(x, -28, -16, 56, 26, 8, '#fff2f7'); r(x, -4, -36, 8, 22, 3, '#5ac8fa'); e(x, 0, -42, 5, 8, '#ffb52b'); [-26, 0, 26].forEach(a => c(x, a, 10, 7, '#fff')); },
  cama: x => { r(x, -42, -20, 8, 52, 4, '#a8683a'); r(x, -38, 4, 78, 18, 6, '#5ac8fa'); r(x, -34, -8, 24, 14, 6, '#fff'); r(x, 34, 4, 8, 28, 4, '#a8683a'); },
  roupa: x => { p(x, [[-16, -32], [16, -32], [42, -14], [30, 6], [20, 0], [20, 36], [-20, 36], [-20, 0], [-30, 6], [-42, -14]], '#2b57c8'); r(x, -20, -6, 40, 9, 1, '#fff'); r(x, -20, 14, 40, 9, 1, '#58c7dc'); },
  coracao: x => { x.fillStyle = '#ff4f79'; x.beginPath(); x.moveTo(0, 36); x.bezierCurveTo(-60, -4, -34, -46, 0, -18); x.bezierCurveTo(34, -46, 60, -4, 0, 36); x.fill(); },
  mao: x => { const pe = '#ffd0a6', so = '#d98f5f'; l(x, [[-14, 18], [-36, -2]], so, 17); l(x, [[-14, 18], [-36, -2]], pe, 12); // mão aberta dando tchau: polegar afastado e quatro dedos em leque
    [[-15, -34], [0, -40], [15, -35], [28, -23]].forEach(([a, b], i) => { const q = [[a * .72, 14], [a, b]]; l(x, q, so, 16); l(x, q, pe, 11); }); r(x, -24, 2, 48, 40, 17, so); r(x, -21.5, 0, 43, 39.5, 15, pe); },
  dedo: x => { const pe = '#ffd0a6', so = '#c9773f'; x.save(); x.translate(6, 4); x.rotate(-.3); // dedo indicador: na ponta da mão, com o polegar aberto e os outros três dobrados em degrau
    x.strokeStyle = '#2f8bff'; x.lineWidth = 5; x.lineCap = 'round'; [[17, 1.12, 1.88], [27, 1.18, 1.82]].forEach(([R, a, b]) => { x.beginPath(); x.arc(-15, -30, R, a * Math.PI, b * Math.PI); x.stroke(); });
    const forma = (g, cor) => { l(x, [[-15, -28], [-15, 12]], cor, 15 + g); l(x, [[-12, 24], [-31, 6]], cor, 13 + g); [[1, -3], [15, 1], [28, 7]].forEach(([a, b]) => l(x, [[a, b], [a, 16]], cor, 13 + g)); r(x, -23 - g / 2, 6 - g / 2, 58 + g, 32 + g, 15, cor); };
    forma(6, so); forma(0, pe); [[-6.5, -1], [8, 1], [21.5, 5]].forEach(([a, b]) => l(x, [[a, b], [a, 15]], so, 2.6)); r(x, -16, 36, 44, 13, 5, '#2f8bff'); x.restore(); },
  arrasta: x => { p(x, [[-46, 0], [-26, -16], [-26, 16]], '#3aa0ff'); p(x, [[46, 0], [26, -16], [26, 16]], '#3aa0ff'); p(x, [[0, -46], [-16, -26], [16, -26]], '#3aa0ff'); x.save(); x.translate(0, 10); x.scale(.62, .62); I.dedo(x); x.restore(); },
  som: x => { p(x, [[-34, -12], [-16, -12], [4, -30], [4, 30], [-16, 12], [-34, 12]], '#fff'); x.strokeStyle = '#fff'; x.lineWidth = 7; x.lineCap = 'round'; for (const R of [18, 32]) { x.beginPath(); x.arc(6, 0, R, -.8, .8); x.stroke(); } },
  mudo: x => { p(x, [[-34, -12], [-16, -12], [4, -30], [4, 30], [-16, 12], [-34, 12]], '#fff'); l(x, [[16, -13], [38, 13]], '#fff', 8); l(x, [[38, -13], [16, 13]], '#fff', 8); },
  toca: x => p(x, [[-20, -34], [36, 0], [-20, 34]], '#fff'),
  certo: x => l(x, [[-28, 2], [-8, 24], [30, -22]], '#fff', 15),
  esq: x => p(x, [[22, -36], [-32, 0], [22, 36]], '#fff'), dir: x => p(x, [[-22, -36], [32, 0], [-22, 36]], '#fff'),
  borracha: x => { x.save(); x.rotate(-.6); r(x, -34, -16, 68, 34, 9, '#ff8fb8'); r(x, -34, -16, 26, 34, 9, '#5ac8fa'); x.restore(); },
  lua: x => { x.fillStyle = '#ffe9a3'; x.beginPath(); x.arc(0, 0, 38, .9, 5.1); x.arc(16, -7, 29, 4.7, 1.25, true); x.closePath(); x.fill(); },
  orelha: x => { x.strokeStyle = '#f2b48a'; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.arc(0, -8, 24, 2.6, 7.2); x.stroke(); l(x, [[18, 10], [6, 26], [-6, 34]], '#f2b48a', 12); [0, 1].forEach(i => { x.strokeStyle = '#3aa0ff'; x.lineWidth = 5; x.beginPath(); x.arc(-26, -4, 10 + i * 11, 2.5, 3.8); x.stroke(); }); },
  bau: x => { r(x, -38, -6, 76, 40, 6, '#a8683a'); r(x, -38, -30, 76, 28, 12, '#c98448'); r(x, -38, -8, 76, 7, 0, '#ffd23f'); r(x, -9, -13, 18, 20, 4, '#ffd23f'); },
  pata: x => { e(x, 0, 14, 22, 19, '#7d5133'); [[-27, -6], [-10, -24], [10, -24], [27, -6]].forEach(([a, b]) => e(x, a, b, 9, 12, '#7d5133')); },
  presente: x => { r(x, -36, -12, 72, 48, 6, '#ff4f79'); r(x, -42, -22, 84, 18, 5, '#ff7fa0'); r(x, -7, -22, 14, 58, 0, '#ffe066'); e(x, -14, -32, 14, 9, '#ffe066'); e(x, 14, -32, 14, 9, '#ffe066'); },
  interrogacao: x => { x.strokeStyle = '#ff8a3c'; x.lineWidth = 13; x.lineCap = 'round'; x.beginPath(); x.arc(0, -16, 18, Math.PI, 7.3); x.lineTo(0, 14); x.stroke(); c(x, 0, 34, 8, '#ff8a3c'); },
  semente: x => { e(x, 0, 30, 34, 12, '#8a5a3c'); l(x, [[0, 26], [0, -10]], '#4aa83a', 8); e(x, -15, -16, 17, 10, '#5fcf5a'); e(x, 15, -22, 17, 10, '#7ae06f'); },
  gota: x => { x.fillStyle = '#35b6ff'; x.beginPath(); x.moveTo(0, -42); x.bezierCurveTo(14, -16, 30, -2, 30, 14); x.arc(0, 14, 30, 0, Math.PI); x.bezierCurveTo(-30, -2, -14, -16, 0, -42); x.fill(); e(x, -11, 16, 6, 10, '#c9efff'); },
  fruta: x => { c(x, 0, 8, 32, '#ff4f5e'); e(x, -11, -2, 7, 10, '#ff9aa3'); l(x, [[0, -20], [4, -38]], '#8a5a3c', 7); e(x, 17, -33, 13, 7, '#5fcf5a'); },
  bola: x => { c(x, 0, 0, 36, '#fff'); p(x, pontas(5, 16, 14), '#273043'); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 1.2566; c(x, Math.cos(a) * 33, Math.sin(a) * 33, 7, '#273043'); } },
};
// Cada ícone é desenhado uma vez e guardado como figurinha: redesenhar tudo a cada quadro pesaria no tablet.
const guardados = new Map();
function figurinha(nome, tam) { const px = [48, 96, 160, 256].find(p => p >= tam) || 256, k = nome + px; let c = guardados.get(k); if (!c) { c = document.createElement('canvas'); c.width = c.height = px; const y = c.getContext('2d'); y.translate(px / 2, px / 2); y.scale(px / 116, px / 116); I[nome](y); guardados.set(k, c); } return c; }
export function icone(x, nome, X, Y, tam, gira = 0) { if (globalThis.document?.createElement && I[nome] && !gira) { const t = tam * 1.16; x.drawImage(figurinha(nome, tam), X - t / 2, Y - t / 2, t, t); return; } const f = I[nome]; if (!f) return; x.save(); x.translate(X, Y); x.scale(tam / 100, tam / 100); if (gira) x.rotate(gira); f(x); x.restore(); }
export function botao(x, nome, X, Y, R, cor, { pulsa = 0, apagado = false, carga = 0 } = {}) {
  const k = R * (1 + pulsa * .08);
  x.globalAlpha = apagado ? .45 : 1;
  x.fillStyle = 'rgba(10,30,70,.22)'; x.beginPath(); x.arc(X, Y + R * .1, k, 0, 7); x.fill();
  x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, k, 0, 7); x.fill();
  x.fillStyle = cor; x.beginPath(); x.arc(X, Y, k * .87, 0, 7); x.fill();
  if (carga) { x.strokeStyle = '#ffd23f'; x.lineWidth = R * .16; x.beginPath(); x.arc(X, Y, k * .94, -Math.PI / 2, -Math.PI / 2 + carga * 2 * Math.PI); x.stroke(); }
  icone(x, nome, X, Y, k * 1.25); x.globalAlpha = 1;
}
