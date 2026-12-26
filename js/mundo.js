// A ilha: chão, casinha, árvores, lugares das brincadeiras.
import { T, malha, malhas, grupo, sorteio, junta, materialSombra } from './pecas.js';
import { grades, pecasPontes, pontesDe, pecasFoguete, ANEL, PARADO } from './terras.js';
import { sombra } from './bonecos.js';

export const raioIlha = a => 27.5 + Math.sin(a * 3 + 1) * 1.6 + Math.sin(a * 5) * 1.1;
export const LUGARES = {
  bolo: { x: 0, z: 0 }, casa: { x: 0, z: -20 }, cama: { x: -2.9, z: -20.2 }, roupa: { x: 3, z: -20.4 },
  pular: { x: 17, z: -9 }, corrida: { x: -17, z: -9 }, mina: { x: 17.5, z: 6 }, blocos: { x: -16, z: 7 },
  ovo: { x: 7.5, z: 14 }, esconde: { x: -4.6, z: 15 }, mola: { x: 9, z: -4.5 }, gol: { x: -8.5, z: -7 }, foguete: { x: ANEL.mundo.x, z: ANEL.mundo.z }, horta: { x: -8.3, z: -11.6 }
};
export const ESCONDERIJOS = [ // onde a Heloísa se esconde: [x, z, lado do corpo que aparece]
  [12, -14.6], [-12.4, -15.2], [21.4, -1.8], [-22, -1.6], [13.4, 11.6], [-14.2, 17.6], [1.8, 19.4], [9.6, -11.2]
];

export const CANTEIROS = [-15.25, -13.95].flatMap(z => [-9.7, -8.3, -6.9].map(x => [x, z]));

