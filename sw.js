// Guarda o jogo inteiro no aparelho, para funcionar sem internet.
// Mudou algum arquivo do jogo (fora o config.js)? Aumente o número da versão.
const VERSAO = 'ilha-15';
const ARQUIVOS = [
  './', './index.html', './config.js', './manifest.webmanifest',
  './js/main.js', './js/jogo.js', './js/minijogos.js', './js/regioes.js', './js/terras.js', './js/cantinho.js', './js/floresta.js', './js/mar.js', './js/foguete.js', './js/lua.js', './js/aventuras.js', './js/mundo.js', './js/bonecos.js', './js/pecas.js', './js/icones.js', './js/falas.js', './js/som.js',
  './js/dupla.js', './js/rede.js', './js/voz.js', './js/painel.js', './js/ligacao.js',
  './lib/three.module.min.js', './fontes/fredoka-latin-700-normal.woff2',
  './icones/mundo-192.png', './icones/mundo-512.png', './icones/mundo-mascara-512.png',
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
  './vozes/somLigado.mp3',
  './vozes/aventuraFim.mp3',
  './vozes/praca.mp3',
  './vozes/pula.mp3',
  './vozes/bolinhas.mp3',
  './vozes/escorrega.mp3',
  './vozes/balanco.mp3',
  './vozes/gangorra.mp3',
  './vozes/danca.mp3',
  './vozes/pracaFim.mp3',
  './vozes/prima.mp3',
  './vozes/bolhas.mp3',
  './vozes/cores.mp3',
  './vozes/lanche.mp3',
  './vozes/circuito.mp3',
  './vozes/pinta.mp3',
  './vozes/presentes.mp3',
  './vozes/primaFim.mp3',
  './vozes/floresta.mp3',
  './vozes/cogumelos.mp3',
  './vozes/pesca.mp3',
  './vozes/comida.mp3',
  './vozes/borboletas.mp3',
  './vozes/cacada.mp3',
  './vozes/arvore.mp3',
  './vozes/florestaFim.mp3',
  './vozes/mar.mp3',
  './vozes/perdidos.mp3',
  './vozes/tartaruga.mp3',
  './vozes/polvo.mp3',
  './vozes/jatos.mp3',
  './vozes/perola.mp3',
  './vozes/letras.mp3',
  './vozes/baleia.mp3',
  './vozes/marFim.mp3',
  './vozes/foguete.mp3',
  './vozes/vooVolta.mp3',
  './vozes/lua.mp3',
  './vozes/crateras.mp3',
  './vozes/jipe.mp3',
  './vozes/pegadas.mp3',
  './vozes/robo.mp3',
  './vozes/constela.mp3',
  './vozes/disco.mp3',
  './vozes/luaFim.mp3'
];
const NASCEU = Date.now(), pede = a => new Request(a, { cache: 'no-cache' }), ehVoz = a => a.includes('/vozes/'); // no-cache: pergunta ao site e só baixa de novo o que mudou
// sem uma peça do jogo a versão nova não entra e a antiga continua; uma voz que falhar não atrapalha: é buscada quando for tocar
self.addEventListener('install', e => e.waitUntil(caches.open(VERSAO).then(async c => { await c.addAll(ARQUIVOS.filter(a => !ehVoz(a)).map(pede)); await Promise.all(ARQUIVOS.filter(ehVoz).map(a => c.addAll([pede(a)]).catch(() => {}))); }).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const velhas = (await caches.keys()).filter(k => k.startsWith('ilha-') && k !== VERSAO); await Promise.all(velhas.map(k => caches.delete(k))); await self.clients.claim();
  // até a ilha-7 o jogo não sabia trocar de versão sozinho: reabre a página, mas só se ela acabou de abrir (o progresso é salvo na saída)
  if (velhas.some(k => +k.slice(5) <= 7) && Date.now() - NASCEU < 12000) (await self.clients.matchAll({ type: 'window' })).forEach(c => c.navigate(c.url).catch(() => {}));
})()));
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
