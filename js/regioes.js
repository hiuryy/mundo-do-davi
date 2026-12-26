// As terras do mapa grande: ele chega nelas andando pelas pontes. Cada uma é montada uma vez, antes de ele chegar perto.
import { T, malha, malhas, junta, material, materialSombra, grupo, giro, limita, sorteio } from './pecas.js';
import { cena, tempo, fila, mao, lado } from './minijogos.js';
import { TERRAS, MEIA, abreTerra, chao, grades, muros, pontesDe } from './terras.js';
import { som } from './som.js';
import { icone, caixa } from './icones.js';

export const CORES = ['#ff4f5e', '#ff9f1c', '#ffd23f', '#5fcf5a', '#33b6ff', '#9a7bff', '#ff8fd8'];
export const ia = G => !G.par; // quem acompanha é o computador (a outra criança não entrou)
const M4 = new T.Matrix4(), COR = new T.Color();

// ───────── O que toda região tem: andar, companhia, rodinhas, saída, descanso e progresso ─────────
export function regiao(R) { abreTerra(R.id);
  return Object.assign(R, { regiao: true, fisica: true, fila: [], g: null, acha: id => R.brinquedos.find(b => b.id === id),
    monta(G) { R.g = cena(G); R.op = { L: [], base: 0, ilha: false, terra: R.id }; R.brinquedos = []; R.SB = []; R.constroi(G);
      const m = new T.Mesh(junta(R.SB), materialSombra); m.renderOrder = 1; R.g.add(m); R.SB = null;
      for (const b of R.brinquedos) if (!b.semRoda) { b.anel = G.fazAnel(b.cor); b.anel.position.set(b.x, .1, b.z); R.g.add(b.anel); }
      const mi = new T.Group(), q = new T.Box3(), v = new T.Vector3(); for (const o of [...R.g.children]) if (!o.isInstancedMesh && o.material !== materialSombra && q.setFromObject(o).getSize(v).length() < 4.6) mi.add(o); R.g.add(mi); R.finos = [mi]; // miudezas: de longe nem são desenhadas
      R.espalha(G); },
    solido(x, z, w, d, h, y0 = 0) { R.op.L.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0, y1: h }); },
    // chão, cerquinha com passagem em cada ponte, e árvores em volta
    terreno(P, sorte, cores, arvores) { const l = R.lim = TERRAS[R.id].lim, Q = pontesDe(R.id), livre = (z, v, k) => Q.every(q => q.z !== z || Math.abs(q.meu - v) > 1 || Math.abs(q.c - k) > MEIA + .25); chao(P, R.id, sorte, cores); muros(R.id, R.op.L); grades(R.id, R.op.L);
      for (const [z, v, f, a, b] of [[true, l.z0, l.z0 - .5, l.x0, l.x1], [true, l.z1, l.z1 + .4, l.x0, l.x1], [false, l.x0, l.x0 - .6, l.z0, l.z1], [false, l.x1, l.x1 + .6, l.z0, l.z1]]) { const n = Math.round((b - a) / 2), t = (b - a) / n; for (let i = 0; i <= n; i++) { const k = a + i * t; if (livre(z, v, k)) P.push(['redonda', [.36, 1, .36], z ? [k, .5, f] : [f, .5, k], CORES[(i + (v > 0) * 3) % 7], , .1]); if (i < n && livre(z, v, k) && livre(z, v, k + t) && livre(z, v, k + t / 2)) P.push(['caixa', z ? [t, .16, .1] : [.1, .16, t], z ? [k + t / 2, .6, f] : [f, .6, k + t / 2], '#fff']); } }
      for (const [x0, z0, c] of arvores) { const x = limita(x0, l.x0 - 2.5, l.x1 + 2.5), z = limita(z0, l.z0 - 2.5, l.z1 + 2); if (Q.some(q => Math.abs(q.de({ x, z }) - q.c) < MEIA + 1.8 && (q.ao({ x, z }) - q.meu) * q.s > -2)) continue; const [a, b] = [['#3fae49', '#56c55e'], ['#ff8fc0', '#ffb3d5'], ['#ffcf2e', '#ffe066']][c]; P.push(['redonda', [.6, 2, .6], [x, .8, z], '#9a6238', , .1], ['redonda', [2.8, 1.9, 2.6], [x, 2.5, z], a, , .5], ['redonda', [1.8, 1.3, 1.8], [x + .2, 3.7, z], b, , .4]); } },
    // oito estrelas escondidas por dia em cada terra
    espalha(G) { const n = 8, r = sorteio(G.numDia() * 17 + R.id.length * 101 + R.id.charCodeAt(0)), l = R.lim; R.estrelas = []; for (let i = 0; R.estrelas.length < n && i < 500; i++) { const x = l.x0 + 1.2 + r() * (l.x1 - l.x0 - 2.4), z = l.z0 + 1.2 + r() * (l.z1 - l.z0 - 2.4); if (R.op.L.some(s => x > s.x0 - .8 && x < s.x1 + .8 && z > s.z0 - .8 && z < s.z1 + .8) || R.brinquedos.some(b => Math.hypot(b.x - x, b.z - z) < 1.9) || R.estrelas.some(e => Math.hypot(e.x - x, e.z - z) < 4)) continue; R.estrelas.push({ x, z }); }
      if (!R.iEst) { R.iEst = new T.InstancedMesh(G.geoEstrela, G.matEstrela, n); R.iEst.frustumCulled = false; R.g.add(R.iEst); } R.iEst.count = R.estrelas.length; R.diaEst = G.S.dia; R.giraEstrelas(G); },
    giraEstrelas(G) { const m = R.memoria(G); R.estrelas.forEach((e, i) => { const k = m.pegas.includes(i) ? 0 : 1; M4.makeRotationY(G.t * 2 + i).scale({ x: k, y: k, z: k }); M4.setPosition(e.x, .85 + Math.sin(G.t * 2.4 + i) * .12, e.z); R.iEst.setMatrixAt(i, M4); }); R.iEst.instanceMatrix.needsUpdate = true; },
    pegaEstrelas(G) { if (R.diaEst !== G.S.dia) R.espalha(G); const m = R.memoria(G), h = G.heroi; R.estrelas.forEach((e, i) => { if (!m.pegas.includes(i) && h.y < 1.6 && Math.hypot(e.x - h.x, e.z - h.z) < 1) { m.pegas.push(i); G.ganhaEstrela(); som.toca('estrela', Math.min(7, m.pegas.length)); G.confete(e.x, 1, e.z, 10, 3, ['#ffd23f', '#fff']); G.salva(); } }); R.giraEstrelas(G); },
    memoria(G) { const r = G.S.regioes; let m = r[R.id]; if (!m || !Array.isArray(m.hoje)) m = r[R.id] = { visitas: 0, dia: '', hoje: [], pegas: [] }; if (m.dia !== G.S.dia) { m.dia = G.S.dia; m.hoje = []; m.pegas = []; m.vez = {}; } if (!m.vez || typeof m.vez !== 'object') m.vez = {}; m.pegas ||= []; return m; },
    // cada vez que ele termina de novo no mesmo dia, a brincadeira fica um pouco maior (até a terceira)
    mais: (G, id) => Math.min(2, R.memoria(G).vez[id] || 0),
    // chegou andando pela ponte: nada pula nem fecha, só começa a valer
    chega(G) { R.fila = []; R.passeio = null; R.indo = false; R.sono = 0; R.dica = null; R.eraIA = ia(G); R.brinquedos.forEach(b => { b.carga = 0; b.saiu = false; });
      if (!(G.t - R.disse < 60)) { R.disse = G.t; const m = R.memoria(G); m.visitas++; G.salva(); tempo(R, .4, () => G.diz(R.id)); } },
    // brincou: a primeira vez do dia vale uma estrela; brincou em tudo, tem festa e troféu
    brincou(G, b) { G.aventuras?.fez(R.id, b.id); const m = R.memoria(G); if (m.hoje.includes(b.id)) { if (R.rodadas && (m.vez[b.id] || 0) < 3) { m.vez[b.id] = (m.vez[b.id] || 1) + 1; G.ganhaEstrela(); G.salva(); } return; } m.hoje.push(b.id); m.vez[b.id] = 1; G.ganhaEstrela(); som.toca('estrela'); G.confete(G.heroi.x, G.heroi.y + 1.6, G.heroi.z, 30, 5);
      if (R.brinquedos.every(q => m.hoje.includes(q.id))) { if (!G.S.trofeus.includes(R.id)) G.S.trofeus.push(R.id); tempo(R, 2.5, () => { G.fogos = 5; som.toca('vitoria'); G.diz(R.id + 'Fim'); G.caes.forEach(c => c.feliz = 4); }); }
      G.salva(); },
    sobe(G, b, P) { const h = G.heroi; h.alvo = null; h.quer = 0; h.vy = 0; h.pose = ''; R.passeio = Object.assign(P, { b, t: 0, de: G.t, parado: 0 }); som.toca('botao'); G.diz(b.id); },
    desce(G, x, z) { const h = G.heroi, q = G.prima; R.passeio?.larga?.(G); R.passeio = null; for (const e of ia(G) ? [h, q] : [h]) { e.raiz.rotation.x = 0; e.pose = ''; e.vy = 0; e.chao = true; } if (x !== undefined) { h.x = x; h.z = z; h.y = 0; if (ia(G)) { q.x = x + 1.9; q.z = z + .3; q.y = 0; } h.quer = 0; } },
    fecha(G) { if (R.indo) return; R.indo = true; G.cortina(() => { R.desce(G); G.volta(false, { x: 0, z: -12.5 }); }); },
    toca(G, x, y) { const h = G.heroi, r = G.u * 7; if (R.indo) return; if (R.passeio) { R.passeio.parado = 0; R.passeio.toque?.(G, x, y); return; }
      if (R.tocou?.(G, x, y, r)) return;
      for (const c of G.caes) if (G.perto(x, y, c.x, c.y + .5, c.z, r)) { G.carinho(c); return; }
      if (G.perto(x, y, G.prima.x, G.prima.y + .9, G.prima.z, r)) { if (!ia(G)) { G.dupla.evento('c'); G.coracao(G.prima.x, G.prima.y + 2.1, G.prima.z); som.toca('psiu'); return; } const m = R.memoria(G), b = R.brinquedos.find(b => !m.hoje.includes(b.id)) || R.brinquedos[(G.sorte() * R.brinquedos.length) | 0]; R.dica = { b, ate: G.t + 5 }; G.diz(b.id); return; }
      for (const b of R.brinquedos) if (G.perto(x, y, b.x, b.alto, b.zp ?? b.z, r)) { h.alvo = { x: b.x, z: b.z }; h.tAlvo = 0; som.toca('botao'); return; }
      const c = G.noChao(x, y), l = R.lim; if (c && !G.alvoNoMapa(c)) { c.x = limita(c.x, l.x0 + .5, l.x1 - .5); c.z = limita(c.z, l.z0 + .5, l.z1 - .5); h.alvo = c; h.tAlvo = 0; som.toca('aqui'); G.marca = { ...c, v: 1 }; } },
    passo(G, dt) { fila(R, dt); if (G.jogo !== R) return; const h = G.heroi, q = G.prima, P = R.passeio, so = ia(G);
      if (so !== R.eraIA) { R.eraIA = so; q.raiz.rotation.x = 0; q.pose = ''; if (!so) { G.par.pula = true; som.toca('tcharam'); } else { q.y = 0; q.vy = 0; } }
      if (P) { P.t += dt; P.parado += dt; h.chao = q.chao = true; h.coiote = 0; const m = G.manche(); if (!P.preso && P.t > .6 && ((m && m.q > .5) || h.quer > P.de)) { const [x, z] = P.saida; som.toca('pulo'); R.desce(G, x, z); P.b.saiu = false; } else { P.passo(G, dt, P); if (P.quieto) { h.anima(dt, 0); if (so) q.anima(dt, 0); } } if (R.passeio) { if (!so) G.moveParceiro(dt); G.seguemCaes(dt, R.op); } }
      else { const v = R.vel = R.indo ? 0 : G.controla(dt, R.op); if (v > .5 && h.pose) h.pose = ''; h.anima(dt, v); G.passos(dt, v); G.seguem(dt, R.op); R.pegaEstrelas(G); if (!R.indo) R.rodas(G, dt); }
      R.vive(G, dt); if (R.passeio?.cam) G.camera(...R.passeio.cam); else G.camSegue();
      if (G.horaDeDescansar() && !R.passeio && !R.indo) { if (!R.sono) { R.sono = G.t + 4.5; G.caes[0].boceja(); som.toca('bocejo'); G.diz('sono'); } else if (G.t > R.sono) R.fecha(G); } },
    rodas(G, dt) { const h = G.heroi; for (const b of R.brinquedos) { if (b.semRoda) continue; const d = Math.hypot(b.x - h.x, b.z - h.z), r = 1.1; if (d > r || h.y > 1) { b.saiu ||= d > r + .5; b.carga = Math.max(0, b.carga - dt * 2); continue; } if (!b.saiu || R.sono) continue;
        b.carga += dt / .75; if (b.carga >= 1) { b.carga = 0; b.saiu = false; b.comeca(G); return; } } },
    sombras(G, S) { for (const e of [G.heroi, G.prima, ...G.caes]) if (e.y < 6) S(e.x, R.passeio && (e === G.heroi || e === G.prima) ? 0 : G.chaoEm(e, R.op.L), e.z, 1 * limita(1 - e.y * .1, .4, 1)); },
    desenha(G, x) { const m = R.memoria(G), h = G.heroi, u = G.u, vis = [];
      if (!R.passeio) for (const b of R.brinquedos) { const d = Math.hypot(b.x - h.x, b.z - h.z), q = G.tela(b.x, b.alto, b.zp ?? b.z); if (d < 1.6 && b.semRoda) continue; if (d < 16 && q.ok && q.x > -50 && q.x < G.W + 50) vis.push([d, b, q]); }
      vis.sort((a, b) => b[0] - a[0]).forEach(([d, b, q]) => { const nova = !m.hoje.includes(b.id), dica = R.dica?.b === b && G.t < R.dica.ate; G.placa(x, '', q.x, q.y, u * (dica ? 6.6 : 4.6) * limita(1.2 - d * .025, .7, 1.1), dica || (nova && d < 6), !nova, b.cor, b.ic);
        if (b.carga > 0) { const c = G.tela(b.x, .1, b.z); x.strokeStyle = '#fff'; x.lineWidth = u * 1.6; x.lineCap = 'round'; x.beginPath(); x.arc(c.x, c.y - u * 14, u * 5, -Math.PI / 2, -Math.PI / 2 + b.carga * 6.283); x.stroke(); } });
      if (R.passeio?.toque && R.passeio.parado > 2.5) { const t = R.passeio.mao ? R.passeio.mao(G) : h, p = t && G.tela(t.x, t.y + .6, t.z); if (p) mao(G, x, p.x + u * 5, p.y); }
      R.mostra?.(G, x);
      const L = R.brinquedos, r = u * 4, w = L.length * r * 2.3 + r * .6; x.fillStyle = 'rgba(255,255,255,.82)'; caixa(x, G.W / 2 - w / 2, u * 1.6, w, r * 2.5, r * 1.1); x.fill();
      L.forEach((b, i) => { const X = G.W / 2 + (i - (L.length - 1) / 2) * r * 2.3, Y = u * 1.6 + r * 1.25, f = m.hoje.includes(b.id); x.fillStyle = f ? b.cor : 'rgba(60,90,140,.16)'; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.globalAlpha = f ? 1 : .5; icone(x, b.ic, X, Y, r * 1.5); x.globalAlpha = 1; }); },
    resumo: () => R.passeio ? { b: R.passeio.b.id, ...R.conta?.() } : null,
    sai(G) { R.desce(G); R.dica = null; R.sono = 0; G.heroi.quer = 0; }
  });
}

