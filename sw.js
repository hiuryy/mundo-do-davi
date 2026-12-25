// Guarda o jogo inteiro no aparelho, para funcionar sem internet.
// Mudou algum arquivo do jogo (fora o config.js)? Aumente o número da versão.
const VERSAO = 'ilha-7';
const ARQUIVOS = [
  './', './index.html', './config.js', './manifest.webmanifest',
  './js/main.js', './js/jogo.js', './js/minijogos.js', './js/mundo.js', './js/bonecos.js', './js/pecas.js', './js/icones.js', './js/falas.js', './js/som.js',
  './js/dupla.js', './js/rede.js', './js/voz.js', './js/painel.js', './js/ligacao.js',
  './lib/three.module.min.js', './fontes/fredoka-latin-700-normal.woff2',
  './icones/icone-192.png', './icones/icone-512.png', './icones/icone-mascara-512.png',
  './vozes/segue.mp3',
  './vozes/oi.mp3',
  './vozes/ovo.mp3',
  './vozes/ovoToca.mp3',
  './vozes/ovoNovo.mp3',
  './vozes/pular.mp3',
  './vozes/corrida.mp3',
  './vozes/mina.mp3',
  './vozes/pularAjuda.mp3',
  './vozes/pularFim.mp3',
  './vozes/parabens.mp3',
  './vozes/noite.mp3',
  './vozes/porAqui.mp3',
  './vozes/vem.mp3',
  './vozes/isso.mp3',
  './vozes/chegou.mp3',
  './vozes/presente.mp3',
  './vozes/bolo.mp3',
  './vozes/dia.mp3',
  './vozes/sono.mp3',
  './vozes/andar.mp3',
  './vozes/ovoQuase.mp3',
  './vozes/ovoAmanha.mp3',
  './vozes/blocos.mp3',
  './vozes/esconde.mp3',
  './vozes/horta.mp3',
  './vozes/tudo.mp3',
  './vozes/pularComo.mp3',
  './vozes/corridaComo.mp3',
  './vozes/corridaFim.mp3',
  './vozes/mola.mp3',
  './vozes/minaComo.mp3',
  './vozes/minaDica.mp3',
  './vozes/minaFim.mp3',
  './vozes/blocosComo.mp3',
  './vozes/blocosFim.mp3',
  './vozes/escondeComo.mp3',
  './vozes/escondeVem.mp3',
  './vozes/escondeDica.mp3',
  './vozes/escondeAchou.mp3',
  './vozes/escondeFim.mp3',
  './vozes/amigos.mp3',
  './vozes/hortaComo.mp3',
  './vozes/hortaFim.mp3',
  './vozes/hortaColhe.mp3',
  './vozes/meg.mp3',
  './vozes/dolly.mp3',
  './vozes/gol.mp3',
  './vozes/estrela.mp3',
  './vozes/roupa.mp3',
  './vozes/soneca.mp3',
  './vozes/somLigado.mp3'
];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ilha-') && k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/dois-jogadores.txt')) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSAO), salvo = await c.match(e.request, { ignoreSearch: true });
    const busca = () => fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok && r.status === 200) c.put(u.origin + u.pathname, r.clone()); return r; });
    // config.js: abre com o que está guardado e já busca o novo para a próxima vez
    if (salvo) { if (u.pathname.endsWith('/config.js')) e.waitUntil(busca().catch(() => {})); return salvo; }
    return busca();
  })());
});
