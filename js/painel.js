// Telinha do modo de dois, para um adulto preparar uma vez em cada aparelho: quem joga aqui e o código da dupla.
import { icone } from './icones.js';
import { limpaCodigo } from './rede.js';

const FRASE = {
  '': 'Escolha quem joga aqui, digite o código e toque em Entrar.', ligando: 'Conectando...', sozinho: 'Código certo, conectado! Já dá para jogar: toque em Voltar. Quando a outra criança entrar, os dois se veem no jogo.', junto: 'Código certo: os dois entraram! Toque em Voltar para jogar.',
  cheio: 'Este lugar já está ocupado em outro aparelho. Feche o jogo lá e espere uns 40 segundos.', codigo: 'Código errado: não é o mesmo que está nas regras do banco. Confira letra por letra e toque em Entrar de novo.',
  'sem-rede': 'Sem internet agora. O jogo continua normal e tenta de novo sozinho.', trocou: 'O jogo foi aberto em outra aba ou aparelho com este mesmo lugar. Feche o outro e abra este de novo.',
  erro: 'O banco não respondeu. Confira se o login Anônimo está ativado e se o dois-jogadores.txt está completo.', semBanco: 'O dois-jogadores.txt não tem o endereço do banco (databaseURL).', semArquivo: 'Não achei o dois-jogadores.txt. No GitHub ele fica na página principal do repositório, ao lado do index.html, com o nome todo em minúsculas.',
  arquivoRuim: 'Achei o dois-jogadores.txt, mas não consegui ler o conteúdo. Cole nele o trecho completo do Firebase, com apiKey e databaseURL.'
};
const CSS = `#dupla{position:fixed;inset:0;z-index:5;display:grid;place-items:center;overflow:auto;background:#0b3a5ccc;font:600 17px Fredoka,sans-serif;color:#12405e;touch-action:pan-y}
#dupla form{box-sizing:border-box;width:min(94vw,560px);margin:10px;padding:18px 22px;border-radius:26px;background:#fff;display:grid;gap:12px}
#dupla h1{margin:0;font-size:24px}#dupla p{margin:0;line-height:1.35}#dupla fieldset{border:0;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:12px}
#dupla legend{padding:0 0 8px}#dupla .av{display:grid;justify-items:center;gap:2px;padding:8px;border-radius:20px;border:4px solid #d5e6f0;font-size:20px;cursor:pointer}
#dupla .av:has(input:checked){border-color:#2fa84f;background:#eafaef}#dupla .av input{position:absolute;opacity:0}#dupla .av:has(input:focus-visible){outline:3px solid #2b6fe0}#dupla canvas{position:static;width:84px;height:84px;touch-action:auto}
#dupla input[type=text]{box-sizing:border-box;width:100%;margin-top:6px;padding:11px 14px;border:3px solid #b9d3e2;border-radius:14px;font:inherit;font-size:20px;letter-spacing:2px;text-transform:uppercase;user-select:text;-webkit-user-select:text;color:inherit;background:#fff}
#dupla .b{display:flex;flex-wrap:wrap;gap:10px}#dupla button{flex:1 1 auto;min-height:48px;padding:8px 18px;border:0;border-radius:16px;font:inherit;background:#dcebf4;color:inherit;cursor:pointer}#dupla button.ok{background:#2b8f46;color:#fff}
#dupla [role=status]{padding:9px 12px;border-radius:12px;background:#f1f7fb;min-height:1.35em}#dupla .ap{white-space:pre-line;font-size:15px;overflow-wrap:anywhere}#dupla .ap[hidden]{display:none}#dupla .sai{flex-basis:100%;background:none;color:#a02c3b;min-height:40px}`;

export function abrePainel({ atual, situacao, linhas = () => [], salvar, sair, nomes }) {
  if (document.getElementById('dupla')) return null;
  if (!document.getElementById('dupla-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'dupla-css', textContent: CSS }));
  const d = Object.assign(document.createElement('div'), { id: 'dupla' }); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Jogar em dois');
  d.innerHTML = `<form autocomplete="off" novalidate><h1>Jogar em dois</h1><p>Um adulto prepara uma vez em cada aparelho. Cabem só dois, com o mesmo código.</p>
<fieldset><legend>Quem joga neste aparelho?</legend><label class="av"><input type="radio" name="quem" value="davi"><canvas width="168" height="168"></canvas><span></span></label><label class="av"><input type="radio" name="quem" value="heloisa"><canvas width="168" height="168"></canvas><span></span></label></fieldset>
<label>Código da dupla<input type="text" name="codigo" maxlength="48" autocapitalize="characters" autocorrect="off" spellcheck="false" autocomplete="off"></label>
<p role="status"></p><p class="ap"></p><div class="b"><button type="button" class="volta">Voltar</button><button class="ok">Entrar</button><button type="button" class="sai">Sair do modo de dois neste aparelho</button></div></form>`;
  const f = d.firstChild, q = s => d.querySelector(s), st = q('[role=status]'), ap = q('.ap'), cx = q('[name=codigo]'), av = n => q(`[value=${n}]`);
  ['davi', 'heloisa'].forEach((n, i) => { const l = d.querySelectorAll('.av')[i]; l.querySelector('span').textContent = nomes[n]; icone(l.querySelector('canvas').getContext('2d'), n, 84, 84, 150); });
  if (atual) { av(atual.quem).checked = true; cx.value = atual.codigo; } else q('.sai').hidden = true;
  let aviso = ''; const mostra = () => { st.textContent = aviso || FRASE[situacao()] || FRASE['']; const l = aviso ? '' : linhas().join('\n'); ap.textContent = l; ap.hidden = !l; }, rel = setInterval(mostra, 400); mostra();
  const fecha = () => { clearInterval(rel); d.remove(); };
  for (const n of ['pointerdown', 'pointerup', 'touchend', 'touchmove', 'contextmenu', 'selectstart', 'keydown']) d.addEventListener(n, e => e.stopPropagation());
  cx.addEventListener('input', () => { aviso = ''; }); f.addEventListener('change', () => { aviso = ''; });
  q('.volta').onclick = fecha;
  q('.sai').onclick = () => { fecha(); sair(); };
  f.onsubmit = e => { e.preventDefault(); const c = limpaCodigo(cx.value), n = q('[name=quem]:checked')?.value; if (!n) aviso = 'Escolha quem joga neste aparelho.'; else if (c.length < 4) aviso = 'Digite o código da dupla, igual ao que está nas regras do banco.'; else { aviso = 'Pronto! Abrindo o jogo...'; mostra(); salvar({ quem: n, codigo: c }); return; } mostra(); };
  document.body.append(d); return { fecha };
}
