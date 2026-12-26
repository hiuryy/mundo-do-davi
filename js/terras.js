// O mapa grande: onde fica cada terra e as pontes entre elas.
// Cada terra tem as suas próprias contas (x, z); a posição dela no mapa entra só na hora de desenhar e de atravessar.
const NORTE = -13.4, SUL = 12.6;
export const TERRAS = {
  mundo: { x: 0, z: 0, nome: 'Ilha do Davi', ic: 'casa', cor: '#5ac8fa' },
  praca: { x: 20, z: -45, nome: 'Praça das Brincadeiras', ic: 'escorrega', cor: '#ff7a5c', lim: { x0: -17, x1: 17, z0: NORTE, z1: SUL } },
  prima: { x: -23, z: -45, nome: 'Cantinho da Heloísa', ic: 'heloisa', cor: '#ff8fc0', lim: { x0: -15, x1: 15, z0: NORTE, z1: SUL } },
  floresta: { x: -3, z: -84, nome: 'Floresta Encantada', ic: 'folha', cor: '#5fcf5a', lim: { x0: -18, x1: 18, z0: NORTE, z1: SUL } },
  mar: { x: 61, z: 0, nome: 'Fundo do Mar', ic: 'peixe', cor: '#2f9be6', lim: { x0: -19, x1: 19, z0: NORTE, z1: SUL } },
  lua: { x: 0, z: -300, nome: 'Lua', ic: 'lua', cor: '#8f96b8', mapa: { x: 61, z: -78 }, lim: { x0: -20, x1: 20, z0: NORTE, z1: SUL } } // fica longe de tudo: só o foguete chega
};
// o foguete: onde pisa para entrar (ANEL) e onde ele fica parado (PARADO), em cada terra
export const ANEL = { mundo: { x: -8.4, z: 7.4 }, lua: { x: -13, z: 8.4 } }, PARADO = { mundo: { x: -8.4, z: 3.8 }, lua: { x: -16.4, z: 6.4 } };
const voo = (de, para) => ({ para, voo: true, meu: 0, la: 0, s: 1, meio: 0, c: 0, ponto: () => ANEL[de], ao: () => 0, de: () => 0 }), VOOS = { mundo: [voo('mundo', 'lua')], lua: [voo('lua', 'mundo')] };
const saidas = id => [...pontesDe(id), ...(VOOS[id] || []).filter(() => abertas.has('lua'))];
export const MEIA = 2; // metade da largura da ponte
// e = eixo em que a ponte corre; c = a outra coordenada; p0 fica na terra a, p1 na terra b (tudo no mapa)
export const PONTES = [
  { a: 'mundo', b: 'praca', e: 'z', c: 20, p0: -17, p1: -45 + SUL },
  { a: 'mundo', b: 'prima', e: 'z', c: -20, p0: -18, p1: -45 + SUL },
  { a: 'prima', b: 'praca', e: 'x', c: -43.8, p0: -8, p1: 3 },
  { a: 'praca', b: 'floresta', e: 'z', c: 8, p0: -45 + NORTE, p1: -84 + SUL },
  { a: 'prima', b: 'floresta', e: 'z', c: -15, p0: -45 + NORTE, p1: -84 + SUL },
  { a: 'mundo', b: 'mar', e: 'x', c: 0, p0: 27, p1: 42 }
];
export const casa = id => TERRAS[id] ? id : 'mundo'; // jogos da ilha ficam na ilha
const daqui = {}; for (const id in TERRAS) daqui[id] = PONTES.filter(p => p.a === id || p.b === id).map(p => {
  const T = TERRAS[id], z = p.e === 'z', meu = p.a === id ? p.p0 : p.p1, la = p.a === id ? p.p1 : p.p0, o = z ? T.z : T.x, c = p.c - (z ? T.x : T.z);
  const q = { p, para: p.a === id ? p.b : p.a, z, c, meu: meu - o, la: la - o, s: Math.sign(la - meu), meio: (meu + la) / 2 - o };
  q.ponto = v => z ? { x: c, z: v } : { x: v, z: c }; q.ao = e => z ? e.z : e.x; q.de = e => z ? e.x : e.z; return q; });
