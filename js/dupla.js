// Modo de dois: o que um aparelho conta para o outro e como o jogo usa isso.
// Cada aparelho roda o jogo inteiro. Quem joga aqui é o "heroi"; o companheiro ("prima") é o computador
// quando o outro está fora e passa a ser a outra criança de verdade quando ela entra.
import { giro, limita, sorteio } from './pecas.js';
import { LUGARES } from './mundo.js';
import { ROUPAS } from './bonecos.js';
import { JOGOS } from './minijogos.js';
import { REGIOES } from './regioes.js';
import { som } from './som.js';

const POSES = ['', 'aceno', 'aponta', 'festa', 'esconde', 'senta', 'dorme', 'danca', 'risada', 'surpresa'];
const JUNTOS = ['ovo', 'pular', 'corrida', 'mina', 'blocos', 'esconde', 'horta'];
const SEPARADO = ['pular', 'corrida', 'mina', 'foguete']; // estes têm um cenário só deles
const ANTES = ['inicio', 'presente', 'abrindo'];
const RITMO = .125, BATE = 2, MUDO = 7, DIA = 1e5; // manda até 8 vezes por segundo e, parado, um sinal de vida a cada 2 s
const r2 = v => Math.round((+v || 0) * 100) / 100;
const regiao = id => typeof id === 'string' && Object.hasOwn(REGIOES, id);
export const num = (v, a, b, d = 0) => Number.isFinite(v) ? limita(v, a, b) : d;

