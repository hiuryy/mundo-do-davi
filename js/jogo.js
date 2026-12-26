// O coração do jogo: mundo aberto, personagens, câmera, toques e telas.
import { T, material, materialCor, materialSombra, luz, junta, grupo, malha, limpa, rumo, giro, limita, mistura, sorteio } from './pecas.js';
import { crianca, cachorro, bichinho, amigos, ROUPAS, BICHOS } from './bonecos.js';
import { criaMundo, LUGARES, raioIlha } from './mundo.js';
import { som, fala, calar, falando, temGravacao } from './som.js';
import { icone, botao, caixa } from './icones.js';
import { FALAS, AMIGOS } from './falas.js';
import { JOGOS } from './minijogos.js';
import { foguete } from './foguete.js';
import { REGIOES } from './regioes.js';
import './cantinho.js';
import './floresta.js';
import './mar.js';
import './lua.js';
import { criaAventuras } from './aventuras.js';
import { TERRAS, ANEL, PARADO, MEIA, casa, naPonte, pontesDe, caminho, dentro, desvia } from './terras.js';

const GRAV = 24, PULO = 8.7;
export const VEL = 5.2;
const MISSOES = ['mina', 'pular', 'blocos', 'corrida', 'esconde', 'horta'];
const COR = { ovo: '#ff8fd8', pular: '#33b6ff', corrida: '#ffd23f', mina: '#9a7bff', blocos: '#ff9f1c', esconde: '#5fcf5a', horta: '#8ed63f', bolo: '#ff9ec4', cama: '#5ac8fa', roupa: '#b58cff', foguete: '#ff4f5e' };
const IC = { ovo: 'ovo', pular: 'nuvem', corrida: 'carro', mina: 'picareta', blocos: 'bloco', esconde: 'esconde', horta: 'semente', bolo: 'bolo', cama: 'cama', roupa: 'roupa', foguete: 'foguete' };

