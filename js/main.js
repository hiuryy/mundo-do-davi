// Liga o jogo ao navegador: tela, toque, memória do aparelho, qualidade automática e modo sem internet.
import * as T from '../lib/three.module.min.js';
import cfg from '../config.js';
import { criaJogo } from './jogo.js';
import { som, configuraVoz, temVoz } from './som.js';
import { ligaDupla, quemSou } from './ligacao.js';

const VERSAO = '12'; // aparece na abertura; igual ao número do sw.js
const $ = id => document.getElementById(id), tela3d = $('mundo'), hud = $('hud'), ctx = hud.getContext('2d');
const url = new URLSearchParams(location.search), noQuadro = (() => { try { return self !== top; } catch { return true; } })();
const eu = noQuadro ? null : quemSou(); // no modo de dois, quem joga neste aparelho
const CHAVE = 'jogo-ilha-v1' + (eu?.quem === 'heloisa' ? '-heloisa' : ''), CHAVE_NIVEL = 'jogo-ilha-nivel-1';
const le = k => { try { return localStorage.getItem(k); } catch { return null; } };
const grava = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const disco = { le() { try { return JSON.parse(le(CHAVE)); } catch { return null; } }, grava(s) { grava(CHAVE, JSON.stringify(s)); } };

// ── Níveis: q = quanto do mundo aparece, e = resolução do 3D. O jogo desce sozinho se o aparelho engasgar. ──
const NIVEIS = [{ q: 0, e: 1 }, { q: 1, e: 1 }, { q: 1, e: .8 }, { q: 2, e: .8 }, { q: 2, e: .62 }];
const memoria = navigator.deviceMemory || 4, fraco = memoria <= 3;
const limite = v => Math.max(0, Math.min(NIVEIS.length - 1, v | 0));
let nivel = limite(url.has('nivel') ? +url.get('nivel') : le(CHAVE_NIVEL) ?? (fraco ? 1 : 0));

let G, renderer, dupla;
function ajusta() {
  const W = Math.max(1, innerWidth), H = Math.max(1, innerHeight), d = Math.min(devicePixelRatio || 1, fraco ? 1 : 2), n = NIVEIS[nivel];
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, fraco || nivel ? 1 : 1.5) * n.e); renderer.setSize(W, H, false);
  hud.width = Math.round(W * d); hud.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0); G.tamanho(W, H); G.desenha();
}
function mudaNivel(n) { nivel = limite(n); G.qualidade(NIVEIS[nivel].q); ajusta(); if (!url.has('nivel')) grava(CHAVE_NIVEL, nivel); }

function comeca() {
  renderer = new T.WebGLRenderer({ canvas: tela3d, antialias: !fraco, alpha: false, stencil: false, powerPreference: 'high-performance' });
  configuraVoz(cfg.vozLigada, cfg.vozesGravadas, cfg.vozTom, cfg.vozRitmo);
  G = criaJogo({ renderer, ctx, cfg, disco, agora: () => Date.now(), aleatorio: Math.random, quem: eu?.quem });
  G.versao = VERSAO;
  if (!noQuadro) dupla = ligaDupla(G, cfg, eu);
  mudaNivel(nivel);

  // toque: cada dedo tem o seu número
  const op = { passive: false };
  hud.addEventListener('pointerdown', e => { e.preventDefault(); try { hud.setPointerCapture(e.pointerId); } catch {} som.libera(); if (!document.getElementById('dupla')) G.toqueInicio(e.pointerId, e.clientX, e.clientY); }, op);
  hud.addEventListener('pointermove', e => G.toqueMove(e.pointerId, e.clientX, e.clientY));
  hud.addEventListener('pointerup', e => { G.toqueFim(e.pointerId, false); telaCheia(e); });
  // cada navegador aceita um tipo de toque para soltar o som: tentamos em todos
  for (const n of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, () => som.libera(), { capture: true, passive: true });
  hud.addEventListener('pointercancel', e => G.toqueFim(e.pointerId, true));
  // teclado: setinhas e WASD (pela posição da tecla, com Caps Lock ou não). A telinha do código continua livre para digitar.
  const TECLAS = { ArrowUp: 'y-1', KeyW: 'y-1', ArrowDown: 'y1', KeyS: 'y1', ArrowLeft: 'x-1', KeyA: 'x-1', ArrowRight: 'x1', KeyD: 'x1' };
  addEventListener('keydown', e => { const t = TECLAS[e.code]; if (!t) return; if (e.ctrlKey || e.metaKey || e.altKey) { G.soltaTudo(); return; } if (document.getElementById('dupla') || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '')) return; e.preventDefault(); if (!e.repeat) G.tecla(e.code, t, true); });
  addEventListener('keyup', e => { const t = TECLAS[e.code]; if (t) G.tecla(e.code, t, false); });
  for (const n of ['contextmenu', 'dragstart', 'selectstart', 'gesturestart']) addEventListener(n, e => e.preventDefault());
  addEventListener('touchmove', e => e.preventDefault(), op);

  let espera = 0; addEventListener('resize', () => { clearTimeout(espera); G.soltaTudo(); espera = setTimeout(ajusta, 120); });
  const some = () => { G.soltaTudo(); G.salva(); som.pausa(true); dupla?.some(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) some(); else { som.pausa(false); dupla?.volta(); acordada(); antes = 0; limpaMedida(); } });
  addEventListener('pagehide', some); addEventListener('pageshow', () => { if (!document.hidden) dupla?.volta(); }); addEventListener('blur', () => G.soltaTudo());
  tela3d.addEventListener('webglcontextlost', e => { e.preventDefault(); some(); setTimeout(() => { if (renderer.getContext().isContextLost()) location.reload(); }, 2500); });

  $('carregando').remove();
  requestAnimationFrame(quadro);
}