const abertas = new Set(['mundo']); export const abreTerra = id => abertas.add(id);
export const pontesDe = id => daqui[id].filter(q => abertas.has(q.para));
// está no corredor de alguma ponte desta terra?
export function naPonte(id, x, z, folga = .1) { const e = { x, z }; for (const q of pontesDe(id)) if (Math.abs(q.de(e) - q.c) <= MEIA + folga) { const k = (q.ao(e) - q.meu) * q.s; if (k > -1.6 && k < Math.abs(q.la - q.meu) + 1.6) return q; } return null; }
// grades dos dois lados da ponte, e muros da terra com um vão em cada ponte
export function grades(id, L) { for (const q of pontesDe(id)) for (const s of [-1, 1]) { const c = q.c + s * (MEIA + .25), a = Math.min(q.meu, q.la), b = Math.max(q.meu, q.la); L.push(q.z ? { x0: c - .25, x1: c + .25, z0: a, z1: b, y0: 0, y1: 30 } : { x0: a, x1: b, z0: c - .25, z1: c + .25, y0: 0, y1: 30 }); } }
export function muros(id, L) { const { x0, x1, z0, z1 } = TERRAS[id].lim;
  for (const [z, v, s, a, b] of [[true, z0, -1, x0 - 4, x1 + 4], [true, z1, 1, x0 - 4, x1 + 4], [false, x0, -1, z0 - 4, z1 + 4], [false, x1, 1, z0 - 4, z1 + 4]]) {
    const vaos = pontesDe(id).filter(q => q.z === z && Math.abs(q.meu - v) < .1).map(q => q.c).sort((m, n) => m - n); let de = a;
    for (const c of [...vaos, null]) { const ate = c === null ? b : c - MEIA; const p0 = s < 0 ? v - 4 : v, p1 = s < 0 ? v : v + 4; L.push(z ? { x0: de, x1: ate, z0: p0, z1: p1, y0: 0, y1: 30 } : { x0: p0, x1: p1, z0: de, z1: ate, y0: 0, y1: 30 }); de = c + MEIA; } } }
export const dentro = (id, x, z, f = 0) => { const l = TERRAS[id].lim; return x > l.x0 - f && x < l.x1 + f && z > l.z0 - f && z < l.z1 + f; };
// chão de uma terra: grama no meio, areia em volta, cantos arredondados
export function chao(P, id, sorte, [a, b], areia = ['#ffe6a8', '#ffdf98'], raso = '#a6f0ee') { const l = TERRAS[id].lim;
  for (let i = Math.floor(l.x0 / 2) - 2; i <= Math.ceil(l.x1 / 2) + 2; i++) for (let j = Math.floor(l.z0 / 2) - 2; j <= Math.ceil(l.z1 / 2) + 2; j++) {
    const x = i * 2, z = j * 2, d = Math.hypot(Math.max(l.x0 + 2 - x, 0, x - l.x1 + 2), Math.max(l.z0 + 2 - z, 0, z - l.z1 + 2)); if (d > 5.6) continue;
    if (d > 3.3) P.push(['caixa', [2, 1.6, 2], [x, -.86 + sorte() * .04, z], (i + j) & 1 ? areia[0] : areia[1]]); else P.push(['topo', [2, 1, 2], [x, 0, z], (i + j) & 1 ? a : b]); }
  P.push(['topo', [l.x1 - l.x0 + 17, 1, l.z1 - l.z0 + 17], [(l.x0 + l.x1) / 2, -.57, (l.z0 + l.z1) / 2], raso]); }
