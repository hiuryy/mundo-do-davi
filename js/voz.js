// Conversa por voz só entre os dois, direto de um aparelho para o outro (WebRTC). O banco só leva o "aperto de mão".
// O microfone começa desligado e só liga quando a criança toca no botão. Nada é gravado.
const GELO = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }], ESPERA = 15, VEZES = 2;

// estado do microfone: 'desligada' | 'pedindo' | 'ligada' | 'negada' | 'falhou'
export function criaVoz({ quem, sinal, toca, aoMudar = () => { }, PC = globalThis.RTCPeerConnection, microfone = () => navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false }) }) {
  if (!PC) return null; const chama = quem === 'davi'; // só um lado propõe a conversa, assim os pedidos nunca se cruzam
  let pc = null, meu = null, canal = null, g = 0, gelo = [], prazo = 0, tentou = 0, junto = false, estado = 'desligada', vez = 0;
  const muda = e => { if (e !== estado) { estado = e; aoMudar(e); } };
  const fechaPC = () => { clearTimeout(prazo); if (pc) { pc.onicecandidate = pc.ontrack = pc.onconnectionstatechange = null; try { pc.close(); } catch { } } pc = canal = null; gelo = []; toca(null); };
  const paraMic = () => { meu?.stop(); meu = null; canal?.sender.replaceTrack(null).catch(() => { }); };
  const vivo = () => pc && ['new', 'connecting', 'connected'].includes(pc.connectionState);
  function novo(n) {
    fechaPC(); g = n; const p = pc = new PC({ iceServers: GELO });
    p.onicecandidate = e => { if (e.candidate) sinal({ t: 'gelo', g, c: e.candidate.toJSON?.() || e.candidate }); };
    p.ontrack = e => toca(e.streams?.[0] || e.track);
    p.onconnectionstatechange = () => { if (p !== pc) return; if (p.connectionState === 'connected') { clearTimeout(prazo); tentou = 0; if (estado === 'falhou') muda(meu ? 'ligada' : 'desligada'); } else if (p.connectionState === 'failed') denovo(); };
    prazo = setTimeout(() => { if (p === pc && p.connectionState !== 'connected') denovo(); }, ESPERA * 1000); prazo.unref?.(); return p;
  }
  function denovo() { if (++tentou >= VEZES || !junto) { const tinha = !!meu; paraMic(); fechaPC(); if (tinha) muda('falhou'); return; } abre(); }
  async function abre() { // Davi propõe; a Heloísa pede para ele propor
    if (!junto) return; if (!chama) { fechaPC(); sinal({ t: 'abre' }); prazo = setTimeout(() => { if (!pc) denovo(); }, ESPERA * 1000); prazo.unref?.(); return; }
    const p = novo(g + 1);
    try { canal = p.addTransceiver('audio', { direction: 'sendrecv' }); if (meu) await canal.sender.replaceTrack(meu); const o = await p.createOffer(); if (p !== pc) return; await p.setLocalDescription(o); sinal({ t: 'oferta', g, d: o.sdp }); } catch (e) { console.warn(e); if (p === pc) denovo(); }
  }
  const poeGelo = async () => { const q = gelo; gelo = []; for (const c of q) try { await pc?.addIceCandidate(c); } catch { } };
  async function recebe(m) {
    if (!junto) return;
    try {
      if (m.t === 'abre' && chama) { tentou = 0; abre(); }
      else if (m.t === 'oferta' && !chama && m.g > 0) {
        const espera = gelo.filter(c => c.g === m.g).map(c => c.c), p = novo(m.g); await p.setRemoteDescription({ type: 'offer', sdp: m.d }); if (p !== pc) return;
        canal = p.getTransceivers()[0]; canal.direction = 'sendrecv'; if (meu) await canal.sender.replaceTrack(meu);
        const r = await p.createAnswer(); if (p !== pc) return; await p.setLocalDescription(r); sinal({ t: 'resposta', g, d: r.sdp }); gelo.push(...espera); await poeGelo();
      } else if (m.t === 'resposta' && chama && m.g === g && pc?.signalingState === 'have-local-offer') { await pc.setRemoteDescription({ type: 'answer', sdp: m.d }); await poeGelo(); }
      else if (m.t === 'gelo' && m.c) { if (m.g === g && pc) { if (pc.remoteDescription) await pc.addIceCandidate(m.c); else gelo.push(m.c); } else if (!chama && m.g !== g) gelo.push({ g: m.g, c: m.c }); }
    } catch (e) { console.warn(e); }
  }
  return {
    get estado() { return estado; }, get ligou() { return pc?.connectionState === 'connected'; }, recebe,
    muda(j) { if (j === junto) return; junto = j; g = chama ? g : 0; if (!j) { vez++; paraMic(); fechaPC(); tentou = 0; muda('desligada'); } },
    cala() { vez++; paraMic(); if (estado !== 'desligada') muda('desligada'); },
    async alterna() {
      if (estado === 'ligada' || estado === 'pedindo') { this.cala(); return; } if (!junto) return;
      const n = ++vez; muda('pedindo'); let t; try { t = (await microfone()).getAudioTracks()[0]; } catch (e) { if (n === vez) muda('negada'); return; }
      if (n !== vez || !junto) { t.stop(); return; } meu = t; t.onended = () => { if (meu === t) { paraMic(); muda('desligada'); } }; muda('ligada'); tentou = 0;
      if (vivo()) { try { await canal?.sender.replaceTrack(t); } catch { abre(); } } else abre();
    }
  };
}
