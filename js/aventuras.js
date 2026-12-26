// As aventuras: cada uma é um passeio com brincadeiras de vários lugares. Terminou, a casa ganha um enfeite novo.
// O progresso fica em S.aventura = { n: aventuras terminadas, p: passos feitos na atual }. Nunca volta para trás.
import { malha } from './pecas.js';
import { icone } from './icones.js';

const C = ['#ff4f5e', '#ffd23f', '#33b6ff', '#5fcf5a', '#ff8fd8', '#9a7bff'];
export const AVENTURAS = [
  { nome: 'Primeira Aventura', ic: 'estrela', cor: '#ffd23f', passos: ['mundo:pular', 'praca:pula', 'praca:escorrega'] },
  { nome: 'Dia de Diversão', ic: 'balanco', cor: '#ff9f1c', passos: ['praca:balanco', 'praca:gangorra', 'praca:bolinhas', 'praca:danca'] },
  { nome: 'Cadê a Prima?', ic: 'coracao', cor: '#ff8fc0', passos: ['mundo:esconde', 'prima:bolhas', 'prima:lanche', 'prima:presentes'] },
  { nome: 'O Tesouro', ic: 'bau', cor: '#c98448', passos: ['mundo:mina', 'floresta:cogumelos', 'floresta:cacada'] },
  { nome: 'Pequeno Construtor', ic: 'bloco', cor: '#5ac8fa', passos: ['mundo:blocos', 'prima:pinta', 'prima:cores'] },
  { nome: 'Corre e Pula', ic: 'cone', cor: '#ff7a5c', passos: ['mundo:corrida', 'prima:circuito', 'praca:pula', 'floresta:arvore'] },
  { nome: 'Amigos da Floresta', ic: 'pata', cor: '#5fcf5a', passos: ['mundo:horta', 'floresta:comida', 'floresta:pesca', 'floresta:borboletas'] },
  { nome: 'A Grande Festa', ic: 'bolo', cor: '#9a7bff', passos: ['praca:danca', 'prima:lanche', 'floresta:cogumelos', 'prima:presentes', 'praca:bolinhas'] },
  { nome: 'Fundo do Mar', ic: 'peixe', cor: '#33b6ff', passos: ['mar:perdidos', 'mar:tartaruga', 'mar:polvo', 'mar:perola'] },
  { nome: 'Segredos do Mar', ic: 'baleia', cor: '#6fa8ff', passos: ['mar:jatos', 'mar:letras', 'mar:baleia'] },
  { nome: 'Viagem à Lua', ic: 'foguete', cor: '#ff5a5a', passos: ['lua:crateras', 'lua:jipe', 'lua:pegadas'] },
  { nome: 'Amigos do Espaço', ic: 'et', cor: '#5fcf5a', passos: ['lua:robo', 'lua:constela', 'lua:disco'] }
];