// tábuas coloridas, corrimão e arco de balões nas duas pontas (contas do mapa)
export function pecasPontes(P) { const cs = ['#ff4f5e', '#ffd23f', '#33b6ff', '#5fcf5a', '#ff8fd8'];
  for (const p of PONTES) { if (!abertas.has(p.a) || !abertas.has(p.b)) continue; const z = p.e === 'z', s = Math.sign(p.p1 - p.p0), n = Math.round(Math.abs(p.p1 - p.p0)), at = (k, l, y) => z ? [p.c + l, y, p.p0 + s * k] : [p.p0 + s * k, y, p.c + l], tam = (l, h, c) => z ? [l, h, c] : [c, h, l];
    for (let k = 0; k <= n; k++) P.push(['caixa', tam(MEIA * 2 + .3, .16, .88), at(k, 0, -.02 + (k % 2) * .012), k % 2 ? '#d99a5b' : '#c98448']);
    for (const l of [-1, 1]) { for (let k = 0; k <= n; k += 2) P.push(['redonda', [.3, 1.1, .3], at(k, l * (MEIA + .2), .5), cs[(k / 2) % 5], , .08]); for (const y of [.55, .92]) P.push(['caixa', tam(.12, .12, n), at(n / 2, l * (MEIA + .2), y), '#fff']); for (let k = 3; k < n; k += 5) P.push(['redonda', [.4, 1.3, .4], at(k, l * (MEIA + .2), -.6), '#9a6238', , .08]); }
    for (const k of [1, n - 1]) for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; P.push(['bola', [.66, .66, .66], at(k + (i % 2) * .12, Math.cos(a) * (MEIA + .35), .5 + Math.sin(a) * 3.1), cs[i % 5]]); } } }
// por qual ponte sair daqui para chegar lá
const longe = (q, e) => { const p = q.ponto(q.meu); return Math.hypot(p.x - e.x, p.z - e.z); }; // com dois caminhos iguais, vale a ponte mais perto
export function caminho(de, para, eu) { const F = [[de, null]], visto = { [de]: 1 }; while (F.length) { const [t, q0] = F.shift(); if (t === para) return q0; for (const q of !q0 && eu ? saidas(t).sort((a, b) => longe(a, eu) - longe(b, eu)) : saidas(t)) if (!visto[q.para]) { visto[q.para] = 1; F.push([q.para, q0 || q]); } } return null; }
// se tem algo alto no meio do caminho, devolve a quina por onde dá a volta
const corta = (s, m, x, z, X, Z) => { let a = 0, b = 1; for (const [o, d, p, q] of [[x, X - x, s.x0 - m, s.x1 + m], [z, Z - z, s.z0 - m, s.z1 + m]]) { if (Math.abs(d) < 1e-6) { if (o <= p || o >= q) return 2; continue; } const t = (p - o) / d, u = (q - o) / d; a = Math.max(a, Math.min(t, u)); b = Math.min(b, Math.max(t, u)); } return a < b ? a : 2; };
// procura a volta num quadriculado de meio passo em redor; guarda a última resposta para não refazer a conta em cada quadro
const PASSO = .5, VIZ = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]]; let volta = null;
export function desvia(L, x, z, X, Z) {
  const D = Math.hypot(X - x, Z - z), T = L.filter(s => s.y1 > .6 && s.y0 < 1);
  const livre = (x, z, X, Z, m, k = 1) => !T.some(s => corta(s, s.y1 > 20 ? .05 : m, x, z, X, Z) < k);
  if (livre(x, z, X, Z, .45, 9 / Math.max(D, 9))) return null;
  const ch = [Math.round(x / PASSO), Math.round(z / PASSO), Math.round(X * 2), Math.round(Z * 2), T.length, T.reduce((n, s) => n + s.x0 * 3 + s.z0, 0).toFixed(2)].join();
  if (volta && volta.ch === ch) return volta.q;
  const f = Math.min(1, 24 / D), bx = x + (X - x) * f, bz = z + (Z - z) * f; // alvo muito longe: basta o trecho perto
  const x0 = Math.min(x, bx) - 8, z0 = Math.min(z, bz) - 8, W = Math.ceil((Math.abs(bx - x) + 16) / PASSO), H = Math.ceil((Math.abs(bz - z) + 16) / PASSO), N = W * H;
  const muro = new Uint8Array(N), custo = new Float32Array(N).fill(1e9), pai = new Int32Array(N).fill(-1), cel = (a, b) => Math.min(W - 1, Math.max(0, Math.round((a - x0) / PASSO))) + W * Math.min(H - 1, Math.max(0, Math.round((b - z0) / PASSO)));
  for (const v of [1, 2]) for (const s of T) { const m = v > 1 ? .2 : s.y1 > 20 ? .35 : .5; for (let i = Math.max(0, Math.ceil((s.x0 - m - x0) / PASSO)); i < W && x0 + i * PASSO < s.x1 + m; i++) for (let j = Math.max(0, Math.ceil((s.z0 - m - z0) / PASSO)); j < H && z0 + j * PASSO < s.z1 + m; j++) muro[i + W * j] = v; }
  const de = cel(x, z), fim = cel(bx, bz); let perto = de, dp = 1e9; custo[de] = 0; const filas = [[de]];
  for (let n = 0; n < filas.length; n++) for (const c of filas[n] || []) { if (Math.floor(custo[c]) !== n) continue; const i = c % W, j = (c - i) / W, d = Math.hypot(x0 + i * PASSO - bx, z0 + j * PASSO - bz); if (d < dp) { dp = d; perto = c; } if (c === fim) { n = 1e9; break; }
    for (const [a, b, v] of VIZ) { const u = i + a, w = j + b, e = u + W * w; if (u < 0 || w < 0 || u >= W || w >= H || muro[e] > 1 || (muro[e] && !(muro[c] && custo[c] < 3))) continue; const k = custo[c] + v; if (k < custo[e] - .01) { custo[e] = k; pai[e] = c; (filas[Math.floor(k)] ||= []).push(e); } } }
  let q = null; for (let c = perto; c !== de && c >= 0; c = pai[c]) { const a = x0 + (c % W) * PASSO, b = z0 + Math.floor(c / W) * PASSO; q = { x: a, z: b }; if (livre(x, z, a, b, .38)) break; }
  volta = { ch, q }; return q; }