export function criaMundo(cfg) {
  const g = grupo(), solidos = [], sorte = sorteio(77), P = [];
  const solido = (x, z, w, d, h, y0 = 0) => { const s = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0, y1: h }; solidos.push(s); return s; };
  // chão em blocos
  for (let i = -16; i <= 16; i++) for (let j = -16; j <= 16; j++) {
    const x = i * 2, z = j * 2, d = Math.hypot(x, z), R = raioIlha(Math.atan2(z, x));
    if (d > R + 2) continue;
    const praia = d > R - 2.6, k = sorte();
    if (praia) P.push(['caixa', [2, 1.6, 2], [x, -.86 + k * .04, z], k > .5 ? '#ffe6a8' : '#ffdf98']);
    else P.push(['topo', [2, 1, 2], [x, 0, z], (i + j) & 1 ? (k > .5 ? '#7fd957' : '#84de5c') : (k > .5 ? '#74cf4e' : '#79d453')]);
  }
  const SB = [], sombraChao = (x, z, w, d, t = 'disco', y = .085) => SB.push([t, [w, 1, d], [x, y, z], '#000']);
  // horta
  P.push(['redonda', [4.6, .3, 3.3], [-8.3, .05, -14.6], '#a8683a', , .08]); for (const [x, z] of CANTEIROS) P.push(['redonda', [1.24, .16, 1.24], [x, .2, z], '#6b4328', , .07]);
  for (let i = 0; i < 8; i++) P.push(['redonda', [.16, .7, .12], [-10.5 + i * .63, .4, -16.5], '#fff', , .04]); P.push(['caixa', [4.7, .1, .06], [-8.3, .5, -16.5], '#fff']);
  // pracinha e caminhos de pedra
  P.push(['cil', [9, .1, 9], [0, 0, 0], '#ffe9c7'], ['cil', [8.2, .12, 8.2], [0, 0, 0], '#fff6e4'], ['cil', [4.6, .14, 4.6], [0, 0, 0], '#ffc9dc']);
  for (const n of ['casa', 'pular', 'corrida', 'mina', 'blocos', 'ovo', 'esconde']) {
    const L = LUGARES[n], d = Math.hypot(L.x, L.z), fim = n === 'casa' ? d - 3 : d - 1.6;
    for (let s = 5.3; s < fim; s += 1.25) { const o = (sorte() - .5) * .35; P.push(['cil', [1.05, .08, .95], [L.x / d * s + o, .01, L.z / d * s + o], sorte() > .5 ? '#fff1d6' : '#f7e2bd', [0, sorte() * 3, 0]]); }
  }
  // flores e capim
  const livre = (x, z, m) => Object.values(LUGARES).every(l => Math.hypot(l.x - x, l.z - z) > m) && !(Math.abs(x) < 6.5 && z < -15.5) && Math.hypot(x, z) > 6;
  for (let i = 0; i < 150; i++) {
    const a = sorte() * 6.283, r = 6 + sorte() * 18, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!livre(x, z, 2.6)) continue;
    if (i % 3) { const c = ['#ff7fb0', '#ffffff', '#ffd23f', '#9a7bff', '#ff7043'][i % 5]; P.push(['caixa', [.06, .3, .06], [x, .15, z], '#4aa83a'], ['redonda', [.26, .1, .26], [x, .32, z], c, , .05], ['caixa', [.1, .06, .1], [x, .39, z], c === '#ffd23f' ? '#ff8a3c' : '#ffe066']); }
    else for (const o of [-.1, 0, .1]) P.push(['espeto', [.1, .34, .1], [x + o, .15, z + o * .6], '#5bb843', [o * 2, .5, -o * 3]]);
  }
  // pontes para as terras vizinhas e o caminho de pedras até elas
  pecasPontes(P); grades('mundo', solidos);
  { const { x, z } = PARADO.mundo; P.push(['cil', [4.6, .16, 4.6], [x, .02, z], '#ffd23f'], ['cil', [3.8, .2, 3.8], [x, .02, z], '#fff'], ...pecasFoguete(x, z)); solidos.push({ x0: x - 1.5, x1: x + 1.5, z0: z - 1.4, z1: z + 1.4, y0: 0, y1: 7 }); for (let i = 0; i < 2; i++) P.push(['cil', [1.05, .08, .95], [-5.2 - i * 1.1, .012, 4.6 + i * 1.1], i ? '#fff1d6' : '#f7e2bd', [0, i, 0]]); } // o foguete, na plataforma dele
  for (const q of pontesDe('mundo')) { const { x: fx, z: fz } = q.ponto(q.meu - q.s * 1.5), d = Math.hypot(fx, fz); for (let s = 5.3, i = 0; s < d; s += 1.25, i++) P.push(['cil', [1.05, .08, .95], [fx / d * s, .012, fz / d * s], i % 2 ? '#fff1d6' : '#f7e2bd', [0, i, 0]]); }
  g.add(malhas(P)); P.length = 0;

  // árvores
  const arvore = (x, z, tipo, k = 1) => {
    solido(x, z, .8 * k, .8 * k, 3); if (tipo === 'coco') sombraChao(x + .5, z - .5, 3, 2.4); else sombraChao(x - .7 * k, z - .8 * k, 2.9 * k, 2.4 * k);
    if (tipo === 'coco') { for (let i = 0; i < 6; i++) P.push(['redonda', [.42 - i * .03, .62, .42 - i * .03], [x + i * i * .035, .25 + i * .52, z], i % 2 ? '#c08a55' : '#b07c49', , .08]);
      const tx = x + 1.05, ty = 3.2; for (let i = 0; i < 7; i++) { const a = i * .9; P.push(['redonda', [1.5, .1, .5], [tx + Math.cos(a) * .7, ty + .02, z + Math.sin(a) * .7], i % 2 ? '#3fb75a' : '#52c96a', [0, -a, -.28], .05], ['redonda', [.8, .09, .36], [tx + Math.cos(a) * 1.55, ty - .38, z + Math.sin(a) * 1.55], '#3fb75a', [0, -a, -.75], .04]); }
      P.push(['bola', [.36, .36, .36], [tx - .2, ty - .25, z + .25], '#7a4c2a'], ['bola', [.36, .36, .36], [tx + .22, ty - .25, z + .2], '#7a4c2a']); return; }
    P.push(['redonda', [.5 * k, 1.7 * k, .5 * k], [x, .8 * k, z], '#9a6238', , .1]);
    const c = { verde: '#3fae49', rosa: '#ff8fc0', amarelo: '#ffcf2e', limao: '#8ed63f' }[tipo], c2 = { verde: '#56c55e', rosa: '#ffb3d5', amarelo: '#ffe066', limao: '#a9e85c' }[tipo];
    P.push(['redonda', [2.3 * k, 1.5 * k, 2.2 * k], [x, 2.2 * k, z], c, , .4], ['redonda', [1.6 * k, 1.1 * k, 1.6 * k], [x + .15, 3.1 * k, z], c2, , .35], ['redonda', [.9 * k, .8 * k, .9 * k], [x - .9 * k, 2.6 * k, z + .6 * k], c2, , .25]);
  };
  [[12, -16, 'amarelo', 1.1], [-12.4, -16.6, 'rosa', 1.1], [21.4, -3.2, 'verde'], [-22, -3, 'verde'], [-14.2, 16.2, 'rosa'], [-24.6, 9, 'limao'], [22.5, 11.5, 'verde'], [-12.5, -2, 'amarelo', .85], [12.6, 1.2, 'rosa', .85], [16.6, 16.4, 'limao', .8], [-25, -11.4, 'verde'], [25, -7.4, 'rosa']].forEach(a => arvore(...a));
  [[25, 7.6], [-24.4, 4], [-3.6, 23.2], [12.8, 20.6], [-18, 20], [23.4, -9.6], [-24, -9.4]].forEach(([x, z]) => arvore(x, z, 'coco'));
  // pedras e moitas (bons esconderijos)
  const pedra = (x, z, s) => { P.push(['redonda', [1.7 * s, 1.1 * s, 1.2 * s], [x, .4 * s, z], '#a9b4c4', [0, .3, 0], .3], ['redonda', [.9 * s, .7 * s, .9 * s], [x + .8 * s, .25 * s, z + .25], '#c0cad8', [0, .8, 0], .2]); solido(x, z, 1.9 * s, 1.2 * s, 1.0 * s); sombraChao(x + .1, z - .25 * s, 2.7 * s, 1.7 * s); };
  const moita = (x, z) => { P.push(['redonda', [1.8, 1.3, 1.1], [x, .55, z], '#46b350', , .4], ['redonda', [1.1, 1, 1], [x + .9, .42, z + .1], '#5dc763', , .35], ['bola', [.18, .18, .18], [x - .4, .8, z + .52], '#ff4f5e'], ['bola', [.18, .18, .18], [x + .3, .6, z + .56], '#ff4f5e'], ['bola', [.18, .18, .18], [x + 1, .65, z + .56], '#ff4f5e']); solido(x + .3, z, 2.4, 1, 1.2); sombraChao(x + .2, z - .25, 3.1, 1.7); };
  pedra(13.4, 12.9, 1.15); moita(1.6, 20.7); pedra(-3, 20.2, .6); moita(9.4, -9.9); pedra(-19, 17, .8);

  // casinha
  const { x: hx, z: hz } = LUGARES.casa, par = '#fff0d0', tri = '#ff7f6b';
  P.push(['redonda', [10.4, .16, 7.4], [hx, .04, hz], '#e8c79a', , .06], ['caixa', [9.6, .06, 6.4], [hx, .13, hz], '#d9a873']);
  for (let i = 0; i < 6; i++) P.push(['caixa', [9.6, .02, .05], [hx, .17, hz - 2.6 + i * 1.05], '#c4925e']);
  P.push(['caixa', [10, 3, .3], [hx, 1.6, hz - 3.2], par], ['caixa', [.3, 3, 6.4], [hx - 4.85, 1.6, hz], par], ['caixa', [.3, 3, 6.4], [hx + 4.85, 1.6, hz], par]);
  P.push(['caixa', [3.7, .7, .3], [hx - 3.15, .45, hz + 3.2], par], ['caixa', [3.7, .7, .3], [hx + 3.15, .45, hz + 3.2], par], ['caixa', [3.8, .12, .4], [hx - 3.1, .82, hz + 3.2], '#fff'], ['caixa', [3.8, .12, .4], [hx + 3.1, .82, hz + 3.2], '#fff']);
  solido(hx, hz - 3.6, 10.6, 1.2, 4); solido(hx - 4.85, hz, .4, 6.6, 4); solido(hx + 4.85, hz, .4, 6.6, 4); solido(hx - 3.15, hz + 3.2, 3.6, .35, 4); solido(hx + 3.15, hz + 3.2, 3.6, .35, 4);
  solido(hx, -25.8, 14, 4, 5);
  sombraChao(hx - 1.2, hz - .9, 11.6, 7.2, 'topo', .02);
  // móveis
  const bx = LUGARES.cama.x - .3, bz = hz - 1.7;
  P.push(['redonda', [2, .4, 2.7], [bx, .4, bz], '#a8683a', , .08], ['redonda', [2, 1.1, .2], [bx, .75, bz - 1.35], '#a8683a', , .1], ['redonda', [1.85, .25, 2.5], [bx, .66, bz], '#ffffff', , .1], ['redonda', [1.95, .2, 1.6], [bx, .74, bz + .5], '#3a7be0', , .09], ['redonda', [1.97, .22, .22], [bx, .74, bz - .1], '#ffffff', , .08], ['redonda', [1.1, .22, .6], [bx, .82, bz - .9], '#ffe9f1', , .1]);
  [[-.5, .2], [.4, .5], [-.2, .95]].forEach(([a, b]) => P.push(['bola', [.26, .06, .26], [bx + a, .845, bz + b], '#ffd23f']));
  solido(bx, bz - .1, 2.1, 2.7, .75, .2);
  P.push(['redonda', [2, .3, 1.1], [bx + 2.6, .3, hz - 2.2], '#ff9ec4', , .12], ['redonda', [.5, .16, .8], [bx + 1.95, .5, hz - 2.2], '#fff', , .07]); // colchão da Heloísa
  P.push(['redonda', [1.7, 2.3, .8], [LUGARES.roupa.x + .4, 1.3, hz - 2.6], '#8e5bff', , .1], ['caixa', [.05, 2, .04], [LUGARES.roupa.x + .4, 1.3, hz - 2.18], '#5d35c4'], ['bola', [.12, .12, .12], [LUGARES.roupa.x + .25, 1.3, hz - 2.15], '#ffd23f'], ['bola', [.12, .12, .12], [LUGARES.roupa.x + .55, 1.3, hz - 2.15], '#ffd23f']);
  solido(LUGARES.roupa.x + .4, hz - 2.6, 1.8, .9, 3);
  P.push(['cil', [3.4, .05, 2.6], [hx, .17, hz + .6], '#58c7dc'], ['cil', [2.6, .06, 1.9], [hx, .175, hz + .6], '#bdf0f7']);
  P.push(['redonda', [.7, .7, .06], [hx - .2, 2.2, hz - 3.02], '#ffffff', , .03], ['caixa', [.32, .32, .04], [hx - .2, 2.2, hz - 2.97], '#ffc61a'], ['caixa', [.32, .32, .04], [hx - .2, 2.2, hz - 2.96], '#ffc61a', [0, 0, .785]]);
  for (const s of [-1, 1]) P.push(['redonda', [.9, .22, .7], [hx + s * 3.9, .25, hz + 2], s < 0 ? '#ff7f6b' : '#33b6ff', , .1], ['redonda', [.7, .1, .5], [hx + s * 3.9, .34, hz + 2], '#fff', , .05]); // caminhas

  // casinhas dos cachorros
  for (const [x, c] of [[7.6, '#33b6ff'], [10.2, '#ff8fd8']]) { const k = c === '#33b6ff' ? 1 : .78, z = -17.4;
    P.push(['caixa', [1.5 * k, 1.1 * k, 1.5 * k], [x, .55 * k, z], '#fff0d0'], ['caixa', [.8 * k, .8 * k, .06], [x, .42 * k, z + .76 * k], '#4a2c1c']);
    for (const s of [-1, 1]) P.push(['caixa', [1.25 * k, .14, 1.8 * k], [x + s * .48 * k, 1.38 * k, z], s < 0 ? c : sombra(c, 1.15), [0, 0, -s * .72]]);
    solido(x, z, 1.6 * k, 1.6 * k, 1.4 * k); sombraChao(x - .35, z - .3, 2 * k, 1.9 * k, 'topo'); }

  // trampolim
  const M = LUGARES.mola; P.push(['cil', [3.4, .35, 3.4], [M.x, .2, M.z], '#ff5a8a'], ['cil', [2.8, .4, 2.8], [M.x, .22, M.z], '#2b3350'], ['cil', [1.2, .42, 1.2], [M.x, .22, M.z], '#4a5682']);
  sombraChao(M.x - .25, M.z - .3, 3.9, 3.9);
  // golzinho
  const G = LUGARES.gol; for (const s of [-1, 1]) { P.push(['caixa', [.16, 1.7, .16], [G.x + s * 1.7, .85, G.z], '#fff'], ['caixa', [.1, .1, 1], [G.x + s * 1.7, .06, G.z - .5], '#fff']); solido(G.x + s * 1.7, G.z, .2, .3, 1.8); }
  P.push(['caixa', [3.56, .16, .16], [G.x, 1.7, G.z], '#fff']); for (let i = 0; i < 8; i++) P.push(['caixa', [.03, 1.6, .03], [G.x - 1.5 + i * .43, .8, G.z - 1], '#e8f2ff']); for (let i = 0; i < 4; i++) P.push(['caixa', [3.4, .03, .03], [G.x, .2 + i * .42, G.z - 1], '#e8f2ff']);
  solido(G.x, G.z - 1, 3.4, .2, 1.6);

  // portal das plataformas
  const O = LUGARES.pular, arco = ['#ff5a5f', '#ff9f1c', '#ffd23f', '#5fcf5a', '#33b6ff', '#9a7bff'];
  for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14; arco.forEach((c, k) => { if (k % 2 === 0) P.push(['redonda', [.5, .4, .5], [O.x + 1.8 + Math.cos(a) * (1.9 - k * .16), Math.sin(a) * (2.6 - k * .2) + .2, O.z - 1.6], arco[(k / 2 + i) % 6], [0, 0, a], .1]); }); }
  P.push(['redonda', [1.4, .5, 1.4], [O.x - 2, .25, O.z - 2.4], '#ff9f1c', , .12], ['redonda', [1.2, .5, 1.2], [O.x - 1.4, .9, O.z - 3.4], '#5fcf5a', , .12]); solido(O.x - 2, O.z - 2.4, 1.4, 1.4, .5); solido(O.x - 1.4, O.z - 3.4, 1.2, 1.2, 1.15);
  // pista de corrida (placa e largada)
  const C = LUGARES.corrida; for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) P.push(['caixa', [.5, .05, .5], [C.x - 2.25 + i * .5, .03, C.z - 1.3 + j * .5], (i + j) % 2 ? '#fff' : '#273043']);
  for (const s of [-1, 1]) P.push(['caixa', [.2, 3, .2], [C.x + s * 2.6, 1.5, C.z - 1], '#ff4f5e']); for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) P.push(['caixa', [.52, .36, .1], [C.x - 2.34 + i * .52, 2.75 + j * .36, C.z - 1], (i + j) % 2 ? '#fff' : '#273043']);
  for (const s of [-1, 1]) solido(C.x + s * 2.6, C.z - 1, .3, .3, 3);
  // morrinho da mina
  const N = LUGARES.mina; [[0, -2.6, 4.6, 2.6, 2], [-1.6, -3.4, 2.4, 3.6, 1.8], [1.9, -3.2, 2.2, 3.1, 2]].forEach(([a, b, w, h, d], i) => { P.push(['redonda', [w, h, d], [N.x + a, h / 2 - .2, N.z + b], ['#8d97ab', '#a3adbf', '#99a3b6'][i], , .3]); solido(N.x + a, N.z + b, w, d, h); });
  P.push(['redonda', [1.7, 1.7, .3], [N.x, .75, N.z - 1.65], '#2a2438', , .3], ['caixa', [.24, 1.9, .3], [N.x - 1, .9, N.z - 1.6], '#a8683a'], ['caixa', [.24, 1.9, .3], [N.x + 1, .9, N.z - 1.6], '#a8683a'], ['caixa', [2.4, .28, .34], [N.x, 1.85, N.z - 1.6], '#b97a48']);
  [['#35d0ff', -1.9, 1.6], ['#ff5aa5', 1.9, 1.2], ['#ffd23f', 1.5, 2.2]].forEach(([c, a, h]) => P.push(['espeto', [.36, .5, .36], [N.x + a, h, N.z - 1.85], c, [.5, 0, a * .2]]));
  // canteiro de blocos
  const K = LUGARES.blocos; P.push(['redonda', [9, .2, 9], [K.x, 0, K.z], '#f2c879', , .08]);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) P.push(['caixa', [.94, .04, .94], [K.x - 3.5 + i, .11, K.z - 3.5 + j], (i + j) % 2 ? '#ffe9b8' : '#ffdf9e']);
  // ninho
  const E = LUGARES.ovo; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; P.push(['redonda', [.75, .22, .22], [E.x + Math.cos(a) * .95, .18 + (i % 3) * .12, E.z - 1.4 + Math.sin(a) * .95], i % 2 ? '#c9954f' : '#b07c3d', [0, -a + 1.4, (i % 3 - 1) * .2], .08]); }
  solido(E.x, E.z - 1.4, 2, 2, 1.2);
  // árvore do pique
  arvore(LUGARES.esconde.x, LUGARES.esconde.z - 1.6, 'verde', 1.15); 
  sombraChao(-.5, -.6, 3.6, 3.6); sombraChao(N.x - .6, N.z - 3.4, 7, 3.6); sombraChao(E.x - .2, E.z - 1.6, 3, 2.8);
  { const m = new T.Mesh(junta(SB), materialSombra); m.renderOrder = 1; g.add(m); }
  g.add(malhas(P)); P.length = 0;

  // telhado e fachada (somem quando ele entra)
  const telhado = grupo(); const F = [];
  F.push(['caixa', [3.7, 2.2, .3], [hx - 3.15, 2, hz + 3.2], par], ['caixa', [3.7, 2.2, .3], [hx + 3.15, 2, hz + 3.2], par], ['caixa', [2.7, .8, .3], [hx, 2.7, hz + 3.2], par]);
  for (const s of [-1, 1]) { F.push(['redonda', [1.6, 1.2, .16], [hx + s * 3.1, 1.75, hz + 3.36], '#fff', , .06], ['caixa', [1.34, .94, .1], [hx + s * 3.1, 1.75, hz + 3.42], '#8fdcff'], ['caixa', [.08, .94, .14], [hx + s * 3.1, 1.75, hz + 3.42], '#fff'], ['caixa', [1.34, .08, .14], [hx + s * 3.1, 1.75, hz + 3.42], '#fff'], ['redonda', [1.7, .3, .4], [hx + s * 3.1, 1.05, hz + 3.55], '#a8683a', , .06]);
    for (let i = 0; i < 4; i++) F.push(['bola', [.32, .32, .32], [hx + s * 3.1 - .6 + i * .4, 1.28, hz + 3.6], ['#ff5a8a', '#ffd23f', '#ffffff', '#9a7bff'][i]]);
    F.push(['caixa', [.2, 2.5, .36], [hx + s * 1.35, 1.35, hz + 3.22], '#ffffff']); }
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) F.push(['redonda', [11.4, .34, .98], [hx, 3.2 + i * .42, hz + s * (3.75 - i * .72)], i % 2 ? tri : '#ff9481', [s * .52, 0, 0], .1]);
  F.push(['redonda', [11.5, .3, .5], [hx, 5.72, hz], '#e85f4d', , .1], ['caixa', [.8, 1.6, .8], [hx + 3, 5.3, hz - 1], '#fff0d0'], ['caixa', [1, .24, 1], [hx + 3, 6.1, hz - 1], '#e85f4d']);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) F.push(['caixa', [.28, .44, 6.6 - i * 1.15], [hx + s * 4.85, 3.2 + i * .42, hz], par]);
  F.push(['redonda', [3.1, .85, .16], [hx, 3.05, hz + 3.9], '#a8683a', , .08], ['redonda', [2.86, .62, .1], [hx, 3.05, hz + 3.98], '#ffe9b8', , .05]);
  telhado.add(malha(F)); g.add(telhado);

  // bolo
  const bolo = grupo(); const Bz = [
    ['cil', [2.9, .5, 2.9], [0, .35, 0], '#fff'], ['cil', [2.6, .8, 2.6], [0, .9, 0], '#ff9ec4'], ['cil', [2.66, .22, 2.66], [0, 1.25, 0], '#fff4f8'], ['cil', [1.7, .7, 1.7], [0, 1.7, 0], '#8fdcff'], ['cil', [1.76, .2, 1.76], [0, 2, 0], '#fff4f8']];
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; Bz.push(['bola', [.26, .3, .26], [Math.cos(a) * 1.3, 1.1 - (i % 2) * .12, Math.sin(a) * 1.3], '#fff4f8'], ['bola', [.22, .22, .22], [Math.cos(a) * 1.32, .68, Math.sin(a) * 1.32], ['#ffd23f', '#5fcf5a', '#ff5a5f', '#9a7bff'][i % 4]]); }
  const velas = Math.max(1, cfg.velas | 0), chamas = [];
  for (let i = 0; i < velas; i++) { const a = i / velas * 6.283 + .5, r = velas > 1 ? .5 : 0, vx = Math.cos(a) * r, vz = Math.sin(a) * r; Bz.push(['cil', [.12, .5, .12], [vx, 2.32, vz], ['#ff5a5f', '#ffd23f', '#5fcf5a', '#33b6ff', '#9a7bff'][i % 5]]);
    const f = new T.Mesh(new T.SphereGeometry(.1, 8, 6), new T.MeshBasicMaterial({ color: '#ffb52b' })); f.scale.y = 1.7; f.position.set(vx, 2.72, vz); chamas.push(f); bolo.add(f); }
  bolo.add(malha(Bz)); g.add(bolo); solido(0, 0, 2.5, 2.5, 3);

  // mar e nuvens
  const mar = new T.Mesh(new T.CircleGeometry(150, 40), new T.MeshBasicMaterial({ color: '#38c3dd' })); mar.rotation.x = -Math.PI / 2; mar.position.y = -.62; g.add(mar);
  const raso = new T.Mesh(new T.CircleGeometry(33, 40), new T.MeshBasicMaterial({ color: '#76e2e6' })); raso.rotation.x = -Math.PI / 2; raso.position.y = -.56; g.add(raso);
  const NV = []; for (let i = 0; i < 9; i++) { const X = -60 + i * 15, Y = 17 + (i * 5) % 6, Z = -52 - (i * 7) % 16; NV.push(['redonda', [5, 1.4, 2.4], [X, Y, Z], '#fff', , .7], ['redonda', [2.8, 1.6, 2.2], [X - .6, Y + .8, Z], '#fff', , .7], ['redonda', [2.2, 1.2, 2], [X + 1.4, Y + .6, Z + .2], '#fff', , .6]); } const nuvens = malha(NV); g.add(nuvens);
  const ilhota = malha([[-72, -58, 9, '#8fd07a'], [66, -84, 12, '#7cc56c'], [4, -132, 16, '#9ad98a'], [104, -34, 11, '#8fd07a'], [-62, -14, 10, '#7cc56c']].flatMap(([x, z, s, c]) => [['redonda', [s * 1.6, 2, s], [x, -.4, z], '#ffe6a8', , .8], ['redonda', [s * 1.2, s * .5, s * .7], [x, s * .2, z], c, , 1.6], ['redonda', [s * .6, s * .5, s * .5], [x + s * .2, s * .5, z], c, , 1.4]]), false); g.add(ilhota);
  const EP = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, R = raioIlha(a) + 3.3; EP.push(['caixa', [2.2, .1, .34], [Math.cos(a) * R, -.5, Math.sin(a) * R], '#e9fdff', [0, -a + Math.PI / 2, 0]]); } const espuma = malha(EP); g.add(espuma);

  return { g, solidos, telhado, bolo, chamas, mar, raso, nuvens, ilhota, espuma, cama: { x: bx, y: .82, z: bz }, colchao: { x: bx + 2.6, y: .42, z: hz - 2.2 },
    anima(t) { nuvens.position.x = Math.sin(t * .02) * 14; const k = 1 + Math.sin(t * .9) * .012; espuma.scale.set(k, 1, k);
      chamas.forEach((f, i) => { f.scale.y = 1.6 + Math.sin(t * 11 + i * 2) * .35; f.scale.x = 1 + Math.sin(t * 9 + i) * .12; }); } };
}
