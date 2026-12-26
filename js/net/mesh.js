// ---------- マルチプレイ：WebRTC メッシュ（全員が互いに直接つながる。最大 4 人） ----------
// ・合図は Appwrite の mp_signals 経由（ICE はまとめて送る）
// ・発信するのは ID が小さい側だけ（同時に掛け合って衝突しないように）
// ・音声の送信枠は最初に作っておき、マイクのオンオフは replaceTrack で切り替える
class MpMesh {
  constructor({ myId, send, getAudio, on }) {
    this.myId = myId; this.send = send; this.getAudio = getAudio; this.on = on;
    this.peers = new Map();   // id -> { pc, dc, audioTx }
  }
  has(id) { return this.peers.has(id); }
  async meet(id) {
    if (id === this.myId || this.myId > id) return;
    const p = this.peers.get(id);
    if (p && (p.dc && p.dc.readyState === 'open' || performance.now() - p.born < 14000)) return;
    if (p) this.drop(id, true);                              // 呼びかけか返事が届かなかった：かけ直す
    try { await this._call(id); } catch (e) { console.warn('[mp] call', e); }
  }
  _create(id) {
    const pc = new RTCPeerConnection({ iceServers: MP_CONF.ice });
    const peer = { pc, dc: null, audioTx: null, born: performance.now() };
    this.peers.set(id, peer);
    pc.ontrack = e => this.on.stream && this.on.stream(id, e.streams[0] || new MediaStream([e.track]));
    pc.ondatachannel = e => this._bind(id, e.channel);
    pc.onconnectionstatechange = () => {
      if ((pc.connectionState === 'failed' || pc.connectionState === 'closed') && this.peers.get(id) === peer) this.drop(id);
    };
    return peer;
  }
  _bind(id, dc) {
    const peer = this.peers.get(id);
    if (!peer) return;
    peer.dc = dc;
    dc.onopen = () => this.on.open && this.on.open(id);
    dc.onmessage = e => { try { this.on.message && this.on.message(id, JSON.parse(e.data)); } catch (err) { /* 壊れたものは捨てる */ } };
    dc.onclose = () => { if (this.peers.get(id) === peer) this.drop(id); };
  }
  async _waitIce(pc) {
    if (pc.iceGatheringState === 'complete') return;
    await new Promise(res => {
      const t = setTimeout(done, 2500);
      function check() { if (pc.iceGatheringState === 'complete') done(); }
      function done() { clearTimeout(t); pc.removeEventListener('icegatheringstatechange', check); res(); }
      pc.addEventListener('icegatheringstatechange', check);
    });
  }
  async _call(id) {
    const peer = this._create(id), pc = peer.pc;
    peer.audioTx = pc.addTransceiver('audio', { direction: 'sendrecv' });
    peer.audioTx.sender.replaceTrack(this.getAudio() || null);
    this._bind(id, pc.createDataChannel('game'));
    await pc.setLocalDescription(await pc.createOffer());
    await this._waitIce(pc);
    await this.send(id, { type: 'offer', sdp: pc.localDescription.sdp });
  }
  async handle(from, p) {
    if (p.type === 'offer') {
      if (this.peers.has(from)) this.drop(from, true);
      const peer = this._create(from), pc = peer.pc;
      await pc.setRemoteDescription({ type: 'offer', sdp: p.sdp });
      peer.audioTx = pc.getTransceivers().find(t => t.receiver.track.kind === 'audio');
      if (peer.audioTx) { peer.audioTx.direction = 'sendrecv'; peer.audioTx.sender.replaceTrack(this.getAudio() || null); }
      await pc.setLocalDescription(await pc.createAnswer());
      await this._waitIce(pc);
      await this.send(from, { type: 'answer', sdp: pc.localDescription.sdp });
    } else if (p.type === 'answer') {
      const peer = this.peers.get(from);
      if (peer && peer.pc.signalingState === 'have-local-offer') await peer.pc.setRemoteDescription({ type: 'answer', sdp: p.sdp });
    }
  }
  refreshAudio() { for (const p of this.peers.values()) if (p.audioTx) p.audioTx.sender.replaceTrack(this.getAudio() || null); }
  broadcast(obj) {
    const s = JSON.stringify(obj);
    for (const { dc } of this.peers.values()) if (dc && dc.readyState === 'open') dc.send(s);
  }
  sendTo(id, obj) {
    const p = this.peers.get(id);
    if (p && p.dc && p.dc.readyState === 'open') p.dc.send(JSON.stringify(obj));
  }
  drop(id, silent) {
    const p = this.peers.get(id);
    if (!p) return;
    this.peers.delete(id);
    try { p.dc && p.dc.close(); } catch (e) { /* 無視 */ }
    try { p.pc.close(); } catch (e) { /* 無視 */ }
    if (!silent && this.on.close) this.on.close(id);
  }
  closeAll() { for (const id of [...this.peers.keys()]) this.drop(id, true); }
}