// o que a casa ganha em cada aventura, sempre fora do caminho da porta
const vaso = (P, x, c) => { P.push(['redonda', [.6, .5, .6], [x, .3, -16.2], '#e8894a', , .1]); for (const [a, b, h] of [[-.16, 0, .8], [.16, .06, .9], [0, -.1, 1.05]]) P.push(['caixa', [.05, h - .45, .05], [x + a, .25 + h / 2, -16.2 + b], '#4aa83a'], ['bola', [.3, .3, .3], [x + a, h, -16.2 + b], c]); };
const ENFEITES = [
  P => { for (let i = 0; i < 13; i++) { const k = i / 12; P.push(['caixa', [.44, .5, .05], [-4.5 + k * 9, 2.98 - Math.sin(k * Math.PI * 3) ** 2 * .22, -16.45], C[i % 6], [0, 0, .785 * (i % 2 ? 1 : -1) * .3]]); } },
  P => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) P.push(['bola', [.62, .74, .62], [s * (1.75 + (i % 2) * .4), 2.05 + i * .42, -16.35], C[(i * 2 + (s > 0)) % 6]]); },
  P => { vaso(P, -4.3, '#ff8fd8'); vaso(P, -3.1, '#ffd23f'); vaso(P, 3.1, '#ff4f5e'); vaso(P, 4.3, '#9a7bff'); },
  P => { P.push(['redonda', [.95, .5, .6], [-2.05, .33, -16.15], '#a8683a', , .08], ['redonda', [.95, .3, .6], [-2.05, .72, -16.3], '#c98448', [-.5, 0, 0], .1], ['caixa', [.2, .24, .08], [-2.05, .5, -15.84], '#ffd23f'], ['bola', [.7, .24, .4], [-2.05, .6, -16.1], '#ffd23f']); },
  P => { for (let i = 0; i < 5; i++) P.push(['redonda', [.46, .46, .46], [5.5, .25 + i * .47, -16.7], C[i], [0, i * .2, 0], .05]); for (let i = 0; i < 5; i++) P.push(['redonda', [.46, .46, .46], [-5.5, .25 + i * .47, -16.7], C[5 - i], [0, -i * .2, 0], .05]); },
  P => { P.push(['cil', [.12, 3.4, .12], [5.5, 4, -16.7], '#fff'], ['caixa', [1.3, .8, .06], [6.15, 5.2, -16.7], '#ff4f5e'], ['caixa', [.65, .4, .08], [5.83, 5.4, -16.7], '#fff'], ['caixa', [.65, .4, .08], [6.48, 5, -16.7], '#fff'], ['bola', [.3, .3, .3], [5.5, 5.8, -16.7], '#ffd23f']); },
  P => { P.push(['cil', [.12, 3.2, .12], [-5.5, 4, -16.7], '#a8683a'], ['redonda', [.9, .8, .8], [-5.5, 5.7, -16.7], '#33b6ff', , .08], ['cone', [1.3, .6, 1.2], [-5.5, 6.35, -16.7], '#ff4f5e'], ['bola', [.3, .3, .12], [-5.5, 5.75, -16.28], '#2b3350'], ['bola', [.34, .3, .34], [-5.1, 5.35, -16.2], '#ffd23f'], ['cone', [.12, .16, .12], [-5.1, 5.35, -15.98], '#ff9f1c', [1.57, 0, 0]]); },
  P => { P.push(['redonda', [1.6, .2, .4], [0, 3.35, -16.45], '#ffb52b', , .06], ['redonda', [.3, .7, .3], [0, 3.7, -16.45], '#ffd23f', , .06]); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + Math.PI / 2; P.push(['cone', [.62, .9, .3], [Math.cos(a) * .5, 4.7 + Math.sin(a) * .5, -16.45], '#ffd23f', [0, 0, a - Math.PI / 2]]); } P.push(['bola', [.9, .9, .34], [0, 4.7, -16.45], '#ffe066']); },
  P => { P.push(['redonda', [1.9, .7, 1.1], [7.6, .4, -15.9], '#a8683a', , .08], ['redonda', [1.9, 1.3, 1.1], [7.6, 1.4, -15.9], '#8fdcff', , .16], ['redonda', [2, .16, 1.2], [7.6, 2.1, -15.9], '#fff', , .06], ['redonda', [1.7, .2, .16], [7.6, .86, -15.34], '#ffe6a8', , .05]); for (const [a, b, c] of [[-.4, 1.6, '#ff8a2b'], [.4, 1.3, '#ff5a8a'], [0, 1.85, '#ffd23f']]) P.push(['bola', [.4, .28, .14], [7.6 + a, b, -15.32], c], ['cone', [.24, .2, .1], [7.6 + a + .24, b, -15.32], c, [0, 0, Math.PI / 2]]); },
  P => { P.push(['bola', [2, 1.4, 1.3], [-7.6, .75, -15.9], '#3f7fd6'], ['bola', [1.8, .9, 1.2], [-7.6, .5, -15.8], '#dff0ff'], ['bola', [.16, .2, .16], [-7.1, .9, -15.36], '#16243a'], ['redonda', [.5, .16, .9], [-8.7, 1.3, -15.9], '#3f7fd6', [0, 0, -.7], .06]); for (const [a, h] of [[0, 2], [-.3, 1.8], [.3, 1.8]]) P.push(['bola', [.26, .34, .26], [-7.6 + a, h, -15.9], '#8fdcff']); P.push(['cil', [.14, .8, .14], [-7.6, 1.6, -15.9], '#8fdcff']); },
  // foguetinho e amigo alienígena no quintal
  P => { P.push(['cil', [1.3, .16, 1.3], [-10.6, .1, -15.4], '#ffd23f'], ['cil', [.8, 1.7, .8], [-10.6, 1.4, -15.4], '#f2f5ff'], ['cone', [.84, .9, .84], [-10.6, 2.7, -15.4], '#ff4f5e'], ['bola', [.4, .4, .2], [-10.6, 1.7, -15.03], '#5ce1ff']); for (const s of [-1, 1]) P.push(['redonda', [.16, .8, .6], [-10.6 + s * .5, .6, -15.4], '#ff4f5e', [0, 0, s * .3], .06]); },
  P => { P.push(['redonda', [.9, 1.3, .8], [10.6, .8, -15.4], '#6fe05a', , .34], ['bola', [.6, .6, .3], [10.6, 1.1, -15.02], '#fff'], ['bola', [.3, .34, .2], [10.6, 1.1, -14.9], '#1d2340'], ['redonda', [.4, .09, .06], [10.6, .6, -14.98], '#1d2340', , .03]); for (const s of [-1, 1]) P.push(['cil', [.07, .5, .07], [10.6 + s * .24, 1.6, -15.4], '#4bbf3e', [0, 0, -s * .3]], ['bola', [.24, .24, .24], [10.6 + s * .32, 1.86, -15.4], '#ffd23f']); }
];

