// ---------- マルチプレイ：Appwrite（部屋一覧・在室・合図の受け渡し） ----------
// 映像と音・位置などのやりとりは WebRTC（net/mesh.js）。Appwrite はつながるまでの受け渡しだけに使う
// プロジェクト ID は公開してよい値（匿名ログインで使う）
const MP_CONF = {
  endpoint: 'https://sgp.cloud.appwrite.io/v1',
  projectId: '6b01a1c500206040e819',
  db: 'mokumoku',     // 無料プランはデータベースが 1 つまでなので、もくもく自習室と同じ DB に brrec_ の表を置く
  tables: { rooms: 'brrec_rooms', members: 'brrec_members', signals: 'brrec_signals' },
  maxMembers: 4,
  presenceTtl: 20,     // この秒数以内に生存確認があれば「いる」（2 回続けて途切れたら、いないとみなす）
  heartbeat: 8,
  ice: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }],
};

const mpBackend = (() => {
  let sdk = null, client, account, db, realtime;
  const T = MP_CONF.tables, DB = MP_CONF.db;
  const isoAgo = sec => new Date(Date.now() - sec * 1000).toISOString();
  const now = () => new Date().toISOString();
  // 「いる」の判定は、サーバーが付けた更新時刻（$updatedAt）で行う。書いた人の端末の時計がずれていても、閉じた人が残り続けない
  let skew = 0;                                              // サーバーの時計 − この端末の時計（ミリ秒）
  const clock = row => { if (row && row.$updatedAt) skew = Date.parse(row.$updatedAt) - Date.now(); return row; };
  const alive = () => Q().greaterThan('$updatedAt', new Date(Date.now() + skew - MP_CONF.presenceTtl * 1000).toISOString());

  // SDK は使うときに読み込む（一人で遊ぶときは通信しない）
  async function init() {
    if (sdk) return;
    sdk = await import('https://cdn.jsdelivr.net/npm/appwrite@29.2.0/+esm');
    client = new sdk.Client().setEndpoint(MP_CONF.endpoint).setProject(MP_CONF.projectId);
    account = new sdk.Account(client);
    db = new sdk.TablesDB(client);
    realtime = new sdk.Realtime(client);
    try { await account.get(); } catch (e) { await account.createAnonymousSession(); }
  }
  const Q = () => sdk.Query;

  // 部屋の ID（6 文字。読み間違えやすい文字は使わない）
  function newCode() {
    const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = '';
    for (let i = 0; i < 6; i++) s += c[(Math.random() * c.length) | 0];
    return s;
  }

  async function listPublicRooms() {
    const [rooms, members] = await Promise.all([
      db.listRows({ databaseId: DB, tableId: T.rooms, queries: [Q().equal('isPublic', true), Q().orderDesc('activeAt'), Q().limit(50)] }),
      db.listRows({ databaseId: DB, tableId: T.members, queries: [alive(), Q().limit(400)] }),
    ]);
    const by = {};
    for (const m of members.rows) (by[m.roomId] ||= []).push(m);
    // 誰もいない部屋は一覧に出さない
    return rooms.rows.map(r => ({ ...r, members: by[r.$id] || [] })).filter(r => r.members.length);
  }
  async function getRoom(id) { return db.getRow({ databaseId: DB, tableId: T.rooms, rowId: id }); }
  async function createRoom({ id, name, isPublic, hostId, level }) {
    for (let k = 0; k < 5; k++) {
      try {
        return await db.createRow({ databaseId: DB, tableId: T.rooms, rowId: id || newCode(),
          data: { name, isPublic, hostId, level, maxMembers: MP_CONF.maxMembers, activeAt: now() } });
      } catch (e) { if (e.code !== 409 || id) throw e; }   // ID がかぶったら作り直す
    }
    throw new Error('部屋を作れませんでした');
  }
  async function updateRoom(id, data) {
    try { await db.updateRow({ databaseId: DB, tableId: T.rooms, rowId: id, data: { ...data, activeAt: now() } }); } catch (e) { /* 無視 */ }
  }

  async function listMembers(roomId) {
    const r = await db.listRows({ databaseId: DB, tableId: T.members,
      queries: [Q().equal('roomId', roomId), alive(), Q().limit(20)] });
    return r.rows;
  }
  async function upsertMember(peerId, data) {
    return clock(await db.upsertRow({ databaseId: DB, tableId: T.members, rowId: peerId, data: { ...data, peerId, seenAt: now() } }));
  }
  async function removeMember(peerId) {
    try { await db.deleteRow({ databaseId: DB, tableId: T.members, rowId: peerId }); } catch (e) { /* 無視 */ }
  }

  // ページを閉じるとき用。ふつうの通信はページと一緒に打ち切られるので、閉じたあとも送り終えてくれる keepalive で消す
  function removeMemberNow(peerId) {
    try {
      const h = { 'X-Appwrite-Project': MP_CONF.projectId }, c = localStorage.getItem('cookieFallback'); if (c) h['X-Fallback-Cookies'] = c;   // Cookie が使えないブラウザ用（SDK と同じ）
      fetch(`${MP_CONF.endpoint}/tablesdb/${DB}/tables/${T.members}/rows/${peerId}`, { method: 'DELETE', keepalive: true, credentials: 'include', headers: h }).catch(() => {});
    } catch (e) { /* 無視 */ }
  }

  async function sendSignal(roomId, from, to, payload) {
    return db.createRow({ databaseId: DB, tableId: T.signals, rowId: sdk.ID.unique(), data: { roomId, from, to, data: JSON.stringify(payload) } });
  }
  async function deleteSignal(id) { try { await db.deleteRow({ databaseId: DB, tableId: T.signals, rowId: id }); } catch (e) { /* 無視 */ } }
  function onSignals(peerId, handler) {
    return realtime.subscribe(`tablesdb.${DB}.tables.${T.signals}.rows`, ev => {
      if (!ev.events.some(e => e.endsWith('.create'))) return;
      const row = ev.payload;
      if (row.to !== peerId) return;
      let payload; try { payload = JSON.parse(row.data); } catch (e) { return; }
      handler({ id: row.$id, from: row.from, payload });
    });
  }
  function onMembers(handler) {
    return realtime.subscribe(`tablesdb.${DB}.tables.${T.members}.rows`, ev => {
      const kind = (ev.events.find(e => /\.(create|update|delete|upsert)$/.test(e)) || '').split('.').pop();
      handler(kind, ev.payload);
    });
  }
  function onRooms(handler) { return realtime.subscribe(`tablesdb.${DB}.tables.${T.rooms}.rows`, ev => handler(ev.payload)); }

  // 古い行を少しずつ掃除（だれかが開いたついでに）
  async function sweep() {
    const del = async (tableId, queries) => {
      try {
        const r = await db.listRows({ databaseId: DB, tableId, queries: [...queries, Q().limit(25)] });
        await Promise.all(r.rows.map(x => db.deleteRow({ databaseId: DB, tableId, rowId: x.$id }).catch(() => {})));
      } catch (e) { /* 無視 */ }
    };
    await Promise.all([
      del(T.members, [Q().lessThan('$updatedAt', isoAgo(300))]),
      del(T.signals, [Q().lessThan('$createdAt', isoAgo(120))]),
      del(T.rooms, [Q().lessThan('activeAt', isoAgo(60 * 60 * 24))]),
    ]);
  }

  return { init, listPublicRooms, getRoom, createRoom, updateRoom, listMembers, upsertMember, removeMember, removeMemberNow,
    sendSignal, deleteSignal, onSignals, onMembers, onRooms, sweep };
})();
