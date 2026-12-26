// ---------- 公開ワールド（だれでも入れる、ばらばらに動ける世界） ----------
// ・部屋を作る 4 人用（multiplayer.js）とは別の遊び方。だれかが移っても、ほかの人は動かない。見えるのは、いま同じ階層にいる人
// ・地形は「日付・ワールドの番号・階層」から決まるので、別々に歩いて来ても同じ場所で会える。毎日 4 時に、地形が新しくなる
// ・部屋の主はいない。通路の組み替えなどは、その階層にいる中で ID がいちばん小さい人が受け持つ（MP.isHost）
// ・知らない人から届くものは、owMessage で形を確かめてから使う
const OW = { max: 20, worlds: 5, idle: 600, beat: 30, ttl: 75, gone: new Map(), tick: 0, listT: 0, mute: new Set(), meet: null, askT: 0, asks: 0, pick: '', keep: null, retry: 0 };
// 一人ずつ別の空間になる階層。行っても会えない
const OW_ALONE = new Set(['level421', 'level06n', 'level521', 'frontrooms', 'level901n', 'level110', 'level18', 'levelrun']);
const owDay = () => Math.floor((Date.now() + mpBackend.skew() + 5 * 36e5) / 864e5);   // 日本時間の 4 時に変わる
const owHash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; };
// 階層の種。入る関数の中（MP.seedKey がある間）だけ働く
const owSeed = key => { const h = owHash(MP.roomId + '/' + key) % 1e9; return key === 'level13' ? (1 + h % 2e6) * 1000 + 1 : h; };   // Level 13 の下 3 桁は階数
const owHere = p => p.seen && p.key === MP.cur.key && p.seed === MP.cur.seed;
const owLabel = k => typeof k === 'string' && Object.hasOwn(MP_LABEL, k) ? MP_LABEL[k] : '';   // __proto__ などを、階層の名前として受け取らない
const owWhere = p => p.seen && owLabel(p.key) || '……';