// ───────── Praça das Brincadeiras ─────────
const pula = { x: -10.5, z: -5, w: 8.4, d: 7 }, piscina = { x: 10.5, z: -5, w: 7.4, d: 6 }, pista = { x: 0, z: 1.2, l: 5 };
const NBOL = 170, RB = .25;
const curva = k => [.36 + 2.62 * (.5 + .5 * Math.cos(Math.PI * k)), -9.6 + 5.5 * k]; // altura e z ao longo do escorregador
export const sentado = (e, x, y, z, ang) => { e.x = x; e.y = y; e.z = z; e.ang = ang; e.pose = 'senta'; };

const praca = regiao({ id: 'praca',
  constroi(G) { const P = [], g = praca.g, S = praca.solido, r = sorteio(21), SB = praca.SB, sm = (x, z, w, d = w, t = 'disco') => SB.push([t, [w, 1, d], [x, .085, z], '#000']);
    praca.terreno(P, r, ['#84de5c', '#79d453'], [[-20, -12, 0], [-13, -17, 1], [-5.5, -18, 2], [4, -17.4, 0], [12, -17.6, 1], [20, -13, 2], [21, -3, 0], [-21, -3, 1], [-20.5, 6, 2], [21, 7, 1]]);
    P.push(['cil', [9.6, .09, 9.6], [0, 0, 1.2], '#ffe9c7'], ['cil', [8.8, .11, 8.8], [0, 0, 1.2], '#fff6e4']); for (let i = 0; i < 6; i++) P.push(['cil', [1.3, .08, 1], [(i % 2 - .5) * .3, .01, 6.6 + i * 1.15], i % 2 ? '#fff1d6' : '#f7e2bd', [0, i, 0]], ['cil', [1, .08, 1.3], [-5.6 - i * 1.5, .01, 1.2 + (i % 2 - .5) * .3], i % 2 ? '#fff1d6' : '#f7e2bd', [0, i, 0]]);
    for (let i = 0; i < 40; i++) { const x = -16 + r() * 32, z = -12.6 + r() * 24; if (Math.hypot(x, z - 1) < 6 || [pula, piscina].some(q => Math.abs(x - q.x) < q.w / 2 + .5 && Math.abs(z - q.z) < q.d / 2 + .5)) continue; P.push(['caixa', [.06, .3, .06], [x, .15, z], '#4aa83a'], ['redonda', [.26, .1, .26], [x, .32, z], CORES[i % 7], , .05]); }
    // pula-pula gigante
    { const { x, z, w, d } = pula; P.push(['redonda', [w, .3, d], [x, .14, z], '#ff5a8a', , .12], ['redonda', [w - .9, .32, d - .9], [x, .15, z], '#2b3350', , .1]); for (let i = 0; i < 3; i++) P.push(['redonda', [(w - 2) * (1 - i * .3), .33 + i * .005, (d - 2) * (1 - i * .3)], [x, .15, z], i % 2 ? '#3b4674' : '#4a5aa0', , .1]);
      S(x, z, w, d, .3); sm(x - .3, z - .3, w + .7, d + .7, 'topo'); for (const a of [-1, 1]) for (const b of [-1, 1]) { P.push(['redonda', [.4, 2.6, .4], [x + a * w / 2, 1.3, z + b * d / 2], '#ffd23f', , .12], ['bola', [.7, .7, .7], [x + a * w / 2, 2.8, z + b * d / 2], '#ff4f5e']); S(x + a * w / 2, z + b * d / 2, .4, .4, 2.6); } }
    // piscina de bolinhas
    { const { x, z, w, d } = piscina; P.push(['caixa', [w, .06, d], [x, .1, z], '#33b6ff']); for (const s of [-1, 1]) { P.push(['redonda', [w + .7, .42, .5], [x, .2, z + s * d / 2], '#5ac8fa', , .16], ['redonda', [.5, .42, d + .7], [x + s * w / 2, .2, z], '#ffd23f', , .16]); S(x, z + s * d / 2, w + .7, .5, .41); S(x + s * w / 2, z, .5, d + .7, .41); }
      const geo = new T.SphereGeometry(RB, 7, 5); geo.setAttribute('color', new T.BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(1), 3)); const im = praca.im = new T.InstancedMesh(geo, material, NBOL); im.frustumCulled = false; g.add(im);
      praca.bolas = Array.from({ length: NBOL }, (_, i) => { im.setColorAt(i, COR.set(CORES[i % 7])); return { x: x + (r() - .5) * (w - 1.1), z: z + (r() - .5) * (d - 1.1), y: .28 + (i % 3) * .13, y0: .28 + (i % 3) * .13, vx: 0, vy: 0, vz: 0 }; }).map(b => Object.assign(b, { cx: b.x, cz: b.z })); praca.poeBolas(); }
    // escorregador
    { for (let i = 0; i < 7; i++) { P.push(['redonda', [.56, .16, 1.1], [-4.2 + i * .5, .3 + i * .42, -10.5], CORES[i], , .05]); } for (const s of [-1, 1]) P.push(['caixa', [4.6, .12, .1], [-2.6, 1.75 + .75, -10.5 + s * .62], '#fff', [0, 0, .7]], ['caixa', [4.6, .14, .12], [-2.6, 1.5, -10.5 + s * .56], '#5d6680', [0, 0, .7]]);
      P.push(['redonda', [2.2, .2, 2], [0, 2.92, -10.5], '#ffd23f', , .08]); for (const a of [-1, 1]) for (const b of [-1, 1]) P.push(['redonda', [.2, 5, .2], [a * 1, 2.5, -10.5 + b * .9], '#33b6ff', , .06]); P.push(['cone', [3.2, 1.3, 3.2], [0, 5.5, -10.5], '#ff4f5e'], ['bola', [.4, .4, .4], [0, 6.2, -10.5], '#ffd23f'], ['caixa', [2, .7, .1], [0, 3.4, -11.4], '#9a7bff']);
      const N = 9; for (let i = 0; i < N; i++) { const [y0, z0] = curva(i / N), [y1, z1] = curva((i + 1) / N), l = Math.hypot(y1 - y0, z1 - z0) + .06, a = Math.atan2(y0 - y1, z1 - z0), Y = (y0 + y1) / 2, Z = (z0 + z1) / 2; P.push(['caixa', [1.3, .12, l], [0, Y - .06, Z], i % 2 ? '#ff7a5c' : '#ff9481', [a, 0, 0]]); for (const s of [-1, 1]) P.push(['caixa', [.14, .4, l], [s * .7, Y + .06, Z], '#ff4f5e', [a, 0, 0]]); }
      P.push(['redonda', [.3, 1.5, .3], [0, .7, -7.2], '#33b6ff', , .08]); S(-1.6, -10.5, 5.4, 1.6, 4); S(0, -7, 1.7, 5.6, 3); sm(-.4, -8.3, 2.6, 8, 'topo'); sm(-2.8, -10.7, 3.6, 1.6, 'topo'); }
    // balanço
    { const X = -10, Z = 4.6; for (const s of [-1, 1]) for (const b of [-1, 1]) P.push(['redonda', [.24, 3.9, .24], [X + s * 2.6, 1.8, Z + b * .75], '#ff9f1c', [-b * .36, 0, 0], .07]); P.push(['redonda', [5.6, .26, .26], [X, 3.6, Z], '#ffd23f', , .1]); for (const s of [-1, 1]) S(X + s * 2.6, Z, .4, 1.8, 3.6); sm(X, Z, 5, 2);
      praca.cad = [-1, 1].map(s => { const b = grupo(malha([['caixa', [.05, 2.9, .05], [-.36, -1.45, 0], '#5d6680'], ['caixa', [.05, 2.9, .05], [.36, -1.45, 0], '#5d6680'], ['redonda', [.9, .12, .5], [0, -2.9, 0], s < 0 ? '#ff4f5e' : '#33b6ff', , .05]])); b.position.set(X + s * 1.2, 3.6, Z); g.add(b); return b; }); }
    // gangorra
    { const X = 10, Z = 4.6; P.push(['cone', [1.5, 1.1, 1.3], [X, .5, Z], '#33b6ff']); sm(X, Z - .1, 6.6, 1.3); S(X, Z, 6.2, .7, .9);
      praca.tab = grupo(malha([['redonda', [6.4, .18, .8], [0, 0, 0], '#ff4f5e', , .07], ['redonda', [.9, .1, .82], [-2.6, .1, 0], '#ffd23f', , .04], ['redonda', [.9, .1, .82], [2.6, .1, 0], '#ffd23f', , .04], ...[-1, 1].flatMap(s => [['caixa', [.08, .5, .08], [s * 2, .3, 0], '#5d6680'], ['redonda', [.12, .1, .7], [s * 2, .55, 0], '#fff', , .04]])])); praca.tab.position.set(X, .98, Z); g.add(praca.tab); }
    // pista de dança: azulejos que mudam de cor
    { const geo = junta([['redonda', [.94, .12, .94], [0, 0, 0], '#fff', , .05]]), im = praca.piso = new T.InstancedMesh(geo, material, 25); im.frustumCulled = false; for (let i = 0; i < 25; i++) { im.setMatrixAt(i, M4.makeTranslation(pista.x - 2 + i % 5, .08, pista.z - 2 + (i / 5 | 0))); im.setColorAt(i, COR.set(CORES[i % 7])); } g.add(im); }
    g.add(malhas(P));
    Object.assign(praca, { bal: { a: .12, v: 0 }, gang: { a: -.3, para: -1 }, pulos: 0, danca: 0, tPiso: 0, mexe: 1 });
    praca.brinquedos.push(
      { id: 'pula', ic: 'trampolim', cor: '#ff5a8a', x: pula.x, z: pula.z, alto: 3.2, semRoda: true },
      { id: 'escorrega', ic: 'escorrega', cor: '#5ac8fa', x: -5.4, z: -9.2, alto: 3, comeca: praca.escorregar },
      { id: 'bolinhas', ic: 'bolinhas', cor: '#ffd23f', x: piscina.x, z: piscina.z, alto: 2.4, semRoda: true },
      { id: 'balanco', ic: 'balanco', cor: '#ffb52b', x: -10, z: 7.4, alto: 4.6, zp: 4.6, comeca: praca.balancar },
      { id: 'danca', ic: 'nota', cor: '#ffe066', x: pista.x, z: pista.z, alto: 2.4, semRoda: true },
      { id: 'gangorra', ic: 'gangorra', cor: '#8fe0a0', x: 10, z: 7.2, alto: 3, zp: 4.6, comeca: praca.gangorrar }); },
  poeBolas() { const im = praca.im; praca.bolas.forEach((b, i) => im.setMatrixAt(i, M4.makeTranslation(b.x, b.y, b.z))); im.instanceMatrix.needsUpdate = true; },
  conta: () => ({ a: Math.round((praca.passeio.b.id === 'gangorra' ? praca.gang.a : praca.bal.a) * 1000) / 1000 }),
  evento(G, a, b) { if (a === 'g' && (b === 1 || b === -1)) { praca.gang.para = b; if (praca.passeio) praca.passeio.parado = 0; som.toca('gangorra', b > 0 ? 1 : 0); } },
  parNo: (G, id) => !ia(G) && G.par.m === 'praca' && G.par.k?.b === id,
  // escorregador: sobe a escada, senta e desce; a Heloísa vem logo atrás
  escorregar(G) { const onde = (e, t, lado) => { const D = 1.9, d = t < 0 ? 0 : t; if (d < D) { const k = d / D; e.x = -4.6 + 3.6 * k; e.y = Math.max(0, Math.min(3.02, (k - .06) * 3.5)); e.z = -10.5; e.ang = Math.PI / 2; e.pose = ''; return t < 0 ? 0 : 3; } if (d < D + .4) { const k = (d - D) / .4; e.x = -1 + k; e.y = 3.02; e.ang = Math.PI / 2 * (1 - k); return 2; }
        const k = (d - D - .4) / 1.05; if (k < 1) { const [y, z] = curva(k * k * .55 + k * .45); sentado(e, 0, y - .12, z, 0); return 0; } const f = Math.min(1, k - 1); e.x = lado * f; e.z = -4.1 + 1.6 * (1 - (1 - f) ** 2); e.y = .1 * (1 - f); e.pose = f < .5 ? 'senta' : 'festa'; return 0; };
    const h = G.heroi, q = G.prima; let deg = -1, foi = false; praca.sobe(G, praca.acha('escorrega'), { preso: true,
      passo(G, dt, P) { h.anima(dt, onde(h, P.t, -.6)); if (ia(G)) q.anima(dt, onde(q, P.t - 1.2, 1)); const n = Math.floor(P.t / 1.9 * 7); if (P.t < 1.9 && n > deg) { deg = n; som.toca('degrau', n); } if (P.t > 2.3 && !foi) { foi = true; som.toca('desce'); }
        if (P.t > 5.7) { const x = h.x, z = h.z; praca.desce(G, x, z); h.pose = 'risada'; if (ia(G)) { q.x = 1; q.z = z; q.pose = 'risada'; } som.toca('risada'); tempo(praca, 1.4, () => { if (h.pose === 'risada') h.pose = ''; if (q.pose === 'risada') q.pose = ''; }); G.confete(x, 1.2, z, 24, 4); praca.brincou(G, P.b); } } }); },
  // balanço: cada toque empurra mais alto
  balancar(G) { const h = G.heroi, q = G.prima, B = praca.bal; B.v = 1.5; som.toca('balanco'); let vai = 0, alto = 0; praca.sobe(G, praca.acha('balanco'), { saida: [-10, 8.2], cam: [-10, 4, 14.6, -10, 1.9, 4.6],
      toque() { B.v += (B.v < 0 ? -1 : 1) * .95; alto++; som.toca('mola'); if (alto % 3 === 0) som.toca('risada'); },
      passo(G, dt, P) { const s = Math.sign(B.v); if (s !== vai && Math.abs(B.a) > .15) { vai = s; som.toca('balanco', s > 0 ? 1 : 0); } (ia(G) ? [h, q] : [h]).forEach((e, i) => { const a = B.a * (i ? .92 : 1), c = praca.cad[lado(G, i, 1 - i)]; sentado(e, c.position.x, 3.6 - Math.cos(a) * 2.9 - .32, c.position.z + Math.sin(a) * 2.9 + .02, 0); e.anima(dt, 0); e.raiz.rotation.x = -a; });
        if (Math.abs(B.a) > .62) { praca.brincou(G, P.b); } if (P.parado > 11) praca.desce(G, ...P.saida); } }); },
  naTabua(e, s) { const a = praca.gang.a, l = 2.6; sentado(e, 10 + s * l * Math.cos(a), .7 - Math.sin(a) * l * s, 4.6, -s * Math.PI / 2); },
  // gangorra: ele sobe com um toque, depois é a vez dela
  gangorrar(G) { const h = G.heroi, q = G.prima, A = praca.gang, meu = lado(G, -1, 1), outro = () => praca.parNo(G, 'gangorra'); if (!outro()) A.para = meu; let vezes = 0, no = 0; praca.sobe(G, praca.acha('gangorra'), { saida: [10, 7.9], cam: [10, 5.4, 14.2, 10, 1.5, 4.6],
      toque() { if (outro() || A.para === meu) { A.para = -A.para; no = 0; if (outro()) G.dupla.evento('r', 'g', A.para); vezes++; som.toca('gangorra', 1); if (vezes === 3) { som.toca('risada'); praca.brincou(G, this.b); } } },
      passo(G, dt, P) { if (outro()) { if (P.parado > 14) { praca.desce(G, ...P.saida); return; } } else if (A.para !== meu) { P.parado = 0; no += dt; if (no > 1.3) { A.para = meu; som.toca('gangorra', 0); } } else if (P.parado > 14) { praca.desce(G, ...P.saida); return; }
        for (const [e, s] of ia(G) ? [[h, meu], [q, -meu]] : [[h, meu]]) { praca.naTabua(e, s); e.anima(dt, 0); } } }); },
  // o que se mexe sozinho na praça
  vive(G, dt) { const h = G.heroi, q = G.prima, P = praca.passeio;
    { const B = praca.bal; B.v += (-3.4 * Math.sin(B.a) - B.v * (P?.b.id === 'balanco' ? .13 : 1.1)) * dt; B.v = limita(B.v, -1.75, 1.75); B.a = limita(B.a + B.v * dt, -1, 1); const eu = lado(G, 0, 1), d = praca.parNo(G, 'balanco'), a = d ? limita(+G.par.k.a || 0, -1, 1) : 0; praca.balP = (praca.balP || 0) + (a - (praca.balP || 0)) * Math.min(1, dt * 9); praca.cad.forEach((c, i) => c.rotation.x = -(i === eu ? B.a : ia(G) ? B.a * .92 : praca.balP));
      if (d) { const c = praca.cad[1 - eu], k = praca.balP; sentado(q, c.position.x, 3.6 - Math.cos(k) * 2.9 - .32, c.position.z + Math.sin(k) * 2.9 + .02, 0); q.raiz.rotation.x = -k; q.anima(0, 0); } else if (!ia(G)) q.raiz.rotation.x = 0; }
    { const A = praca.gang, d = praca.parNo(G, 'gangorra'); A.a += ((d && P?.b.id !== 'gangorra' ? limita(+G.par.k.a || 0, -.3, .3) : A.para * .3) - A.a) * (1 - Math.exp(-7 * dt)); praca.tab.rotation.z = -A.a; if (d) { praca.naTabua(q, lado(G, 1, -1)); q.anima(0, 0); } }
    // pula-pula: quem pisa, pula; cada pulo seguido vai mais alto
    const em = (e, a, f = .2) => Math.abs(e.x - a.x) < a.w / 2 - f && Math.abs(e.z - a.z) < a.d / 2 - f;
    if (!P) { if (em(h, pula)) { if (h.chao) { praca.pulos = Math.min(6, praca.pulos + 1); h.vy = 8 + praca.pulos * 1.35; h.chao = false; h.coiote = 0; som.toca('trampolim', praca.pulos); if (praca.pulos === 1) G.umaVez('pula'); if (praca.pulos === 4) { som.toca('risada'); praca.brincou(G, praca.acha('pula')); } } } else if (h.chao) praca.pulos = 0;
      if (ia(G) && em(q, pula) && q.chao) { q.vy = 9 + G.sorte() * 3; q.chao = false; }
      G.caes.forEach(c => { if (em(c, pula) && c.chao) { c.vy = 6 + G.sorte() * 3; c.chao = false; } });
      // pista de dança: parou em cima, todo mundo dança
      const dentro = Math.abs(h.x - pista.x) < 2.6 && Math.abs(h.z - pista.z) < 2.6 && h.chao && !h.alvo && !G.manche(); if (dentro && !praca.sono) { if (praca.danca === 0) G.umaVez('danca'); praca.danca += dt; if (praca.danca > .35) { h.pose = 'danca'; if (ia(G) && q.v < .3) q.pose = 'danca'; G.caes.forEach(c => c.feliz = Math.max(c.feliz || 0, .5)); } if (praca.danca > 3) praca.brincou(G, praca.acha('danca')); } else if (praca.danca) { praca.danca = 0; if (h.pose === 'danca') h.pose = ''; if (ia(G) && q.pose === 'danca') q.pose = ''; }
      praca.clima = praca.danca > .35 ? 'corrida' : '';
    } else { praca.danca = 0; praca.clima = ''; }
    praca.tPiso -= dt; if (praca.tPiso < 0) { praca.tPiso = praca.danca > .35 ? .3 : .9; const o = praca.passoPiso = (praca.passoPiso || 0) + 1; for (let i = 0; i < 25; i++) praca.piso.setColorAt(i, COR.set(CORES[(i % 5 + (i / 5 | 0) * 2 + o) % 7])); praca.piso.instanceColor.needsUpdate = true; }
    // bolinhas: quem anda no meio delas espalha tudo
    let toca = 0; const quem = [h, q, ...G.caes].filter(e => em(e, piscina, -.1) && e.y < .9); if (quem.length) praca.mexe = 5; else praca.mexe -= dt;
    if (praca.mexe > 0) { const { x: X, z: Z, w, d } = piscina, W = w / 2 - .5, D = d / 2 - .5; for (const b of praca.bolas) { for (const e of quem) { const dx = b.x - e.x, dz = b.z - e.z, k = dx * dx + dz * dz; if (k < .5 && b.y < e.y + 1) { const n = Math.sqrt(k) || .1, f = e.v > .5 || !e.chao || e.vy ? 1 : .25; b.vx += dx / n * 9 * f * dt * 6; b.vz += dz / n * 9 * f * dt * 6; if (b.y < b.y0 + .05 && f === 1) { b.vy = 2.2 + G.sorte() * 2.6; if (e === h) toca++; } } }
        b.vx += (b.cx - b.x) * 2.2 * dt; b.vz += (b.cz - b.z) * 2.2 * dt; b.vy -= 14 * dt; b.vx *= 1 - 3 * dt; b.vz *= 1 - 3 * dt; b.x = limita(b.x + b.vx * dt, X - W, X + W); b.z = limita(b.z + b.vz * dt, Z - D, Z + D); b.y += b.vy * dt; if (b.y < b.y0) { b.y = b.y0; b.vy = b.vy < -2 ? -b.vy * .4 : 0; } } praca.poeBolas(); }
    if (toca && G.t - (praca.somBol || -9) > .16) { praca.somBol = G.t; som.toca('bolinhas'); }
    if (quem.includes(h) && !P) { if (!praca.jaBol) { praca.jaBol = true; G.umaVez('bolinhas'); } if (praca.vel > .5 || !h.chao) praca.nada = (praca.nada || 0) + dt; if (praca.nada > 1.5) praca.brincou(G, praca.acha('bolinhas')); } else praca.nada = 0; }
});

export const REGIOES = { praca };
