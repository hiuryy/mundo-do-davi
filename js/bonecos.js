import { T, malha, junta, grupo, giro, rumo } from './pecas.js';

const TAU = Math.PI * 2;
export const ROUPAS = [ // a primeira é a camisa listrada dele (config.js)
  null,
  ['#ff5a5f', '#ff5a5f', '#ffd23f', '#ff5a5f'],
  ['#28c76f', '#d8ff7a', '#28c76f', '#d8ff7a'],
  ['#ff9f1c', '#ff9f1c', '#ffffff', '#ff9f1c'],
  ['#8e5bff', '#ff8fd8', '#8e5bff', '#ff8fd8'],
  ['#1f2a44', '#1f2a44', '#ffe066', '#1f2a44']
];

// capacete de astronauta: gola branca, anteninha e uma bolha transparente
const VIDRO = new T.MeshBasicMaterial({ color: '#cfefff', transparent: true, opacity: .22, depthWrite: false });
function capacete(d, y) { const v = new T.Mesh(new T.SphereGeometry(d / 2, 16, 12), VIDRO); v.position.y = y; v.renderOrder = 3; return grupo(v, malha([['cil', [d * .74, .12, d * .74], [0, y - d * .4, 0], '#ffffff'], ['cil', [d * .78, .05, d * .78], [0, y - d * .4, 0], '#ff9f1c'], ['cil', [.04, .24, .04], [d * .3, y + d * .5, 0], '#8a93ad'], ['bola', [.12, .12, .12], [d * .3, y + d * .64, 0], '#ff4f5e']], false)); }
function rosto(o, w, d) {
  return [
    ['redonda', [.11, .05, .06], [0, .27, d / 2 + .01], sombra(o.pele, .88), , .02],
    ['redonda', [.13, .07, .03], [-.245, .235, d / 2 - .005], '#f08f7c', , .015],
    ['redonda', [.13, .07, .03], [.245, .235, d / 2 - .005], '#f08f7c', , .015],
    // sorriso
    ['redonda', [.15, .035, .03], [0, .165, d / 2 + .004], '#8a3b2e', , .012],
    ['redonda', [.07, .035, .03], [-.092, .183, d / 2 + .004], '#8a3b2e', [0, 0, -.65], .012],
    ['redonda', [.07, .035, .03], [.092, .183, d / 2 + .004], '#8a3b2e', [0, 0, .65], .012],
    // sobrancelhas
    ['redonda', [.15, .035, .03], [-.19, .5, d / 2 + .005], o.cabelo, [0, 0, .08], .012],
    ['redonda', [.15, .035, .03], [.19, .5, d / 2 + .005], o.cabelo, [0, 0, -.08], .012],
  ];
}
export function sombra(c, k) { const x = new T.Color(c); x.multiplyScalar(k); return '#' + x.getHexString(); }

function cabeloEspetado(c) {
  const p = [
    ['redonda', [.86, .24, .76], [0, .69, -.02], c, , .11],
    ['redonda', [.86, .52, .2], [0, .47, -.31], c, , .09],
    ['redonda', [.07, .26, .3], [-.41, .53, -.12], c, , .03],
    ['redonda', [.07, .26, .3], [.41, .53, -.12], c, , .03],
  ];
  // espetinhos: mais altos no topo, abrindo para fora
  for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) {
    const alto = .3 - Math.abs(i) * .03 - Math.abs(j) * .025 + ((i * 7 + j * 5) & 3) * .02;
    p.push(['espeto', [.17, alto, .17], [i * .125, .8 + alto * .3, j * .14 - .01], c, [j * .2 + (j === 2 ? .2 : 0), .6, -i * .16]]);
  }
  return p;
}
function cabeloPrima(o) { // liso puxado para trás, uma trança comprida, laço xadrez e estrelinhas
  const c = o.cabelo, p = [
    ['redonda', [.86, .2, .74], [0, .7, -.03], c, , .1],
    ['redonda', [.86, .6, .2], [0, .44, -.31], c, , .09],
    ['redonda', [.07, .34, .38], [-.41, .5, -.1], c, , .03],
    ['redonda', [.07, .34, .38], [.41, .5, -.1], c, , .03],
    ['redonda', [.76, .1, .08], [0, .68, .32], c, , .04],
    ['redonda', [.24, .22, .2], [0, .5, -.46], c, , .09],
    ['redonda', [.21, .09, .19], [0, .37, -.5], o.elastico, , .04],
  ];
  for (let i = 0; i < 6; i++) { const y = .25 - i * .135, l = .24 - i * .016; // gomos da trança
    p.push(['redonda', [l * .62, .17, .16], [-l * .22, y, -.51], c, [0, 0, .5], .06], ['redonda', [l * .62, .17, .16], [l * .22, y, -.51], sombra(c, 1.5), [0, 0, -.5], .06]); }
  p.push(['redonda', [.14, .08, .15], [0, -.55, -.51], o.elasticoPonta, , .03], ['redonda', [.13, .15, .12], [0, -.65, -.51], c, , .05]);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) // laço xadrez
    p.push(['caixa', [.095, .1, .07], [s * (.09 + i * .09), .58 + (j - .5) * .1 * (1 + i * .35), -.56], (i + j) % 2 ? '#1c1a1a' : '#f6ead2', [0, 0, s * .1]]);
  p.push(['redonda', [.1, .11, .1], [0, .58, -.57], '#1c1a1a', , .04]);
  const estrela = (x, y, z, k) => p.push(['caixa', [.11, .11, .04], [x, y, z], k, [-.5, 0, 0]], ['caixa', [.11, .11, .04], [x, y, z], k, [-.5, 0, .785]]);
  estrela(-.24, .8, .27, '#ff9fd0'); estrela(-.06, .83, .25, '#c9a6ff'); estrela(.14, .83, .25, '#ff9fd0'); estrela(.3, .79, .27, '#c9a6ff');
  return p;
}

