// Os efeitos e a música são feitos na hora pelo próprio aparelho. Só as falas gravadas são arquivos, na pasta vozes/.
import { DURACAO } from './falas.js';
let ac = null, saida = null, musicaG = null, ligado = true;
const FREQ = n => 440 * 2 ** ((n - 69) / 12);

// O navegador só solta o som depois de um toque de verdade, e pode calar tudo durante uma ligação.
// Por isso cada toque chama libera(): ela liga, acorda ou refaz o som quando ele não está tocando.
let pausado = false, teimoso = 0, ultTent = 0;
const ms = () => (globalThis.performance || Date).now();
function monta() {
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return;
  try { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    try { ac = new AC({ latencyHint: .08 }); } catch { ac = new AC(); } // folga maior: não picota em aparelho simples
    saida = ac.createGain(); saida.gain.value = ligado ? 1 : 0;
    const c = ac.createDynamicsCompressor?.(); if (c) { c.threshold.value = -16; c.ratio.value = 5; c.attack.value = .003; c.release.value = .16; saida.connect(c).connect(ac.destination); } else saida.connect(ac.destination); // junta tudo num volume forte sem estourar
    musicaG = ac.createGain(); musicaG.gain.value = VOL_MUSICA; musicaG.connect(saida); } catch { ac = null; }
}
const VOL_MUSICA = .22;
export const som = {
  get ligado() { return ligado; },
  get pronto() { return !!ac; },
  get tocando() { return !!ac && ac.state === 'running'; },
  inicia() { som.libera(); },
  libera() {
    if (pausado) return;
    if (!ac) monta(); else if (ac.state !== 'running') { const t = ms();
      if (t - ultTent > 600 && !falando()) { ultTent = t; if (++teimoso > 3) { teimoso = 0; try { ac.close()?.catch?.(() => {}); } catch {} ac = null; monta(); } } }
    else teimoso = 0;
    if (ac && ac.state !== 'running') try { ac.resume()?.catch?.(() => {}); } catch {}
    falaPendente(); adianta();
  },
  pausa(p) { pausado = p; if (p) calar(); if (!ac) return; try { (p ? ac.suspend() : ac.resume())?.catch?.(() => {}); } catch {} },
  alterna() { ligado = !ligado; if (saida) saida.gain.value = ligado ? 1 : 0; if (!ligado) calar(); return ligado; },
  nota(n, dur = .18, tipo = 'triangle', vol = .3, quando = 0, desliza = 0, destino) {
    if (!ac || !ligado) return;
    const t = ac.currentTime + quando, o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo; o.frequency.setValueAtTime(FREQ(n), t); if (desliza) o.frequency.exponentialRampToValueAtTime(FREQ(n + desliza), t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(destino || saida); o.start(t); o.stop(t + dur + .03);
  },
  chiado(dur = .15, vol = .25, freq = 1200, quando = 0) {
    if (!ac || !ligado) return;
    const n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f).connect(g).connect(saida); s.start(ac.currentTime + quando);
  },
  // Um som para cada coisa que ele faz. k = variação (força, qual bichinho, qual cor...).
  toca(nome, k = 0) {
    const N = som.nota, C = som.chiado, R = () => Math.random();
    ({
      // botões e movimento
      botao: () => { N(79, .08, 'sine', .4); N(84, .1, 'sine', .3, .05); }, aqui: () => { N(74, .07, 'sine', .35, 0, 5); C(.03, .15, 2500); },
      passo: () => { C(.07, .5, 340 + R() * 160); C(.04, .12, 2200 + R() * 700, .015); }, pouso: () => { C(.1, .5, 260); N(43, .12, 'sine', .45, 0, -7); },
      pulo: () => { N(60, .22, 'square', .15, 0, 14); C(.12, .14, 1700); }, mola: () => { N(48, .45, 'triangle', .55, 0, 26); N(60, .4, 'square', .1, .06, 20); },
      // ovo: estala mais a cada toque e depois quebra de vez
      casca: () => { for (let i = 0; i < 3 + k * 2; i++) { const t = i * (.018 + R() * .03); C(.025, .55 + k * .06, 2300 + R() * 2600, t); if (i % 2 === 0) N(88 + R() * 8, .02, 'square', .1, t); } N(52, .07, 'triangle', .35, 0, -8); },
      choca: () => { for (let i = 0; i < 16; i++) C(.03 + R() * .03, .6, 1600 + R() * 3400, i * .028 + R() * .02); C(.25, .6, 600, .12); N(50, .16, 'triangle', .45, .1, -10); N(70, .16, 'sine', .4, .42, 14); },
      // estrelas, prêmios e festa
      estrela: () => { N(83, .1, 'square', .13); N(88, .3, 'square', .13, .08); N(100, .3, 'sine', .14, .1); }, gema: () => [76, 83, 88, 95].forEach((n, i) => N(n + (k % 4), .4, 'sine', .26, i * .06)),
      vitoria: () => [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => N(n, .24, 'square', .14, i * .08)), tcharam: () => { [60, 64, 67].forEach(n => N(n, .18, 'triangle', .28)); [65, 69, 72, 77].forEach(n => N(n, .8, 'triangle', .26, .2)); },
      fogo: () => { N(50, .5, 'sine', .22, 0, 34); C(.5, .7, 900, .5); C(.3, .4, 3000, .55); }, sopro: () => C(.8, .8, 1500), presente: () => { C(.12, .4, 2600 + k * 500); N(62 + k * 4, .14, 'triangle', .4, 0, 7); },
      // pedra, terra, água e blocos
      picareta: () => { N(93 + R() * 3, .07, 'square', .14); N(100, .16, 'sine', .16); C(.05, .55, 2900); }, quebra: () => { C(.26, .9, 420); for (let i = 0; i < 5; i++) C(.05, .4, 700 + R() * 900, .04 + i * .045); N(43, .14, 'square', .16, 0, -8); },
      bloco: () => { N(57 + k, .09, 'square', .16, 0, 4); C(.04, .45, 1100); }, tira: () => { N(69, .12, 'square', .14, 0, -12); C(.08, .4, 900); }, coloca: () => { N(55, .08, 'square', .16, 0, 5); C(.05, .4, 900); },
      mergulho: () => { C(.5, .8, 500); C(.9, .5, 240, .12); [0, 1, 2, 3, 4].forEach(i => N(62 + i * 4, .1, 'sine', .2, .25 + i * .09, 9)); },
      baleia: () => { N(45 + k * 3, 1.1, 'sine', .5, 0, 9); N(54 + k * 3, 1.3, 'sine', .42, .9, -11); N(57 + k * 3, .8, 'triangle', .1, .9, -11); },
      esguicho: () => { C(.7, .6, 1500); C(.5, .4, 2600, .1); },
      // foguete, Lua e alienígenas
      conta: () => { N(60 + k * 5, .22, 'square', .1); N(72 + k * 5, .3, 'sine', .3); },
      decola: () => { C(2.4, .9, 180); C(1.8, .5, 700, .1); N(34, 2.2, 'sawtooth', .16, 0, 19); N(41, 2.2, 'triangle', .3, .1, 24); },
      motorF: () => { C(.34, .16 + k * .1, 240 + k * 160); N(36 + k * 3, .3, 'triangle', .1); },
      et: () => { const b = [67, 72, 76, 81, 55][k % 5]; N(b, .14, 'triangle', .3, 0, 7); N(b + 9, .13, 'triangle', .3, .13, -5); N(b + 4, .24, 'sine', .34, .26, 8); },
      robo: () => { N(48 + [0, 4, 7, 12, 7, 4, 0][k % 7], .16, 'square', .1); N(60 + [0, 4, 7, 12, 7, 4, 0][k % 7], .14, 'triangle', .26, .02); },
      raio: () => { N(60, .7, 'sine', .3, 0, 24); N(67, .7, 'triangle', .12, .08, 24); },
      concha: () => { C(.05, .5, 1200); N(70 + k * 2, .08, 'triangle', .25, 0, 5); },
      terra: () => { C(.12, .7, 330); C(.1, .5, 460, .13); N(48, .08, 'sine', .4, .13, 5); }, agua: () => { C(.7, .4, 2700); for (let i = 0; i < 7; i++) N(74 + R() * 14, .07, 'sine', .22, i * .085, 7); }, colhe: () => { N(60, .1, 'sine', .5, 0, 17); C(.05, .3, 1500, .05); },
      // bola, balão, bolha, geleia e carrinho
      chute: () => { N(50, .13, 'sine', .75, 0, -14); C(.04, .5, 800); }, quica: () => N(55, .08, 'sine', .4, 0, -7), estouro: () => { C(.05, 1, 1500); C(.12, .6, 3400, .01); N(81, .07, 'square', .14, 0, -20); },
      bolha: () => [0, 1, 2].forEach(i => N(70 + i * 5, .1, 'sine', .32, i * .06, 6)), plof: () => { C(.25, .7, 700); N(62, .3, 'sine', .5, 0, -20); N(50, .2, 'sine', .4, .22, 9); },
      motor: () => { N(45 + k * 5, .24, 'sawtooth', .09, 0, 2); N(57 + k * 5, .22, 'square', .03, 0, 2); }, desvia: () => { C(.16, .5, 1900); N(64, .12, 'triangle', .2, 0, 5); }, batida: () => { C(.18, .8, 500); N(58, .35, 'triangle', .45, 0, -14); N(70, .2, 'square', .1, .08, -10); }, turbo: () => { N(48, .6, 'sawtooth', .16, 0, 24); C(.6, .5, 1400); }, buzina: () => { N(65, .12, 'square', .13); N(69, .22, 'square', .13, .15); },
      // brinquedos da praça
      passagem: () => { C(.7, .3, 900); [60, 67, 72, 79].forEach((n, i) => N(n, .25, 'sine', .22, i * .1, 5)); }, trampolim: () => { N(43 + k * 3, .4, 'triangle', .55, 0, 22); C(.06, .3, 500); }, bolinhas: () => { for (let i = 0; i < 4; i++) { N(76 + R() * 16, .04, 'sine', .22, i * .035, -6); C(.02, .25, 2600 + R() * 1500, i * .035); } },
      degrau: () => { C(.04, .4, 700); N(60 + k * 2, .1, 'triangle', .3); }, desce: () => { C(.9, .45, 1300); N(84, .95, 'sine', .28, 0, -22); }, balanco: () => { C(.35, .22, 650); N(57, .3, 'sine', .12, 0, k ? 4 : -4); }, gangorra: () => { N(k ? 55 : 48, .22, 'triangle', .5, 0, k ? 15 : -8); C(.08, .4, 420); },
      // bichos e gente
      latido: () => { N(63, .1, 'sawtooth', .28, 0, -9); C(.08, .5, 1000); N(65, .11, 'sawtooth', .28, .19, -11); C(.08, .5, 1100, .19); }, latidinho: () => { N(77, .07, 'sawtooth', .18, 0, -7); C(.05, .3, 2000); N(79, .08, 'sawtooth', .18, .13, -9); C(.05, .3, 2100, .13); },
      bicho: () => [() => { N(93, .09, 'sine', .4, 0, 5); N(95, .09, 'sine', .4, .13, 5); }, () => { N(74, .16, 'triangle', .35, 0, 7); N(81, .28, 'triangle', .3, .14, -9); }, () => { N(50, .14, 'square', .16, 0, 6); N(50, .2, 'square', .16, .2, 4); }, () => { N(67, .5, 'sawtooth', .08, 0, -3); N(67, .5, 'triangle', .3, 0, -3); }, () => [0, 1, 2].forEach(i => N(84 + i * 3, .06, 'triangle', .35, i * .08, -5))][k % 5](),
      passarinho: () => { const b = 90 + R() * 6; for (let i = 0; i < 2 + R() * 3; i++) N(b + (i % 2) * 3, .08, 'sine', .09, i * .13, 4); }, onda: () => { C(1.6, .16, 520); },
      bocejo: () => N(72, 1.2, 'sine', .34, 0, -14), risada: () => [84, 81, 84, 80, 83].forEach((n, i) => N(n, .09, 'triangle', .34, i * .1, 3)), psiu: () => { N(76, .14, 'sine', .34); N(81, .24, 'sine', .34, .14); }, conta: () => N(64 + k * 3, .25, 'triangle', .45),
      robo: () => [72, 79, 69].forEach((n, i) => N(n, .09, 'square', .12, i * .11)), fala: () => N(72 + R() * 9, .07, 'triangle', .2, 0, (R() - .5) * 6), roupa: () => { C(.3, .4, 3000); [72, 76, 79, 84].forEach((n, i) => N(n, .16, 'triangle', .28, .15 + i * .07)); }, erro: () => { N(58, .18, 'triangle', .36, 0, -5); N(53, .3, 'triangle', .36, .16, -5); },
    })[nome]?.();
  },
  // Melodias antigas, de domínio público (1893 e 1868).
  parabens() { const m = [[67, .75], [67, .25], [69, 1], [67, 1], [72, 1], [71, 2], [67, .75], [67, .25], [69, 1], [67, 1], [74, 1], [72, 2], [67, .75], [67, .25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 2], [77, .75], [77, .25], [76, 1], [72, 1], [74, 1], [72, 2]]; let t = 0; for (const [n, d] of m) { som.nota(n, d * .42, 'square', .09, t); som.nota(n - 12, d * .42, 'triangle', .2, t); t += d * .44; } return t; },
  ninar() { const m = [[64, .5], [64, .5], [67, 2], [64, .5], [64, .5], [67, 2], [64, .5], [67, .5], [72, 1], [71, 1], [69, 1], [69, 1], [67, 1]]; let t = 0; for (const [n, d] of m) { som.nota(n, d * .7, 'sine', .22, t); t += d * .6; } return t; },
  // música de fundo: pequena, alegre e sempre um pouco diferente
  musica(agora, clima) {
    if (!ac || !ligado || !clima) { prox = 0; return; }
    if (prox < agora) prox = agora + .05;
    while (prox < agora + .4) {
      const T = clima === 'corrida' ? .15 : clima === 'calma' ? .34 : .2, ac4 = [[60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74]][(passo >> 4) & 3], q = prox - agora, i = passo & 15;
      if (i % 4 === 0) som.nota(ac4[0] - 24, T * 3, 'triangle', .5, q, 0, musicaG);
      if (i % 2 === 0 || clima === 'corrida') som.nota(ac4[(i >> 1) % 3], T * 1.3, 'triangle', .22, q, 0, musicaG);
      if ((i * 7 + (passo >> 4) * 3) % 5 < 2) som.nota([72, 74, 76, 79, 81, 84][(i * 5 + (passo >> 3) * 2) % 6], T * 2, 'sine', .3, q, 0, musicaG);
      passo++; prox += T;
    }
  }
};
let prox = 0, passo = 0;