// figura de cada brincadeira das terras (as terras só são montadas quando o jogo precisa delas)
const FIG = { crateras: 'et', jipe: 'jipe', pegadas: 'pegada', robo: 'robo', constela: 'luneta', disco: 'disco', perdidos: 'peixe', tartaruga: 'tartaruga', polvo: 'polvo', perola: 'concha', jatos: 'bolha', letras: 'letras', baleia: 'baleia', pula: 'trampolim', escorrega: 'escorrega', bolinhas: 'bolinhas', balanco: 'balanco', danca: 'nota', gangorra: 'gangorra', bolhas: 'bolha', cores: 'cores', lanche: 'maca', circuito: 'cone', pinta: 'tinta', presentes: 'presente', arvore: 'arvore', cogumelos: 'cogumelo', pesca: 'peixe', comida: 'cenoura', borboletas: 'borboleta', cacada: 'bau' };
const passo = s => { const [zona, id] = s.split(':'); return { zona, id }; };
export function criaAventuras(G, { daIlha, som, terra, onde }) {
  const S = G.S, A = S.aventura; if (!Number.isInteger(A.n) || A.n < 0) A.n = 0; if (!Array.isArray(A.p)) A.p = [];
  // entraram aventuras novas: quem já tinha terminado a lista antiga continua na primeira que ainda não fez
  if (A.n >= (A.lista || 8) && AVENTURAS.length > (A.lista || 8)) { A.n = A.lista || 8; A.p = []; } A.lista = AVENTURAS.length;
  const atual = () => AVENTURAS[A.n % AVENTURAS.length], N = AVENTURAS.length;
  let casa = null, quantos = -1, abre = 0, fecha = 0, novo = -9;
  const enfeita = () => { const n = Math.min(N, A.n); if (n === quantos) return; quantos = n; if (casa) { G.mundo.g.remove(casa); casa.geometry.dispose(); casa = null; } if (!n) return; const P = []; for (let i = 0; i < n; i++) ENFEITES[i](P); casa = malha(P); G.mundo.g.add(casa); };
  const D = { aberto: false, atual, enfeita, get casa() { return casa; },
    alvo() { const p = atual().passos.find(q => !A.p.includes(q)); return p ? passo(p) : null; },
    // chamado sempre que uma brincadeira termina
    fez(zona, id) { const k = zona + ':' + id, a = atual(); if (!a.passos.includes(k) || A.p.includes(k)) return; A.p.push(k); G.coracao(G.heroi.x, G.heroi.y + 2.2, G.heroi.z);
      if (a.passos.every(p => A.p.includes(p))) { A.n++; A.p = []; novo = A.n - 1; abre = G.t + 4.5; G.fogos = 4; G.ganhaEstrela(3); G.diz('aventuraFim'); enfeita(); } else abre = G.t + 2.6;
      G.salva(); },
    passo() { if (!abre || G.t < abre) { if (D.aberto && fecha && G.t > fecha) D.fecha(); return; } if (!terra() || G.jogo?.passeio || G.jogo?.sono || G.mapa) { if (G.t > abre + 25) abre = 0; return; } abre = 0; D.abre(6); },
    abre(seg = 0) { D.aberto = true; D.desde = G.t; fecha = seg ? G.t + seg : 0; if (seg) som.toca('tcharam'); },
    fecha() { D.aberto = false; fecha = 0; novo = -9; const a = D.alvo(); if (a) { if (a.zona !== G.zona) G.vaiPara(a.zona); else G.vaiPara(null); } },
    desenha(x, bt, caixa, letra) { const { W, H, u } = G, a = atual(), k = A.n % N, volta = Math.floor(A.n / N), larga = W > H, cols = larga ? (N > 8 ? Math.ceil(N / 2) : 8) : 4, linhas = Math.ceil(N / cols), w = Math.min(W * .94, u * (larga ? 150 : 94)), h = Math.min(H * .94, u * ((larga ? 60 : 90) + linhas * 17)), X0 = W / 2 - w / 2, Y0 = H / 2 - h / 2;
      x.fillStyle = 'rgba(12,50,90,.55)'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; caixa(x, X0, Y0, w, h, u * 7); x.fill();
      const g = w / (cols + .6), r = Math.min(g * .4, u * (larga && linhas > 1 ? 6.6 : 7.6)), y0 = Y0 + u * 4 + r;
      AVENTURAS.forEach((q, i) => { const cx = X0 + g * (.8 + i % cols), cy = y0 + (i / cols | 0) * r * 2.6, feita = i < k || volta > 0 && i !== k, agora_ = i === k, pul = i === novo % N && novo >= 0 ? 1 + .14 * Math.abs(Math.sin(G.t * 5)) : agora_ ? 1 + .05 * Math.sin(G.t * 4) : 1;
        if (i % cols < cols - 1) { x.fillStyle = feita ? '#ffd23f' : '#dfe6f0'; caixa(x, cx + r, cy - u * .7, g - r * 2, u * 1.4, u * .7); x.fill(); }
        x.fillStyle = agora_ ? '#ffb52b' : feita ? '#ffd23f' : '#dfe6f0'; x.beginPath(); x.arc(cx, cy, r * pul, 0, 7); x.fill(); x.fillStyle = feita || agora_ ? q.cor : '#eef2f7'; x.beginPath(); x.arc(cx, cy, r * .82 * pul, 0, 7); x.fill(); x.globalAlpha = feita || agora_ ? 1 : .35; icone(x, q.ic, cx, cy, r * 1.15 * pul); x.globalAlpha = 1; if (feita) { x.fillStyle = '#2fbf5a'; x.beginPath(); x.arc(cx + r * .7, cy + r * .7, r * .36, 0, 7); x.fill(); icone(x, 'certo', cx + r * .7, cy + r * .7, r * .5); } });
      const y1 = y0 + (linhas - 1) * r * 2.6 + r + u * 9; G.titulo(x, a.nome, W / 2, y1, Math.min(u * 7.6, w / (a.nome.length * .62)), '#2b3350', '#fff');
      const n = a.passos.length, colsP = larga ? n : Math.min(3, n), G2 = w / (colsP + .7), r2 = Math.min(G2 * .36, u * 9.4), y2 = y1 + u * 8 + r2; a.passos.forEach((s, i) => { const li = i / colsP | 0, nesta = Math.min(colsP, n - li * colsP), cx = W / 2 + (i % colsP - (nesta - 1) / 2) * G2, cy = y2 + li * r2 * 2.5, f = A.p.includes(s), p = passo(s), eAgora = !f && D.alvo()?.id === p.id && D.alvo()?.zona === p.zona;
        bt({ id: 'passo-' + s, ic: p.zona === 'mundo' ? daIlha[p.id] : FIG[p.id], x: cx, y: cy, r: r2, cor: f ? '#dff5e4' : onde(p.zona).cor, acao: () => { if (f) { som.toca('risada'); return; } som.toca('botao'); D.fecha(); G.vaiPara(p.zona); } }, { pulsa: eAgora ? Math.sin(G.t * 4) : 0 });
        x.fillStyle = f ? '#2fbf5a' : '#fff'; x.beginPath(); x.arc(cx + r2 * .78, cy + r2 * .74, r2 * .4, 0, 7); x.fill(); icone(x, f ? 'certo' : onde(p.zona).ic, cx + r2 * .78, cy + r2 * .74, r2 * .58); });
      const rr = u * 6.4; bt({ id: 'vaiAventura', ic: 'toca', x: X0 + w - rr * 1.15, y: Y0 + h - rr * 1.15, r: rr, cor: '#2fbf5a', acao: () => { som.toca('tcharam'); D.fecha(); } }, { pulsa: Math.sin(G.t * 4) }); }
  };
  enfeita(); return D;
}
