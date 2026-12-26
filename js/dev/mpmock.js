// ---------- 開発用：Appwrite の代わり（同じブラウザのタブ同士で合図を受け渡す） ----------
// localhost で URL に ?mpmock を付けたときだけ読み込まれる。WebRTC 自体は本物を使う
(() => {
  const bc = new BroadcastChannel('brrec-mpmock');
  const load = k => JSON.parse(localStorage.getItem('mock-' + k) || '{}');
  const save = (k, v) => localStorage.setItem('mock-' + k, JSON.stringify(v));
  const ttl = () => Date.now() - MP_CONF.presenceTtl * 1000;
  const sigH = [], memH = [];
  bc.onmessage = e => {
    const m = e.data;
    if (m.kind === 'sig') sigH.forEach(h => h(m));
    if (m.kind === 'mem') memH.forEach(h => h('upsert', m.row));
  };
  Object.assign(mpBackend, {
    async init() {},
    async listPublicRooms() {
      const rooms = load('rooms'), mem = Object.values(load('members')).filter(m => m.seen > ttl());
      return Object.values(rooms).filter(r => r.isPublic).map(r => ({ ...r, members: mem.filter(m => m.roomId === r.$id) })).filter(r => r.members.length);
    },
    async getRoom(id) { const r = load('rooms')[id]; if (!r) throw new Error('none'); return r; },
    async createRoom({ id: want, ...d }) {
      const rooms = load('rooms'), id = want || Math.random().toString(36).slice(2, 8).toUpperCase();
      rooms[id] = { $id: id, ...d, maxMembers: MP_CONF.maxMembers }; save('rooms', rooms); return rooms[id];
    },
    async updateRoom(id, d) { const rooms = load('rooms'); if (rooms[id]) { Object.assign(rooms[id], d); save('rooms', rooms); } },
    async listMembers(roomId) { return Object.values(load('members')).filter(m => m.roomId === roomId && m.seen > ttl()); },
    async upsertMember(peerId, d) {
      const mem = load('members'); mem[peerId] = { ...d, peerId, seen: Date.now() }; save('members', mem);
      bc.postMessage({ kind: 'mem', row: mem[peerId] });
    },
    async removeMember(peerId) { const mem = load('members'); delete mem[peerId]; save('members', mem); },
    removeMemberNow(peerId) { this.removeMember(peerId); },
    async sendSignal(roomId, from, to, payload) { bc.postMessage({ kind: 'sig', id: Math.random(), from, to, payload }); },
    async deleteSignal() {},
    onSignals(peerId, h) { const f = m => m.to === peerId && h(m); sigH.push(f); return () => sigH.splice(sigH.indexOf(f), 1); },
    onMembers(h) { memH.push(h); return () => memH.splice(memH.indexOf(h), 1); },
    onRooms() { return () => {}; },
    async sweep() {},
  });
  // 公開ワールド：在室の表と、SFU の代わり（タブの間でそのまま届ける）
  Object.assign(mpBackend, {
    async openList(p) { return Object.values(load('open')).filter(r => p.endsWith('-') ? r.room.startsWith(p) : r.room === p).filter(r => r.at > Date.now() - OW.ttl * 1000); },
    async openUpsert(id, d) { const o = load('open'); o[id] = { ...d, $id: id, at: Date.now() }; save('open', o); bc.postMessage({ kind: 'open', ev: 'update', row: o[id] }); },
    async openLeave(id) { const o = load('open'), row = o[id]; delete o[id]; save('open', o); if (row) bc.postMessage({ kind: 'open', ev: 'delete', row }); },
    onOpen(h) { openH.push(h); return () => openH.splice(openH.indexOf(h), 1); },
  });
  const openH = [], sfus = new Set(), base = bc.onmessage, rm = mpBackend.removeMemberNow;
  mpBackend.removeMemberNow = (id, t) => t ? mpBackend.openLeave(id) : rm.call(mpBackend, id);
  bc.onmessage = e => { base(e); const m = e.data; if (m.kind === 'open') openH.forEach(h => h(m.ev, m.row)); if (m.kind === 'sfu') sfus.forEach(s => { const p = s.peers.get(m.from); if (p && p.sid === m.sid) s.on.message(m.from, m.data); }); };
  MpSfu = class {
    constructor(o) { Object.assign(this, o, { peers: new Map(), sid: '' }); }
    async start() { await new Promise(r => setTimeout(r, 200)); sfus.add(this); return this.sid = 's' + Math.random().toString(36).slice(2); }
    async sync(l) { for (const { id, sid } of l) if (id !== this.myId && (this.peers.get(id) || {}).sid !== sid) { this.peers.set(id, { sid }); setTimeout(() => this.on.open(id), 50); } }
    broadcast(data) { if (sfus.has(this)) bc.postMessage({ kind: 'sfu', from: this.myId, sid: this.sid, data: JSON.parse(JSON.stringify(data)) }); }
    sendTo(id, o) { this.broadcast({ ...o, to: id }); }
    has() { return false; }
    refreshAudio() {} hear(s) { this.heard = s; }
    drop(id, q) { if (this.peers.delete(id) && !q) this.on.close(id); }
    closeAll() { sfus.delete(this); this.peers.clear(); }
  };
  console.log('[mpmock] Appwrite の代わりにタブ間の受け渡しを使います');
})();
