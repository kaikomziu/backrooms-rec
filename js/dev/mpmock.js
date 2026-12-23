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
  console.log('[mpmock] Appwrite の代わりにタブ間の受け渡しを使います');
})();