export function crianca(o, menina) {
  const raiz = grupo(), corpo = grupo(); raiz.add(corpo);
  const d = .68, w = .8;
  const cabeca = malha([
    ['redonda', [w, .7, d], [0, .36, 0], o.pele, , .17],
    ['redonda', [.09, .17, .13], [-.42, .34, 0], sombra(o.pele, .95), , .04],
    ['redonda', [.09, .17, .13], [.42, .34, 0], sombra(o.pele, .95), , .04],
    ...rosto(o, w, d), ...(menina ? cabeloPrima(o) : cabeloEspetado(o.cabelo))
  ]);
  cabeca.position.y = .92;
  const olhos = malha([-1, 1].flatMap(s => [
    ['redonda', [.115, .15, .04], [s * .19, 0, 0], o.olhos, , .035],
    ['caixa', [.04, .045, .02], [s * .19 + .025, .035, .022], '#ffffff'],
  ]), false, 0, .375, d / 2 + .003);
  cabeca.add(olhos);
  const tronco = malha([['caixa', [.1, .1, .1], [0, 0, 0], '#fff']]); tronco.position.y = .4;
  const X = o.shorts, xadrez = s => [0, 1, 2].flatMap(i => [0, 1].flatMap(j => [
    ['caixa', [.087, .125, .305], [(i - 1) * .087, .01 - j * .12, 0], X[(i + j * 2 + (s > 0 ? 1 : 0)) % 4]]]));
  const pernas = [-1, 1].map(s => malha([
    ...(menina ? xadrez(s) : [['redonda', [.25, .24, .32], [0, -.1, 0], X, , .05]]),
    ['redonda', [.2, .3, .22], [0, -.26, 0], o.pele, , .06],
    ['redonda', [.22, .11, .34], [0, -.375, .05], o.tenis || o.pele, , .05],
  ], true, s * .145, .43, 0));
  const bracos = [-1, 1].map(s => { const m = malha([['caixa', [.1, .1, .1], [0, 0, 0], '#fff']]); m.position.set(s * .36, .86, 0); return m; });
  corpo.add(cabeca, tronco, ...pernas, ...bracos);

  function vestir(listras) {
    const t = [], b = [], blusa = Array.isArray(listras) ? listras[0] : o.camisa;
    if (menina) {
      t.push(['redonda', [.5, .5, .33], [0, .26, 0], blusa, , .07], ['caixa', [.5, .07, .32], [0, .0, 0], X[0]]);
      // cerejinha na camiseta
      t.push(['bola', [.11, .11, .05], [-.06, .22, .17], '#e8262f'], ['bola', [.11, .11, .05], [.07, .19, .17], '#e8262f'],
        ['caixa', [.02, .13, .02], [-.03, .31, .17], '#3f9b46', [0, 0, -.35]], ['caixa', [.02, .15, .02], [.04, .3, .17], '#3f9b46', [0, 0, .3]], ['redonda', [.09, .05, .03], [.05, .385, .17], '#5cc45f', , .02]);
      b.push(['redonda', [.2, .17, .22], [0, -.06, 0], blusa, , .06]);
      ['#ff5aa5', '#ffd23f', '#5ac8fa'].forEach((c, i) => b.push(['redonda', [.165, .03, .185], [0, -.32 - i * .034, 0], c, , .012]));
    } else {
      const L = 7, h = .5 / L;
      for (let i = 0; i < L; i++) t.push(['redonda', [.54 + i % 2 * .008, h + .008, .36 + i % 2 * .008], [0, .02 + h * (i + .5), 0], listras[(L - 1 - i) % listras.length], , .03]);
      t.push(['redonda', [.3, .06, .3], [0, .53, .02], o.gola, , .03], ['redonda', [.5, .1, .35], [0, 0, 0], o.shorts, , .04]);
      for (let i = 0; i < 3; i++) b.push(['redonda', [.2 + i % 2 * .008, .078, .23 + i % 2 * .008], [0, -.02 - i * .07, 0], listras[i % listras.length], , .03]);
    }
    b.push(['redonda', [.15, .34, .17], [0, -.26, 0], o.pele, , .06], ['redonda', [.17, .13, .18], [0, -.43, 0], o.pele, , .06]);
    tronco.geometry.dispose(); tronco.geometry = junta(t);
    bracos[0].geometry.dispose(); bracos[0].geometry = bracos[1].geometry = junta(b);
  }
  vestir(o.camisa);
  if (menina) corpo.scale.set(1.04, 1.16, 1.04);

  let t = Math.random() * 9, pisca = 2, vel = 0, nado = 0, mascara = null, capa = null;
  const ent = {
    raiz, corpo, cabeca, vestir, roupa0: o.camisa, x: 0, y: 0, z: 0, vy: 0, chao: true, ang: 0, pose: '', mira: null, raio: .34,
    anima(dt, v) {
      t += dt * (1 + v * 1.9); vel = rumo(vel, v, 12, dt);
      const k = Math.min(1, vel / 3), s = Math.sin(t * 1.55);
      raiz.position.set(ent.x, ent.y, ent.z);
      raiz.rotation.y = ent.ang;
      corpo.rotation.set(0, 0, 0); corpo.position.set(0, Math.abs(s) * .07 * k, 0);
      
      pernas[0].rotation.x = s * .95 * k; pernas[1].rotation.x = -s * .95 * k;
      bracos[0].rotation.set(-s * .9 * k, 0, -.13); bracos[1].rotation.set(s * .9 * k, 0, .13);
      cabeca.rotation.set(0, 0, Math.sin(t * .7) * .035); 
      if (k < .1) tronco.scale.y = 1 + Math.sin(t * 2) * .015;
      // debaixo d'água: máscara, corpo deitado, braçadas e pernas batendo
      nado = rumo(nado, ent.agua && ent.pose !== 'senta' ? 1 : 0, 6, dt); if (ent.agua && !mascara) { mascara = malha([['redonda', [.72, .07, .1], [0, .545, .38], '#ff9f1c', , .03], ['redonda', [.72, .07, .1], [0, .265, .38], '#ff9f1c', , .03], ['redonda', [.07, .34, .1], [-.335, .405, .38], '#ff9f1c', , .03], ['redonda', [.07, .34, .1], [.335, .405, .38], '#ff9f1c', , .03], ['redonda', [.09, .85, .09], [.5, .62, .16], '#ffd23f', , .04], ['redonda', [.09, .09, .3], [.5, .2, .26], '#ffd23f', , .04], ['redonda', [.1, .14, .1], [.5, 1.06, .16], '#ff4f5e', , .03]]); cabeca.add(mascara); } if (mascara) mascara.visible = !!ent.agua; if (ent.lua && !capa) { capa = capacete(1.16, .42); cabeca.add(capa); } if (capa) capa.visible = !!ent.lua;
      if (nado > .01 && !ent.pose) { const q = nado * k, b = Math.sin(t * 1.5), p = Math.sin(t * 3.4); corpo.rotation.x = 1.12 * q; corpo.rotation.z = Math.sin(t * .75) * .07 * nado; corpo.position.set(0, (.24 + .34 * k + Math.sin(t * 1.1) * .1) * nado, -.45 * q); cabeca.rotation.x = -.85 * q; pernas[0].rotation.x = (p * .5 + .1) * q + p * .16 * nado; pernas[1].rotation.x = (-p * .5 + .1) * q - p * .16 * nado; bracos[0].rotation.set((-2.3 + b * .5) * q, 0, -.5 * nado - (.35 + b * .55) * q); bracos[1].rotation.set((-2.3 + b * .5) * q, 0, .5 * nado + (.35 + b * .55) * q); }
      else if (!ent.chao) { bracos[0].rotation.set(0, 0, -2.5); bracos[1].rotation.set(0, 0, 2.5); pernas[0].rotation.x = -.6; pernas[1].rotation.x = .5; }
      if (ent.pose === 'aceno') bracos[1].rotation.set(0, 0, 2.6 + Math.sin(t * 9) * .35);
      if (ent.pose === 'aponta') bracos[1].rotation.set(-1.55 + Math.sin(t * 6) * .12, 0, 0);
      if (ent.pose === 'festa') { bracos[0].rotation.z = -2.6 + Math.sin(t * 9) * .3; bracos[1].rotation.z = 2.6 - Math.sin(t * 9) * .3; corpo.position.y = Math.abs(Math.sin(t * 6)) * .25; }
      if (ent.pose === 'surpresa') { bracos[0].rotation.set(-2.3, .35, 0); bracos[1].rotation.set(-2.3, -.35, 0); corpo.rotation.x = -.12; corpo.position.y = Math.abs(Math.sin(t * 5)) * .1; }
      if (ent.pose === 'risada') { bracos[0].rotation.set(-1, .7, 0); bracos[1].rotation.set(-1, -.7, 0); corpo.rotation.x = .16 + Math.sin(t * 13) * .07; cabeca.rotation.x = -.2 + Math.sin(t * 13) * .1; corpo.position.y = Math.abs(Math.sin(t * 13)) * .05; }
      if (ent.pose === 'danca') { const b = t * 5.2, l = Math.sin(b), u = Math.sin(b / 2) > 0; corpo.rotation.set(0, l * .35, l * .13); corpo.position.y = Math.abs(l) * .13; bracos[0].rotation.set(0, 0, u ? -2.4 + l * .4 : -.7); bracos[1].rotation.set(0, 0, u ? .7 : 2.4 + l * .4); pernas[0].rotation.x = Math.max(0, l) * -.7; pernas[1].rotation.x = Math.min(0, l) * .7; cabeca.rotation.z = -l * .16; }
      if (ent.pose === 'esconde') { bracos[0].rotation.set(-2.2, .5, 0); bracos[1].rotation.set(-2.2, -.5, 0); }
      if (ent.pose === 'senta') { pernas[0].rotation.x = pernas[1].rotation.x = -1.5; bracos[0].rotation.x = bracos[1].rotation.x = -1.1; corpo.position.y = -.25; }
      if (ent.pose === 'dorme') { corpo.rotation.x = -Math.PI / 2; corpo.position.y = .22; tronco.scale.z = 1 + Math.sin(t * 1.4) * .05; }
      pisca -= dt; if (pisca < 0) pisca = 2 + Math.random() * 3;
      olhos.scale.y = ent.pose === 'dorme' || ent.pose === 'esconde' || pisca < .12 ? .12 : ent.pose === 'risada' ? .3 : ent.pose === 'surpresa' ? 1.25 : 1;
    }
  };
  return ent;
}

