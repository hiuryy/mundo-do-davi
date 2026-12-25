// Ponte com o banco do Firebase (Realtime Database), só para o modo de dois.
// Guarda o lugar de cada um (no máximo dois), manda e recebe o que cada um está fazendo.
// O limite de dois e o código são cobrados pelas regras do banco; aqui a gente só obedece e explica.
const CDN = async () => {
  const [a, b, c] = await Promise.all([import('../lib/firebase-app.js'), import('../lib/firebase-auth.js'), import('../lib/firebase-database.js')]);
  return { ...a, ...b, ...c };
};
export const OUTRO = { davi: 'heloisa', heloisa: 'davi' };
export const limpaCodigo = t => String(t || '').normalize('NFD').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 40);
const BATIDA = 10, SUMIU = 35, TENTA = 15; // segundos

// situação: 'ligando' | 'sozinho' | 'junto' | 'cheio' | 'codigo' | 'sem-rede' | 'trocou' | 'erro'
export function criaRede({ conf, quem, codigo, aoMudar = () => {}, aoEstado = () => {}, aoMundo = () => {}, aoSinal = () => {}, publica = () => null, sdk = CDN, ajusta = null }) {
  const outro = OUTRO[quem], sessao = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  let F, db, uid, sit = '', tenho = false, parou = false, fora = [], relogios = [], desvio = 0, visto = 0, sesOutro = '', publicou = false, pendentes = {}, ligado = false, vez = 0, desl; const lidos = new Set();
  const muda = s => { if (s === sit) return; const de = sit; sit = s; aoMudar(s, de); };
  const ref = p => F.ref(db, `salas/${codigo}${p ? '/' + p : ''}`);
  const agora = () => Date.now() + desvio;
  const negado = e => /permission/i.test((e?.code || '') + ' ' + (e?.message || ''));
  const solta = () => { fora.forEach(f => { try { f(); } catch {} }); fora = []; relogios.forEach(clearTimeout); relogios = []; };
  const daquiA = (s, f) => { const r = setTimeout(f, s * 1000); r.unref?.(); relogios.push(r); };

  async function liga() {
    muda('ligando');
    try {
      F = await sdk(); if (parou) return;
      const app = F.initializeApp(conf, 'dupla-' + sessao);
      const guarda = [F.indexedDBLocalPersistence, F.browserLocalPersistence, F.inMemoryPersistence].filter(Boolean);
      const auth = F.initializeAuth(app, { persistence: ajusta ? F.inMemoryPersistence : guarda }); db = F.getDatabase(app); ajusta?.(F, auth, db);
      await auth.authStateReady?.(); uid = auth.currentUser?.uid;
      while (!uid && !parou) { try { uid = (await F.signInAnonymously(auth)).user.uid; } catch (e) { if (/network|timeout|internal/i.test(e?.code || '')) { muda('sem-rede'); await new Promise(r => setTimeout(r, TENTA * 1000)); } else throw e; } }
      if (parou) return;
      F.onValue(F.ref(db, '.info/serverTimeOffset'), s => { desvio = s.val() || 0; });
      desl = F.onValue(F.ref(db, '.info/connected'), s => { ligado = !!s.val(); if (parou) return; solta(); tenho = false; if (ligado) senta(); else { const n = ++vez; const r = setTimeout(() => { if (n === vez && !ligado && !parou) muda('sem-rede'); }, sit === 'ligando' ? 6000 : 1500); r.unref?.(); } });
    } catch (e) { console.error(e); muda('erro'); }
  }

  // pega o lugar: se já tem gente nele, o banco nega
  async function senta() {
    const n = ++vez, vale = () => n === vez && !parou && ligado;
    try { await F.get(ref('lugar')); } catch (e) { if (!vale()) return; muda(negado(e) ? 'codigo' : 'sem-rede'); daquiA(TENTA * 2, () => vale() && senta()); return; }
    if (!vale()) return;
    try { await F.set(ref('lugar/' + quem), ficha()); } catch (e) { if (!vale()) return; muda(negado(e) ? 'cheio' : 'sem-rede'); daquiA(TENTA, () => vale() && senta()); return; }
    if (!vale()) return;
    try {
      await F.onDisconnect(ref()).update({ ['lugar/' + quem]: null, ['estado/' + quem]: null, ['sinal/' + quem]: null });
      await F.set(ref('sinal/' + quem), null); if (!vale()) return;
      tenho = true; visto = 0; sesOutro = '';
      const p = publicou ? null : publica((await F.get(ref('mundo'))).val() || {}); publicou = true; const q = { ...p, ...pendentes }; if (Object.keys(q).length) { await F.update(ref('mundo'), q); pendentes = {}; } // soma ao que já existe, sem apagar o que a outra criança fez
      if (!vale()) return;
    } catch (e) { if (!vale()) return; tenho = false; daquiA(3, () => vale() && senta()); return; }
    const perdi = () => { if (vale()) { solta(); tenho = false; daquiA(1, () => vale() && senta()); } };
    fora.push(F.onValue(ref('lugar/' + quem), s => { const v = s.val(); if (!vale() || !tenho) return; if (!v) { perdi(); return; } if (v.uid !== uid) { perdi(); return; } if (v.sessao !== sessao) { solta(); tenho = false; vez++; muda('trocou'); } }, perdi));
    fora.push(F.onValue(ref('lugar/' + outro), s => { const v = s.val(); visto = v?.visto || 0; if (v?.sessao && v.sessao !== sesOutro) { sesOutro = v.sessao; } confere(); }, perdi));
    fora.push(F.onValue(ref('estado/' + outro), s => { const v = s.val(); if (typeof v !== 'string') return; try { aoEstado(JSON.parse(v)); } catch {} }, perdi));
    fora.push(F.onValue(ref('mundo'), s => aoMundo(s.val() || {}), perdi));
    fora.push(F.onChildAdded(ref('sinal/' + outro), s => { if (lidos.has(s.key)) return; lidos.add(s.key); try { const m = JSON.parse(s.val()); if (m.para === sessao) aoSinal(m); } catch {} }, () => {}));
    const bate = () => { if (!vale() || !tenho) return; F.set(ref('lugar/' + quem), ficha()).catch(() => {}); daquiA(BATIDA, bate); }; daquiA(BATIDA, bate);
    const olha = () => { if (!vale() || !tenho) return; confere(); daquiA(4, olha); }; daquiA(4, olha);
  }
  const ficha = () => ({ uid, sessao, visto: F.serverTimestamp() });
  const confere = () => { if (tenho) muda(visto && agora() - visto < SUMIU * 1000 ? 'junto' : 'sozinho'); };
  const quieto = p => { p?.catch?.(() => {}); };
  function mundo(cam, v) { if (tenho) quieto(F.set(ref('mundo/' + cam), v)); else pendentes[cam] = v; }

  return {
    liga, mundo, agora, quem, outro, get situacao() { return sit; }, get sessao() { return sessao; }, get sessaoOutro() { return sesOutro; },
    envia(o) { if (tenho) quieto(F.set(ref('estado/' + quem), JSON.stringify(o))); },
    sinal(o) { if (tenho && sesOutro) quieto(F.push(ref('sinal/' + quem), JSON.stringify({ ...o, de: sessao, para: sesOutro }))); },
    async desliga() { parou = true; vez++; solta(); desl?.(); if (tenho) { tenho = false; try { await F.update(ref(), { ['estado/' + quem]: null, ['sinal/' + quem]: null, ['lugar/' + quem]: null }); } catch {} } try { F?.goOffline(db); } catch {} muda('sem-rede'); }
  };
}