export function criaDupla(G, { quem, relogio = () => Date.now() / 1000 }) {
  const h = G.heroi, q = G.prima, S = G.S, sorteAntes = G.sorte, minha = q.roupa0;
  let ultimo = null, antes = '', tManda = 0, tBate = 0, conta = 0, visto = 0, seq = 0, eventos = [], desvio = null, primeiroMundo = true;
  const D = G.dupla = { quem, situacao: '', manda: () => { }, mexe: () => { }, voz: null, eventos };

  // relógio igual nos dois aparelhos, sem dar pulinhos
  D.hora = () => { const r = relogio() % DIA; if (desvio === null || Math.abs(r - G.t - desvio) > .15) desvio = r - G.t; return G.t + desvio; };
  G.hora = D.hora;
  G.junto = () => !!(G.par && G.partida && G.par.m === G.modo && G.par.j?.s === G.partida.s);

  // ── a outra criança ──
  const lePartida = j => j && Number.isInteger(j.s) ? { s: num(j.s, 1, 1e7, 1), n: Math.round(num(j.n, 1, 8, 1)), d: Math.round(num(j.d, 0, 1e6)), q: Math.round(num(j.q, 0, 99)), b: j.b === 'heloisa' ? 'heloisa' : 'davi', t: num(j.t, 0, DIA) } : null;
  function solta() {
    if (!G.par) return; const m = G.par.m; G.par = null; q.pose = ''; q.alvo = null; q.vy = 0; q.vestir(minha); q.raiz.visible = true;
    if (G.jogo && m === G.modo) G.jogo.sozinho?.(G);
  }
  function aplica(o) {
    if (!o || typeof o !== 'object') return; const m = JUNTOS.includes(o.m) || regiao(o.m) || ['mundo', 'soneca', 'dormir'].includes(o.m) ? o.m : 'fora';
    if (m === 'fora') { solta(); return; }
    const novo = !G.par, p = G.par ||= { r: -1, t0: G.t };
    p.m = m; p.j = lePartida(o.j); p.k = o.k && typeof o.k === 'object' ? o.k : null; p.v = num(o.v, 0, 40); p.mic = !!o.mic; p.pose = POSES.includes(o.p) ? o.p : '';
    p.x = num(o.x, -400, 400); p.y = num(o.y, -10, 60); p.z = num(o.z, -400, 400); p.a = num(o.a, -1e3, 1e3);
    { const v = G.vao(m); p.x += v.x; p.z += v.z; } // das contas da terra em que ela está para as daqui
    p.de = { x: q.x, y: q.y, z: q.z }; p.T = novo ? .15 : limita((G.t - p.t0) * 1.1, .1, .3); p.t0 = G.t; p.c = 0; p.pula = novo;
    const r = Math.round(num(o.r, 0, 50)) % ROUPAS.length; if (r !== p.r) { p.r = r; q.vestir(ROUPAS[r] || minha); }
    const ev = Array.isArray(o.e) ? o.e : []; for (const e of ev) { if (!Array.isArray(e) || !(e[0] > visto)) continue; visto = e[0]; if (!novo) aconteceu(e); }
    if (novo) { som.toca('tcharam'); G.chegou = 4; if (G.modo === 'mundo' || G.jogo?.regiao) { q.x = p.x; q.z = p.z; q.y = p.y; G.confete(p.x, 1.6, p.z, 40, 5, ['#fff', '#ff9fd0', '#ffd23f', '#5ac8fa']); } }
  }
  function aconteceu([, tipo, a, b, c, d]) {
    if (tipo === 'b' && G.mundo.g.visible) Object.assign(G.bola, { x: num(a, -30, 30), z: num(b, -30, 30), vx: num(c, -10, 10), vz: num(d, -10, 10), vy: 3 });
    else if (tipo === 'v' && G.modo === 'mundo' && G.mundo.chamas[0].visible) G.apagaVelas(true);
    else if (tipo === 'r' && (!G.jogo?.regiao || G.par.m === G.modo)) G.jogo?.evento?.(G, a, b, c);
    else if (tipo === 'c') { G.coracao(h.x, h.y + 2.1, h.z); G.coracao(h.x + .4, h.y + 1.9, h.z); som.toca('psiu'); }
  }
  D.outro = null; // o que se sabe do outro aparelho: quando falou, em que tela está e qual versão
  // 'ok' | 'falta' (não entrou) | 'fora' (na abertura) | 'mudo' (entrou, mas o movimento não chega) | 'antiga'
  D.contato = () => { const o = D.outro; if (D.situacao !== 'junto') return 'falta'; if (!o) return G.t - D.desde > 5 ? 'mudo' : 'ligando'; if (o.V && G.t - o.em > MUDO) return 'mudo'; if (G.par) return 'ok'; return o.fora ? 'fora' : 'mudo'; };
  D.recebe = o => { if (o && typeof o === 'object') D.outro = { em: G.t, V: num(o.V, 0, 999), fora: o.m === 'fora' }; ultimo = o; if (D.situacao === 'junto') aplica(o); };
  D.muda = s => { const de = D.situacao; D.situacao = s; antes = ''; if (s !== 'junto') D.outro = null; else if (de !== 'junto') D.desde = G.t; if (s === 'junto') { if (de !== 'junto') { visto = 0; if (ultimo) aplica(ultimo); } } else { ultimo = s === 'sozinho' ? null : ultimo; solta(); } };
  D.evento = (...a) => { seq = Math.max(seq + 1, Math.floor(D.hora() * 10)); eventos.push([seq, ...a.map(v => typeof v === 'number' ? r2(v) : v)]); if (eventos.length > 4) eventos.shift(); };
  D.icone = quem === 'davi' ? 'heloisa' : 'davi';

  // onde ele está para quem olha daqui: brincando em outro cenário, fica ao lado da rodinha daquele jogo
  G.moveParceiro = dt => {
    const p = G.par; if (!p) return; let x, y, z, a = p.a, pose = p.pose, fora = SEPARADO.includes(p.m) && p.m !== G.modo; const X = q.x, Z = q.z;
    if (fora) { const L = LUGARES[p.m], v = G.vao('mundo'); x = L.x + v.x + 1.5; y = 0; z = L.z + v.z + 1; a = -.5; pose = 'aceno'; }
    else { p.c = Math.min(1, p.c + dt / p.T); const c = p.c, f = p.de; x = f.x + (p.x - f.x) * c; y = f.y + (p.y - f.y) * c; z = f.z + (p.z - f.z) * c; }
    const longe = Math.hypot(x - X, z - Z) > 6 || p.pula; p.pula = false; if (!fora && longe) p.de = { x: p.x, y: p.y, z: p.z };
    q.x = longe && !fora ? p.x : x; q.y = longe && !fora ? p.y : y; q.z = longe && !fora ? p.z : z; if ((G.modo === 'mundo' || (G.jogo?.regiao && !G.jogo.passeio && !p.k?.b)) && !fora) { const dx = q.x - h.x, dz = q.z - h.z, d = Math.hypot(dx, dz); if (d < 1.1 && Math.abs(q.y - h.y) < 1) { const lx = d > .3 ? dx / d : quem === 'davi' ? 1 : -1, lz = d > .3 ? dz / d : 0, k = 1.1; q.x = h.x + lx * k; q.z = h.z + lz * k; } } // os dois nunca aparecem um dentro do outro
    q.vy = 0; q.chao = q.y < .05 || p.v < .2; q.salto = null; q.ang = longe ? a : giro(q.ang, a, 14, dt); q.pose = pose;
    const v = longe || !dt || pose === 'senta' ? 0 : Math.hypot(q.x - X, q.z - Z) / dt; q.v = (q.v || 0) + (v - (q.v || 0)) * Math.min(1, dt * 12); q.anima(dt, q.v > .5 ? q.v : 0);
  };

  // ── a mesma brincadeira para os dois ──
  D.entra = id => { // chamado antes de cada brincadeira: entra na do outro ou abre uma nova
    const p = G.par, minhaVez = !(p && p.m === id && p.j);
    G.partida = { ...(minhaVez ? { s: 1 + Math.floor(Math.random() * 1e6), n: S.nivel[id] || 1, d: G.numDia(), q: JOGOS.ovo.escolhe(G), b: quem, t: r2(D.hora()) } : p.j), id, minhaVez, de: G.t };
    G.sorte = sorteio(G.partida.s);
  };
  D.saiu = () => { G.partida = null; G.sorte = sorteAntes; };
  D.convite = () => { const p = G.par; return p && G.modo === 'mundo' && JUNTOS.includes(p.m) && p.j && !G.estaCansado() && !(p.m === 'ovo' && p.k?.n >= 5) && !p.k?.f ? p.m : null; };

  // ── a ilha é uma só: blocos e horta ──
  const linha = c => `${c.t},${c.dia},${c.estado === 'regada' ? 'r' : 'p'}`;
  const deLinha = t => { const m = /^(\d),(\d{1,6}),([rp])$/.exec(t || ''); return m ? { t: +m[1], dia: +m[2], estado: m[3] === 'r' ? 'regada' : 'plantada' } : null; };
  // o Davi põe na ilha o que ele já tinha feito; o que a Heloísa fez fica
  D.publica = (ja = {}) => { if (quem !== 'davi') return null; const o = {}; for (const [i, j, k, c] of S.blocos) o[`blocos/${i}_${j}_${k}`] = c; S.horta.forEach((c, i) => { if (c && !ja.horta?.[i]) o['horta/' + i] = linha(c); }); return Object.keys(o).length ? o : null; };
  D.bloco = (i, j, k, c) => D.mexe(`blocos/${i}_${j}_${k}`, c);
  D.canteiro = i => D.mexe('horta/' + i, S.horta[i] ? linha(S.horta[i]) : null);
  D.recebeMundo = m => {
    const B = {}; for (const [k, c] of Object.entries(m?.blocos || {})) if (/^[0-7]_[0-7]_[0-5]$/.test(k) && Number.isInteger(c) && c >= 0 && c < 6) B[k] = c;
    const tem = {}, fica = S.blocos.filter(([i, j, k, c]) => { const n = `${i}_${j}_${k}`, ok = B[n] === c; if (ok) tem[n] = 1; return ok; }), novos = Object.keys(B).filter(k => !tem[k]);
    if (novos.length || fica.length !== S.blocos.length) { S.blocos = [...fica, ...novos.map(k => [...k.split('_').map(Number), B[k]])]; JOGOS.blocos.refaz(G); G.salva(); if (!primeiroMundo && G.mundo.g.visible) som.toca(novos.length ? 'bloco' : 'tira', 1); }
    const H = Array.from({ length: 6 }, (_, i) => deLinha(m?.horta?.[i])); if (JSON.stringify(H) !== JSON.stringify(S.horta)) { S.horta = H; JOGOS.horta.refaz(G); G.salva(); if (G.jogo === JOGOS.horta) JOGOS.horta.confere(G); }
    primeiroMundo = false;
  };

  // ── contar para o outro ──
  const monta = () => ANTES.includes(G.modo) ? { m: 'fora' } : { m: G.modo === 'passagem' ? 'mundo' : G.modo, j: G.partida ? (({ s, n, d, q, b, t }) => ({ s, n, d, q, b, t }))(G.partida) : null, x: r2(h.x), y: r2(h.y), z: r2(h.z), a: r2(h.ang), p: h.pose, v: r2(h.v), r: S.roupa % ROUPAS.length, k: G.jogo?.resumo?.(G) || null, e: eventos, mic: D.voz?.estado === 'ligada' };
  D.fora = () => { antes = ''; if (D.situacao === 'junto' || D.situacao === 'sozinho') D.manda({ m: 'fora' }); };
  D.passo = dt => {
    G.chegou = Math.max(0, (G.chegou || 0) - dt);
    // os dois abriram a mesma brincadeira no mesmo instante: vale a de quem abriu primeiro
    const P = G.partida, p = G.par; if (P?.minhaVez && p?.m === G.modo && p.j && p.j.s !== P.s && G.t - P.de < 8 && (p.j.t < P.t || (p.j.t === P.t && p.j.s < P.s))) { G.jogo.sai?.(G); D.entra(G.modo); G.jogo.entra(G); }
    tManda += dt; if (tManda < RITMO || !(D.situacao === 'junto' || D.situacao === 'sozinho')) return; tManda = 0; tBate += RITMO;
    if (G.par && D.outro?.V && G.t - D.outro.em > MUDO * 2) solta(); // calou de vez: o companheiro volta a ser o do jogo
    const o = monta(), t = JSON.stringify(o); if (t !== antes || tBate >= BATE) { antes = t; tBate = 0; D.manda({ ...o, V: +G.versao || 1, b: conta = (conta + 1) % 1000 }); }
  };
  return D;
}