export function cachorro(o) {
  const raiz = grupo(), corpo = grupo(); raiz.add(corpo); raiz.scale.setScalar(o.tamanho);
  const P = o.pelo, C = o.cabeca, F = o.focinho, O = o.orelha, pel = o.peluda;
  const tronco = malha([
    ['redonda', [.36, .34, .7], [0, .43, 0], P, , .13], ['redonda', [.3, .27, .3], [0, .35, .25], o.peito, , .1],
    ...(pel ? [-1, 1].flatMap(s => [0, 1, 2].map(i => ['redonda', [.08, .26, .2], [s * .18, .28, .16 - i * .19], i ? P : o.peito, [0, 0, s * .12], .04])) : [['redonda', [.26, .1, .5], [0, .28, -.05], o.peito, , .05]]),
    ['redonda', [.33, .08, .28], [0, .58, .22], o.coleira, , .04], ['bola', [.1, .1, .06], [0, .47, .41], '#ffd23f'],
  ]);
  const cab = [
    ['redonda', [.46, .4, .4], [0, .16, .06], C, , .14], ['redonda', [.27, .2, .27], [0, .07, .32], F, , .08],
    ['redonda', [.11, .08, .07], [0, .15, .46], o.nariz, , .03]];
  if (o.sobrancelha) for (const s of [-1, 1]) cab.push(['redonda', [.09, .06, .03], [s * .12, .315, .255], o.sobrancelha, , .02]);
  if (pel) for (const s of [-1, 1]) cab.push(['redonda', [.12, .3, .16], [s * .2, .02, .2], F, [0, 0, s * .15], .05]);
  for (const s of [-1, 1]) {
    if (o.orelhas === 'longas') cab.push(['redonda', [.1, .44, .27], [s * .27, .09, 0], O, [0, 0, s * .16], .05], ['redonda', [.09, .16, .2], [s * .31, -.14, .02], sombra(O, 1.35), [0, 0, s * .1], .04]);
    else if (o.orelhas === 'dobradas') cab.push(['redonda', [.15, .16, .09], [s * .18, .4, .02], O, [0, 0, -s * .2], .04], ['redonda', [.14, .1, .08], [s * .21, .42, .08], sombra(O, .8), [.6, 0, -s * .3], .03]);
    else cab.push(['espeto', [.19, .28, .1], [s * .17, .44, 0], O, [0, .78, -s * .12]]);
  }
  if (o.laco) { // topetinho com laço de bolinhas
    cab.push(['redonda', [.14, .2, .13], [0, .46, .06], C, [.15, 0, 0], .05]);
    for (const s of [-1, 1]) { cab.push(['redonda', [.17, .16, .08], [s * .13, .45, .15], o.laco, [0, 0, s * .3], .04]);
      for (const [a, b] of [[.1, .48], [.17, .44], [.13, .41]]) cab.push(['bola', [.035, .035, .02], [s * a, b, .195], '#ffffff']); }
    cab.push(['redonda', [.08, .09, .1], [0, .45, .16], sombra(o.laco, .8), , .03]);
  }
  const cabeca = grupo(malha(cab));
  const olhos = malha([-1, 1].flatMap(s => [['redonda', [.085, .1, .03], [s * .12, 0, 0], '#0d0908', , .03], ['caixa', [.03, .035, .02], [s * .12 + .015, .022, .012], '#fff']]), false, 0, .225, .265);
  const boca = malha([['redonda', [.17, .05, .2], [0, -.02, .1], sombra(F, .85), , .025], ['redonda', [.1, .035, o.lingua ? .27 : .18], [0, .012, o.lingua ? .17 : .13], '#ff7d92', , .015]], false, 0, -.02, .2);
  cabeca.add(olhos, boca); cabeca.position.set(0, .58, .32);
  const rabo = malha([['redonda', [.09, .32, .09], [0, .14, 0], P, , .04], ['redonda', [pel ? .14 : .1, .14, pel ? .14 : .1], [0, .3, 0], pel ? O : P, , .04]], true, 0, .54, -.32);
  const patas = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => malha([['redonda', [.13, .3, .14], [0, -.13, 0], o.patas, , .05], ['redonda', [.14, .09, .18], [0, -.25, .02], sombra(o.patas, 1.08), , .04]], true, a * .12, .3, b * .23));
  corpo.add(tronco, cabeca, rabo, ...patas);
  let t = Math.random() * 9, pisca = 1, bocejo = 0, capa = null;
  const ent = {
    raiz, x: 0, y: 0, z: 0, vy: 0, chao: true, ang: 0, pose: '', raio: .25, nome: o.nome, feliz: 0,
    boceja() { bocejo = 2.4; },
    anima(dt, v) {
      t += dt; const k = Math.min(1, v / 3), s = Math.sin(t * 13); if (ent.lua && !capa) { capa = capacete(.86, .06); cabeca.add(capa); } if (capa) capa.visible = !!ent.lua;
      ent.feliz = Math.max(0, ent.feliz - dt); bocejo = Math.max(0, bocejo - dt);
      raiz.position.set(ent.x, ent.y, ent.z); raiz.rotation.y = ent.ang;
      corpo.position.set(0, Math.abs(s) * .07 * k + (ent.feliz ? Math.abs(Math.sin(t * 9)) * .22 : 0), 0); corpo.rotation.set(0, 0, 0);
      patas.forEach((p, i) => p.rotation.x = s * .8 * k * (i === 0 || i === 3 ? 1 : -1));
      rabo.rotation.set(-.6, 0, Math.sin(t * (ent.feliz ? 26 : 12)) * .55);
      cabeca.rotation.set(Math.sin(t * 1.3) * .06, Math.sin(t * .5) * .25 * (1 - k), 0);
      let abre = k > .2 || ent.feliz ? .35 : .05;
      if (bocejo) { abre = Math.sin(Math.min(1, bocejo / 2.4) * Math.PI) * .95; cabeca.rotation.x = -abre * .55; }
      if (ent.pose === 'senta' && k < .1) { corpo.rotation.x = -.42; corpo.position.y = -.04; patas[2].rotation.x = patas[3].rotation.x = -1; cabeca.rotation.x += .4; }
      if (ent.pose === 'dorme') { corpo.position.y = -.24; patas.forEach((p, i) => p.rotation.x = i < 2 ? -1.45 : 1.45); cabeca.rotation.set(.35, .3, .15); rabo.rotation.set(-1.4, .5, 0); abre = o.lingua ? .1 : 0; tronco.scale.y = 1 + Math.sin(t * 1.5) * .04; }
      boca.rotation.x = abre;
      pisca -= dt; if (pisca < 0) pisca = 1.5 + Math.random() * 3;
      olhos.scale.y = ent.pose === 'dorme' || bocejo || pisca < .1 ? .12 : 1;
    }
  };
  return ent;
}

