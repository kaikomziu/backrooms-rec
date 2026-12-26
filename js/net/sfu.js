// ---------- 公開ワールド：SFU サーバー経由の通信 ----------
// ・全員が LiveKit Cloud（SFU サーバー）とだけつながる。人数が増えても、自分から送るのは 1 人分ですむ（相手に IP アドレスも見えない）
// ・位置は「届かなくてもよい・速い」、ほかは「必ず届く・順番どおり」で送る。声は、聞く相手の分だけ受け取る
// ・入るための券は、鍵を持つ Appwrite Function（functions/brrec-sfu）が作る。call('join', 中身) がその窓口
// ・使い方は MpMesh と同じ：broadcast / sendTo / refreshAudio / drop / closeAll。つなぐ相手は sync で渡す
const SFU_LIB = 'https://cdn.jsdelivr.net/npm/livekit-client@2.26.3/dist/livekit-client.esm.mjs';
let MpSfu = class {
  constructor({ myId, room, call, getAudio, on, lib }) {
    Object.assign(this, { myId, name: room, call, getAudio, on, lib: lib || (() => import(SFU_LIB)), peers: new Map(), ids: new Map(), room: null, sid: '', mic: null, dead: false });
    this.enc = new TextEncoder(); this.dec = new TextDecoder();
  }
  // つなぐ。自分の名札（ほかの人が、だれから届いたかを見分けるのに使う）を返す
  async start() {
    const [K, r] = await Promise.all([this.lib(), this.call('join', { room: this.name, peer: this.myId })]);
    if (this.dead) throw new Error('closed');
    this.K = K; const room = this.room = new K.Room(), E = K.RoomEvent, who = p => p && this.ids.get(p.identity);
    room.on(E.DataReceived, (data, p) => {
      const id = who(p); if (!id || data.length > 15000) return; let m; try { m = JSON.parse(this.dec.decode(data)); } catch (e) { return; }
      this.on.message(id, m);
    });
    room.on(E.ParticipantConnected, p => { const id = who(p); if (id) this._open(id); });
    room.on(E.ParticipantDisconnected, p => { const id = who(p); if (id) this.drop(id); });
    room.on(E.TrackSubscribed, (t, pub, p) => { const id = who(p); if (id && t.kind === 'audio') this.on.stream(id, new MediaStream([t.mediaStreamTrack])); });
    room.on(E.TrackUnsubscribed, (t, pub, p) => { const id = who(p); if (id) this.on.silent(id); });
    room.on(E.Disconnected, () => { if (!this.dead) this.on.lost(); });              // 短い途切れは LiveKit が自分でつなぎ直す。これは、あきらめたとき
    try { await room.connect(r.url, r.token, { autoSubscribe: false }); }
    catch (e) { console.warn('[sfu]', e); throw new Error('SFU サーバーにつながりませんでした。回線の都合か、今月の無料枠を使い切ったのかもしれません'); }
    if (this.dead) { room.disconnect(false); throw new Error('closed'); }
    return this.sid = r.id;
  }
  has(sid) { return !!this.room && this.room.remoteParticipants.has(sid); }   // いま SFU につながっているか
  _open(id) { const p = this.peers.get(id); if (!p || p.open) return; p.open = true; this.on.open(id); }
  // いる人の一覧 [{ id, sid }] に合わせる。ここにいない人から届いたものは、使わない
  async sync(list) {
    for (const { id, sid } of list) {
      if (id === this.myId || !sid || !sid.startsWith(id + '.')) continue; const old = this.peers.get(id);
      if (old && old.sid === sid) continue; if (old) this.drop(id, true);
      this.peers.set(id, { sid, open: false }); this.ids.set(sid, id);
      if (this.room && this.room.remoteParticipants.has(sid)) this._open(id);
    }
  }
  _send(obj, to) {
    if (this.dead || !this.room || this.room.state !== 'connected') return;
    this.room.localParticipant.publishData(this.enc.encode(JSON.stringify(obj)), { reliable: obj.t !== 'p', destinationIdentities: to }).catch(() => {});
  }
  broadcast(obj) { if (this.room && this.room.remoteParticipants.size) this._send(obj); }
  sendTo(id, obj) { const p = this.peers.get(id); if (p) this._send(obj, [p.sid]); }
  // マイク：はじめて ON にしたときに声の道を作る。そのあとの ON / OFF は、音声の側（enabled）で切り替わる
  refreshAudio() {
    const tr = this.getAudio(); if (!tr || this.mic || this.dead || !this.room) return; this.mic = tr;
    this.room.localParticipant.publishTrack(tr, { source: this.K.Track.Source.Microphone, name: 'mic', stopMicTrackOnMute: false })
      .catch(e => { this.mic = null; if (!this.dead) { console.warn('[sfu] mic', e); this.on.micFail(); } });
  }
  // 声を聞く相手を ids（Set）に合わせる。近くにいない人の声は、受け取らない（通信量のため）
  hear(ids) {
    if (!this.room) return;
    for (const [id, p] of this.peers) {
      const q = this.room.remoteParticipants.get(p.sid); if (!q) continue;
      for (const pub of q.audioTrackPublications.values()) if (pub.isDesired !== ids.has(id)) pub.setSubscribed(ids.has(id));
    }
  }
  drop(id, silent) {
    const p = this.peers.get(id); if (!p) return; this.peers.delete(id); this.ids.delete(p.sid);
    if (!silent) this.on.close(id);
  }
  closeAll() { this.dead = true; this.peers.clear(); this.ids.clear(); if (this.room) this.room.disconnect(false).catch(() => {}); }
};
