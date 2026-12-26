// ---------- 探索ノート・実績 ----------
// ・行った階層と、自分で見つけた出口が、自動で埋まる。タイトルの NOTE か、一時停止の「探索ノート」で見る
// ・階層の名前・説明・出口の一覧は、Wiki と同じ wiki/levels.js を読む（書く場所は 1 か所だけ。階層を足しても、ここは直さなくてよい）
// ・記録は localStorage の brrec-note だけ。CheatMenu で行った階層と、ほかの人について行った出口は数えない
// ・実績を足すときは、下の ACH に 1 行足す
const NOTE_KEY = 'brrec-note';
const NOTE = Object.assign({ v: {}, x: {}, a: {}, e: {}, n: {}, b: '' }, (() => { try { return JSON.parse(localStorage.getItem(NOTE_KEY)) || {}; } catch (e) { return {}; } })());
// v：階層 → [初めて着いた時刻, 着いた回数]　x：'level0>level1' → 時刻　a：実績 → 時刻　e：見た結末　d：結末のときの記録（endings.js）　n：数えているもの　b：名前の上に出す実績
const noteMem = { last: 'title', skip: 0, drag: 0, wiki: null, load: null, saveT: 0, checkT: 0, dirty: false, pick: '', queue: [], showing: false };
function noteSave() { noteMem.dirty = false; try { localStorage.setItem(NOTE_KEY, JSON.stringify(NOTE)); } catch (e) { /* 残せなくても遊べる */ } }
function noteAdd(k, n = 1) { NOTE.n[k] = (NOTE.n[k] || 0) + n; noteMem.dirty = true; }
function noteEnd(k) { NOTE.e[k] = NOTE.e[k] || Date.now(); noteSave(); noteMem.checkT = 0; }
const noteN = k => NOTE.n[k] || 0;

// Wiki の階層データを読む。中の名前（none など）がゲームとぶつからないよう、関数の中で動かす
function noteWiki() {
  return noteMem.load = noteMem.load || fetch('wiki/levels.js?v=' + VERSION).then(r => r.ok ? r.text() : Promise.reject(new Error(r.status)))
    .then(t => { const box = {}; new Function('window', t)(box); return noteMem.wiki = box.WIKI_LEVELS; })
    .catch(e => { console.warn('[note]', e); noteMem.load = null; });
}
// その階層の出口（行き先ごとに 1 つ）と、見つけたかどうか
function noteExits(l) {
  const by = new Map();
  for (const o of l.out) if (o.to) by.has(o.to) ? by.get(o.to).how.push(o.how) : by.set(o.to, { to: o.to, how: [o.how], at: NOTE.x[l.id + '>' + o.to] });
  return [...by.values()];
}
const noteSeen = () => Object.keys(NOTE.v).length;
const noteFound = () => noteMem.wiki ? noteMem.wiki.reduce((a, l) => a + noteExits(l).filter(o => o.at).length, 0) : 0;