// Bichinhos que saem do ovo surpresa e passam a morar na ilha.
const B = (cor, barriga, extra, forma = {}) => ({ cor, barriga, extra, ...forma });
const orelhao = (c, d) => [-1, 1].flatMap(s => [['redonda', [.12, .42, .08], [s * .13, .92, 0], c, [0, 0, -s * .12], .04], ['redonda', [.06, .3, .03], [s * .13, .92, .04], d, [0, 0, -s * .12], .02]]);
const orelhinha = c => [-1, 1].map(s => ['espeto', [.18, .2, .1], [s * .18, .8, 0], c, [0, .78, 0]]);
const redondinha = c => [-1, 1].map(s => ['bola', [.18, .18, .1], [s * .2, .76, 0], c]);
const bico = (c, l = .16) => [['redonda', [.18, .09, l], [0, .46, .36], c, , .04]];
export const BICHOS = [
  B('#ffffff', '#ffd9e4', [...orelhao('#ffffff', '#ff9fbd'), ['bola', [.18, .18, .18], [0, .25, -.33], '#ffffff']]),              // coelho
  B('#ffd93d', '#fff0a6', [...bico('#ff8c1a'), ['espeto', [.1, .16, .1], [0, .82, 0], '#ff8c1a']]),                                // pintinho
  B('#5fcf5a', '#d6f7a8', [-1, 1].flatMap(s => [['bola', [.2, .2, .2], [s * .16, .78, .1], '#5fcf5a'], ['bola', [.1, .1, .06], [s * .16, .8, .19], '#16240f']]), { semOlho: true }), // sapo
  B('#ff9ec4', '#ffc9de', [...orelhinha('#ff7fb0'), ['redonda', [.22, .14, .1], [0, .44, .34], '#ff6fa3', , .05]]),              // porquinho
  B('#ff8a3c', '#fff1e0', [...orelhinha('#ff8a3c'), ['redonda', [.18, .18, .42], [0, .32, -.42], '#ff8a3c', [.6, 0, 0], .08], ['redonda', [.13, .13, .14], [0, .47, -.6], '#fff', [.6, 0, 0], .06]]), // raposa
  B('#2c3550', '#ffffff', [...bico('#ffae2b', .12), ...[-1, 1].map(s => ['redonda', [.07, .34, .22], [s * .32, .35, 0], '#2c3550', [0, 0, s * .3], .03])]),  // pinguim
  B('#7ad1ff', '#e4f6ff', [['cone', [.12, .34, .12], [0, .92, .1], '#ffd23f'], ['redonda', [.12, .2, .44], [0, .78, -.1], '#ff8fd8', , .05]]), // unicórnio
  B('#4fbf87', '#ffe9a8', [0, 1, 2, 3].map(i => ['espeto', [.13, .2, .1], [0, .82 - i * .16, -.12 - i * .1], '#ff7043', [-.4 - i * .25, .78, 0]]).concat([['redonda', [.18, .14, .46], [0, .2, -.42], '#4fbf87', [.15, 0, 0], .06]])), // dinossauro
  B('#c8a27c', '#f7e6d0', [...redondinha('#a97f58')]),                                                                           // ursinho
  B('#ffcf33', '#fff', [['redonda', [.58, .1, .56], [0, .3, 0], '#2a2118', , .05], ['redonda', [.58, .1, .56], [0, .52, 0], '#2a2118', , .05], ...[-1, 1].map(s => ['redonda', [.3, .04, .22], [s * .36, .68, -.12], '#dff6ff', [0, 0, s * .5], .02])]), // abelha
  B('#9a7bff', '#e6dcff', [...[-1, 1].map(s => ['cone', [.1, .22, .1], [s * .15, .84, 0], '#ffd23f', [0, 0, -s * .3]]), ['redonda', [.12, .12, .4], [0, .22, -.4], '#7a5be0', [.3, 0, 0], .05]]), // dragãozinho
  B('#8a93a6', '#c9cfdb', [...redondinha('#6f788c'), ['redonda', [.14, .4, .14], [0, .32, .42], '#8a93a6', [.3, 0, 0], .06]]),     // elefantinho
  B('#6cc04a', '#ffe08a', [['bola', [.74, .5, .72], [0, .4, -.1], '#c97a3a'], ['bola', [.5, .2, .5], [0, .6, -.1], '#e39a55']], { cabecaBaixa: true }), // tartaruga
  B('#ff6b6b', '#ffd0c2', [...[-1, 1].flatMap(s => [['redonda', [.2, .2, .18], [s * .45, .42, .18], '#ff6b6b', , .07], ['redonda', [.08, .2, .08], [s * .16, .78, .08], '#ff6b6b', , .03]])]), // siri
];
export function bichinho(i) {
  const o = BICHOS[i % BICHOS.length], ouro = i >= BICHOS.length, c = ouro ? '#ffc61a' : o.cor;
  const p = [
    ['redonda', [.56, .6, .52], [0, .42, 0], c, , .18], ['redonda', [.38, .32, .06], [0, .28, .25], ouro ? '#fff2b0' : o.barriga, , .03],
    ['redonda', [.15, .1, .2], [-.13, .07, .04], c, , .05], ['redonda', [.15, .1, .2], [.13, .07, .04], c, , .05],
    ...o.extra
  ];
  if (!o.semOlho) for (const s of [-1, 1]) p.push(['redonda', [.08, .11, .03], [s * .14, .57, .262], '#1a1310', , .03], ['caixa', [.03, .03, .02], [s * .14 + .015, .59, .276], '#fff']);
  for (const s of [-1, 1]) p.push(['redonda', [.08, .045, .02], [s * .2, .49, .255], '#ff8f9c', , .01]);
  const raiz = grupo(malha(p));
  let t = Math.random() * 9;
  const ent = {
    raiz, x: 0, y: 0, z: 0, ang: 0, alvo: null, pausa: Math.random() * 3, raio: .25, vy: 0, chao: true, feliz: 0,
    anima(dt, v) {
      t += dt; ent.feliz = Math.max(0, ent.feliz - dt);
      const h = v > .1 || ent.feliz ? Math.abs(Math.sin(t * 8)) : 0;
      raiz.position.set(ent.x, ent.y + h * .28, ent.z); raiz.rotation.y = ent.ang;
      raiz.scale.set(1 + (1 - h) * .03, 1 - Math.sin(t * 2.5) * .02, 1);
    }
  };
  return ent;
}