export function criaJogo({ renderer, ctx, cfg, disco, agora = () => Date.now(), aleatorio = Math.random, quem = null }) {
  const soH = quem === 'heloisa', eu = soH ? cfg.prima : cfg.heroi, dela = soH ? cfg.heroi : cfg.prima; // no aparelho da Heloísa, quem joga é ela e o companheiro é o Davi
  const G = { cfg, W: 1280, H: 800, u: 8, modo: 'inicio', t: 0, renderer, sorte: aleatorio, VEL, PULO, GRAV, som, IC, COR, par: null, partida: null, dupla: null, junto: () => false, moveParceiro() { } };
  G.hora = () => G.t;
  const hojeD = () => new Date(agora());
  const chave = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const numDia = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);

  // ── progresso, guardado só neste aparelho ──
  // Campo novo entra em PADRAO: progresso antigo recebe o valor inicial e nada do que ele já ganhou se perde.
  const PADRAO = { versao: 3, dia: '', feitos: [], bichos: [], nivel: {}, blocos: [], horta: [], roupa: 0, estrelas: 0, pegas: [], amigos: [], viuAndar: false, jogado: 0, ultimo: 0, dormeAte: 0, presenteAno: 0, regioes: {}, trofeus: [], aventura: {} };
  const tipo = v => Array.isArray(v) ? 'lista' : v === null ? 'nada' : typeof v, lido = disco.le();
  const S = G.S = Object.assign({}, PADRAO, tipo(lido) === 'object' ? lido : {}); for (const k in PADRAO) if (tipo(S[k]) !== tipo(PADRAO[k])) S[k] = PADRAO[k]; S.versao = PADRAO.versao;
  G.salva = () => { S.ultimo = agora(); disco.grava(S); };
  function viraDia() {
    const h = chave(hojeD()); if (S.dia === h) return false;
    S.dia = h; S.feitos = []; S.pegas = []; G.salva(); return true;
  }
  viraDia();
  if (agora() - S.ultimo > 45 * 6e4) S.jogado = 0;
  G.numDia = () => numDia(hojeD());
  G.missoes = () => { const n = G.numDia(), a = MISSOES[(n * 2) % 6], b = MISSOES[(n * 2 + 1 + (Math.floor(n / 3) % 2) * 2) % 6]; return ['ovo', a, b]; };
  G.nivel = id => G.partida?.id === id ? G.partida.n : S.nivel[id] || 1;
  function periodoFesta() {
    const m = /^(\d\d)-(\d\d)$/.exec(cfg.aniversario || ''); if (!m) return S.presenteAno ? 0 : 1;
    const d = hojeD(), n = new Date(d.getFullYear(), m[1] - 1, +m[2]), dif = numDia(d) - numDia(n);
    return dif >= 0 && dif <= (cfg.diasDeFesta || 0) ? d.getFullYear() : 0;
  }
  const temPresente = () => { const a = periodoFesta(); return a && S.presenteAno !== a; };

  // ── cena ──
  const cena = G.cena = new T.Scene(), cam = G.cam = new T.PerspectiveCamera(42, 1.6, .5, 130); G.zona = 'mundo'; G.off = TERRAS.mundo;
  cena.fog = new T.Fog('#9fe3ff', 40, 105); cena.background = new T.Color('#8fdcff');
  const sol = new T.Color(), ceu = new T.Color();
  const TODAS = ['mundo', ...Object.keys(REGIOES)]; const mundo = G.mundo = criaMundo(cfg); cena.add(mundo.g);

  const heroi = G.heroi = crianca(eu, soH), prima = G.prima = crianca(dela, !soH), caes = G.caes = cfg.cachorros.map(cachorro);
  const vista = () => heroi.vestir(ROUPAS[S.roupa % ROUPAS.length] || eu.camisa); vista();
  const vivos = G.vivos = grupo(heroi.raiz, prima.raiz, ...caes.map(c => c.raiz)); cena.add(vivos);
  heroi.z = 5; prima.x = 1.8; prima.z = 4.6; caes.forEach((c, i) => { c.x = -1.6 - i * .9; c.z = 5.2 + i * .5; });
  const casaGente = G.casaGente = grupo(); mundo.g.add(casaGente);
  const npcs = G.npcs = Object.entries(amigos()).map(([id, [e, x, z, a]]) => { e.id = id; e.x = x; e.z = z; e.ang = e.ang0 = a; e.espera = 0; casaGente.add(e.raiz); mundo.solidos.push({ x0: x - .3, x1: x + .3, z0: z - .3, z1: z + .3, y0: 0, y1: 1.5 }); return e; });
  const bichos = G.bichos = [];
  G.poeBicho = (i, x, z) => { const b = bichinho(i); b.i = i; b.raiz.children[0].scale.setScalar(.78); const a = aleatorio() * 6.28; b.x = x ?? Math.cos(a) * 9; b.z = z ?? Math.sin(a) * 9; bichos.push(b); casaGente.add(b.raiz); return b; };
  S.bichos.slice(-12).forEach(i => G.poeBicho(i));

  // círculos no chão marcando as brincadeiras
  const aneis = G.aneis = {}; const geoAnel = new T.RingGeometry(1.0, 1.32, 36), geoDisco = new T.CircleGeometry(1.0, 32);
  G.fazAnel = cor => { const g = grupo(new T.Mesh(geoAnel, new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: .95 })), new T.Mesh(geoDisco, new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .45, depthWrite: false }))); g.rotation.x = -Math.PI / 2; return g; };
  for (const id of Object.keys(COR)) {
    const L = LUGARES[id], g = G.fazAnel(COR[id]); g.position.set(L.x, id === 'cama' || id === 'roupa' ? .22 : .1, L.z + (id === 'bolo' ? 3.1 : id === 'cama' ? 1 : id === 'roupa' ? .6 : 0)); if (id === 'cama' || id === 'roupa') g.scale.setScalar(.7); else if (id === 'bolo') g.scale.setScalar(.8);
    mundo.g.add(g); aneis[id] = g;
  }
  const pontos = G.pontos = Object.keys(COR).map(id => ({ id, x: aneis[id].position.x, z: aneis[id].position.z, r: id === 'cama' || id === 'roupa' ? .8 : 1.25, carga: 0, saiu: true }));

  // setas no chão que mostram o caminho
  const setas = grupo(); { const s = new T.Shape(); s.moveTo(0, .55); s.lineTo(.5, 0); s.lineTo(.5, -.35); s.lineTo(0, .18); s.lineTo(-.5, -.35); s.lineTo(-.5, 0); const g = new T.ShapeGeometry(s), m = new T.MeshBasicMaterial({ color: '#ff5a8a', side: T.DoubleSide }); for (let i = 0; i < 5; i++) { const a = new T.Mesh(g, m); a.rotation.x = -Math.PI / 2; a.position.y = .2; const p = grupo(a); setas.add(p); } } cena.add(setas);

  // estrelas para achar explorando (12 por dia, em lugares novos)
  const formaEstrela = new T.Shape(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .2 : .42; formaEstrela[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, -Math.sin(a) * r); }
  const geoEstrela = G.geoEstrela = new T.ExtrudeGeometry(formaEstrela, { depth: .12, bevelSize: .05, bevelThickness: .05, bevelSegments: 1 }); geoEstrela.center();
  const matEstrela = G.matEstrela = materialCor('#ffc61a', '#6e4300');
  const estrelas = []; const gEst = grupo(); mundo.g.add(gEst);
  function espalha() {
    gEst.clear(); estrelas.length = 0; const r = sorteio(G.numDia() * 31 + 7);
    for (let i = 0; estrelas.length < 12 && i < 400; i++) { const a = r() * 6.283, d = 7 + r() * 17.5, x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (mundo.solidos.some(s => x > s.x0 - .7 && x < s.x1 + .7 && z > s.z0 - .7 && z < s.z1 + .7) || pontos.some(p => Math.hypot(p.x - x, p.z - z) < 2.2) || estrelas.some(e => Math.hypot(e.x - x, e.z - z) < 4) || Math.hypot(x + 16, z - 7) < 6) continue;
      const m = new T.Mesh(geoEstrela, matEstrela); m.position.set(x, .8, z); m.visible = !S.pegas.includes(estrelas.length); gEst.add(m); estrelas.push({ x, z, m, pega: !m.visible }); }
  }
  espalha(); G.estrelasMundo = estrelas;

  // balões que passeiam pela ilha: tocar estoura
  const baloes = G.baloes = []; const gBal = grupo(); mundo.g.add(gBal);
  const novoBalao = b => { const a = aleatorio() * 6.28, d = 6 + aleatorio() * 14; b.x = Math.cos(a) * d; b.z = Math.sin(a) * d; b.y = 1.7 + aleatorio(); b.some = 0; b.m.visible = true; };
  ['#ff4f5e', '#ffd23f', '#33b6ff', '#5fcf5a', '#ff8fd8', '#9a7bff'].forEach((c, i) => { const m = malha([['bola', [.8, .95, .8], [0, 0, 0], c], ['bola', [.18, .24, .1], [-.18, .2, .3], '#ffffff'], ['cone', [.16, .14, .16], [0, -.5, 0], c], ['caixa', [.02, .8, .02], [0, -.95, 0], '#ffffff']]); gBal.add(m); const b = { m, c, f: i }; novoBalao(b); baloes.push(b); });

  // bola de futebol
  const bola = G.bola = { x: -8.5, y: .32, z: -2.4, vx: 0, vz: 0, vy: 0, m: malha([['bola', [.64, .64, .64], [0, 0, 0], '#fff'], ...Array.from({ length: 8 }, (_, i) => { const a = i * .785, h = i % 2 ? .17 : -.17, r = .27; return ['redonda', [.16, .16, .16], [Math.cos(a) * r, h, Math.sin(a) * r], '#273043', [0, -a, 0], .06]; })]) }; mundo.g.add(bola.m);

  // presente e enfeites de festa
  const presente = grupo(malha([['redonda', [2.4, 1.9, 2.4], [0, .95, 0], '#ff4f79', , .12], ['caixa', [.44, 1.93, 2.44], [0, .95, 0], '#ffe066'], ['caixa', [2.44, 1.93, .44], [0, .95, 0], '#ffe066']]), malha([['redonda', [2.64, .5, 2.64], [0, 2.05, 0], '#ff7fa0', , .1], ['caixa', [.46, .54, 2.68], [0, 2.05, 0], '#ffe066'], ['caixa', [2.68, .54, .46], [0, 2.05, 0], '#ffe066'], ['redonda', [.9, .5, .3], [-.45, 2.55, 0], '#ffe066', [0, 0, .5], .14], ['redonda', [.9, .5, .3], [.45, 2.55, 0], '#ffe066', [0, 0, -.5], .14], ['redonda', [.34, .34, .34], [0, 2.42, 0], '#ffc61a', , .1]]));
  presente.position.set(0, .06, 6); presente.visible = false; mundo.g.add(presente);
  const enfeite = grupo(); { const cs = ['#ff4f5e', '#ffd23f', '#33b6ff', '#5fcf5a', '#ff8fd8', '#9a7bff'], p = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + .3, x = Math.cos(a) * 5.4, z = Math.sin(a) * 5.4; p.push(['caixa', [.03, 2.4, .03], [x, 1.2, z], '#fff']); for (let k = 0; k < 3; k++) p.push(['bola', [.6, .72, .6], [x + (k - 1) * .4, 2.6 + (k === 1 ? .4 : 0), z], cs[(i + k * 2) % 6]]); const a2 = a + .628, x2 = Math.cos(a2) * 5.4, z2 = Math.sin(a2) * 5.4; if (i !== 1 && i !== 2) for (let k = 1; k < 6; k++) { const f = k / 6; p.push(['espeto', [.34, .4, .05], [mistura(x, x2, f), 2.3 - Math.sin(f * Math.PI) * .5, mistura(z, z2, f)], cs[(k + i) % 6], [Math.PI, -(a + a2) / 2 + Math.PI / 2, 0]]); } } enfeite.add(malha(p)); } enfeite.visible = !!periodoFesta() && !!cfg.aniversario; mundo.g.add(enfeite);

  // ── confete e brilhos ──
  const NP = 260, conf = new T.InstancedMesh(new T.BoxGeometry(.16, .16, .05), new T.MeshBasicMaterial({ color: '#fff' }), NP); conf.frustumCulled = false; conf.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const part = Array.from({ length: NP }, () => ({ v: 0 })); let ip = 0; const M4 = new T.Matrix4(), Q = new T.Quaternion(), EU = new T.Euler(), V1 = new T.Vector3(), V2 = new T.Vector3(), CC = new T.Color();
  const zero = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < NP; i++) { conf.setMatrixAt(i, zero); conf.setColorAt(i, CC.set('#fff')); } cena.add(conf);
  const FESTA = ['#ff4f5e', '#ffd23f', '#33b6ff', '#5fcf5a', '#ff8fd8', '#9a7bff', '#ffffff'];
  G.confete = (x, y, z, n = 24, f = 5, cores = FESTA, peso = 9, tam = 1) => { for (let i = 0; i < n; i++) { const p = part[ip], a = aleatorio() * 6.283, b = aleatorio() * 1.5 - .3; Object.assign(p, { x, y, z, vx: Math.cos(a) * Math.cos(b) * f * aleatorio(), vy: Math.sin(b) * f * .9 + f * .35, vz: Math.sin(a) * Math.cos(b) * f * aleatorio(), v: 1, d: .55 + aleatorio() * .6, g: peso, r: aleatorio() * 9, s: tam * (.7 + aleatorio() * .7) }); conf.setColorAt(ip, CC.set(cores[(aleatorio() * cores.length) | 0])); ip = (ip + 1) % NP; } conf.instanceColor.needsUpdate = true; };
  function passoConfete(dt) { let mudou = false; for (let i = 0; i < NP; i++) { const p = part[i]; if (p.v <= 0) continue; mudou = true; p.v -= dt * p.d; if (p.v <= 0) { conf.setMatrixAt(i, zero); continue; } p.vy -= p.g * dt; p.vx *= 1 - dt * 1.2; p.vz *= 1 - dt * 1.2; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; Q.setFromEuler(EU.set(p.r + p.v * 8, p.r * 2 + p.v * 5, 0)); conf.setMatrixAt(i, M4.compose(V1.set(p.x, p.y, p.z), Q, V2.setScalar(p.s * Math.min(1, p.v * 3)))); } conf.visible = mudou; if (mudou) conf.instanceMatrix.needsUpdate = true; }
  const coracoes = []; G.coracao = (x, y, z) => coracoes.push({ x, y, z, v: 1.2 });

  // ── sombrinhas redondas embaixo de cada um ──
  const NS = 48, geoS = new T.CircleGeometry(.5, 12); geoS.rotateX(-Math.PI / 2); const sombras = new T.InstancedMesh(geoS, materialSombra, NS); sombras.frustumCulled = false; sombras.renderOrder = 1; cena.add(sombras);
  function atualizaSombras() { let k = 0; const poe = (x, y, z, w, d = w) => { if (k < NS) sombras.setMatrixAt(k++, M4.makeScale(w, 1, d).setPosition(x, y + .09, z)); };
    if (G.jogo?.sombras) G.jogo.sombras(G, poe); else { const L = mundo.solidos, de = (e, w) => { if (!e.raiz.visible || Math.abs(e.x - olhar.x) > 16 || Math.abs(e.z - olhar.z) > 22) return; poe(e.x, G.chaoEm(e, L), e.z, w * limita(1 - (e.y) * .08, .5, 1)); }; if (G.modo !== 'dormir') { de(heroi, 1.05); if (prima.raiz.visible) de(prima, 1.05); } caes.forEach(c => de(c, .95)); if (mundo.g.visible) { npcs.forEach(n => de(n, 1.05)); bichos.forEach(b => de(b, .7)); poe(bola.x, 0, bola.z, .6); baloes.forEach(b => b.m.visible && poe(b.x, 0, b.z, .6)); if (G.modo === 'mundo' || G.modo === 'inicio') estrelas.forEach(e => { if (!e.pega) poe(e.x, 0, e.z, .5); }); } }
    sombras.count = k; sombras.instanceMatrix.needsUpdate = true; }

  // ── falas ──
  // Uma fala nunca corta a outra: se alguém está falando, a próxima espera a vez (só a mais nova espera).
  G.balao = null; let falaAte = 0, naFila = null; const ditoEm = G.ditoEm = {};
  G.falando = () => G.t < falaAte || (falando() && G.t < falaAte + 4);
  const faz = id => G.t - (ditoEm[id] ?? -999); // há quantos segundos esta fala saiu
  G.cala = () => { calar(); falaAte = 0; naFila = null; };
  const CONVITES = new Set('segue porAqui vem isso chegou ovo pular corrida mina blocos esconde horta'.split(' ')), SO_FIGURA = new Set([...CONVITES, ...'oi dia noite parabens somLigado escondeVem escondeDica escondeAchou escondeFim'.split(' ')]);
  G.diz = (id, quem = prima, leve = false) => { // leve = comentário que pode ser pulado
    if (!(quem === prima ? FALAS : AMIGOS)[id] || (G.par && quem === prima && CONVITES.has(id))) return false; // com a outra criança ali, quem chama é ela
    if (G.falando()) { if (!leve && G.balao?.id !== id) naFila = { id, quem, modo: G.modo, ate: Math.max(G.t, falaAte) + 5 }; return false; }
    fala_(id, quem); return true;
  };
  function fala_(id, quem) { const F = quem === prima ? FALAS[id] : AMIGOS[id], nome = soH ? cfg.prima.nome : cfg.nome, mudo = soH && quem === prima && SO_FIGURA.has(id), v = F[0].replace('{nome}', nome ? ', ' + nome : '').replace('{chama}', cfg.nome ? cfg.nome + ', ' : ''), txt = v[0].toUpperCase() + v.slice(1);
    if (id === 'bip') som.toca('robo'); if (/^hihi/i.test(txt) && !temGravacao(id)) som.toca('risada');
    falaAte = G.t + (mudo ? 2.4 : fala(txt, { id: quem === prima ? id : '', tom: quem === prima ? 0 : ({ tico: .8, luna: 1.05, bip: .6, flor: .95, zeca: .85 })[id] })); ditoEm[id] = G.t; naFila = null; G.balao = { quem: soH && quem === prima && !mudo ? heroi : quem, ic: F[1], ate: falaAte, de: G.t, id }; G.aoFalar?.(id); }
  function passoFila() { if (!naFila) return; const f = naFila; if (f.modo !== G.modo || G.t > f.ate) naFila = null; else if (!G.falando()) fala_(f.id, f.quem); }

  // ── física simples ──
  const bate = (e, x, z, L) => { for (const s of L) if (x > s.x0 - e.raio && x < s.x1 + e.raio && z > s.z0 - e.raio && z < s.z1 + e.raio && e.y + .42 < s.y1 && e.y + 1.2 > s.y0) return s; };
  G.chaoEm = (e, L, base = 0) => { let h = base; const r = e.raio * .55; for (const s of L) if (s.y1 > h && s.y1 <= e.y + .45 && e.x > s.x0 - r && e.x < s.x1 + r && e.z > s.z0 - r && e.z < s.z1 + r) h = s.y1; return h; };
  const foraDaTerra = (e, t) => t === 'mundo' ? Math.hypot(e.x, e.z) > raioIlha(Math.atan2(e.z, e.x)) + 1.6 && !naPonte(t, e.x, e.z, .4) : !dentro(t, e.x, e.z, .3) && !naPonte(t, e.x, e.z, .4);
  G.anda = (e, vx, vz, dt, { L = mundo.solidos, base = 0, ilha = true, terra = ilha ? 'mundo' : null, grav = GRAV } = {}) => {
    if (terra && terra === G.zona && e !== heroi && foraDaTerra(e, terra)) { e.x += vx * dt * 1.4; e.z += vz * dt * 1.4; e.y = Math.max(0, e.y - dt * 6); e.vy = 0; e.chao = true; return false; } // ficou do outro lado quando ele atravessou: vem por cima da água
    let b = false; const nx = e.x + vx * dt, nz = e.z + vz * dt, dentro = bate(e, e.x, e.z, L);
    if (dentro || !bate(e, nx, e.z, L)) e.x = nx; else b = true;
    if (dentro || !bate(e, e.x, nz, L)) e.z = nz; else b = true;
    if (ilha && !naPonte('mundo', e.x, e.z)) { const d = Math.hypot(e.x, e.z), R = raioIlha(Math.atan2(e.z, e.x)) + .4; if (d > R) { e.x *= R / d; e.z *= R / d; b = true; } }
    e.vy -= grav * dt; let y = e.y + e.vy * dt; const c = G.chaoEm(e, L, base);
    if (y <= c || (e.chao && e.vy <= 0 && y - c < .3)) { if (!e.chao && e.vy < -5 && !e.agua && (e === heroi || e === prima)) som.toca('pouso'); y = c; e.vy = 0; e.chao = true; } else e.chao = false;
    e.y = y; return b;
  };
  // seguir alguém / ir até um ponto, com desvio simples de obstáculo
  G.vaiAte = (e, x, z, vel, dt, para = .15, op) => {
    const dx = x - e.x, dz = z - e.z, d = Math.hypot(dx, dz); let v = 0;
    if (d > para) { v = Math.min(vel, d * 6); let ux = dx / d, uz = dz / d; if (e.desvia > 0) { e.desvia -= dt; const s = e.lado || 1;[ux, uz] = [ux * .25 - uz * s, uz * .25 + ux * s]; }
      const x0 = e.x, z0 = e.z; G.anda(e, ux * v, uz * v, dt, op); e.ang = giro(e.ang, Math.atan2(ux, uz), 10, dt);
      if (Math.hypot(e.x - x0, e.z - z0) < v * dt * .35) { e.preso = (e.preso || 0) + dt; if (e.preso > .12 && !(e.desvia > 0)) { e.desvia = .55; e.lado = e.ultLado = -(e.ultLado || -1); e.preso = 0; } } else e.preso = 0;
    } else G.anda(e, 0, 0, dt, op);
    e.v = v; return d;
  };
  G.pula = (e = heroi, f = PULO) => { if (e.chao || e.coiote > 0) { e.vy = f; e.chao = false; e.coiote = 0; e.salto = null; if (e === heroi || e === prima) som.toca('pulo'); return true; } return false; };

  // ── câmera ──
  const alvoCam = { p: new T.Vector3(0, 9, 17), o: new T.Vector3(0, 1, 0) }, olhar = new T.Vector3(0, 1, 5); let tremor = 0; cam.position.set(0, 12, 26);
  G.camera = (px, py, pz, ox, oy, oz) => { const k = Math.max(1, 1.25 / (G.W / G.H)); alvoCam.o.set(ox, oy, oz); alvoCam.p.set(ox + (px - ox) * k, oy + (py - oy) * k, oz + (pz - oz) * k); };
  G.corta = () => { cam.position.copy(alvoCam.p); olhar.copy(alvoCam.o); };
  G.treme = f => { tremor = f; };
  G.tela = (x, y, z) => { V1.set(x, y, z).project(cam); return { x: (V1.x + 1) / 2 * G.W, y: (1 - V1.y) / 2 * G.H, ok: V1.z < 1 }; };
  const raio = new T.Raycaster(), ptr = new T.Vector2();
  G.raioEm = (x, y) => { ptr.set(x / G.W * 2 - 1, 1 - y / G.H * 2); raio.setFromCamera(ptr, cam); return raio; };
  G.noChao = (x, y, h = 0) => { const r = G.raioEm(x, y).ray; if (r.direction.y > -.02) return null; const k = (h - r.origin.y) / r.direction.y; return { x: r.origin.x + r.direction.x * k, z: r.origin.z + r.direction.z * k }; };

  // ── modos ──
  G.guia = null; G.jogo = null; G.noite = 0; let quieto = 0, cansado = false, tCansado = 0, somAberto = 0;
  const proxima = () => G.missoes().find(m => !S.feitos.includes(m));
  function chama(forca) { // Heloísa mostra o que fazer agora
    if (cansado) { G.guia = LUGARES.cama; if (faz('sono') > 20) G.diz('sono'); return; }
    const p = proxima(), a = !p && G.aventuras.alvo(); G.guia = p ? pontos.find(q => q.id === p) : a?.zona === 'mundo' ? pontos.find(q => q.id === a.id) : null; if (!p && !G.destino) G.destino = G.proximaTerra(); if (p && !anunciou[p]) { anunciou[p] = true; G.diz(p); liberaChamada = true; } // cada convite é feito uma vez; depois a seta e o braço dela mostram
  }
  // Cada lugar tem a sua fala: chegou perto, ela fala dele; ficou por ali, repete de vez em quando. Longe, não repete nada.
  const RAIO_FALA = 5.5, PAUSAS = [20, 30, 40]; let anunciou = {}, lugar = null, vezToque = 0;
  const falaDe = p => p.id === 'cama' || p.id === 'roupa' ? null : p.id === 'bolo' ? (mundo.chamas[0].visible ? 'bolo' : null) : p.id === 'ovo' && S.feitos.includes('ovo') ? 'ovoAmanha' : p.id;
  function lugarPerto() { let m = null, md = 99; for (const p of pontos) { if (!falaDe(p)) continue; const d = Math.hypot(p.x - heroi.x, p.z - heroi.z), r = (p.id === 'bolo' ? 3.6 : RAIO_FALA) + (lugar?.p === p ? 1 : 0); if (d < r && d < md) { md = d; m = p; } } return m; }
  function falaDoLugar(dt) {
    if (cansado) { lugar = null; return; }
    const p = lugarPerto(); if (!p) { lugar = null; return; }
    if (lugar?.p !== p) { const ali = !!lugar && !lugar.p; lugar = { p, n: 0, t: ali ? PAUSAS[0] : 0, ja: ali && (p.id === 'bolo' || S.feitos.includes(p.id)) }; } // lugar = {} quer dizer que ele já começou ali
    if (lugar.ja) return; const id = falaDe(p); lugar.t -= dt; if (lugar.t > 0 || G.t < falaAte + 1 || G.falando()) return;
    if (lugar.n > PAUSAS.length || (lugar.n && S.feitos.includes(p.id))) return; // depois de algumas vezes ela deixa ele em paz
    if (faz(id) < 16) { lugar.t = PAUSAS[0] - faz(id); lugar.n = Math.max(1, lugar.n); return; }
    G.diz(id, prima, true); lugar.t = PAUSAS[Math.min(lugar.n, 2)] + 3; lugar.n++; acena = G.t + 1.6;
  }
  function falaNoToque() { // tocou na Heloísa
    if (G.falando()) return; let id;
    if (cansado) id = 'sono'; else if (lugar?.p && !lugar.ja) id = falaDe(lugar.p); else { const p = proxima(), l = p ? [p, 'porAqui', 'vem'] : ['tudo']; id = l[vezToque++ % l.length]; chama(false); if (G.falando()) return; }
    if (id && faz(id) > 8) G.diz(id); else som.toca('psiu');
  }
  // ── o mapa grande: a terra em que ele está fica no centro das contas; atravessou o meio da ponte, o centro muda ──
  const REG = Object.values(REGIOES); REG.forEach(R => { R.g = null; R.passeio = null; R.fila = []; }); G.tMonta = 0; G.destino = null; G.mapa = false;
  const naTerra = () => G.modo === 'mundo' || !!G.jogo?.regiao;
  const poeZona = id => { G.zona = id; const o = G.off = TERRAS[id]; mundo.g.position.set(-o.x, 0, -o.z); for (const R of REG) if (R.g) R.g.position.set(TERRAS[R.id].x - o.x, 0, TERRAS[R.id].z - o.z); };
  const mergulho = () => { som.toca('mergulho'); G.tMergulho = G.t; for (let i = 0; i < 3; i++) G.confete(heroi.x, .6 + i * .5, heroi.z, 14, 5, ['#fff', '#bfeaff', '#7fd0ff'], 4); };
  G.montaTerra = R => { if (!R.g) { R.monta(G); poeZona(G.zona); } };
  // o ar de cada terra (fundo do mar, Lua): vai mudando aos poucos quando ele atravessa
  const CA = new T.Color(); G.K = 0; G.amb = null; let longe = false;
  const MAR = TERRAS.mar, noMar = e => { const x = e.x + G.off.x - MAR.x, z = e.z + G.off.z - MAR.z; return (G.modo === 'mundo' || !!G.jogo?.regiao) && x > -26 && x < 24 && Math.abs(z) < 17; };
  function ambiente(dt) { const naLua = !!(G.jogo?.lua || G.jogo?.voo); heroi.lua = prima.lua = naLua; caes.forEach(c => c.lua = naLua); heroi.agua = noMar(heroi); prima.agua = noMar(prima); const R = G.jogo, quer = R?.amb && !R.fora ? 1 : 0; if (quer) G.amb = R.amb; if (!G.amb) return 0; G.K = Math.abs(quer - G.K) < .01 ? quer : rumo(G.K, quer, 2.6, dt);
    const [a, b] = G.nevoa, [c, d] = G.amb.nevoa.map(v => G.H > G.W ? v * 1.6 : v); cena.fog.near = luz.nevoaA.value = a + (c - a) * G.K; cena.fog.far = luz.nevoaB.value = b + (Math.min(b, d) - b) * G.K;
    const l = G.K > .97 && !!R?.amb.some(G); if (l !== longe) { longe = l; mundo.g.traverse(o => { if (o !== mundo.mar) o.layers.set(l ? 1 : 0); }); } return G.K; } // a ilha, que já sumiu no azul, nem é desenhada
  G.vao = m => { const t = TERRAS[casa(m)]; return { x: t.x - G.off.x, z: t.z - G.off.z }; }; // quanto somar às contas de outra terra para ter as daqui
  function troca(id) {
    if (REGIOES[id]?.agua || G.jogo?.agua) mergulho();
    const de = G.off, R = REGIOES[id], dx = de.x - TERRAS[id].x, dz = de.z - TERRAS[id].z, mv = o => { if (o) { o.x += dx; o.z += dz; } }; if (R) G.montaTerra(R);
    [heroi, prima, ...caes, G.marca, cam.position, olhar, alvoCam.p, alvoCam.o, G.par, G.par?.de, ...coracoes, ...part].forEach(mv); for (let a = heroi.alvo; a; a = a.prox) mv(a);
    G.jogo?.sai?.(G); lugar = null; G.guia = null; poeZona(id); G.entrouEm = { id, t: G.t };
    if (R) { G.modo = id; G.jogo = R; R.chega(G); } else { G.modo = 'mundo'; G.jogo = null; liberaChamada = false; pontos.forEach(p => { p.saiu = false; p.carga = 0; }); chama(false); }
  }
  function mudaDeTerra() { for (const q of pontesDe(G.zona)) if (Math.abs(q.de(heroi) - q.c) < MEIA + .3 && (q.ao(heroi) - q.meio) * q.s > .5) { troca(q.para); return; } }
  // Heloísa mostra o caminho até outra terra, ponte por ponte
  G.aventuras = criaAventuras(G, { daIlha: IC, som, terra: naTerra, onde: z => TERRAS[z] });
  const guiaMapa = { x: 0, z: 0, mapa: true }, guiaPerto = { x: 0, z: 0, mapa: true };
  G.vaiPara = id => { G.destino = id === G.zona ? null : id; }; G.proximaTerra = () => G.aventuras ? (a => a && a.zona !== G.zona ? a.zona : null)(G.aventuras.alvo()) : REG.find(R => R.id !== G.zona && !R.memoria(G).hoje.length)?.id || null;
  function passoGuia() { if (G.zona === G.destino || cansado) G.destino = null;
    const q = G.destino && caminho(G.zona, G.destino, heroi); if (!q) { if (G.guia === guiaMapa) { G.guia = null; if (G.modo === 'mundo') chama(false); } if (G.jogo?.regiao) { const a = G.aventuras.alvo(), j = G.jogo, b = !(j.passeio || j.caca || j.corre || j.leva || j.levaC) && a?.zona === G.zona && G.jogo.acha(a.id); if (b) { const v = desvia(G.jogo.op.L.filter(s => !(b.x > s.x0 - .5 && b.x < s.x1 + .5 && b.z > s.z0 - .5 && b.z < s.z1 + .5)), heroi.x, heroi.z, b.x, b.z); G.guia = Math.hypot(b.x - heroi.x, b.z - heroi.z) < 1.6 ? null : Object.assign(guiaPerto, v || { x: b.x, z: b.z }); } else G.guia = null; } return; }
    const n = naPonte(G.zona, heroi.x, heroi.z), b = (n || q).ponto((n || q).meu - (n || q).s * (n && n !== q ? 1.6 : .5)), la = n === q || !n && Math.hypot(b.x - heroi.x, b.z - heroi.z) < 1.2; Object.assign(guiaMapa, la ? q.ponto(q.la + q.s * 3) : b); const v = !la && !n && desvia(G.jogo?.op?.L || mundo.solidos, heroi.x, heroi.z, guiaMapa.x, guiaMapa.z); if (v) Object.assign(guiaMapa, v); G.guia = guiaMapa; } // a seta dá a volta no que estiver no caminho
  // tocou na ponte ou na outra terra: vai até a boca da ponte, atravessa e segue
  G.alvoNoMapa = c => { const no = naPonte(G.zona, heroi.x, heroi.z); let q = naPonte(G.zona, c.x, c.z, .5), fim;
    if (q) { fim = q.ponto(q.ao(c)); if ((q.ao(c) - q.meu) * q.s < .3) return false; }
    else for (const k of pontesDe(G.zona)) { const v = G.vao(k.para), x = c.x - v.x, z = c.z - v.z, l = TERRAS[k.para].lim; if (l ? dentro(k.para, x, z, 1.5) : Math.hypot(x, z) < 27) { q = k; fim = { x: c.x, z: c.z, prox: null }; if (l) { fim.x = limita(x, l.x0 + .6, l.x1 - .6) + v.x; fim.z = limita(z, l.z0 + .6, l.z1 - .6) + v.z; } fim = { ...q.ponto(q.la + q.s * 1.2), prox: fim }; break; } }
    if (!q && no && (no.ao(heroi) - no.meu) * no.s > .4) { q = no; fim = { x: c.x, z: c.z }; const l = TERRAS[G.zona].lim; if (l) { fim.x = limita(c.x, l.x0 + .5, l.x1 - .5); fim.z = limita(c.z, l.z0 + .5, l.z1 - .5); } heroi.alvo = { ...no.ponto(no.meu - no.s * .8), prox: fim }; heroi.tAlvo = 0; som.toca('aqui'); G.marca = { ...fim, v: 1 }; return true; }
    if (!q) return false; heroi.alvo = no === q ? fim : { ...q.ponto(q.meu - q.s * .6), prox: fim }; heroi.tAlvo = 0; som.toca('aqui'); G.marca = { x: c.x, z: c.z, v: 1 }; return true; };
  G.entraMundo = (fala_ = true) => {
    if (G.zona !== 'mundo') poeZona('mundo'); G.modo = 'mundo'; G.jogo = null; liberaChamada = false; lugar = {}; mundo.g.visible = true; setas.visible = true; heroi.pose = prima.pose = ''; heroi.alvo = null; heroi.salto = null; heroi.vy = 0; quieto = 0;
    G.camSegue(); caes.forEach(c => c.pose = ''); pontos.forEach(p => { p.saiu = false; p.carga = 0; }); vivos.visible = true; vivos.children.forEach(v => v.visible = true);
    if (fala_) chama(true); else { const p = proxima(), a = !p && G.aventuras.alvo(); G.guia = p ? pontos.find(q => q.id === p) : a?.zona === 'mundo' ? pontos.find(q => q.id === a.id) : null; }
  };
  G.comeca = id => {
    if (id === 'roupa') { S.roupa = (S.roupa + 1) % ROUPAS.length; vista(); G.salva(); som.toca('roupa'); G.confete(heroi.x, 1.2, heroi.z, 26, 3); G.diz('roupa', prima, true); return; }
    if (id === 'cama') { if (cansado) dorme(); else { G.modo = 'soneca'; G.soneca = 3.6; heroi.x = mundo.cama.x; heroi.z = mundo.cama.z; heroi.y = mundo.cama.y; heroi.ang = 0; heroi.pose = 'dorme'; G.diz('soneca'); som.toca('bocejo'); } return; }
    if (cansado) { chama(true); return; }
    if (id === 'foguete') { G.voa('lua'); return; }
    if (id === 'ovo' && S.feitos.includes('ovo') && G.par?.m !== 'ovo') { if (faz('ovoAmanha') > 8) G.diz('ovoAmanha', prima, true); return; }
    G.guia = null; heroi.alvo = null; toque.mov = null; som.toca('tcharam');
    G.modo = id; G.jogo = JOGOS[id]; if (G.jogo.monta && !G.jogo.g) G.jogo.monta(G); G.dupla?.entra(id); G.jogo.entra(G);
  };
  // passagem entre lugares: a tela fecha num círculo, troca o cenário e abre de novo
  let passagem = null; G.cortina = f => { if (!passagem) { passagem = { t: 0, f }; som.toca('passagem'); } };
  // cenário que só existe enquanto está sendo usado: libera a memória ao sair
  const desmonta = J => { if (!J?.monta || !J.g || J.regiao) return; J.g.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.material?.isMeshBasicMaterial && o.material !== materialSombra) o.material.dispose(); }); limpa(J.g); J.soltas?.().forEach(g => g.dispose()); cena.remove(J.g); J.g = null; };
  let fezNaIlha = null;
  // o foguete: entra, voa e pousa do outro lado
  const embarca = () => { G.jogo?.sai?.(G); G.dupla?.saiu(); G.guia = null; G.marca = null; heroi.alvo = null; toque.mov = null; coracoes.length = 0; G.K = 0; };
  G.voa = para => { if (passagem) return; som.toca('tcharam'); G.cortina(() => { embarca(); foguete.para = para; if (!foguete.g) foguete.monta(G); G.modo = 'foguete'; G.jogo = foguete; foguete.entra(G); }); };
  G.pousa = em => G.cortina(() => { embarca(); desmonta(foguete); const p = ANEL[em]; G.entraMundo(false); if (em !== 'mundo') { troca(em); G.amb = G.jogo.amb; G.K = 1; }
    heroi.x = p.x + (em === 'mundo' ? 0 : 1.2); heroi.z = p.z + 1.7; heroi.y = 0; heroi.ang = 0; if (!G.par) Object.assign(prima, { x: heroi.x + 1.5, z: heroi.z + .3, y: 0, ang: 0 }); caes.forEach((c, i) => Object.assign(c, { x: heroi.x - 1.3 - i * .7, z: heroi.z + .6 + i * .4, y: 0 })); if (em === 'mundo') { const q = pontos.find(q => q.id === 'foguete'); q.saiu = false; chama(false); } G.salva(); G.camSegue(); G.corta0 = true; som.toca('pouso'); G.confete(heroi.x, .4, heroi.z - 1, 24, 4, ['#fff', '#dfe6f0'], 2); });
  G.volta = (fez, ancora) => { const id = G.modo, novo = fez && !S.feitos.includes(id); G.jogo?.sai?.(G); G.dupla?.saiu(); desmonta(G.jogo); if (fez) { if (novo) S.feitos.push(id); fezNaIlha = id; }
    const p = ancora || pontos.find(q => q.id === id); if (p) { heroi.x = p.x; heroi.z = p.z + .2; heroi.y = 0; prima.x = p.x + 1.7; prima.z = p.z + .8; prima.y = 0; caes.forEach((c, i) => { c.x = p.x - 1.4 - i * .7; c.z = p.z + 1 + i * .4; c.y = 0; }); }
    G.salva(); const tudo = novo && !proxima(); G.entraMundo(!tudo); if (fezNaIlha) { G.aventuras.fez('mundo', fezNaIlha); fezNaIlha = null; if (!tudo) chama(false); } G.corta0 = true; if (tudo) { G.festa(false); G.diz('tudo'); } };
  G.sobeNivel = id => { S.nivel[id] = Math.min(8, (S.nivel[id] || 1) + 1); G.salva(); };
  G.ganhaEstrela = (n = 1) => { const a = Math.floor(S.estrelas / 10); S.estrelas += n; brilhaEst = 1; if (Math.floor(S.estrelas / 10) > a) { G.fogos = 3; som.toca('vitoria'); } };
  let brilhaEst = 0;

  // ── festa ──
  G.fogos = 0; let tFogo = 0, tParabens = 0;
  G.festa = grande => { G.fogos = grande ? 14 : 5; if (grande) { tParabens = 14; som.parabens(); } else som.toca('vitoria'); [heroi, prima, ...npcs].forEach(e => e.pose = 'festa'); caes.forEach(c => c.feliz = grande ? 10 : 4); bichos.forEach(b => b.feliz = grande ? 10 : 4); G.fimFesta = G.t + (grande ? 12 : 4); };
  let velasAte = 0;
  G.apagaVelas = longe => { if (!longe) G.dupla?.evento('v'); mundo.chamas.forEach(f => f.visible = false); velasAte = G.t + 26; som.toca('sopro'); setT(.9, () => { G.festa(true); setT(4, () => G.diz('parabens')); }); };
  const espera = []; const setT = G.depois = (s, f) => espera.push({ t: G.t + s, f });

  // ── dormir ──
  function dorme() { G.modo = 'dormir'; G.jogo = null; G.guia = null; toque.mov = null; S.dormeAte = agora() + cfg.minutosDeDescanso * 6e4; S.jogado = 0; cansado = false; G.salva(); posNoite(); G.diz('noite'); setT(3.5, () => som.ninar()); }
  function posNoite() { const c = mundo.cama, k = mundo.colchao; Object.assign(heroi, { x: c.x, y: c.y, z: c.z + .2, ang: 0, pose: 'dorme' }); Object.assign(prima, { x: k.x - .85, y: k.y, z: k.z, ang: Math.PI / 2, pose: 'dorme' }); caes.forEach((d, i) => Object.assign(d, { x: LUGARES.casa.x - 3.9 + i * 7.8, y: .4, z: LUGARES.casa.z + 2, ang: i ? -.6 : .6, pose: 'dorme' })); setas.visible = false; G.noite = Math.max(G.noite, .8); }
  G.acorda = () => { anunciou = {}; S.dormeAte = 0; S.jogado = 0; G.salva(); if (viraDia()) espalha(); Object.assign(heroi, { x: 0, y: .2, z: -18.4, pose: '' }); Object.assign(prima, { x: 1.6, y: .2, z: -18.6, pose: '' }); caes.forEach((c, i) => Object.assign(c, { x: -1.4 - i, y: .2, z: -18, pose: '' })); som.toca('tcharam'); G.entraMundo(false); G.diz('dia'); setT(3.2, () => G.modo === 'mundo' && chama(true)); };

  function inicia() { som.inicia(); som.toca('tcharam'); G.aoIniciar?.();
    if (S.dormeAte > agora()) { G.modo = 'dormir'; posNoite(); G.diz('noite'); return; }
    if (temPresente()) { G.modo = 'presente'; G.toques = 0; presente.visible = true; heroi.x = -2.6; heroi.z = 7.4; heroi.ang = 1.2; prima.x = 2.6; prima.z = 7.2; prima.pose = 'aponta'; prima.ang = -1.2; G.diz('presente'); return; }
    G.entraMundo(false); G.diz('oi'); prima.pose = 'aceno'; setT(3.6, () => { prima.pose = ''; if (G.modo !== 'mundo') return; if (!S.viuAndar) { G.diz('andar'); setT(6.5, () => G.modo === 'mundo' && chama(true)); } else chama(true); });
  }
  function abrePresente() { som.toca('mola'); som.toca('tcharam'); G.confete(0, 2, 6, 90, 11); G.treme(.5); S.presenteAno = periodoFesta() || hojeD().getFullYear(); G.salva(); enfeite.visible = true; heroi.pose = prima.pose = 'surpresa'; G.modo = 'abrindo'; G.tAbre = 0; }

  // ── toques: arrastar = andar, tocar = ir até lá / mexer ──
  // O controle de andar nasce onde o dedo encosta e acompanha o dedo.
  const toque = { mov: null, dedos: new Map() };
  const temManche = () => G.modo === 'mundo' || !!G.jogo?.fisica;
  let botoes = []; let segura = 0;
  G.botoesDaTela = () => botoes;
  G.toqueInicio = (id, x, y) => {
    const b = botoes.find(b => Math.hypot(b.x - x, b.y - y) < b.r * 1.18); quieto = 0;
    if (b) { toque.dedos.set(id, { b }); if (b.segura) segura = .001; else { b.acao(); } return; }
    const d = { x0: x, y0: y, x, y, t: G.t, arrasta: false }; toque.dedos.set(id, d);
    if (!toque.mov) toque.mov = d;
  };
  G.toqueMove = (id, x, y) => { const d = toque.dedos.get(id); if (!d || d.b) return; d.x = x; d.y = y; if (!d.arrasta && Math.hypot(x - d.x0, y - d.y0) > G.u * 2.2) { d.arrasta = true; if (!toque.mov?.arrasta) toque.mov = d; } if (d.arrasta) { G.jogo?.arrasta?.(G, d); const L = G.u * 9, dx = d.x - d.x0, dy = d.y - d.y0, q = Math.hypot(dx, dy); if (q > L) { d.x0 = d.x - dx / q * L; d.y0 = d.y - dy / q * L; } } };
  G.toqueFim = (id, cancel) => { const d = toque.dedos.get(id); toque.dedos.delete(id); if (!d) return; if (d.b) { segura = 0; return; } if (toque.mov === d) toque.mov = null; if (!cancel && !d.feito && (G.jogo?.toqueLargo ? !d.usado : !d.arrasta && G.t - d.t < .6)) toca(d.x, d.y); };
  // teclado (computador): setinhas ou WASD andam como o dedo; na corrida, esquerda e direita viram o carro
  const teclas = new Set(); // 'x-1', 'x1', 'y-1', 'y1' por tecla: duas teclas do mesmo lado não se atrapalham
  const eixo = e => [...teclas].some(t => t.startsWith(e + '1')) - [...teclas].some(t => t.startsWith(e + '-1'));
  G.tecla = (cod, eixoDir, desce) => { const k = eixoDir + ':' + cod; if (!desce) { teclas.delete(k); return; } if (teclas.has(k)) return; teclas.add(k); if (G.mapa) G.mapa = false; if (G.aventuras.aberto) G.aventuras.fecha(); if (eixoDir[0] === 'x' && G.jogo?.vira && !G.jogo.fim) G.jogo.vira(eixoDir === 'x1' ? 1 : -1); };
  G.soltaTudo = () => { teclas.clear(); toque.dedos.clear(); toque.mov = null; segura = 0; };
  G.manche = () => { const d = toque.mov; if (!temManche()) return null; if (!d?.arrasta) { if (!teclas.size) return null; const x = eixo('x'), y = eixo('y'), q = Math.hypot(x, y); return q ? { x: x / q, y: y / q, q: 1 } : null; } const L = G.u * 9, x = (d.x - d.x0) / L, y = (d.y - d.y0) / L, q = Math.hypot(x, y); return q < .12 ? null : { x: x / Math.max(1, q), y: y / Math.max(1, q), q: Math.min(1, q) }; };
  const segurando = () => { if (G.modo !== 'mundo' && !G.jogo?.regiao) return; for (const d of [...toque.dedos.values()]) if (!d.b && !d.arrasta && !d.feito && G.t - d.t > .45) { d.feito = true; toca(d.x, d.y); } }; // dedo parado na tela: vai até lá, uma vez

  const perto = (px, py, x, y, z, r) => { const p = G.tela(x, y, z); return p.ok && Math.hypot(p.x - px, p.y - py) < r; };
  function toca(x, y) {
    if (G.modo === 'inicio') { inicia(); return; }
    if (G.mapa) { G.mapa = false; return; }
    if (G.aventuras.aberto) { if (G.t - G.aventuras.desde > .6) G.aventuras.fecha(); return; }
    if (G.modo === 'presente') { G.toques++; som.toca('presente', G.toques); G.confete(0, 2.6, 6, 14, 4); G.balanca = 1; if (G.toques >= 3) abrePresente(); return; }
    if (G.modo === 'dormir') return;
    if (G.jogo) { G.jogo.toca?.(G, x, y); return; }
    if (G.modo !== 'mundo') return;
    const R = G.u * 7;
    for (const b of baloes) if (b.m.visible && perto(x, y, b.x, b.y, b.z, R)) { estoura(b); return; }
    for (const c of caes) if (perto(x, y, c.x, c.y + .5, c.z, R)) { carinho(c); return; }
    for (const b of bichos) if (perto(x, y, b.x, .4, b.z, R * .8)) { b.feliz = 1.6; G.coracao(b.x, 1.2, b.z); som.toca('bicho', VOZ_BICHO[b.i % VOZ_BICHO.length] || 0); return; }
    if (perto(x, y, prima.x, prima.y + .9, prima.z, R)) { if (G.par) { G.dupla.evento('c'); G.coracao(prima.x, prima.y + 2.1, prima.z); som.toca('psiu'); return; } falaNoToque(); prima.pose = 'aceno'; setT(1.6, () => { if (prima.pose === 'aceno') prima.pose = ''; }); return; }
    if (Math.hypot(heroi.x, heroi.z - 1) < 6 && perto(x, y, 0, 2.4, 0, R * 1.3) && mundo.chamas[0].visible) { G.apagaVelas(); return; }
    for (const p of pontos) if (!(p.id === 'cama' || p.id === 'roupa') && perto(x, y, p.x, alturaPlaca(p), p.z, R)) { heroi.alvo = { x: p.x, z: p.z }; heroi.tAlvo = 0; som.toca('botao'); return; }
    { const p = PARADO.mundo, vai = ANEL.mundo; if (Math.hypot(p.x - heroi.x, p.z - heroi.z) < 17 && [1.2, 3, 5].some(y0 => perto(x, y, p.x, y0, p.z, R))) { heroi.alvo = { x: vai.x, z: vai.z }; heroi.tAlvo = 0; som.toca('botao'); return; } } // tocou no foguete: vai até a rodinha dele
    const c = G.noChao(x, y); if (c && !G.alvoNoMapa(c)) { const d = Math.hypot(c.x, c.z), M = raioIlha(Math.atan2(c.z, c.x)); if (d > M) { c.x *= M / d; c.z *= M / d; } heroi.alvo = c; heroi.tAlvo = 0; som.toca('aqui'); G.marca = { ...c, v: 1 }; }
  }
  G.tocaEm = toca;
  const VOZ_BICHO = [4, 0, 2, 2, 3, 1, 4, 3, 4, 4, 1, 1, 3, 2], ditas = {}; // um som para cada bichinho do ovo
  const umaVez = id => { if (ditas[id] || G.falando() || cansado) return; ditas[id] = true; setT(.5, () => { if (G.modo === 'mundo' || G.jogo?.regiao) G.diz(id, prima, true); }); }; // comentário que só aparece uma vez por visita
  function estoura(b) { b.m.visible = false; b.some = 7; som.toca('estouro'); G.confete(b.x, b.y, b.z, 18, 4, [b.c, '#fff']); }
  function carinho(c) { c.feliz = 2.2; const k = c === caes[0] ? 'meg' : 'dolly'; som.toca(k === 'meg' ? 'latido' : 'latidinho'); umaVez(k); G.coracao(c.x, 1.3, c.z); G.coracao(c.x + .3, 1.1, c.z); }
  G.carinho = carinho; G.perto = perto; G.umaVez = umaVez;
  const alturaPlaca = p => ({ casa: 5, bolo: 3.6, pular: 3.4, corrida: 3.9, mina: 3.2, ovo: 2.6, esconde: 2.6, blocos: 2.4, horta: 2.2 })[p.id] || 1.8;

  // ── um passo do mundo ──
  function controla(dt, op) {
    segurando(); const m = G.manche(); let vx = 0, vz = 0; heroi.coiote = heroi.chao ? .12 : Math.max(0, (heroi.coiote || 0) - dt);
    if (m) { vx = m.x * VEL; vz = m.y * VEL; heroi.alvo = null; quieto = 0; if (!S.viuAndar) { S.viuAndar = true; G.salva(); } }
    if (heroi.alvo) { const a = heroi.alvo; heroi.tAlvo = (heroi.tAlvo || 0) + dt; const d = G.vaiAte(heroi, a.x, a.z, VEL, dt, .2, op); if (d < .3 || heroi.tAlvo > 14) { heroi.alvo = d < .3 && a.prox || null; heroi.tAlvo = 0; } S.viuAndar = true; quieto = 0; return heroi.v; }
    const v = Math.hypot(vx, vz); if (v > .1) heroi.ang = giro(heroi.ang, Math.atan2(vx, vz), 14, dt);
    G.anda(heroi, vx, vz, dt, op); return v;
  }
  // "Davi, me segue!": ela corre na frente, espera, vira para ele e chama. Se ele quer explorar, ela para de insistir.
  let acena = 0, trajeto = null, liberaChamada = false; const CHAMADAS = ['segue', 'porAqui', 'vem'];
  function chamaNoCaminho(dt, dg) {
    if (!G.guia || !(liberaChamada || cansado)) { trajeto = null; return; }
    if (trajeto?.g !== G.guia) trajeto = { g: G.guia, d0: dg, min: dg, t: .6, n: 0 };
    const j = trajeto; if (G.falando()) { j.t = Math.max(j.t, 1); return; }
    if (dg < 3.4) { if (!j.fim && j.d0 > 6) { j.fim = true; if (G.guia.id && G.guia.id !== 'bolo' && !cansado) G.diz('chegou', prima, true); } return; }
    if (lugar?.p && !lugar.ja) return; // perto de um lugar, só a fala daquele lugar
    if (!j.meio && j.d0 > 11 && dg < j.d0 * .5) { j.meio = true; j.t = 9; G.diz('isso', prima, true); return; }
    j.t -= dt; if (j.t > 0 || j.n >= CHAMADAS.length) return; // cada chamada sai uma vez só por caminho
    som.toca('psiu'); G.diz(CHAMADAS[j.n], prima, true); acena = G.t + 1.8; j.n++; j.t = 5 + j.n * 5;
  }
  G.seguem = (dt, op) => { // Heloísa e os cachorros acompanham
    if (G.par) { G.moveParceiro(dt); G.seguemCaes(dt, op); return; }
    const dg = G.guia && Math.hypot(G.guia.x - heroi.x, G.guia.z - heroi.z); let px, pz, aponta = false;
    if (G.modo === 'mundo') { chamaNoCaminho(dt, dg); falaDoLugar(dt); }
    if (G.guia && dg > 3 && naTerra()) { const k = Math.min(3.8, dg - 1.2) / dg; const lx = (G.guia.x - heroi.x) / dg, lz = (G.guia.z - heroi.z) / dg, l = lx < -.3 ? -1 : 1; px = heroi.x + lx * dg * k + 1.5 * Math.abs(lz) * l; pz = heroi.z + lz * dg * k - 1.1 * Math.abs(lx); aponta = true; }
    else { px = heroi.x + 1.9; pz = heroi.z + .1; }
    if (Math.hypot(prima.x - heroi.x, prima.z - heroi.z) > 13) { prima.x = heroi.x + 2; prima.z = heroi.z + 1.6; prima.y = heroi.y; prima.vy = 0; G.confete(prima.x, 1, prima.z, 10, 2.5, ['#fff', '#ff9fd0']); }
    prima.lento = Math.hypot(px - prima.x, pz - prima.z) > (prima.lento ? .4 : 1.1);
    G.vaiAte(prima, px, pz, prima.lento ? VEL * 1.12 : 0, dt, prima.lento ? .3 : 99, op);
    if (prima.v < .3) { const alvo = aponta ? Math.atan2(G.guia.x - prima.x, G.guia.z - prima.z) : Math.atan2(heroi.x - prima.x, heroi.z - prima.z); prima.ang = giro(prima.ang, alvo, 7, dt); if (prima.pose === '' || prima.pose === 'aponta') prima.pose = aponta ? 'aponta' : ''; if (G.t < acena) { prima.ang = Math.atan2(heroi.x - prima.x, heroi.z - prima.z); prima.pose = 'aceno'; } else if (acena && prima.pose === 'aceno') { acena = 0; prima.pose = ''; } } else if (prima.pose === 'aponta') prima.pose = '';
    prima.anima(dt, prima.v);
    G.seguemCaes(dt, op);
  };
  G.seguemCaes = (dt, op) => {
    caes.forEach((c, i) => {
      const db = Math.hypot(bola.x - c.x, bola.z - c.z); let ax = heroi.x - 1.3 - i * .9, az = heroi.z + 1 + i * .5, vel = VEL * 1.15;
      if (i === 0 && G.modo === 'mundo' && Math.hypot(bola.vx, bola.vz) > .8 && db < 12) { ax = bola.x; az = bola.z; vel = 6.4; }
      if (Math.hypot(c.x - heroi.x, c.z - heroi.z) > 14) { c.x = ax; c.z = az; c.y = heroi.y; c.vy = 0; }
      c.lento = Math.hypot(ax - c.x, az - c.z) > (c.lento ? .35 : 1.5);
      G.vaiAte(c, ax, az, c.lento ? vel : 0, dt, c.lento ? .3 : 99, op); c.pose = c.v < .2 ? 'senta' : ''; c.anima(dt, c.v);
    });
  };
  G.controla = controla; G.camSegue = () => G.jogo?.lua ? G.camera(heroi.x, 7.2 + heroi.y * .4, heroi.z + 13.4, heroi.x, 2.9 + heroi.y * .6, heroi.z - 1) : G.camera(heroi.x, 8.6 + heroi.y * .3, heroi.z + 11.6, heroi.x, 1 + heroi.y * .6, heroi.z - 1);
  G.passos = (dt, v) => { if (v > 1 && heroi.chao) { heroi.pas = (heroi.pas || 0) + v * dt; if (heroi.pas > 1.5) { heroi.pas = 0; som.toca('passo'); } } };
  G.horaDeDescansar = () => S.jogado > cfg.minutosDeJogo * 60;
  function passoMundo(dt) {
    const v = controla(dt); quieto += dt;
    if (heroi.pose === 'festa' && G.t > (G.fimFesta || 0)) { [heroi, prima, ...npcs].forEach(e => e.pose = ''); }
    if (v > .3 && heroi.pose === 'festa') heroi.pose = '';
    heroi.anima(dt, v); G.seguem(dt);
    G.passos(dt, v);
    // amigos da ilha
    for (const n of npcs) { const d = Math.hypot(n.x - heroi.x, n.z - heroi.z); n.espera -= dt; if (d > 6) n.longe = true; if (d < 3) { n.ang = giro(n.ang, Math.atan2(heroi.x - n.x, heroi.z - n.z), 6, dt);
        if (n.espera <= 0 && n.longe !== false && !G.falando() && !cansado) { n.espera = 40; n.longe = false; G.diz(n.id, n); n.pose = 'aceno'; setT(3, () => { if (n.pose === 'aceno') n.pose = ''; });
          if (!S.amigos.includes(n.id)) { S.amigos.push(n.id); G.salva(); G.mostraAmigos = 5; som.toca('tcharam'); G.confete(n.x, 2, n.z, 40, 5); if (S.amigos.length === npcs.length) setT(6, () => { if (G.modo === 'mundo') { G.festa(false); G.diz('amigos'); } }); } } } else n.ang = giro(n.ang, n.ang0, 3, dt); }
    // trampolim
    const M = LUGARES.mola; if (heroi.chao && Math.hypot(heroi.x - M.x, heroi.z - M.z) < 1.4) { heroi.vy = 14.5; heroi.chao = false; som.toca('mola'); if (!G.jaMola) { G.jaMola = true; G.diz('mola'); } }
    // estrelas
    estrelas.forEach((e, i) => { if (e.pega) return; e.m.rotation.y = G.t * 2.2 + i; e.m.position.y = .85 + Math.sin(G.t * 3 + i) * .1; if (Math.hypot(e.x - heroi.x, e.z - heroi.z) < .95 && heroi.y < 1.4) { e.pega = true; e.m.visible = false; S.pegas.push(i); G.ganhaEstrela(); G.salva(); som.toca('estrela'); umaVez('estrela'); G.confete(e.x, 1, e.z, 14, 3.5, ['#ffd23f', '#fff']); } });
    baloes.forEach(b => { if (!b.m.visible) { b.some -= dt; if (b.some < 0) novoBalao(b); return; } b.x += Math.sin(G.t * .2 + b.f * 2) * dt * .5; b.z += Math.cos(G.t * .17 + b.f) * dt * .4; b.m.position.set(b.x, b.y + Math.sin(G.t * 1.3 + b.f) * .18, b.z); b.m.rotation.z = Math.sin(G.t + b.f) * .1; if (Math.hypot(b.x - heroi.x, b.z - heroi.z) < .8 && Math.abs(heroi.y + 1.2 - b.y) < 1) estoura(b); });
    // bola
    { const dx = bola.x - heroi.x, dz = bola.z - heroi.z, d = Math.hypot(dx, dz); if (d < .72 && heroi.y < .6 && v > .5) { bola.vx = dx / d * 9.5; bola.vz = dz / d * 9.5; bola.vy = 3; if (G.par && G.t - (bola.avisa || -1) > .3) { bola.avisa = G.t; G.dupla.evento('b', bola.x, bola.z, bola.vx, bola.vz); } if (G.t - (bola.som || -1) > .25) { bola.som = G.t; som.toca('chute'); } }
      bola.vy -= 18 * dt; bola.y += bola.vy * dt; if (bola.y < .32) { if (bola.vy < -2.4) som.toca('quica'); bola.y = .32; bola.vy = Math.abs(bola.vy) > 1.5 ? -bola.vy * .5 : 0; } const at = Math.exp(-1.1 * dt); bola.vx *= at; bola.vz *= at;
      const c = { x: bola.x, z: bola.z, y: bola.y - .32, raio: .3 }; if (bate(c, bola.x + bola.vx * dt, bola.z, mundo.solidos)) bola.vx *= -.7; else bola.x += bola.vx * dt; if (bate(c, bola.x, bola.z + bola.vz * dt, mundo.solidos)) bola.vz *= -.7; else bola.z += bola.vz * dt;
      const D = Math.hypot(bola.x, bola.z), R = raioIlha(Math.atan2(bola.z, bola.x)); if (D > R) { bola.x *= R / D; bola.z *= R / D; bola.vx = -bola.x / R * 5; bola.vz = -bola.z / R * 5; }
      bola.m.position.set(bola.x, bola.y, bola.z); bola.m.rotation.x += bola.vz * dt * 2.5; bola.m.rotation.z -= bola.vx * dt * 2.5;
      const L = LUGARES.gol; if (Math.abs(bola.x - L.x) < 1.6 && bola.z < L.z - .1 && bola.z > L.z - 1) { som.toca('vitoria'); G.confete(L.x, 1.5, L.z, 60, 7); G.diz('gol'); caes.forEach(c => c.feliz = 2); G.ganhaEstrela(); G.salva(); Object.assign(bola, { x: L.x, z: L.z + 4.4, vx: 0, vz: 0, y: 2 }); } }
    // brincadeiras: ficar em cima do círculo começa
    for (const p of pontos) { const d = Math.hypot(p.x - heroi.x, p.z - heroi.z), dentro = d < p.r && heroi.y < 1; if (!dentro) { p.saiu = p.saiu || d > p.r + .5; p.carga = Math.max(0, p.carga - dt * 2); continue; } if (!p.saiu || (cansado && p.id !== 'cama')) continue;
      if (p.id === 'bolo') { if (mundo.chamas[0].visible) { if (faz('bolo') > 16) G.diz('bolo'); p.saiu = false; } continue; }
      p.carga += dt / .75; if (p.carga >= 1) { p.carga = 0; p.saiu = false; G.comeca(p.id); return; } }
    if (quieto > 16 && !G.falando()) { quieto = 0; prima.pose = 'aceno'; setT(2, () => { if (prima.pose === 'aceno') prima.pose = ''; }); }
    const dentroCasa = Math.abs(heroi.x) < 5.2 && heroi.z < -16.2; mundo.telhado.visible = !dentroCasa;
    if (dentroCasa) G.camera(heroi.x * .5, 8.4, -9.6, heroi.x * .5, .6, -20.2); else G.camSegue();
    // cansaço
    if (cansado) { tCansado += dt; G.noite = Math.min(.8, tCansado / 25); if (tCansado > 170) dorme(); }
  }
  function moveBichos(dt) { for (const b of bichos) { if (b.pausa > 0) { b.pausa -= dt; b.anima(dt, 0); continue; } if (!b.alvo) { const a = aleatorio() * 6.28, d = 1.5 + aleatorio() * 3; b.alvo = { x: b.x + Math.cos(a) * d, z: b.z + Math.sin(a) * d, t: 4 }; if (Math.hypot(b.alvo.x, b.alvo.z) > 22) b.alvo = { x: b.x * .6, z: b.z * .6, t: 5 }; }
      b.alvo.t -= dt; const d = G.vaiAte(b, b.alvo.x, b.alvo.z, 1.5, dt); if (d < .3 || b.alvo.t < 0) { b.alvo = null; b.pausa = 1 + aleatorio() * 3; } b.anima(dt, 1.5); } }

  G.passo = dt => {
    dt = Math.min(dt, .05); G.t += dt; G.dupla?.passo(dt);
    for (let i = espera.length - 1; i >= 0; i--) if (espera[i].t <= G.t) { const f = espera.splice(i, 1)[0].f; f(); }
    if (G.balao && G.t > G.balao.ate) G.balao = null; passoFila();
    const ativo = !['inicio', 'dormir', 'presente', 'abrindo'].includes(G.modo);
    if (ativo) { S.jogado += dt; G.tSalva = (G.tSalva || 0) + dt; if (G.tSalva > 15) { G.tSalva = 0; G.salva(); }
      if (!cansado && G.horaDeDescansar() && G.modo === 'mundo') { cansado = true; tCansado = 0; caes[0].boceja(); som.toca('bocejo'); setT(1.4, () => chama(true)); setT(9, () => { caes.forEach(c => c.boceja()); som.toca('bocejo'); }); } }
    mundo.anima(G.t); if (velasAte && G.t > velasAte) { velasAte = 0; mundo.chamas.forEach(f => f.visible = true); }
    if (!cansado && G.modo !== 'dormir') G.noite = Math.max(0, G.noite - dt * .5);
    if (G.modo === 'inicio') { const a = Math.sin(G.t * .12) * .5; G.camera(Math.sin(a) * 13.5, 5, 5 + Math.cos(a) * 11, 0, .75, 3.4); heroi.ang = prima.ang = giro(heroi.ang, a, 5, dt); heroi.pose = 'aceno'; prima.pose = ''; heroi.x = -.9; heroi.z = 5; prima.x = 1; prima.z = 4.8; heroi.anima(dt, 0); prima.anima(dt, 0); caes.forEach((c, i) => { c.x = i ? 2.5 : -2.6; c.z = 5.4; c.ang = a; c.pose = 'senta'; c.anima(dt, 0); }); if (S.dormeAte > agora()) G.noite = .8; }
    else if (G.modo === 'presente') { G.balanca = Math.max(0, (G.balanca || 0) - dt * 2); presente.rotation.z = Math.sin(G.t * 28) * .07 * G.balanca + Math.sin(G.t * 3) * .015; presente.scale.setScalar(1 + G.toques * .05 + Math.sin(G.t * 4) * .015); G.camera(0, 5, 15.5, 0, 1.7, 6); heroi.anima(dt, 0); prima.anima(dt, 0); caes.forEach((c, i) => { c.x = i ? 3.9 : -3.9; c.z = 8.2; c.ang = i ? -1.2 : 1.2; c.feliz = 1; c.anima(dt, 0); }); }
    else if (G.modo === 'abrindo') { G.tAbre += dt; const k = G.tAbre; presente.children[1].position.y = k * 9; presente.children[1].rotation.x = k * 4; presente.scale.setScalar(Math.max(.01, 1.15 - Math.max(0, k - .7) * 1.6)); heroi.anima(dt, 0); prima.anima(dt, 0); caes.forEach(c => c.anima(dt, 0)); if (k > 1.4) { presente.visible = false; G.entraMundo(false); G.festa(true); setT(1, () => G.diz('parabens')); setT(13, () => { if (G.modo === 'mundo') { S.viuAndar ? chama(true) : (G.diz('andar'), setT(6, () => G.modo === 'mundo' && chama(true))); } }); } }
    else if (G.modo === 'mundo') passoMundo(dt);
    else if (G.modo === 'soneca') { G.soneca -= dt; heroi.anima(dt, 0); G.seguem(dt); G.camera(-1.6, 6, -13.6, -2, .8, -21); mundo.telhado.visible = false; if (G.soneca < 0) { heroi.pose = ''; heroi.x = pontos.find(p => p.id === 'cama').x + .4; heroi.z = -18.4; heroi.y = .2; som.toca('tcharam'); G.entraMundo(false); } }
    else if (G.modo === 'dormir') { G.noite = Math.min(1, G.noite + dt * .1); mundo.telhado.visible = false; heroi.anima(dt, 0); prima.anima(dt, 0); caes.forEach(c => c.anima(dt, 0)); G.camera(0, 8, -9.4, 0, .4, -20.4); if (segura) { segura += dt; if (segura > 3) { segura = 0; toque.dedos.clear(); G.acorda(); } } }
    else if (G.modo === 'passagem') { heroi.anima(dt, VEL); prima.anima(dt, 0); caes.forEach(c => c.anima(dt, 0)); }
    else G.jogo?.passo(G, dt);
    if (naTerra() && !passagem) { if (!G.jogo?.passeio && !G.jogo?.indo) mudaDeTerra(); passoGuia(); } G.aventuras.passo();
    if (passagem) { passagem.t += dt / .9; if (passagem.f && passagem.t >= .5) { const f = passagem.f; passagem.f = null; f(); } if (passagem.t >= 1) passagem = null; }
    if (['inicio', 'mundo', 'dormir'].includes(G.modo) && (G.tMonta += dt) > .7) { G.tMonta = 0; const R = REG.find(R => !R.g); if (R) G.montaTerra(R); } // uma terra de cada vez, para não engasgar
    for (const R of REG) if (R.g) { const l = TERRAS[R.id].lim, v = R.g.position, x = olhar.x - v.x, z = olhar.z - v.z, d = Math.hypot(Math.max(l.x0 - x, 0, x - l.x1), Math.max(l.z0 - z, 0, z - l.z1)); R.g.visible = mundo.g.visible && d < G.vista && z > l.z0 - 16; R.finos?.forEach(f => f.visible = d < 24); }
    if (mundo.g.visible) { mundo.mar.position.x = G.off.x + olhar.x; mundo.mar.position.z = G.off.z + olhar.z; moveBichos(dt); npcs.forEach(n => { if (n.raiz.visible) n.anima(dt, 0); }); G.jogo?.depois?.(G);
      const V = G.nivelQ > 1 ? 15 : 21, ox = olhar.x + G.off.x, oz = olhar.z + G.off.z, ve = (e, r = V) => Math.abs(e.x - ox) < r && oz - e.z < r && e.z - oz < 11; if (G.modo !== 'inicio') { npcs.forEach(n => n.raiz.visible = ve(n)); bichos.forEach(b => b.raiz.visible = ve(b)); estrelas.forEach(e => e.m.visible = !e.pega && ve(e)); } }
    // setas do caminho
    const g = G.guia, dg = g ? Math.hypot(g.x - heroi.x, g.z - heroi.z) : 0; setas.visible = (naTerra() || G.modo === 'esconde') && !G.jogo?.passeio && dg > 2.4; if (setas.visible) { const ux = (g.x - heroi.x) / dg, uz = (g.z - heroi.z) / dg; setas.children.forEach((s, i) => { const d = 1.3 + ((i + G.t * 1.6) % 5) * 1.05; s.visible = d < dg - .8; s.position.set(heroi.x + ux * d, 0, heroi.z + uz * d); s.rotation.y = Math.atan2(-ux, -uz); s.scale.setScalar(.7 + .3 * Math.sin(Math.min(1, (d - 1.3) / 5) * Math.PI)); }); }
    for (const p of pontos) { const a = aneis[p.id], m = G.missoes().includes(p.id) && !S.feitos.includes(p.id); a.children[0].scale.setScalar(1 + Math.sin(G.t * 4) * (m ? .1 : .03)); a.visible = (!(p.id === 'cama' || p.id === 'roupa') || !mundo.telhado.visible) && Math.abs(p.x - olhar.x - G.off.x) < 18 && olhar.z + G.off.z - p.z < 20 && p.z - olhar.z - G.off.z < 10; }
    // fogos
    if (G.fogos > 0) { G.fogos -= dt; tFogo -= dt; if (tFogo < 0) { tFogo = .45 + aleatorio() * .4; const c = FESTA[(aleatorio() * 6) | 0]; G.confete(alvoCam.o.x + (aleatorio() - .5) * 13, alvoCam.o.y + 3.2 + aleatorio() * 3, alvoCam.o.z - 3 - aleatorio() * 4, 34, 8, [c, '#fff'], 4, 1.5); som.toca('fogo'); } }
    tParabens = Math.max(0, tParabens - dt); brilhaEst = Math.max(0, brilhaEst - dt * 2); G.mostraAmigos = Math.max(0, (G.mostraAmigos || 0) - dt); if (G.marca) { G.marca.v -= dt * 1.6; if (G.marca.v < 0) G.marca = null; }
    passoConfete(dt); for (let i = coracoes.length - 1; i >= 0; i--) { const c = coracoes[i]; c.v -= dt; c.y += dt * 1.1; if (c.v < 0) coracoes.splice(i, 1); }
    // câmera e luz
    if (G.corta0) { G.corta0 = false; G.corta(); }
    cam.position.x = rumo(cam.position.x, alvoCam.p.x, 5, dt); cam.position.y = rumo(cam.position.y, alvoCam.p.y, 5, dt); cam.position.z = rumo(cam.position.z, alvoCam.p.z, 5, dt); olhar.x = rumo(olhar.x, alvoCam.o.x, 7, dt); olhar.y = rumo(olhar.y, alvoCam.o.y, 7, dt); olhar.z = rumo(olhar.z, alvoCam.o.z, 7, dt);
    tremor = Math.max(0, tremor - dt); cam.lookAt(olhar.x + Math.sin(G.t * 70) * tremor * .2, olhar.y + Math.cos(G.t * 63) * tremor * .2, olhar.z);
    const n = G.noite, cs = G.jogo?.ceu || ['#8fdcff', '#c6f0ff']; CC.set(cs[0]); const K = ambiente(dt), A = G.amb; if (K) CC.lerp(CA.set(A.ceu), K); if (n) { CC.lerp(tarde, Math.min(1, n * 2)); if (n > .5) CC.lerp(noite, (n - .5) * 2); } cena.background.copy(CC); cena.fog.color.copy(CC);
    const P1 = 1 / Math.PI; sol.set('#fff1d6').lerp(corTarde, n).multiplyScalar((2.5 - n * 2) * P1); if (K) sol.lerp(CA.set(A.sol).multiplyScalar(A.forca[0] * (1 - n * .6) * P1), K); luz.solCor.value.copy(sol); const kc = (1.75 - n * .75) * P1; ceu.set('#dff4ff').lerp(corNoite, n * .7).multiplyScalar(kc); if (K) ceu.lerp(CA.set(A.sombra).multiplyScalar(A.forca[1] * (1 - n * .4) * P1), K); luz.ceuCor.value.copy(ceu); luz.chaoCor.value.set('#d8d3c4').multiplyScalar(kc);
    luz.nevoa.value.copy(CC).convertLinearToSRGB(); if (mundo.g.visible) { mundo.mar.material.color.set('#38c3dd').lerp(noite, n * .75); mundo.raso.material.color.set('#76e2e6').lerp(noite, n * .7); if (K) { CA.set(A.mar); mundo.mar.material.color.lerp(CA, K); mundo.raso.material.color.lerp(CA, K); } }
    atualizaSombras();
    if (G.modo === 'mundo' && !cansado && (G.tAve = (G.tAve ?? 4) - dt) < 0) { G.tAve = 5 + aleatorio() * 8; som.toca('passarinho'); } if (G.modo === 'mundo' && (G.tOnda = (G.tOnda ?? 1) - dt) < 0) { G.tOnda = 3.4; if (Math.hypot(heroi.x, heroi.z) > 20) som.toca('onda'); }
    som.musica(G.t, G.modo === 'dormir' || G.modo === 'inicio' || tParabens > 3 ? '' : (G.jogo?.clima || G.modo) === 'corrida' ? 'corrida' : cansado ? 'calma' : 'dia');
  };
  const tarde = new T.Color('#ffb27a'), noite = new T.Color('#1f2a5c'), corTarde = new T.Color('#ff9a5c'), corNoite = new T.Color('#8a9cff');

  // ── tela 2D por cima ──
  const letra = t => `700 ${t}px Fredoka, "Baloo 2", system-ui, sans-serif`;
  G.titulo = (x, txt, X, Y, tam, cor = '#fff', borda = '#ff4f79') => { x.font = letra(tam); x.textAlign = 'center'; x.textBaseline = 'middle'; const w = x.measureText(txt).width, k = Math.min(1, G.W * .92 / (w + tam * .3)); if (k < 1) x.font = letra(tam * k); x.lineJoin = 'round'; x.strokeStyle = borda; x.lineWidth = tam * .28; x.strokeText(txt, X, Y + tam * .06); x.strokeStyle = borda; x.lineWidth = tam * .2; x.strokeText(txt, X, Y); x.fillStyle = cor; x.fillText(txt, X, Y); };
  function placa(x, id, X, Y, R, destaque, feito, cor = COR[id], ic = IC[id]) { const p = destaque ? 1 + Math.sin(G.t * 5) * .08 : 1; R *= p; x.fillStyle = 'rgba(10,30,70,.2)'; caixa(x, X - R, Y - R + R * .14, R * 2, R * 2, R * .55); x.fill(); x.fillStyle = '#fff'; caixa(x, X - R, Y - R, R * 2, R * 2, R * .55); x.fill(); x.beginPath(); x.moveTo(X - R * .3, Y + R * .95); x.lineTo(X + R * .3, Y + R * .95); x.lineTo(X, Y + R * 1.4); x.fill(); x.fillStyle = cor; caixa(x, X - R * .84, Y - R * .84, R * 1.68, R * 1.68, R * .42); x.fill(); icone(x, ic, X, Y, R * 1.4); if (feito) { x.fillStyle = '#2fbf5a'; x.beginPath(); x.arc(X + R * .8, Y - R * .8, R * .42, 0, 7); x.fill(); icone(x, 'certo', X + R * .8, Y - R * .8, R * .6); } }
  G.placa = placa;
  G.balaoEm = (x, b) => { const q = b.quem, k = Math.min(1, (G.t - b.de) * 6) * (q === prima ? 1 : 1), alt = q.y + (q === prima ? 2.35 : 2.2), p = G.tela(q.x, alt, q.z), t = G.u * 8.6 * k, w = b.ic.length * t * 1.12 + t * .5, h = t * 1.4; let X = limita(p.x, w / 2 + 8, G.W - w / 2 - 8), Y = limita(p.y - h / 2 - t * .3, h / 2 + 8, G.H - h); x.fillStyle = 'rgba(10,30,70,.18)'; caixa(x, X - w / 2, Y - h / 2 + 5, w, h, h * .38); x.fill(); x.fillStyle = '#fff'; caixa(x, X - w / 2, Y - h / 2, w, h, h * .38); x.fill(); x.beginPath(); const bx = limita(p.x, X - w * .3, X + w * .3); x.moveTo(bx - t * .22, Y + h * .48); x.lineTo(bx + t * .22, Y + h * .48); x.lineTo(bx, Y + h * .72); x.fill();
    b.ic.forEach((n, i) => { const iX = X + (i - (b.ic.length - 1) / 2) * t * 1.12, s = Math.sin(G.t * 6 - i * .9) * .05 + 1; if (['pulo', 'esq', 'dir', 'certo'].includes(n)) { x.fillStyle = '#ff9f1c'; x.beginPath(); x.arc(iX, Y, t * .5, 0, 7); x.fill(); icone(x, n, iX, Y, t * .72 * s); } else icone(x, n, iX, Y, t * s); }); };
  // a outra criança na tela: carinha, onde ela está, convite para a mesma brincadeira e microfone
  function desenhaDupla(x, R, M, bt) {
    const D = G.dupla, p = G.par, c0 = D.contato(), { W, H, u } = G, ruim = ['cheio', 'codigo', 'trocou', 'erro', 'semBanco'].includes(D.situacao);
    bt({ id: 'outro', ic: D.icone, x: W - M * 1.62, y: M * .62, r: R * .56, cor: ruim ? '#ff8f8f' : c0 === 'ok' ? '#7fe39a' : D.situacao === 'junto' ? '#ffd23f' : '#cfd6e4', acao: () => { if (ruim) { G.abreDupla?.(); return; } G.recado = { ate: G.t + 5 }; if (p) { D.evento('c'); som.toca('psiu'); G.coracao(heroi.x, heroi.y + 2.1, heroi.z); } else som.toca('botao'); } }, { apagado: D.situacao !== 'junto' && !ruim, pulsa: G.chegou > 0 ? Math.sin(G.t * 8) : 0 }); if (p?.mic) { x.fillStyle = '#fff'; x.beginPath(); x.arc(W - M * 1.95, M * .92, R * .27, 0, 7); x.fill(); icone(x, 'mic', W - M * 1.95, M * .92, R * .42); }
    // uma frase curta diz como está a outra criança: ao entrar na ilha, quando muda e quando ele toca na carinha
    if (c0 + D.situacao !== D.falou && G.modo === 'mundo') { D.falou = c0 + D.situacao; if (c0 !== 'ligando' && !ruim) G.recado = { ate: G.t + 6 }; }
    if (G.recado && G.t < G.recado.ate) { const n = D.icone === 'heloisa' ? cfg.prima.nome : cfg.nome || 'Davi', s = D.situacao, t = s === 'sem-rede' ? 'Sem internet agora' : ruim ? 'Toque para ver o aviso' : s === 'sozinho' ? n + ' ainda não entrou' : s !== 'junto' || c0 === 'ligando' ? 'Conectando...' : c0 === 'ok' ? n + ' está jogando junto!' : c0 === 'fora' ? n + ' está na tela de abertura' : 'O movimento não está chegando';
      const tam = Math.max(15, u * 3.4); x.font = letra(tam); const w = x.measureText(t).width + tam * 1.4, X = W - M * .62 - R * .75 - w, Y = M * 1.62; x.fillStyle = 'rgba(255,255,255,.94)'; caixa(x, X, Y - tam * .95, w, tam * 1.9, tam * .95); x.fill(); x.fillStyle = '#12405e'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, X + w / 2, Y + tam * .05); }
    if (D.voz && (p || D.voz.estado !== 'desligada')) { const e = D.voz.estado; bt({ id: 'mic', ic: e === 'ligada' ? 'mic' : 'micNao', x: W - M * .62, y: M * 1.62, r: R * .56, cor: e === 'ligada' ? '#7fe39a' : e === 'pedindo' ? '#ffe066' : e === 'negada' || e === 'falhou' ? '#ff8f8f' : '#cfd6e4', acao: () => D.voz.alterna() }, { pulsa: e === 'pedindo' ? Math.sin(G.t * 8) : 0 }); }
    if (!p || !naTerra() || G.jogo?.passeio) return; const a = G.tela(prima.x, prima.y + 2.5, prima.z), dentro = a.ok && a.x > u * 4 && a.x < W - u * 4 && a.y > 0 && a.y < H - u * 4;
    if (dentro && IC[p.m]) { x.fillStyle = 'rgba(255,255,255,.92)'; x.beginPath(); x.arc(a.x, a.y - u * 4, u * 5.4, 0, 7); x.fill(); icone(x, IC[p.m], a.x, a.y - u * 4, u * 7.6); }
    if (!dentro) { const g = Math.atan2(prima.z - heroi.z, prima.x - heroi.x), k = Math.min(Math.abs((W / 2 - u * 11) / (Math.cos(g) || 1e-6)), Math.abs((H / 2 - u * 17) / (Math.sin(g) || 1e-6))), X = W / 2 + Math.cos(g) * k, Y = H / 2 + Math.sin(g) * k; x.fillStyle = '#ff8fc0'; x.beginPath(); for (const b of [0, 2.4, -2.4]) x.lineTo(X + Math.cos(g) * u * 6 + Math.cos(g + b) * u * 3.4, Y + Math.sin(g) * u * 6 + Math.sin(g + b) * u * 3.4); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, u * 5.6, 0, 7); x.fill(); icone(x, IC[p.m] || D.icone, X, Y, u * 8); }
    const c = D.convite(); if (c) { const r = R * 1.15, X = W / 2, Y = H - r * 1.45; x.fillStyle = 'rgba(255,255,255,.88)'; caixa(x, X - r * 2.5, Y - r * 1.2, r * 5, r * 2.4, r * 1.2); x.fill(); icone(x, D.icone, X - r * 1.35, Y, r * 1.7); bt({ id: 'convite', ic: IC[c], x: X + r * 1.1, y: Y, r, cor: COR[c], acao: () => { som.toca('botao'); G.comeca(c); } }, { pulsa: Math.sin(G.t * 5) }); }
  }
  // em cima de cada ponte, a figura do lugar para onde ela leva
  function placasDasPontes(x) { for (const q of pontesDe(G.zona)) { const a = q.ponto(q.meu + q.s), d = Math.hypot(a.x - heroi.x, a.z - heroi.z), p = d < 20 && !G.jogo?.passeio && G.tela(a.x, 4.7, a.z); if (!p || !p.ok || p.x < -60 || p.x > G.W + 60 || p.y < -60) continue; const T = TERRAS[q.para], nova = REGIOES[q.para] && !REGIOES[q.para].memoria(G).hoje.length;
      x.globalAlpha = limita((20 - d) / 4, 0, 1); placa(x, '', p.x, Math.max(p.y, G.u * 9), G.u * 5.6 * limita(1.2 - d * .02, .8, 1.1), nova || G.destino === q.para, !nova && q.para !== 'mundo', T.cor, T.ic); x.globalAlpha = 1; } }
  // o mapa: toca numa terra e a companheira mostra o caminho
  function desenhaMapa(x, R, M, bt) { const { W, H, u } = G; botoes = []; x.fillStyle = 'rgba(12,50,90,.55)'; x.fillRect(0, 0, W, H);
    const h = Math.min(H * .92, W * .8), w = h * 1.12, X0 = W / 2, Y0 = H / 2, k = h * .9 / 132, px = v => X0 + (v - 21) * k, py = v => Y0 + (v + 35) * k; x.fillStyle = '#fff'; caixa(x, X0 - w / 2 - u, Y0 - h / 2 - u, w + u * 2, h + u * 2, u * 7); x.fill(); x.fillStyle = '#62cfe6'; caixa(x, X0 - w / 2, Y0 - h / 2, w, h, u * 6); x.fill();
    x.strokeStyle = '#c98448'; x.lineWidth = u * 2; x.lineCap = 'butt'; for (const id of TODAS) for (const q of pontesDe(id)) if (q.p.a === id) { const p = q.p, v = p.e === 'z' ? [p.c, p.p0 + 3, p.c, p.p1 - 3] : [p.p0 - 3, p.c, p.p1 + 3, p.c]; x.beginPath(); x.moveTo(px(v[0]), py(v[1])); x.lineTo(px(v[2]), py(v[3])); x.stroke(); }
    for (const id of TODAS) { const T = TERRAS[id], l = T.lim, lua = REGIOES[id]?.lua, a = px((T.mapa || T).x), b = py((T.mapa || T).z), rw = (l ? (l.x1 - l.x0) / 2 + 3 : 28) * k, rh = (l ? 15.5 : 28) * k, feita = REGIOES[id]?.memoria(G).hoje.length;
      if (lua) { x.fillStyle = '#16204a'; caixa(x, a - rw - u, b - rh - u * 2, (rw + u) * 2, (rh + u * 2) * 2, u * 6); x.fill(); x.fillStyle = '#c9cede'; x.beginPath(); x.arc(a, b, rh, 0, 7); x.fill(); x.fillStyle = '#ffd23f'; for (const [i, j] of [[-.8, -.6], [.78, -.75], [.85, .5], [-.72, .7]]) icone(x, 'estrela', a + i * rw, b + j * rh, u * 2.6); } else { x.fillStyle = '#ffe6a8'; caixa(x, a - rw - u, b - rh - u, (rw + u) * 2, (rh + u) * 2, l ? u * 6 : rw); x.fill(); x.fillStyle = REGIOES[id]?.agua ? '#3f9fe8' : '#7fd957'; caixa(x, a - rw, b - rh, rw * 2, rh * 2, l ? u * 5 : rw); x.fill(); }
      bt({ id: 'terra-' + id, ic: T.ic, x: a, y: b, r: Math.min(rh * .8, u * 11), cor: T.cor, acao: () => { som.toca('tcharam'); G.mapa = false; G.vaiPara(id); } }, { pulsa: REGIOES[id] && !feita && id !== G.zona ? Math.sin(G.t * 4) : 0 }); if (feita) { x.fillStyle = '#ffd23f'; icone(x, 'estrela', a + rw * .72, b - rh * .6, u * 6); } }
    const eu = (e, ic) => { const l = TERRAS.lua, na = e.z + G.off.z < l.z + 60, a = px(e.x + G.off.x + (na ? l.mapa.x - l.x : 0)), b = py(e.z + G.off.z + (na ? l.mapa.z - l.z : 0)) - u * 2; if (e.y < -30) return; x.fillStyle = '#fff'; x.beginPath(); x.arc(a, b, u * 3.6, 0, 7); x.fill(); icone(x, ic, a, b, u * 5.4); }; if (G.par) eu(prima, G.dupla.icone); eu(heroi, soH ? 'heloisa' : 'davi');
    bt({ id: 'fechaMapa', ic: 'certo', x: X0 + w / 2 - u * 5, y: Y0 - h / 2 + u * 5, r: u * 6, cor: '#7fe39a', acao: () => { som.toca('botao'); G.mapa = false; } }); }
  G.desenha = () => {
    const x = ctx, { W, H, u } = G; x.clearRect(0, 0, W, H); botoes = [];
    const R = Math.max(30, u * 8.2), M = R * 1.35;
    const bt = (b, op) => { botoes.push(b); botao(x, b.ic, b.x, b.y, b.r, b.cor, op); }; G.bt = bt;
    if (G.modo === 'inicio') {
      if (cfg.nome) { G.titulo(x, 'Mundo do', W / 2, H * .13, u * 7.5, '#fff', '#2b6fe0'); G.titulo(x, cfg.nome, W / 2, H * .27, u * 17, '#ffe066', '#ff4f79'); } else G.titulo(x, 'Meu mundinho', W / 2, H * .2, u * 13, '#ffe066', '#ff4f79');
      bt({ ic: S.dormeAte > agora() ? 'lua' : temPresente() ? 'presente' : 'toca', x: W / 2, y: H * .84, r: u * 11.5, cor: temPresente() ? '#ffe9f1' : S.dormeAte > agora() ? '#31408f' : '#2fbf5a', acao: inicia }, { pulsa: Math.sin(G.t * 4) });
      if (G.abreDupla) { const s = G.dupla?.situacao, ruim = ['cheio', 'codigo', 'trocou', 'erro', 'semBanco'].includes(s); const r = u * 8.2, w = u * 31, estreita = W - r * 1.5 - w < W / 2 + u * 14, X = estreita ? W / 2 + w / 2 : W - r * 1.5, Y = H * .84 - (estreita ? u * 22 : 0), acao = () => { som.toca('botao'); G.abreDupla(); };
        x.fillStyle = 'rgba(10,30,70,.2)'; caixa(x, X - w, Y - r * .72 + u, w + r * .5, r * 1.44, r * .72); x.fill(); x.fillStyle = '#ff4f9a'; caixa(x, X - w, Y - r * .72, w + r * .5, r * 1.44, r * .72); x.fill();
        x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = letra(u * 4.3); x.fillText(G.dupla ? 'Em dois:' : 'Jogar', X - r * .5 - w / 2, Y - u * 2.4); x.fillText(!G.dupla ? 'em dois' : ruim ? 'ver aviso' : s === 'junto' ? 'os dois' : 'ligado', X - r * .5 - w / 2, Y + u * 2.5);
        for (const k of [.45, .8]) botoes.push({ id: 'dupla', x: X - w * k, y: Y, r: r * .72, acao });
        bt({ id: 'dupla', ic: 'dois', x: X, y: Y, r, cor: ruim ? '#ff8f8f' : s === 'junto' ? '#7fe39a' : '#ffe9f1', acao }); }
      if (G.versao) { x.font = letra(Math.max(12, u * 2.4)); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.lineWidth = u * .7; x.lineJoin = 'round'; x.strokeStyle = 'rgba(20,60,40,.55)'; x.strokeText('versão ' + G.versao, u * 2, H - u * 2); x.fillStyle = '#fff'; x.fillText('versão ' + G.versao, u * 2, H - u * 2); }
      return;
    }
    if (naTerra()) placasDasPontes(x);
    if (naTerra()) { if (G.marca) { const p = G.tela(G.marca.x, .1, G.marca.z); x.strokeStyle = `rgba(255,255,255,${G.marca.v})`; x.lineWidth = u * .9; x.beginPath(); x.ellipse(p.x, p.y, u * 4 * (1.6 - G.marca.v), u * 2.4 * (1.6 - G.marca.v), 0, 0, 7); x.stroke(); } }
    if (G.modo === 'mundo') {
      const ms = G.missoes(), vis = [];
      for (const p of pontos) { if ((p.id === 'cama' || p.id === 'roupa') && mundo.telhado.visible) continue; const d = Math.hypot(p.x - heroi.x, p.z - heroi.z); if (d > 15) continue; if (p.id === 'ovo' && S.feitos.includes('ovo')) continue; if (p.id === 'bolo' && !mundo.chamas[0].visible) continue; if (cansado && p.id !== 'cama') continue; const q = G.tela(p.x, alturaPlaca(p), p.z); if (q.ok && q.x > -50 && q.x < W + 50 && q.y > -80) vis.push([d, p, q]); }
      vis.sort((a, b) => b[0] - a[0]).forEach(([d, p, q]) => { x.globalAlpha = limita((15 - d) / 4, 0, 1); const mis = ms.includes(p.id) && !S.feitos.includes(p.id); placa(x, p.id, q.x, q.y, u * (mis ? 5.6 : 4.4) * limita(1.2 - d * .025, .7, 1.1), mis, ms.includes(p.id) && !mis); x.globalAlpha = 1;
        if (p.carga > 0) { const c = G.tela(p.x, .1, p.z); x.strokeStyle = '#fff'; x.lineWidth = u * 1.6; x.lineCap = 'round'; x.beginPath(); x.arc(c.x, c.y - u * 14, u * 5, -Math.PI / 2, -Math.PI / 2 + p.carga * 6.283); x.stroke(); } });
      if (cfg.nome && mundo.telhado.visible && Math.hypot(heroi.x, heroi.z + 16) < 17) { const q = G.tela(0, 3.05, -15.95), q2 = G.tela(1.2, 3.05, -15.95), w = q2.x - q.x; x.font = letra(w * .52); const m = x.measureText(cfg.nome).width, k = Math.min(1, w * 2.1 / m); x.font = letra(w * .52 * k); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#a8432f'; x.fillText(cfg.nome, q.x, q.y); }
    }
    G.jogo?.desenha?.(G, x, { R, M, bt });
    for (const c of coracoes) { const p = G.tela(c.x, c.y, c.z); x.globalAlpha = Math.min(1, c.v * 2); icone(x, 'coracao', p.x + Math.sin(c.v * 9) * u, p.y, u * 6); x.globalAlpha = 1; }
    if (G.balao && !G.jogo?.passeio?.tela) G.balaoEm(x, G.balao);
    if (G.dupla) desenhaDupla(x, R, M, bt);
    if (G.mostraAmigos > 0) npcs.forEach((n, i) => { x.globalAlpha = S.amigos.includes(n.id) ? 1 : .3; icone(x, 'coracao', W / 2 + (i - 2) * u * 9, H * .3, u * 8 * (S.amigos.includes(n.id) ? 1 + Math.sin(G.t * 6 + i) * .08 : 1)); x.globalAlpha = 1; });
    // manche
    const mv = toque.mov; if (mv?.arrasta && temManche()) { const L = u * 9, m = G.manche(), X = mv.x0 + (m?.x || 0) * L, Y = mv.y0 + (m?.y || 0) * L;
      x.fillStyle = 'rgba(255,255,255,.3)'; x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = u * .7; x.beginPath(); x.arc(mv.x0, mv.y0, L * 1.15, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, u * 5, 0, 7); x.fill(); x.fillStyle = '#5ac8fa'; x.beginPath(); x.arc(X, Y, u * 3.4, 0, 7); x.fill(); }
    if (G.modo === 'mundo' || G.jogo?.fisica && !G.jogo.voo && !G.jogo.passeio?.semPulo) bt({ id: 'pulo', ic: 'pulo', x: W - M * 1.15, y: H - M * 1.15, r: R * 1.3, cor: '#ff9f1c', acao: () => { if (!G.pula()) heroi.quer = G.t; } });
    if (G.jogo) bt({ id: 'casa', ic: 'casa', x: M * .8, y: M * .8, r: R * .78, cor: '#5ac8fa', acao: () => { som.toca('botao'); G.cala(); (G.jogo.fecha || (() => G.volta(false)))(G); } });
    if (G.modo === 'mundo') { // figurinhas do dia e estrelas
      const ms = G.missoes(), r = u * 4.6, w = ms.length * r * 2.5 + r * .7; x.fillStyle = 'rgba(255,255,255,.82)'; caixa(x, W / 2 - w / 2, u * 1.6, w, r * 2.6, r * 1.1); x.fill(); ms.forEach((m, i) => { const X = W / 2 + (i - 1) * r * 2.5, Y = u * 1.6 + r * 1.3, f = S.feitos.includes(m); x.fillStyle = f ? COR[m] : 'rgba(60,90,140,.16)'; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.globalAlpha = f ? 1 : .5; icone(x, IC[m], X, Y, r * 1.45); x.globalAlpha = 1; if (f) { x.fillStyle = '#2fbf5a'; x.beginPath(); x.arc(X + r * .75, Y + r * .7, r * .42, 0, 7); x.fill(); icone(x, 'certo', X + r * .75, Y + r * .7, r * .6); } });
      icone(x, 'estrela', u * 7, u * 7.6, u * 9 * (1 + brilhaEst * .3)); x.font = letra(u * 6); x.textAlign = 'left'; x.textBaseline = 'middle'; x.lineWidth = u * 1.4; x.strokeStyle = '#b86a00'; x.lineJoin = 'round'; x.strokeText(S.estrelas, u * 12.5, u * 8); x.fillStyle = '#fff'; x.fillText(S.estrelas, u * 12.5, u * 8);
    }
    if (naTerra()) { bt({ id: 'mapa', ic: 'mapa', x: M * .62, y: M * 1.95, r: R * .7, cor: '#ffe9a3', acao: () => { som.toca('botao'); G.mapa = true; toque.mov = null; heroi.alvo = null; } }, { pulsa: G.destino ? Math.sin(G.t * 4) : 0 });
      { const a = G.aventuras.atual(), n = a.passos.length, f = S.aventura.p.length, X = M * .62, Y = M * 3.1, r = R * .7; bt({ id: 'aventuras', ic: a.ic, x: X, y: Y, r, cor: '#fff', acao: () => { som.toca('botao'); toque.mov = null; heroi.alvo = null; G.aventuras.abre(); } }, { carga: f / n }); a.passos.forEach((_, i) => { x.fillStyle = i < f ? '#ffb52b' : 'rgba(255,255,255,.75)'; x.beginPath(); x.arc(X + (i - (n - 1) / 2) * u * 2.6, Y + r + u * 2.4, u * .95, 0, 7); x.fill(); }); }
      const e = G.entrouEm; if (e && G.t - e.t < 3.4) { const k = Math.min(1, (G.t - e.t) * 4, (3.4 - G.t + e.t) * 2); x.globalAlpha = Math.max(0, k); G.titulo(x, TERRAS[e.id].nome, W / 2, H * .24, u * 9, '#fff', TERRAS[e.id].cor); x.globalAlpha = 1; } }
    if (tParabens > 0) { const k = Math.min(1, (14 - tParabens) * 2) * Math.min(1, tParabens); x.globalAlpha = k; G.titulo(x, 'Parabéns' + (cfg.nome ? ', ' + cfg.nome : '') + '!', W / 2, H * .25, u * 13 * (1 + Math.sin(G.t * 4) * .03), '#ffe066', '#ff4f79'); x.globalAlpha = 1; }
    if (G.modo === 'dormir') { x.fillStyle = `rgba(14,20,60,${.34 * G.noite})`; x.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(255,255,255,${.35 + .35 * Math.sin(G.t * 1.5 + i * 2)})`; x.beginPath(); x.arc((i * 197 % 100) / 100 * W, (i * 71 % 34) / 100 * H, u * .4, 0, 7); x.fill(); } const ct = S.dormeAte - agora(), falta = limita(ct / (cfg.minutosDeDescanso * 6e4), 0, 1); [heroi, prima, ...caes].forEach((e, i) => { const p = G.tela(e.x, e.y + .9, e.z), f = (G.t * .45 + i * .3) % 1; x.globalAlpha = 1 - f; x.fillStyle = '#fff'; x.font = letra(u * (3 + f * 3)); x.textAlign = 'center'; x.fillText('Z', p.x + f * u * 6, p.y - f * u * 9); x.globalAlpha = 1; });
      if (ct <= 0) bt({ id: 'sol', ic: 'toca', x: W / 2, y: H * .2, r: u * 11, cor: '#ffb52b', acao: G.acorda }, { pulsa: Math.sin(G.t * 4) }); else bt({ id: 'lua', ic: 'lua', x: W / 2, y: H * .17, r: u * 9, cor: '#31408f', segura: true, acao() { } }, { carga: segura ? segura / 3 : 1 - falta }); }
    bt({ id: 'som', ic: som.ligado && (som.tocando || !som.pronto) ? 'som' : 'mudo', x: W - M * .62, y: M * .62, r: R * .56, cor: '#7f93b8', acao: () => { const mudo = som.ligado && !som.tocando && som.pronto; som.libera(); if (mudo) return; G.cala(); if (som.alterna()) { som.toca('botao'); if (G.modo === 'mundo') G.diz('somLigado'); } } });
    if (G.mapa) { if (naTerra()) desenhaMapa(x, R, M, bt); else G.mapa = false; }
    if (G.aventuras.aberto) { if (naTerra() && !G.jogo?.passeio && !G.dupla?.convite?.()) { botoes = []; G.aventuras.desenha(x, bt, caixa, letra); } else G.aventuras.aberto = false; }
    if (passagem) { const k = Math.abs(1 - passagem.t * 2); x.fillStyle = '#ff7a5c'; x.beginPath(); x.rect(0, 0, W, H); x.arc(W / 2, H * .55, Math.max(0, k * Math.hypot(W, H) * .62), 0, 7, true); x.fill('evenodd'); }
  };
  G.tamanho = (W, H) => { G.W = W; G.H = H; G.u = Math.min(W, H) / 100; cam.aspect = W / H; cam.updateProjectionMatrix(); };
  // qualidade: 0 = tudo, 1 = médio, 2 = mais leve (o jogo desce sozinho se o aparelho engasgar)
  G.nivelQ = 0; G.qualidade = q => { G.nivelQ = q; const a = [40, 34, 26][q], b = [105, 80, 58][q]; G.nevoa = [a, b]; cena.fog.near = luz.nevoaA.value = a; cena.fog.far = luz.nevoaB.value = b; cam.far = b + 25; G.vista = b - 8; cam.updateProjectionMatrix(); mundo.nuvens.visible = q < 2; mundo.ilhota.visible = q < 2; }; G.qualidade(0);
  G.dorme = dorme; G.inicia = inicia; G.toque = toque; G.cansa = () => { S.jogado = cfg.minutosDeJogo * 60 + 1; }; G.estaCansado = () => cansado; G.periodoFesta = periodoFesta;
  Object.values(JOGOS).forEach(j => j.prepara?.(G));
  return G;
}
