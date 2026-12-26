// ─────────────────────────────────────────────────────────────
//  TUDO QUE É PESSOAL FICA AQUI. Mude, salve e recarregue o jogo.
//  Atenção: se o jogo for para o GitHub Pages, este arquivo fica
//  público. Use só o primeiro nome ou um apelido.
// ─────────────────────────────────────────────────────────────
export default {
  // Nome ou apelido dele. Vazio ('') = o jogo funciona sem mostrar nome.
  nome: 'Davi',

  // Aniversário no formato 'MM-DD'. Nesse dia o jogo abre com um presente e uma festa.
  aniversario: '01-17',
  // Se ele só abrir o jogo alguns dias depois, o presente ainda aparece.
  diasDeFesta: 7,
  // Quantas velas no bolo.
  velas: 5,

  // Depois de tantos minutos a Meg boceja e chama todo mundo para dormir.
  minutosDeJogo: 120,
  // Quanto tempo a turma dorme antes de poder brincar de novo.
  // (Um adulto pode acordar antes: segure o dedo na lua por 3 segundos.)
  minutosDeDescanso: 60,

  // Heloísa fala em voz alta com a voz do próprio aparelho, em português.
  vozLigada: true,
  // Ajuste da voz do aparelho: 1 é o normal dela; acima de 1.3 começa a soar robótica.
  vozTom: 1.15,
  vozRitmo: 1,
  // Se um dia alguém gravar as falas: ponha o arquivo em vozes/<id>.mp3 (os ids estão em
  // js/falas.js) e liste os ids aqui, por exemplo ['oi', 'parabens'].
  vozesGravadas: ['segue', 'oi', 'ovo', 'ovoToca', 'ovoNovo', 'pular', 'corrida', 'mina', 'pularAjuda', 'pularFim', 'parabens', 'noite', 'porAqui', 'vem', 'isso', 'chegou', 'presente', 'bolo', 'dia', 'sono', 'andar', 'ovoQuase', 'ovoAmanha', 'blocos', 'esconde', 'horta', 'tudo', 'pularComo', 'corridaComo', 'corridaFim', 'mola', 'minaComo', 'minaDica', 'minaFim', 'blocosComo', 'blocosFim', 'escondeComo', 'escondeVem', 'escondeDica', 'escondeAchou', 'escondeFim', 'amigos', 'hortaComo', 'hortaFim', 'hortaColhe', 'meg', 'dolly', 'gol', 'estrela', 'roupa', 'soneca', 'somLigado',
    // voz provisória (voz 7), até a Heloísa gravar: é só trocar o arquivo da pasta vozes
    'aventuraFim', 'praca', 'pula', 'bolinhas', 'escorrega', 'balanco', 'gangorra', 'danca', 'pracaFim', 'prima', 'bolhas', 'cores', 'lanche', 'circuito', 'pinta', 'presentes', 'primaFim', 'floresta', 'cogumelos', 'pesca', 'comida', 'borboletas', 'cacada', 'arvore', 'florestaFim', 'mar', 'perdidos', 'tartaruga', 'polvo', 'jatos', 'perola', 'letras', 'baleia', 'marFim', 'foguete', 'vooVolta', 'lua', 'crateras', 'jipe', 'pegadas', 'robo', 'constela', 'disco', 'luaFim'],

  // O boneco dele.
  heroi: {
    pele: '#d9a27a', cabelo: '#17130f', olhos: '#3a2114',
    camisa: ['#2b57c8', '#ffffff', '#1a2a5e', '#58c7dc'], gola: '#ffffff',
    shorts: '#5a5fc4', tenis: '' // cor do tênis; vazio = descalço
  },

  // A prima, que ajuda e explica.
  prima: {
    nome: 'Heloísa',
    pele: '#b97f58', cabelo: '#1f1512', olhos: '#2a1810',
    camisa: '#ffffff', shorts: ['#ff9fc0', '#9fd8f5', '#ffe27a', '#ffffff'],
    elastico: '#ff5a36', elasticoPonta: '#b6e83a', tenis: ''
  },

  // Os cachorros. orelhas: 'longas', 'dobradas' ou 'em pe'. tamanho: 1 = normal.
  cachorros: [
    { nome: 'Meg', pelo: '#4a2c1c', orelha: '#7d5133', cabeca: '#4a2c1c', focinho: '#f1dfc2', peito: '#f1dfc2', patas: '#d9b78c',
      sobrancelha: '#c98d55', nariz: '#5a3526', coleira: '#33b6ff', orelhas: 'longas', tamanho: 1 },
    { nome: 'Dolly', pelo: '#34323a', orelha: '#c98d46', cabeca: '#dba35a', focinho: '#e8bc7c', peito: '#dba35a', patas: '#dba35a',
      sobrancelha: '', nariz: '#120e0d', coleira: '#ff8fd8', orelhas: 'dobradas', tamanho: 0.72, laco: '#e8262f', lingua: true, peluda: true }
  ]
};
