// Junta as peças do modo de dois no navegador: arquivo do banco, quem joga aqui, conexão, voz e a telinha.
import { criaDupla } from './dupla.js';
import { criaRede } from './rede.js';
import { criaVoz } from './voz.js';
import { abrePainel } from './painel.js';

const ARQ = 'dois-jogadores.txt', CHAVE = 'jogo-ilha-dupla', NOVA = 'jogo-ilha-dupla-nova', VIU = 'jogo-ilha-dupla-viu-9', PRECISA = ['apiKey', 'databaseURL', 'projectId', 'appId'];
export function leConf(t) { const o = {}; for (const [, k, v] of String(t || '').matchAll(/(\w+)["']?\s*:\s*["'“”]([^"'“”\n]+)["'“”]/g)) if (['apiKey', 'authDomain', 'databaseURL', 'projectId', 'appId'].includes(k)) o[k] = v.trim(); return o.apiKey ? o : null; } // só o que o jogo usa: nada de estatísticas
export function quemSou() { try { const o = JSON.parse(localStorage.getItem(CHAVE)); return o && ['davi', 'heloisa'].includes(o.quem) && /^[A-Z0-9]{4,40}$/.test(o.codigo) ? { quem: o.quem, codigo: o.codigo } : null; } catch { return null; } }

export function ligaDupla(G, cfg, eu, { fazRede = criaRede, busca = u => fetch(u, { cache: 'no-store' }), recarrega = () => location.reload() } = {}) {
  let conf = null, falta = '', rede = null, comecou = false, tocador = null; const D = eu ? criaDupla(G, { quem: eu.quem, relogio: () => (rede ? rede.agora() : Date.now()) / 1000 }) : null;
  const situacao = () => rede?.situacao || falta;
  const toca = s => { if (!s) { if (tocador) tocador.srcObject = null; return; } tocador ||= Object.assign(document.createElement('audio'), { autoplay: true }); tocador.srcObject = s instanceof MediaStream ? s : new MediaStream([s]); tocador.play?.().catch(() => { }); };
  async function acha() {
    if (conf) return; try { const r = await busca(ARQ); if (!r.ok) { falta = 'semArquivo'; return; } conf = leConf(await r.text()); falta = !conf ? 'arquivoRuim' : PRECISA.some(k => !conf[k]) ? (conf.databaseURL ? 'erro' : 'semBanco') : ''; } catch { falta = 'sem-rede'; }
    if (D && !rede && falta) D.muda(falta);
  }
  function liga() {
    if (!D || rede || !comecou || !conf || falta) return;
    rede = fazRede({ conf, ...eu, aoMudar: s => { D.muda(s); try { D.voz?.muda(s === 'junto'); } catch (e) { console.warn(e); } }, aoEstado: D.recebe, aoMundo: D.recebeMundo, aoSinal: m => D.voz?.recebe(m), publica: D.publica });
    D.manda = o => rede.envia(o); D.mexe = (c, v) => rede.mundo(c, v); try { D.voz = navigator.mediaDevices?.getUserMedia ? criaVoz({ quem: eu.quem, sinal: rede.sinal, toca }) : null; } catch { D.voz = null; } rede.liga(); // sem voz, os dois se veem do mesmo jeito
  }
  const nomes = { davi: cfg.nome || 'Davi', heloisa: cfg.prima.nome };
  const ONDE = { ok: 'jogando, movimento chegando', fora: 'conectado, mas na tela de abertura: toque no play lá', mudo: 'conectado, mas o movimento não está chegando', ligando: 'conectado, esperando o movimento' };
  // a telinha conta como está cada aparelho, para o adulto saber em qual mexer
  const linhas = () => { if (!eu || !D) return []; const s = situacao(), c = D.contato(), o = D.outro, l = [`Este aparelho: ${nomes[eu.quem]}, versão ${G.versao}, ${s === 'junto' || s === 'sozinho' ? 'conectado' : 'ainda não conectado'}.`];
    if (s === 'sozinho') l.push(`Outro aparelho: ${nomes[D.icone]} ainda não entrou com este código.`); else if (s === 'junto') l.push(`Outro aparelho: ${nomes[D.icone]}, ${o && !o.V ? 'com uma versão antiga do jogo: feche e abra de novo lá' : (o?.V ? `versão ${o.V}, ` : '') + ONDE[c]}.`);
    if (rede?.saude?.detalhe) l.push(`Último aviso do banco: ${rede.saude.detalhe}`); return l; };
  const grava = v => { try { v ? (localStorage.setItem(CHAVE, JSON.stringify(v)), sessionStorage.setItem(NOVA, '1')) : localStorage.removeItem(CHAVE); } catch { } };
  const troca = async v => { G.salva(); grava(v); await Promise.race([rede?.desliga(), new Promise(r => setTimeout(r, 1500))]); recarrega(); };
  function abre() { try { localStorage.setItem(VIU, '1'); } catch { } G.soltaTudo(); acha().then(liga); abrePainel({ atual: eu, situacao, linhas, nomes, salvar: troca, sair: () => troca(null) }); }
  G.abreDupla = abre; // sempre na abertura: se faltar algo, a telinha diz o motivo
  // quem vai direto ao play vê a pergunta uma única vez em cada aparelho, e só quando o modo de dois está preparado
  const pergunta = () => { try { if (eu || !conf || falta || localStorage.getItem(VIU)) return; } catch { return; } abre(); };
  G.aoIniciar = () => { comecou = true; liga(); pergunta(); };
  // acabou de digitar o código: conecta já e deixa a telinha aberta, para o adulto ler se deu certo ou se o código está errado
  let nova = false; try { nova = !!eu && sessionStorage.getItem(NOVA) === '1'; sessionStorage.removeItem(NOVA); } catch { }
  if (nova) comecou = true;
  const pronto = acha().then(() => { liga(); if (nova) abre(); }); addEventListener('online', () => acha().then(liga));
  return { D, pronto, some() { D?.fora(); D?.voz?.cala(); rede?.pausa?.(); }, volta() { rede?.volta?.(); }, get rede() { return rede; } };
}