// ── tela cheia, deitada e sem apagar (cada um só quando o aparelho deixa) ──
let pediu = false;
async function telaCheia(e) {
  acordada(); if (pediu || noQuadro || e.pointerType !== 'touch') return; pediu = true;
  try { if (!matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch {}
  try { await screen.orientation.lock('landscape'); } catch {}
}
let trava = null;
async function acordada() { if (trava || document.hidden || G.estaCansado?.()) return; try { trava = await navigator.wakeLock.request('screen'); trava.addEventListener('release', () => { trava = null; }); } catch { trava = null; } }

// ── cada quadro ──
let antes = 0, quadros = 0, somaT = 0, nMed = 0, lentos = 0, par = 0, aquece = 2.5;
const limpaMedida = () => { somaT = nMed = lentos = 0; aquece = 1.5; };
const mostra = (url.has('fps') || location.hash === '#fps') ? Object.assign(document.body.appendChild(document.createElement('div')), { id: 'fps' }) : null;
function quadro(agora) {
  requestAnimationFrame(quadro); if (document.hidden) return;
  const dt = antes ? (agora - antes) / 1000 : 1 / 60; antes = agora;
  // em aparelho lento o passo é dividido em dois, para o Davi não ficar em câmera lenta
  const d = Math.min(dt, .1); if (d > .05) { G.passo(d / 2); G.passo(d / 2); } else G.passo(d);
  renderer.render(G.cena, G.cam);
  if (nivel < 1 || (par ^= 1)) G.desenha();
  if (trava && G.estaCansado?.()) trava.release().catch(() => {});
  quadros++; if (dt > .5) return; if (aquece > 0) { aquece -= dt; return; }
  somaT += dt; nMed++;
  if (somaT >= 1.5) { const fps = nMed / somaT; if (mostra) mostra.textContent = `${fps.toFixed(0)} qps | nível ${nivel} | ${renderer.info.render.calls} desenhos | ${renderer.info.render.triangles} triângulos | som ${som.tocando ? 'ligado' : 'parado'} | voz: ${temVoz() || 'nenhuma'}`;
    somaT = nMed = 0; lentos = fps < 27 ? lentos + 1 : 0; if (lentos >= 2 && nivel < NIVEIS.length - 1 && !url.has('nivel')) { mudaNivel(nivel + 1); limpaMedida(); } }
}

const falhou = e => { console.error(e); const c = $('carregando'); if (c) c.textContent = 'O jogo não conseguiu abrir neste aparelho. Atualize o Chrome e tente de novo.'; };
const fonte = document.fonts?.load ? Promise.race([document.fonts.load('700 40px Fredoka'), new Promise(r => setTimeout(r, 1500))]).catch(() => {}) : Promise.resolve();
fonte.then(comeca).catch(falhou);
if ('serviceWorker' in navigator && !noQuadro && /^http/.test(location.protocol)) {
  // chegou versão nova enquanto a abertura está na tela: abre já a nova. No meio do jogo, espera ele sair.
  let tinha = !!navigator.serviceWorker.controller, nova = false, reg = null, saiu = 0;
  const troca = () => { nova = false; G?.salva(); location.reload(); }, naAbertura = () => (!G || G.modo === 'inicio') && !document.getElementById('dupla');
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (tinha) { if (naAbertura()) troca(); else nova = true; } tinha = true; });
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').then(r => { reg = r; }).catch(() => {}));
  // o app instalado fica dormindo e volta sem recarregar: ao voltar, procura versão nova e, se ela já chegou e ele ficou fora mais de um minuto, abre a nova
  document.addEventListener('visibilitychange', () => { if (document.hidden) { saiu = Date.now(); return; } if (nova && (naAbertura() || Date.now() - saiu > 60000)) troca(); else reg?.update?.().catch(() => {}); });
}