async function owEnter(name) {
  await mpBackend.init();
  const day = owDay(), rows = await mpBackend.openList(`W${day}-`), n = {};
  for (const r of rows) n[r.room] = (n[r.room] || 0) + 1;
  // いちばん人のいる、空きのあるワールドへ。どこも空いていなければ次の番号
  const ids = Array.from({ length: OW.worlds }, (_, i) => `W${day}-${i + 1}`).filter(id => (n[id] || 0) < OW.max).sort((a, b) => (n[b] || 0) - (n[a] || 0) || a.localeCompare(b));
  if (!ids.length) throw new Error('いまは満員です。少し待ってから、もう一度ためしてください');
  Object.assign(MP, { active: true, open: true, started: false, roomId: ids[0], roomName: '公開ワールド', isPublic: true, isHost: false, hostId: '', myId: mpNewId(), name, cellLog: {}, l2: null, back: null, cur: { key: '', seed: 0, at: 0 } });
  Object.assign(OW, { tick: 0, listT: 300, meet: null, asks: 0, retry: 0, mute: new Set(), gone: new Map() });
  const me = MP.myId, mine = () => MP.active && MP.open && MP.myId === me;
  await owConnect(); if (!mine()) return;
  MP.unsub.push(mpBackend.onOpen((kind, r) => {
    if (!mine() || r.room !== MP.roomId || r.$id === me) return;
    if (kind === 'delete') { if (MP.mesh.peers.has(r.$id)) MP.mesh.drop(r.$id); } else owRows([r]);
  }));
  await Promise.all(MP.unsub.map(u => u.ready)); if (!mine()) return;
  await owBeat(); if (!mine()) return mpBackend.openLeave(me);
  owRows(await mpBackend.openList(MP.roomId)); if (!mine()) return;
  MP.hb = setInterval(() => mine() && owBeat().catch(() => {}), OW.beat * 1000);
  OW.still = ''; OW.stillAt = performance.now();
  OW.keep = setInterval(() => {
    if (mine() && MP.started && owIdle()) return; if (mine() && MP.started && performance.now() - (MP.sentAt || 0) > 2500) owSendPos(); }, 3000);   // 画面を隠しているあいだも、いることを知らせる
  MP.unsub.push(() => clearInterval(OW.keep));
  hub = null; level4 = null;                                   // 一人で遊んだときの地形を使い回さない
  MP.started = true; mpInfo(); mpCloseLobby(); startGame();
  setTimeout(() => mine() && owLine(`公開ワールド ${owNo()} に入った。いまは自分を入れて ${mpCount()} 人。移動は、ひとりずつ自由。`), 3000);
}
const owNo = () => MP.roomId.split('-')[1];
async function owConnect() {
  const old = MP.mesh, me = MP.myId, s = new MpSfu({
    myId: me, room: MP.roomId, call: (op, d) => mpBackend.sfu(op, d), getAudio: () => MP.mic && MP.micOn ? MP.mic.getAudioTracks()[0] : null,
    on: { open: id => { const p = mpPeer(id), nw = !p.on; p.on = true; if (nw && MP.started && !OW.retrying) owLine(`${p.name} が入ってきた。`); mpInfo(); OW.asks = Math.min(OW.asks, 2); }, message: owMessage, close: mpPeerClose, stream: mpPeerStream, silent: owSilent, micFail: () => toast('マイクの声を、送れるようにできませんでした。', 4), lost: owLost },
  });
  if (old) old.closeAll(); MP.mesh = s;
  await s.start(); if (MP.mesh !== s) { s.closeAll(); return; }
  s.refreshAudio();
}
// 10 分なにもしていない人は、抜ける（SFU の無料枠は、つないでいる時間で減るため）
function owIdle() {
  const s = [scene, state, cam.x.toFixed(1), cam.y.toFixed(1), cam.a.toFixed(1), MP.micLevel > 6].join(), now = performance.now();
  if (s !== OW.still) { OW.still = s; OW.stillAt = now; } if (now - OW.stillAt < OW.idle * 1000) return false;
  if (state === 'chat') mpChatClose(); if (scene === 'hub') hubLeave(); talkAbort(); backToTitle(); mpOpenLobby('world'); mpLobbyStatus('10 分ほど動きがなかったので、公開ワールドから抜けました。'); return true;
}
// 通信が切れた：そのまま遊びながら、つなぎ直す
function owLost() {
  if (!MP.active || !MP.open || !MP.started || OW.retrying) return; const me = MP.myId, mine = () => MP.active && MP.open && MP.myId === me;
  OW.retrying = true; OW.retry = 0; owLine('通信が途切れた。つなぎ直している……');
  for (const id of [...MP.peers.keys()]) mpRemovePeer(id);
  const go = async () => {
    if (!mine()) { OW.retrying = false; return; }
    try { await owConnect(); if (!mine()) { OW.retrying = false; return; } await owBeat(); owRows(await mpBackend.openList(MP.roomId)); OW.retrying = false; OW.asks = 0; owLine('つなぎ直した。'); mpInfo(); }
    catch (e) { if (!mine()) { OW.retrying = false; return; } if (++OW.retry < 5) setTimeout(go, 4000 * OW.retry); else { OW.retrying = false; owLine('つなぎ直せなかった。タイトルへ戻って、入り直してください。'); } }
  };
  setTimeout(go, 1500);
}
const owBeat = () => mpBackend.openUpsert(MP.myId, { room: MP.roomId, name: MP.name, sfu: MP.mesh.sid, level: MP.cur.key || 'level0' });
function owRows(rows) {
  const ok = rows.filter(r => r.$id !== MP.myId && r.room === MP.roomId && r.sfu && (OW.gone.get(r.$id) !== r.sfu || MP.mesh && MP.mesh.has(r.sfu))).slice(0, OW.max + 4);
  for (const r of ok) { const p = mpPeer(r.$id); p.sid = r.sfu; p.born = p.born || performance.now(); p.name = owName(r.name); p.level = r.level; p.rowAt = performance.now(); }
  if (ok.length && MP.mesh) MP.mesh.sync(ok.map(r => ({ id: r.$id, sid: r.sfu }))).then(mpInfo);
}
const owName = s => String(s || '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, 12) || '???';

// ---------- 階層を移った（自分だけ） ----------
function owMoved() { OW.asks = 0; OW.askT = 1; if (MP.started && MP.mesh && !OW.retrying) { owSendPos(); owBeat().catch(() => {}); } }

// ---------- 届いたもの ----------
const owNum = (v, m = 1e8) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < m;
function owMessage(id, m) {
  if (!m || typeof m !== 'object' || !MP.active || m.to && m.to !== MP.myId) return;
  const p = mpPeer(id), now = performance.now(), here = m.k === mpKey(); p.last = now;
  if (m.t === 'p') {
    if (!owNum(m.x) || !owNum(m.y) || !owNum(m.a) || !owNum(m.s, 1e16) || !owLabel(m.k) || !Object.hasOwn(MP_WORLDS, m.k) || m.z !== undefined && !owNum(m.z, 1e5) || m.zn !== undefined && String(m.zn).length > 24) return;
    p.voice = !!m.v; const was = p.key; mpMessage(id, { t: 'p', x: m.x, y: m.y, a: m.a, k: m.k, s: m.s, l: m.l ? 1 : 0, m: m.m && !OW.mute.has(id) ? 1 : 0, z: m.z, zn: m.zn, b: m.b, lk: m.lk, g: m.g, c: m.c }); p.level = m.k;
    if (was !== m.k && menuMode === 'world' && state === 'pause') openMenu('world', sel);
    return;
  }
  // 送りすぎは捨てる（1 人につき、10 秒で 40 個まで）
  if (now - (p.rateT || 0) > 10000) { p.rateT = now; p.rate = 0; } if (++p.rate > 40) return;
  if (m.t === 'chat') {
    if (OW.mute.has(id) || typeof m.x !== 'string') return; const x = owName2(m.x); if (now - (p.chatAt || -9e9) < 600 || !x) return; p.chatAt = now;
    mpChatLine(p.name + (here || owHere(p) ? '' : `（${owWhere(p)}）`), x);
  } else if (!here || !owHere(p)) return;                       // ここから下は、同じ階層にいる人からだけ
  else if (m.t === 'cells') owCells(m.c);
  else if (m.t === 'l2') { if (owEdges(m)) mpMessage(id, { t: 'l2', k: m.k, w: m.w, e: m.e }); }
  else if (m.t === 'bo') mpMessage(id, { t: 'bo' });
  else if (m.t === 'ev') { if (m.ev === 'boom' && Number.isInteger(m.i)) mpMessage(id, { t: 'ev', k: m.k, ev: 'boom', i: m.i }); }
  else if (m.t === 'here') { if (MP.isHost) MP.mesh.sendTo(id, { t: 'sync', k: mpKey(), c: (MP.cellLog[mpKey()] || []).slice(-400), l2: MP.l2 && MP.l2.k === mpKey() ? MP.l2 : null }); }
  else if (m.t === 'sync') { OW.asks = 9; if (Array.isArray(m.c)) owCells(m.c); if (m.l2 && m.l2.k === mpKey() && owEdges(m.l2)) mpMessage(id, { t: 'l2', k: m.l2.k, w: m.l2.w, e: m.l2.e }); }
}
const owName2 = s => s.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, 120);
const owEdges = m => (m.w === 'level2' || m.w === 'level3') && typeof m.e === 'string' && /^[01]{1,4000}$/.test(m.e);
// 開いた壁や扉だけを受け取る。閉じるほうは、Level 13 の扉のほかは受け取らない（知らない人に閉じ込められないように）
function owCells(c) {
  if (!Array.isArray(c) || !world || !world.map) return; const n = world.map.length;
  const ok = c.slice(0, 400).filter(q => Array.isArray(q) && Number.isInteger(q[0]) && q[0] >= 0 && q[0] < n && (q[1] === 0 || MP.cur.key === 'level13' && q[1] === 1)).map(q => [q[0], q[1]]);
  if (!ok.length) return; const L = MP.cellLog[mpKey()] = (MP.cellLog[mpKey()] || []); L.push(...ok); if (L.length > 400) L.splice(0, L.length - 400); mpApplyCells(ok);
}