// corpo, asas, cabine de vidro e bico
export const pecasFoguete = (X = 0, Z = 0) => { const P = [['cone', [1.9, 1.1, 1.9], [0, .55, 0], '#5d6680'], ['cil', [2.5, 2.2, 2.5], [0, 2, 0], '#ffffff'], ['cil', [2.56, .34, 2.56], [0, 1.25, 0], '#ff4f5e'], ['cil', [2.62, .24, 2.62], [0, 3.02, 0], '#ff4f5e'], ['cil', [2.7, .26, 2.7], [0, 5.1, 0], '#ff4f5e'], ['cil', [2.3, .5, 2.3], [0, 5.42, 0], '#ffffff'], ['cone', [2.36, 2, 2.36], [0, 6.6, 0], '#ff4f5e'], ['bola', [.42, .42, .42], [0, 7.6, 0], '#ffd23f'], ['bola', [1, 1, .3], [0, 2.15, 1.2], '#ffd23f'], ['bola', [.74, .74, .3], [0, 2.15, 1.3], '#5ac8fa']];
  for (const a of [Math.PI / 2, Math.PI / 2 + 2.094, Math.PI / 2 - 2.094]) { const c = Math.sin(a), s = Math.cos(a); P.push(['redonda', [.26, 1.7, 1.2], [c * 1.5, 1, s * 1.5], '#ff9f1c', [0, a, 0], .1], ['redonda', [.3, .3, .9], [c * 1.8, .16, s * 1.8], '#ffd23f', [0, a, 0], .1]); }
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; P.push(['caixa', [.12, 2, .12], [Math.sin(a) * 1.18, 4.05, Math.cos(a) * 1.18], '#ffe9f0']); }
  for (const p of P) { p[2][0] += X; p[2][2] += Z; } return P; };