// ---------- 実績 ----------
// [id, 名前, 条件, 今の数, 目標, 隠すか]
const ACH = [
  ['step', 'はじめの一歩', 'Level 0 から、ほかの階層へ出る', () => noteSeen() - (NOTE.v.level0 ? 1 : 0), 1],
  ['lv10', '迷子', '10 の階層に着く', noteSeen, 10],
  ['lv25', '常連', '25 の階層に着く', noteSeen, 25],
  ['lv50', '案内人', '50 の階層に着く', noteSeen, 50],
  ['lvall', '地図のない地図帳', 'すべての階層に着く', () => noteMem.wiki ? noteMem.wiki.filter(l => NOTE.v[l.id]).length : 0, () => noteMem.wiki ? noteMem.wiki.length : 999],
  ['eta10', '裏側の住人', '「η」の付く階層に、10 か所着く', () => noteMem.wiki ? noteMem.wiki.filter(l => l.cat === 'eta' && NOTE.v[l.id]).length : 0, 10],
  ['manila', '休憩室', 'The Manila Room に入る', () => NOTE.v.manila ? 1 : 0, 1],
  ['hub', 'すべての扉', 'The Hub に着く', () => NOTE.v.hub ? 1 : 0, 1],
  ['dark', '消灯', 'Level 6 に着く', () => NOTE.v.level6 ? 1 : 0, 1],
  ['city', '街の明かり', 'Level 11 に着く', () => NOTE.v.level11 ? 1 : 0, 1],
  ['void', '足もとに、何も無い', 'The Void に落ちる', () => NOTE.v.void ? 1 : 0, 1, true],
  ['ex10', '出口さがし', '出口を 10 個見つける', noteFound, 10],
  ['ex50', '抜け道の達人', '出口を 50 個見つける', noteFound, 50],
  ['ex150', '迷宮の設計図', '出口を 150 個見つける', noteFound, 150],
  ['exfull', 'この階は、任せて', '出口が 4 つ以上ある階層で、全部の出口を見つける', () => noteMem.wiki && noteMem.wiki.some(l => { const x = noteExits(l); return x.length > 3 && x.every(o => o.at); }) ? 1 : 0, 1],
  ['home', '帰還', '現実の世界へ帰る', () => NOTE.e.home ? 1 : 0, 1, true],
  ['keep', 'ここで暮らす', '帰らないことを選ぶ', () => NOTE.e.keep ? 1 : 0, 1, true],
  ['true', '本当の終わり', '遊び尽くした先の、窓を抜ける', () => NOTE.e.true ? 1 : 0, 1, true],
  ['endall', '三本のテープ', '3 つの結末を、すべて見る', () => ['home', 'keep', 'true'].filter(k => NOTE.e[k]).length, 3],
  ['walk1', '千歩', '1,000 歩歩く', () => noteN('step'), 1000],
  ['walk2', '一万歩', '10,000 歩歩く', () => noteN('step'), 10000],
  ['walk3', '靴底が、もう無い', '50,000 歩歩く', () => noteN('step'), 50000],
  ['time1', '録画時間 60 分', '合わせて 1 時間歩き回る', () => Math.floor(noteN('sec') / 60), 60],
  ['time2', '三倍録画', '合わせて 6 時間歩き回る', () => Math.floor(noteN('sec') / 60), 360],
  ['water', 'アーモンドの香り', '何かを飲む', () => noteN('drink'), 1],
  ['photo', 'はい、チーズ', '写真モードで、1 枚撮る', () => noteN('photo'), 1],
  ['photo2', '現像待ち', '写真を 24 枚撮る', () => noteN('photo'), 24],
  ['mp', 'ひとりじゃない', 'MULTIPLAYER で、だれかと同じ階層にいる', () => noteN('mp'), 1],
  ['ow', '知らない人と、同じ廊下', 'OPEN WORLD で、だれかと同じ階層にいる', () => noteN('ow'), 1],
];
const achMax = a => typeof a[4] === 'function' ? a[4]() : a[4];
function achCheck() {
  let hit = false;
  for (const a of ACH) if (!NOTE.a[a[0]] && a[3]() >= achMax(a)) { NOTE.a[a[0]] = Date.now(); hit = true; noteMem.queue.push(a); }
  if (hit) noteSave();
}
// 達成の知らせ（画面の上に、1 つずつ出す）
function achShow() {
  if (noteMem.showing || !noteMem.queue.length || state !== 'game' && state !== 'title') return;
  const a = noteMem.queue.shift(), el = $('ach'); noteMem.showing = true;
  el.innerHTML = `<small>実績</small><b>${a[1]}</b><span>${a[2]}</span>`; el.classList.add('show');
  [880, 1108, 1318].forEach((f, i) => setTimeout(() => blip(f, .09, 'square', .035), i * 90));
  setTimeout(() => el.classList.remove('show'), 4600); setTimeout(() => noteMem.showing = false, 5400);
}

// ---------- 記録する ----------
{ const el = document.createElement('div'); el.id = 'ach'; el.className = 'osd-text'; el.setAttribute('aria-live', 'polite'); $('screen').insertBefore(el, $('flash')); }
{ const f = footstep; footstep = function () { if (state === 'game') noteAdd('step'); return f.apply(this, arguments); }; }
{ const f = gulp; gulp = function () { if (scene !== 'title') noteAdd('drink'); return f.apply(this, arguments); }; }
function noteArrive(from, to) {
  // skip・drag は付けた時刻。階層が変わらないまま残った印は、8 秒で無効にする
  const now = Date.now(), M = noteMem, skip = now - M.skip < 8000, drag = now - M.drag < 8000; M.skip = M.drag = 0;
  if (to === 'title' || skip) return;
  const v = NOTE.v[to] = NOTE.v[to] || [now, 0]; v[1]++;
  if (from !== 'title' && !drag) NOTE.x[from + '>' + to] = NOTE.x[from + '>' + to] || now;
  noteSave(); M.checkT = 0; if (!M.wiki) noteWiki();
}
// 毎フレーム（main.js の loop から）
function noteTick(dt) {
  const M = noteMem;
  if (scene !== M.last) { const from = M.last; M.last = scene; noteArrive(from, scene); }
  if (scene !== 'title' && state === 'game') noteAdd('sec', dt);
  if ((M.checkT -= dt) < 0) {
    M.checkT = 1;
    if (MP.active && MP.started && scene !== 'title' && [...MP.peers.values()].some(owHere)) { const k = MP.open ? 'ow' : 'mp'; if (!NOTE.n[k]) noteAdd(k); }
    achCheck(); achShow();
    if (M.dirty && (M.saveT += 1) > 14) { M.saveT = 0; noteSave(); }
  }
}
addEventListener('pagehide', () => { if (noteMem.dirty) noteSave(); });