// ---------- 毎フレーム（mpUpdate から） ----------
function owSendPos() {
  if (!MP.cur.key || !MP.mesh) return; MP.sentAt = performance.now(); const far = mpRiding();
  MP.mesh.broadcast({ t: 'p', x: far ? -99 : +cam.x.toFixed(2), y: far ? -99 : +cam.y.toFixed(2), a: +cam.a.toFixed(2), k: MP.cur.key, s: MP.cur.seed, l: vlight.on ? 1 : 0, m: MP.micLevel > 6 ? 1 : 0, v: MP.micOn ? 1 : 0, z: mpHigh() ? +(cam.h - world.eye).toFixed(2) : undefined, zn: mpZone(), b: noteBadge(), ...mpBody() });
}
function owUpdate(dt) {
  if (OW.meet) owBeside();
  if ((OW.tick -= dt) > 0) return; OW.tick = .5;
  const now = performance.now(), near = [];
  for (const p of [...MP.peers.values()]) {
    if (!p.on && now - (p.born || now) > 12000) { OW.gone.set(p.id, p.sid); MP.mesh.drop(p.id, true); mpRemovePeer(p.id); continue; }   // 記録だけ残っている人
    if (p.seen && now - p.last > 15000) p.seen = false;                                         // しばらく届かない人は、隠す
    if (now - Math.max(p.last || 0, p.rowAt || 0) > OW.ttl * 1000) { if (MP.mesh.peers.has(p.id)) MP.mesh.drop(p.id); else mpRemovePeer(p.id); mpInfo(); continue; }
    if (owHere(p)) near.push(p);
  }
  MP.isHost = near.every(p => MP.myId < p.id); MP.near = near.length;
  // いる人に、この階層でもう開いている扉などを聞く。返事が来るまで、間をあけて 3 回まで
  if (near.length && OW.asks < 3 && (OW.askT -= .5) <= 0) { OW.askT = 3; OW.asks++; if (!MP.isHost) mpSend({ t: 'here', k: mpKey() }); }
  MP.mesh.hear(new Set(near.filter(p => p.voice && !OW.mute.has(p.id) && !OW_ALONE.has(p.key)).map(p => p.id)));
  if ((OW.listT -= .5) <= 0) { OW.listT = 300; mpBackend.openList(MP.roomId).then(r => MP.active && MP.open && owRows(r)).catch(() => {}); }   // 知らせを聞きのがしたときのため
  mpInfo();
}
function owSilent(id) { const p = MP.peers.get(id); if (p && p.audio) { try { p.audio.src.disconnect(); p.audio.el.srcObject = null; } catch (e) { /* 無視 */ } p.audio = null; } }
// 案内の 1 行（チャットの欄に出す。画面の真ん中には出さない）
function owLine(text) {
  const log = $('mpLog'), line = document.createElement('div'); line.className = 'sys'; line.textContent = text; log.appendChild(line);
  while (log.children.length > 6) log.firstChild.remove(); setTimeout(() => line.classList.add('old'), 9000);
}