// ── Voz da Heloísa: primeiro a gravação dela, se existir; senão a melhor voz em português já instalada no aparelho ──
let voz = null, podeFalar = true, atual = null, pendente = null, jaFalou = false, falhas = 0;
let tomVoz = 1.15, ritmoVoz = 1;
const sintese = () => globalThis.speechSynthesis;
const nota_ = v => (/br/i.test(v.lang) ? 40 : 0) + (/natural|neural|enhanced|premium|aprimorad|avançad|melhorad|siri/i.test(v.name) ? 20 : 0) + (/luciana|fernanda|francisca|thalita|leila|let[ií]cia|vit[oó]ria|camila|maria|google|x-(afs|pt[a-z])/i.test(v.name) ? 8 : 0)
  - (/eddy|flo\b|grandm|grandp|reed|rocko|sandy|shelley|daniel|felipe|ricardo|ant[oô]nio|espeak/i.test(v.name) ? 15 : 0); // fora as vozes de brincadeira e as de homem
function achaVoz() { const l = sintese()?.getVoices?.() || []; voz = l.filter(v => /^pt/i.test(v.lang) && v.localService !== false).sort((a, b) => nota_(b) - nota_(a))[0] || null; return l.length; }
try { achaVoz(); sintese()?.addEventListener?.('voiceschanged', achaVoz); } catch {}
let gravadas = [], tocador = null; const audios = {};
// gravadas: ids de falas (falas.js) que têm um arquivo vozes/<id>.mp3; as outras usam a voz do aparelho.
export function configuraVoz(v, lista = [], tom = 1.15, ritmo = 1) { podeFalar = v; gravadas = lista || []; tomVoz = tom || 1.15; ritmoVoz = ritmo || 1; }
export function temVoz() { return voz?.name || ''; }
export const temGravacao = id => gravadas.includes(id);
export function falando() { return !!(tocador && !tocador.fim && ms() < tocador.limite) || !!(atual && sintese()?.speaking); }
export function fala(texto, { id = '', tom = 0 } = {}) { // devolve quanto tempo a fala dura, com uma folga
  const dur = temGravacao(id) && DURACAO[id] ? DURACAO[id] + .45 : 1.6 + texto.length * .062;
  calar(); if (!ligado || !podeFalar) return dur;
  const ua = globalThis.navigator?.userActivation, F = { texto, id, tom: tom || tomVoz, ate: ms() + 6000 };
  if (ua && !ua.hasBeenActive) { pendente = F; return dur; } // ainda sem toque: fala assim que o toque valer
  if (!jaFalou && !ua?.isActive) pendente = F; // sem a certeza de que este toque vale, o próximo repete
  diga(F); return dur;
}
function falaPendente() { // chamada em cada toque: repete a primeira fala se o aparelho a engoliu
  const F = pendente; if (!F || (globalThis.navigator?.userActivation && !navigator.userActivation.isActive)) return;
  pendente = null; if (jaFalou || !ligado || ms() > F.ate || falando()) return; // já está saindo: não começa outra por cima
  tocador?.para(); diga(F);
}
function diga(F) { const u = F.id && gravadas.includes(F.id) ? new URL(`../vozes/${F.id}.mp3`, import.meta.url).href : ''; if (u) toca_(u, F); else sintetiza(F); }
// Cada gravação é baixada inteira antes de tocar, então internet lenta atrasa a fala mas nunca corta no meio.
const baixados = {}, urls = {}; let elemento = null, elFalhou = 0;
const arquivo = u => baixados[u] ||= fetch(u).then(r => { if (!r.ok) throw Object.assign(new Error('falta'), { falta: true }); return r.arrayBuffer(); }).catch(e => { delete baixados[u]; throw e; });
let adiantou = false; async function adianta() { // depois do primeiro toque, vai buscando as falas uma a uma
  if (adiantou || !gravadas.length || !globalThis.fetch || !podeFalar) return; adiantou = true;
  for (const id of gravadas) { try { await arquivo(new URL(`../vozes/${id}.mp3`, import.meta.url).href); } catch {} await new Promise(r => setTimeout(r, 60)); }
}
const prazo = (p, t) => new Promise((ok, no) => { const c = setTimeout(() => no(new Error('prazo')), t); p.then(v => { clearTimeout(c); ok(v); }, e => { clearTimeout(c); no(e); }); });
async function toca_(u, F) {
  const durMs = (DURACAO[F.id] || 4) * 1000;
  const eu = tocador = { limite: ms() + 3600, para() { if (this.fim) return; this.fim = true; try { this.el?.pause(); } catch {} try { if (this.no) { const t = ac.currentTime; this.g.gain.setTargetAtTime(0, t, .015); this.no.stop(t + .08); } } catch {} } };
  const comecou = () => { jaFalou = true; pendente = null; eu.limite = ms() + durMs + 700; baixa(durMs / 1000); };
  let dados; try { dados = await prazo(arquivo(u), 3500); } catch (e) { if (eu.fim) return; eu.fim = true; if (e?.falta) sintetiza(F); return; } // demorou demais: fica só o balão, sem voz atrasada
  if (eu.fim) return;
  // 1º: tocador de áudio do próprio aparelho, que não picota quando o jogo está pesado
  if (globalThis.Audio && globalThis.Blob && URL.createObjectURL && elFalhou < 2) try {
    const el = elemento ||= new Audio(); el.pause(); el.src = urls[u] ||= URL.createObjectURL(new Blob([dados], { type: 'audio/mpeg' })); el.volume = 1; el.onended = () => { if (tocador === eu) eu.fim = true; };
    eu.el = el; await prazo(Promise.resolve(el.play()), 1200); elFalhou = 0; if (eu.fim) { if (!tocador || tocador === eu || tocador.el !== el) el.pause(); return; } comecou(); return;
  } catch { try { if (tocador === eu || !tocador) elemento?.pause(); } catch {} eu.el = null; if (eu.fim) return; elFalhou++; }
  // 2º: o mesmo caminho dos efeitos
  try { if (!ac) throw 0; const b = audios[u] ||= await ac.decodeAudioData(dados.slice(0)); const k = Object.keys(audios); if (k.length > 8) delete audios[k.find(x => x !== u)]; if (eu.fim) return;
    const no = eu.no = ac.createBufferSource(), g = eu.g = ac.createGain(); g.gain.value = 1.1; no.buffer = b; no.onended = () => { eu.fim = true; }; no.connect(g).connect(saida); no.start(); comecou(); }
  catch { delete audios[u]; if (!eu.fim) { eu.fim = true; sintetiza(F); } }
}
function baixa(s) { if (!ac || !musicaG) return; try { const g = musicaG.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(.07, t, .06); g.setTargetAtTime(VOL_MUSICA, t + s, .3); } catch {} } // a música abaixa enquanto alguém fala
function sintetiza(F) {
  if (F.id && gravadas.length && !gravadas.includes(F.id)) { som.toca('psiu'); return; } // frase que a Heloísa ainda não gravou: só o balão com a figura, sem voz de robô
  const S = sintese(), tem = achaVozSegura(); let texto = F.texto.replace(/(hi){2,}!?\s*|^(boing|bip bip)!\s*/gi, ''); if (!texto.trim()) return;
  if (S && globalThis.SpeechSynthesisUtterance && (voz || !tem) && falhas < 3) try {
    const u = atual = new SpeechSynthesisUtterance(texto); if (voz) u.voice = voz; u.lang = voz?.lang || 'pt-BR'; u.pitch = F.tom; u.rate = ritmoVoz; u.volume = 1; let ok = false;
    u.onstart = () => { ok = true; jaFalou = true; pendente = null; falhas = 0; baixa(.8 + texto.length * .062); };
    u.onerror = e => { if (atual !== u || /cancel|interrupt/.test(e?.error || '')) return; if (!ok && !pendente) { ok = true; falhas++; balbucia(F); } };
    const vai = () => { if (atual === u) S.speak(u); }; if (S.speaking || S.pending) { S.cancel(); setTimeout(vai, 70); } else vai();
    setTimeout(() => { if (atual === u && !ok && !pausado) { ok = true; falhas++; balbucia(F); } }, 2600); return;
  } catch {}
  balbucia(F); // sem voz no aparelho: "blá-blá" fofo, e o balão mostra a figura
}
function achaVozSegura() { try { return achaVoz(); } catch { return 0; } }
function balbucia(F) { baixa(1.4); for (let i = 0; i < Math.min(14, F.texto.length / 4); i++) som.nota(56 + F.tom * 14 + ((F.texto.charCodeAt(i * 3) || 0) % 10), .08, 'triangle', .3, i * .1, 3); }
export function calar() { atual = null; pendente = null; try { const S = sintese(); if (S?.speaking || S?.pending) S.cancel(); } catch {} tocador?.para(); tocador = null; }