export function carrinho(cor, cor2) {
  const g = grupo(malha([
    ['redonda', [1.5, .42, 2.5], [0, .52, 0], cor, , .18], ['redonda', [1.52, .14, 2.54], [0, .4, 0], cor2, , .06],
    ['redonda', [1.1, .3, .5], [0, .8, -.75], cor, , .14], ['redonda', [1.2, .4, .22], [0, .88, .82], cor2, , .1],
    ['redonda', [.28, .2, .08], [-.45, .58, -1.24], '#fff6c2', , .04], ['redonda', [.28, .2, .08], [.45, .58, -1.24], '#fff6c2', , .04],
    ['anel', [.42, .42, .42], [0, .98, -.4], '#222b3a', [-.5, 0, 0]], ['redonda', [1.7, .1, .4], [0, 1.15, 1.18], cor2, , .05], ['caixa', [.1, .4, .1], [-.5, .9, 1.15], cor], ['caixa', [.1, .4, .1], [.5, .9, 1.15], cor],
  ]));
  const rodas = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => { const r = malha([['cil', [.6, .32, .6], [0, 0, 0], '#232a36', [0, 0, Math.PI / 2]], ['cil', [.3, .34, .3], [0, 0, 0], '#ffe066', [0, 0, Math.PI / 2]], ['caixa', [.35, .3, .06], [0, 0, 0], '#ffffff']]); r.position.set(a * .72, .3, b * .8); g.add(r); return r; });
  g.userData.roda = d => rodas.forEach(r => r.rotation.x -= d / .3);
  return g;
}