// ---------- 画面 ----------
const noteDay = t => { const d = new Date(t); return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`; };
const noteEsc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
function noteOpen(mode) { if (noteMem.wiki) return; noteWiki().then(() => { if (menuMode === mode && menuOpen()) openMenu(mode, 0); }); }
menus.note = () => {
  noteOpen('note');
  return [
    { ic: '&#9733;', label: '実績', note: `${ACH.filter(a => NOTE.a[a[0]]).length} / ${ACH.length}`, to: 'ach' },
    { ic: '&#9670;', label: 'エンディング集', note: `${Object.keys(ENDS).filter(k => NOTE.e[k]).length} / ${Object.keys(ENDS).length}`, to: 'endings' },
    { ic: '&#8617;', label: '戻る', act: menuBack },
    ...(noteMem.wiki || []).map(l => {
      if (!NOTE.v[l.id]) return { ic: '&#9675;', label: '？？？', disabled: true };
      const x = noteExits(l), n = x.filter(o => o.at).length;
      return { ic: n === x.length ? '&#9670;' : '&#9679;', label: noteEsc(l.no), note: `出口 ${n} / ${x.length}`, pick: l.id, act: () => { noteMem.pick = l.id; openMenu('noteLv'); } };
    }),
  ];
};
menuHead.note = () => {
  if (!noteMem.wiki) return '<p>ノートを開いています……</p>';
  const W = noteMem.wiki, all = W.reduce((a, l) => a + noteExits(l).length, 0);
  return `<p>階層 ${W.filter(l => NOTE.v[l.id]).length} / ${W.length}　出口 ${noteFound()} / ${all}</p><p class="s">行った階層と、自分で通った出口が、自動で書きこまれます。</p>`;
};
menus.noteLv = () => [{ ic: '&#8617;', label: '戻る', act: menuBack }];
menuHead.noteLv = () => {
  const l = (noteMem.wiki || []).find(q => q.id === noteMem.pick); if (!l) return ''; const [at, n] = NOTE.v[l.id], x = noteExits(l), rest = x.filter(o => !o.at).length;
  const nm = id => { const q = noteMem.wiki.find(w => w.id === id); return q && NOTE.v[id] ? noteEsc(q.no) : '？？？'; };
  return `<p>${noteEsc(l.no)}　<small>${noteEsc(l.name)}</small></p><p class="s">初めて着いた日 ${noteDay(at)}　着いた回数 ${n}</p><div class="mHist nLv"><p>${noteEsc(l.sum)}</p><p><b>見つけた出口　${x.length - rest} / ${x.length}</b></p>`
    + x.filter(o => o.at).map(o => `<div class="li"><b>${nm(o.to)}</b>　${noteEsc(o.how.join('。または、'))}</div>`).join('') + (rest ? `<div class="li">？？？　まだ見つけていない出口が ${rest} つある</div>` : '') + '</div>';
};
// 達成した実績を 1 つ選ぶと、マルチプレイと OPEN WORLD で、自分の名前の上に出る（NOTE.b。送るのは id だけ）
const noteBadge = () => NOTE.b && NOTE.a[NOTE.b] ? NOTE.b : undefined;
const badgeName = id => { const a = typeof id === 'string' && ACH.find(q => q[0] === id); return a ? a[1] : ''; };   // 知らない id は出さない
menus.ach = () => [{ ic: '&#8617;', label: '戻る', act: menuBack }, ...ACH.map((a, i) => {
  const at = NOTE.a[a[0]], max = achMax(a), n = Math.min(a[3](), max), on = noteBadge() === a[0];
  return { ic: at ? '&#9733;' : '&#9734;', label: `<span class="nA${at ? '' : ' off'}">${at || !a[5] ? a[1] : '？？？'}<small>${at || !a[5] ? a[2] : '条件は、ひみつ'}</small></span>`,
    note: on ? '&#9650; 表示中' : at ? noteDay(at) : max > 1 && max < 999 ? `${n.toLocaleString()} / ${max.toLocaleString()}` : '',
    act: () => { if (!at) { blip(160, .15, 'sawtooth'); return; } NOTE.b = on ? '' : a[0]; noteSave(); openMenu('ach', i + 1); } };
})];
menuHead.ach = () => { noteOpen('ach'); return `<p>実績　${ACH.filter(a => NOTE.a[a[0]]).length} / ${ACH.length}</p><p class="s">達成した実績を選ぶと、マルチプレイと OPEN WORLD で、自分の名前の上に出ます。もう一度選ぶと消えます。</p>`; };