// ---------- 会いに行く ----------
function owMeet(id) {
  const p = MP.peers.get(id); if (!p || !p.seen || OW_ALONE.has(p.key)) return blip(160, .15, 'sawtooth');
  resumeGame(); if (state !== 'game') return;
  if (animFn) return toast('いまは、動けない。', 2.5);
  OW.meet = { id, key: p.key, seed: p.seed, t: performance.now() };
  if (!owHere(p)) mpGo({ key: p.key, seed: p.seed, how: 'dev' }, null);
}
// 着いたら、相手のとなりへ。高さや区画のちがいで立てない所にいるときは、入口から歩いて行く
function owBeside() {
  const M = OW.meet, p = MP.peers.get(M.id); if (!p || performance.now() - M.t > 15000) { OW.meet = null; return; }
  if (state !== 'game' || animFn || MP.cur.key !== M.key || MP.cur.seed !== M.seed) return; OW.meet = null;
  if (!owHere(p) || p.tx < -90 || mpHigh() || p.zn !== undefined || mpZone() !== undefined || scene === 'level28') return toast(`${p.name} と同じ階層に着いた。`, 4);
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8 + (p.ta || 0) + Math.PI, r = i < 8 ? .9 : .5, x = p.tx + Math.cos(a) * r, y = p.ty + Math.sin(a) * r;
    if (blockedAt(x, y) || blockedAt((x + p.tx) / 2, (y + p.ty) / 2)) continue;
    doGlitch(.4); cam.x = x; cam.y = y; cam.a = cam.ta = Math.atan2(p.ty - y, p.tx - x); return toast(`${p.name} のとなりに着いた。`, 4);
  }
  toast(`${p.name} と同じ階層に着いた。`, 4);
}

// ---------- ポーズメニュー「みんなの居場所」 ----------
const owEsc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
menus.world = () => [
  ...[...MP.peers.values()].filter(p => p.on).sort((a, b) => owHere(b) - owHere(a) || a.name.localeCompare(b.name)).map(p => ({ ic: owHere(p) ? '&#9679;' : '&#9675;', label: owEsc(p.name) + (OW.mute.has(p.id) ? '（ミュート中）' : ''), note: owWhere(p), act: () => { OW.pick = p.id; openMenu('who'); } })),
  { ic: '&#8617;', label: '戻る', act: menuBack },
];
menuHead.world = () => `<p>公開ワールド ${owNo()}　${mpCount()} / ${OW.max} 人</p><p class="s">${MP.peers.size ? '名前を選ぶと、会いに行ったり、ミュートしたりできます。' : 'いまは、自分だけです。だれかが入ってくると、ここに出ます。'}</p>`;
menus.who = () => {
  const p = MP.peers.get(OW.pick), back = { ic: '&#8617;', label: '戻る', act: menuBack }; if (!p) return [back]; const m = OW.mute.has(p.id), no = !p.seen || OW_ALONE.has(p.key);
  return [{ ic: '&#9654;', label: '会いに行く', note: no ? 'いまは会えない所' : owWhere(p), disabled: no, act: () => owMeet(p.id) },
    { ic: '&#8856;', label: m ? 'ミュートをやめる' : 'ミュート', note: '声とチャット', act: () => { m ? OW.mute.delete(p.id) : OW.mute.add(p.id); openMenu('who', 1); } }, back];
};
menuHead.who = () => { const p = MP.peers.get(OW.pick); return p ? `<p>${owEsc(p.name)}</p><p class="s">いま ${owWhere(p)} にいます。</p>` : '<p class="s">この人は、もういません。</p>'; };