// Os amigos que moram na ilha (personagens inventados).
export function amigos() {
  const base = { olhos: '#2a1810', gola: '#ffffff', tenis: '#3a2a20' };
  const veste = (o, chapeu) => { const e = crianca({ ...base, ...o }); e.cabeca.add(malha(chapeu)); return e; };
  const tico = veste({ pele: '#e7b48c', cabelo: '#8a3b1e', camisa: ['#ff5a5f', '#ffffff'], shorts: '#273043' }, [
    ['redonda', [1.1, .16, .5], [0, .74, .12], '#273043', , .07], ['redonda', [.86, .34, .5], [0, .93, 0], '#273043', , .14], ['redonda', [.9, .06, .54], [0, .83, .02], '#ffd23f', , .03], ['bola', [.18, .16, .06], [0, .96, .25], '#fff'],
    ['redonda', [.2, .2, .05], [.19, .375, .36], '#1a1a1a', , .04], ['caixa', [.5, .03, .03], [.1, .5, .355], '#1a1a1a', [0, 0, -.5]]]);
  const luna = veste({ pele: '#8a5a3c', cabelo: '#1a1210', camisa: ['#ffffff', '#ffffff', '#ff9f1c'], shorts: '#ffffff', tenis: '#ff9f1c' }, [
    ['redonda', [1.02, .3, .9], [0, .86, -.04], '#f4f7ff', , .14], ['redonda', [1.02, .9, .24], [0, .42, -.42], '#f4f7ff', , .1], ['redonda', [.16, .8, .7], [-.48, .42, -.06], '#f4f7ff', , .07], ['redonda', [.16, .8, .7], [.48, .42, -.06], '#f4f7ff', , .07], ['redonda', [1.02, .16, .86], [0, .0, -.02], '#d8e0f0', , .07],
    ['cil', [.05, .3, .05], [.36, 1.14, 0], '#9aa6bf'], ['bola', [.14, .14, .14], [.36, 1.32, 0], '#ff5a5f']]);
  const flor = veste({ pele: '#c98f68', cabelo: '#d8d4d0', camisa: ['#5fcf5a', '#fff6c2'], shorts: '#7a5be0' }, [
    ['cil', [1.5, .08, 1.5], [0, .78, 0], '#ffdf8a'], ['cil', [.8, .34, .8], [0, .95, 0], '#ffe7a3'], ['cil', [.83, .1, .83], [0, .85, 0], '#ff5a8a'], ['bola', [.2, .2, .1], [.26, .86, .4], '#ffffff'], ['bola', [.1, .1, .1], [.26, .86, .45], '#ffd23f']]);
  const zeca = veste({ pele: '#f0c6a0', cabelo: '#5a3a1e', camisa: ['#ffffff'], shorts: '#33507a' }, [
    ['cil', [.76, .26, .76], [0, .84, 0], '#ffffff'], ['redonda', [.98, .4, .94], [0, 1.12, 0], '#ffffff', , .2], ['redonda', [.24, .06, .05], [0, .22, .36], '#5a3a1e', , .02]]);
  // robô
  const raiz = grupo(malha([
    ['redonda', [.7, .62, .56], [0, .62, 0], '#33b6ff', , .1], ['redonda', [.42, .28, .06], [0, .64, .28], '#dff6ff', , .04], ...['#ff5a5f', '#ffd23f', '#5fcf5a'].map((c, i) => ['bola', [.09, .09, .05], [-.12 + i * .12, .64, .32], c]),
    ['redonda', [.84, .62, .6], [0, 1.3, 0], '#e8eef8', , .14], ['redonda', [.66, .4, .06], [0, 1.3, .3], '#1f2a44', , .06], ['bola', [.13, .17, .05], [-.16, 1.33, .34], '#6ff7ff'], ['bola', [.13, .17, .05], [.16, 1.33, .34], '#6ff7ff'], ['redonda', [.22, .04, .03], [0, 1.19, .34], '#6ff7ff', , .015],
    ['cil', [.05, .28, .05], [0, 1.74, 0], '#9aa6bf'], ['bola', [.18, .18, .18], [0, 1.92, 0], '#ff5a5f'], ['cil', [.36, .24, .36], [-.5, .8, 0], '#ffd23f', [0, 0, 1.57]], ['cil', [.36, .24, .36], [.5, .8, 0], '#ffd23f', [0, 0, 1.57]],
    ['redonda', [.16, .4, .2], [-.52, .52, 0], '#9aa6bf', , .06], ['redonda', [.16, .4, .2], [.52, .52, 0], '#9aa6bf', , .06], ['cil', [.46, .66, .46], [0, .24, 0], '#273043', [0, 0, 1.57]]]));
  let t = 0; const bip = { raiz, x: 0, y: 0, z: 0, ang: 0, pose: '', raio: .4, anima(dt) { t += dt; raiz.position.set(bip.x, bip.y + (bip.pose === 'festa' ? Math.abs(Math.sin(t * 7)) * .3 : 0), bip.z); raiz.rotation.set(0, bip.ang + (bip.pose ? Math.sin(t * 5) * .4 : 0), Math.sin(t * 2) * .03); } };
  return { tico: [tico, 14.4, 7.6, .3], luna: [luna, 13.6, -7.4, .4], bip: [bip, -13.2, -7.2, -.3], flor: [flor, -11.6, -12.2, .5], zeca: [zeca, 3.4, -1.6, -.5] };
}
