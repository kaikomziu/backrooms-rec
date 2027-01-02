// ---------- 旅の目的：今日の行き先・依頼の掲示板・鞄・写真アルバム・ビデオ鑑賞・コンパス ----------
// ・階層のつながりは、探索ノートと同じ wiki/levels.js を使う（階層を足しても、ここは直さなくてよい）
// ・記録は localStorage の brrec-journey と brrec-album だけ。どこにも送らない
// ・階層の中に置く物（拾う物・届け先・鍵の扉）は、着いた場所の近くの空いた所に置く
const JY_KEY = 'brrec-journey', ALBUM_KEY = 'brrec-album';
const JY = Object.assign({ day: 0, moves: 0, done: 0, log: [], q: null, taken: [], active: -1, have: 0, stamps: 0, bag: {}, used: {} },
  (() => { try { return JSON.parse(localStorage.getItem(JY_KEY)) || {}; } catch (e) { return {}; } })());
const jySave = () => { try { localStorage.setItem(JY_KEY, JSON.stringify(JY)); } catch (e) { /* 残せなくても遊べる */ } };
const jyDay = () => Math.floor((Date.now() + 5 * 36e5) / 864e5);          // 日本時間の 4 時に変わる
const jyRnd = seed => () => { seed = Math.imul(seed ^ seed >>> 15, 2246822507) + 0x9e3779b9 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; };

// ---------- 階層のつながり ----------
const jyAll = () => noteMem.wiki || [];
const jyById = id => jyAll().find(l => l.id === id);
const jyName = id => { const l = jyById(id); return l ? l.no : id; };
function jyBfs(from) {
  const prev = new Map([[from, null]]), dist = new Map([[from, 0]]), Q = [from], by = new Map(jyAll().map(l => [l.id, l]));
  for (let i = 0; i < Q.length; i++) for (const o of (by.get(Q[i]) || { out: [] }).out) if (o.to && by.has(o.to) && !dist.has(o.to)) { dist.set(o.to, dist.get(Q[i]) + 1); prev.set(o.to, { from: Q[i], how: o.how }); Q.push(o.to); }
  return { dist, prev };
}
// いまいる階層から目的地までの、次の 1 手
function jyNext(to) {
  const { prev } = jyBfs(scene === 'title' ? 'level0' : scene); if (!prev.has(to)) return null;
  let id = to, step = null; while (prev.get(id)) { step = { to: id, how: prev.get(id).how }; id = prev.get(id).from; }
  return step;
}
const jyHint = to => { const s = scene !== to && jyNext(to); return s ? `次は ${noteEsc(jyName(s.to))} へ。${noteEsc(s.how)}` : scene === to ? 'この階層が目的地。' : 'ここからの道は分からない。Level 0 からなら行ける。'; };
const JY_SKIP = new Set(['void', 'leveltag', 'levelfinal', 'levelm10000', 'frontrooms', 'title']);

// ---------- 今日の行き先と依頼 ----------
const JY_THINGS = ['古い写真', '鍵束', 'レモン', 'アーモンドウォーター', '欠けた茶碗', '手紙の束', '電池', '片方の手袋', '録音テープ', '地図の切れ端', '懐中時計', '絵本'];
function jyRoll() {
  if (!noteMem.wiki) return false;
  const day = jyDay(); if (JY.day === day && JY.q && JY.target) return true;
  const r = jyRnd(day * 7919), pick = a => a[r() * a.length | 0], from0 = jyBfs('level0').dist;
  const near = (d, lo, hi) => [...d].filter(([id, n]) => n >= lo && n <= hi && !JY_SKIP.has(id)).map(([id]) => id);
  const far = near(from0, 3, 7), mid = near(from0, 1, 4); if (!far.length || !mid.length) return false;
  Object.assign(JY, { day, moves: 0, done: 0, target: pick(far), active: -1, have: 0, taken: [], q: [] });
  for (let i = 0; i < 40 && JY.q.length < 3; i++) {
    const a = pick(mid), b = near(jyBfs(a).dist, 1, 4); if (!b.length || JY.q.some(q => q.a === a)) continue;
    JY.q.push({ a, b: pick(b), thing: pick(JY_THINGS.filter(n => !JY.q.some(q => q.thing === n))) });
  }
  jySave(); return true;
}
function jyArrive(to) {
  if (!jyRoll() || JY.done) return;
  JY.moves++;
  if (to === JY.target) {
    JY.done = JY.moves; JY.log.unshift({ day: JY.day, to, moves: JY.moves }); JY.log.length = Math.min(JY.log.length, 30);
    setTimeout(() => toast(`今日の行き先 ${jyName(to)} に着いた。移動は ${JY.done} 回。`, 6), 5200);
  }
  jySave();
}

// ---------- 鞄：拾った物を、別の階層で使う ----------
// [物, 名前, 落ちている階層, 使う階層, 扉の札, 行き先, 開けたときの文]（行き先が無い物は、仕掛けで使う）
const JY_ITEMS = [
  ['umbrella', '透明な傘', 'level135p1n'],
  ['key', '古い真鍮の鍵', 'level4', 'level5', '鍵穴のある客室の扉', 'Level 188', '鍵が回った。扉の向こうに、窓だらけの中庭が見える。'],
  ['ticket', '行き先の無い切符', 'level11', 'level20n', '使っていない改札', 'Level 386 η', '切符が吸いこまれ、改札が開いた。'],
  ['shell', '薄青い貝殻', 'level221n', 'level37', '貝の形のくぼみがある扉', 'Level 7', '貝殻がはまった。扉の下から、海の匂いの水が流れてくる。'],
  ['match', '箱に 3 本だけのマッチ', 'level1', 'level6', '燭台のついた扉', 'Level 11', '小さな火で、扉の取っ手が見えた。向こうは街の明かりだ。'],
  ['lemon', '冷たいレモン', 'level570n', 'level158n', '「果物をください」と書かれた扉', 'The Manila Room', 'レモンを置くと、扉が静かに開いた。'],
  ['cone', '湿った松ぼっくり', 'level568n', 'level10', '麦に埋もれた小屋の戸', 'Level -100 η', '松ぼっくりの匂いに応えるように、戸が開いた。冷たい風が吹きこむ。'],
  ['mark', '布のしおり', 'level555n', 'level522n', 'しおりの跡がある本棚', 'Level 901 η', 'しおりを差すと、本棚がずれて、紙の匂いの通路が現れた。'],
];
const jyItem = k => JY_ITEMS.find(i => i[0] === k);

// ---------- 階層に置く物 ----------
const jyTex = fn => makeSprite(fn);
const JY_TEX = {
  item: jyTex((x, y) => { const d = Math.abs(x - 32) + Math.abs(y - 46); return d < 13 ? (d < 6 ? [255, 250, 210] : [235, 200, 90]) : null; }),
  box: jyTex((x, y) => x < 14 || x > 50 || y < 32 ? null : Math.abs(x - 32) < 3 || Math.abs(y - 42) < 2 ? [190, 70, 60] : [172 + (x * 7 % 9), 134, 86]),
  post: jyTex((x, y) => y > 6 && y < 30 && x > 16 && x < 48 ? (y > 13 && y < 17 && x > 22 && x < 42 ? [30, 20, 20] : [178, 52, 44]) : y >= 30 && x > 29 && x < 35 ? [80, 80, 84] : null),
  door: jyTex((x, y) => x < 6 || x > 57 ? null : x < 10 || x > 53 || y < 4 ? [128, 98, 62] : Math.hypot(x - 45, y - 36) < 3 ? [230, 196, 100] : x > 43 && x < 47 && y > 39 && y < 46 ? [12, 10, 8] : [70 + (x % 8 === 0 ? -14 : 0), 46, 32]),
  letter: jyTex((x, y) => x < 12 || x > 52 || y < 40 ? null : Math.abs(y - 40 - (20 - Math.abs(x - 32)) * .6) < 2 ? [150, 130, 100] : [238, 232, 214]),
};
// 着いた場所の近くで、まっすぐ歩いて行ける所を探す
function jySpot(seed) {
  for (const r of [2.6, 3.4, 2, 4.2, 1.4, 5]) for (let k = 0; k < 12; k++) {
    const a = cam.a + seed + k * .53, x = cam.x + Math.cos(a) * r, y = cam.y + Math.sin(a) * r;
    let ok = !world.sprites.some(s => Math.hypot(s.x - x, s.y - y) < .7);
    for (let d = .3; ok && d <= r; d += .2) ok = !blockedAt(cam.x + Math.cos(a) * d, cam.y + Math.sin(a) * d);
    if (ok) return { x, y };
  }
  return null;
}
// 置く。o：{ id, tex, w, h, label, act }
function jyPut(o, seed = 0) {
  const p = jySpot(seed); if (!p) return null;
  const s = { x: p.x, y: p.y, w: .4, h: .4, lit: .45, r: 0, use: 'jy', z: Math.max(0, cam.h - world.eye), ...o };
  world.sprites.push(s); return s;
}
const jyDrop = s => { const i = world.sprites.indexOf(s); if (i >= 0) world.sprites.splice(i, 1); };
SPRITE_LABEL.jy = s => s.label ? `[E] ${s.label}` : '';
SPRITE_USE.jy = s => s.act && s.act(s);

// 別の階層へ（鍵の扉など）
function jyTravel(to, text) {
  state = 'transition'; setPrompt(''); toast(text, 4); fadeTo(1, 1.6); const from = scene;
  setTimeout(() => { if (scene !== from) return; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false; l20Go(to, 'dev'); }, 2300);
}
// この階層に置くべき物を置く
function jyPlace() {
  const id = scene;
  for (const [k, name, at, use, door, to, text] of JY_ITEMS) {
    if (id === at && !JY.bag[k]) jyPut({ tex: JY_TEX.item, w: .35, h: .35, label: `${name}を拾う`, act: s => { JY.bag[k] = Date.now(); jySave(); jyDrop(s); rustle(); toast(`${name}を鞄に入れた。`, 5); } }, 1.1);
    if (id === use && JY.bag[k] && to && l20Has(to)) jyPut({ tex: JY_TEX.door, w: .7, h: .85, label: door, act: () => { JY.used[k] = Date.now(); jySave(); blip(420, .2, 'triangle', .08); jyTravel(to, text); } }, 2.4);
  }
  const q = JY.day === jyDay() && JY.q && JY.q[JY.active]; if (!q) return;
  if (id === q.a && !JY.have) jyPut({ tex: JY_TEX.box, w: .45, h: .45, label: `依頼の荷物（${q.thing}）を受け取る`, act: s => { JY.have = 1; jySave(); jyDrop(s); rustle(); toast(`${q.thing}を預かった。届け先は ${jyName(q.b)}。`, 6); } }, -1.2);
  if (id === q.b && JY.have) jyPut({ tex: JY_TEX.post, w: .45, h: .7, label: `${q.thing}を届ける`, act: s => {
    JY.have = 0; JY.taken.push(JY.active); JY.active = -1; JY.stamps++; jySave(); jyDrop(s); blip(880, .1, 'square', .05); setTimeout(() => blip(1320, .14, 'square', .05), 130); toast(`届けた。依頼の判子が ${JY.stamps} 個になった。`, 6); } }, -2);
}

// ---------- コンパス ----------
const jyComp = document.createElement('div'); jyComp.id = 'jyComp'; jyComp.setAttribute('aria-hidden', 'true'); $('screen').insertBefore(jyComp, $('pause'));
const JY_EXIT = /扉|ドア|出口|階段|穴|通路|道|窓|門|梯子|はしご|入る|下り|降り|上る|乗る|くぐ/;
function jyCompass() {
  if (!settings.compass || state !== 'game' || scene === 'title' || !world) { jyComp.classList.remove('show'); return; }
  let best = null, bd = 60, exit = false;
  const see = (x, y, isExit) => { const d = Math.hypot(x - cam.x, y - cam.y); if (isExit && !exit || isExit === exit && d < bd) { best = { x, y }; bd = d; exit = isExit; } };
  for (const s of world.sprites) {
    if (!s.use || Math.hypot(s.x - cam.x, s.y - cam.y) > 40) continue;
    const l = SPRITE_LABEL[s.use], t = typeof l === 'function' ? l(s) : l; if (t) see(s.x, s.y, JY_EXIT.test(t));
  }
  if (world.map) for (let y = Math.max(0, cam.y - 20 | 0); y < Math.min(world.MH, cam.y + 20); y++) for (let x = Math.max(0, cam.x - 20 | 0); x < Math.min(world.MW, cam.x + 20); x++) if (TRIGGERS.has(world.map[y * world.MW + x])) see(x + .5, y + .5, true);
  jyComp.classList.toggle('show', !!best); if (!best) return;
  let rel = Math.atan2(best.y - cam.y, best.x - cam.x) - cam.a; rel = Math.atan2(Math.sin(rel), Math.cos(rel));
  jyComp.innerHTML = `<i style="transform:rotate(${(rel * 180 / Math.PI).toFixed(0)}deg)">&#9650;</i>${exit ? '出口らしい所' : '調べられる所'}　${Math.round(bd * 3)} m`;
}

// ---------- 毎フレーム ----------
const jyMem = { scene: '', t: 0, placed: '', wait: 0 };
function jyTick(dt) {
  if (scene !== jyMem.scene || world !== jyMem.world) { jyMem.scene = scene; jyMem.world = world; jyMem.placed = ''; jyMem.wait = 1.2; }   // 同じ階層に入り直したときも置き直す
  if (scene !== 'title' && state === 'game' && !animFn && jyMem.placed !== scene && (jyMem.wait -= dt) < 0) { jyMem.placed = scene; jyPlace(); if (typeof gimPlace === 'function') gimPlace(); }
  if ((jyMem.t -= dt) < 0) { jyMem.t = .15; jyCompass(); }
}
{ const f = noteTick; noteTick = function (dt) { f(dt); jyTick(dt); }; }
{ const f = noteArrive; noteArrive = function (from, to) { const skip = Date.now() - noteMem.skip < 8000; f(from, to); if (!skip && from !== 'title' && to !== 'title') jyArrive(to); }; }
noteWiki().then(jyRoll);

// ---------- 写真アルバム ----------
const album = () => { try { return JSON.parse(localStorage.getItem(ALBUM_KEY)) || []; } catch (e) { return []; } };
async function albumAdd(blob) {
  const im = await createImageBitmap(blob), cv = document.createElement('canvas'); cv.width = 320; cv.height = Math.round(320 * im.height / im.width); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
  const list = album(); list.unshift({ id: scene, t: Date.now(), src: cv.toDataURL('image/jpeg', .6) }); list.length = Math.min(list.length, 60);
  while (list.length) try { localStorage.setItem(ALBUM_KEY, JSON.stringify(list)); break; } catch (e) { list.pop(); }   // 保存の上限を超えたら、古い写真から消す
}
{ const f = shotSave; shotSave = async function (blob, nm) { try { await albumAdd(blob); } catch (e) { console.warn('[album]', e); } return f(blob, nm); }; }

// ---------- ビデオ鑑賞（帰ったあと、集めた記録を古いテレビで見返す） ----------
const tv = document.createElement('div'); tv.id = 'tv';
tv.innerHTML = '<div class="tvSet"><div class="tvScr"><img alt=""><div class="tvCap"></div></div><div class="tvKnob"><i></i><i></i></div></div><div class="tvBtn"><button data-a="prev">&#9664; 前</button><button data-a="next">次 &#9654;</button><button data-a="off">消す</button></div>';
document.body.appendChild(tv);
const tvMem = { list: [], i: 0, iv: 0 };
const tvCan = () => Object.keys(NOTE.e).length > 0;
function tvShow(d) {
  const L = tvMem.list; tvMem.i = (tvMem.i + d + L.length) % L.length; const e = L[tvMem.i], img = tv.querySelector('img'), scr = tv.querySelector('.tvScr');
  img.src = e.src; tv.querySelector('.tvCap').textContent = `CH ${p2(tvMem.i + 1)}　${e.cap}`; scr.classList.remove('sw'); void scr.offsetWidth; scr.classList.add('sw'); if (actx) staticBurst(.12, .06);
}
function tvOpen() {
  const shots = album().map(a => ({ src: a.src, cap: `${jyName(a.id)}　${noteDay(a.t)}` }));
  const went = jyAll().filter(l => NOTE.v[l.id]).map(l => ({ src: `wiki/photos/${l.id}.jpg`, cap: `${l.no}　${noteDay(NOTE.v[l.id][0])}` }));
  tvMem.list = [...shots, ...went]; if (!tvMem.list.length) return;
  tvMem.i = 0; tv.classList.add('show'); tvShow(0); clearInterval(tvMem.iv); tvMem.iv = setInterval(() => tvShow(1), 6000);
}
function tvClose() { tv.classList.remove('show'); clearInterval(tvMem.iv); }
tv.addEventListener('click', e => { e.stopPropagation(); const a = e.target.dataset.a; if (a === 'off') tvClose(); else if (a) { tvShow(a === 'next' ? 1 : -1); clearInterval(tvMem.iv); } });
addEventListener('keydown', e => {
  if (!tv.classList.contains('show')) return; e.preventDefault(); e.stopImmediatePropagation();
  if (e.code === 'Escape' || e.code === 'Enter') tvClose(); else if (e.code === 'ArrowRight' || e.code === 'KeyD') tvShow(1); else if (e.code === 'ArrowLeft' || e.code === 'KeyA') tvShow(-1);
}, true);

// ---------- 画面（探索ノートの中） ----------
const jyBack = () => ({ ic: '&#8617;', label: '戻る', act: menuBack });
const jyWait = mode => { if (!noteMem.wiki) { noteWiki().then(() => { jyRoll(); if (menuMode === mode && menuOpen()) openMenu(mode, 0); }); return true; } jyRoll(); return false; };
for (const m of ['daily', 'board', 'bag', 'album']) MENU_UP[m] = 'note';
{ const f = menus.note; menus.note = () => {
  const a = f(), got = JY_ITEMS.filter(i => JY.bag[i[0]]).length;
  a.splice(2, 0, { ic: '&#9872;', label: '今日の行き先', note: JY.done ? '到着' : '', to: 'daily' }, { ic: '&#9993;', label: '依頼の掲示板', note: `判子 ${JY.stamps}`, to: 'board' },
    { ic: '&#9873;', label: '鞄', note: `${got} / ${JY_ITEMS.length}`, to: 'bag' }, { ic: '&#9673;', label: '写真アルバム', note: `${album().length} 枚`, to: 'album' },
    { ic: '&#9654;', label: 'ビデオ鑑賞', note: tvCan() ? '' : '帰ったあとで', disabled: !tvCan(), act: () => { noteWiki().then(tvOpen); } });
  return a;
}; }
menus.daily = () => [jyBack()];
menuHead.daily = () => {
  if (jyWait('daily')) return '<p>掲示を読んでいます……</p>';
  const short = jyBfs('level0').dist.get(JY.target), past = JY.log.slice(0, 7).map(l => `<div class="li">${noteDay(l.day * 864e5)}　${noteEsc(jyName(l.to))}　移動 ${l.moves} 回</div>`).join('');
  return `<p>今日の行き先　<b>${noteEsc(jyName(JY.target))}</b></p><p class="s">${JY.done ? `到着。移動は ${JY.done} 回だった。` : `今日の移動 ${JY.moves} 回　Level 0 からの最短は ${short} 回`}<br>${JY.done ? '' : jyHint(JY.target)}<br>毎日 4 時に変わります。</p><div class="mHist nLv">${past}</div>`;
};
menus.board = () => {
  if (jyWait('board')) return [jyBack()];
  return [jyBack(), ...(JY.q || []).map((q, i) => {
    const done = JY.taken.includes(i), on = JY.active === i;
    return { ic: done ? '&#9670;' : on ? '&#9679;' : '&#9675;', label: noteEsc(`${q.thing}を ${jyName(q.a)} から ${jyName(q.b)} へ`), note: done ? '届けた' : on ? JY.have ? '運んでいる' : '受けた' : '', disabled: done,
      act: () => { JY.active = on ? -1 : i; JY.have = 0; jyMem.placed = ''; jySave(); openMenu('board', i + 1); } };
  })];
};
menuHead.board = () => {
  if (!noteMem.wiki) return '<p>掲示を読んでいます……</p>';
  const q = JY.q && JY.q[JY.active];
  return `<p>依頼の掲示板　判子 ${JY.stamps} 個</p><p class="s">${q ? jyHint(JY.have ? q.b : q.a) : '受ける依頼を選んでください。選び直すと、取り消せます。'}</p>`;
};
menus.bag = () => [jyBack()];
menuHead.bag = () => {
  if (jyWait('bag')) return '<p>鞄を開けています……</p>';
  const rows = JY_ITEMS.map(([k, name, at, use, door, to]) => JY.bag[k] ? `<div class="li"><b>${name}</b>　${to ? JY.used[k] ? `${noteEsc(jyName(use))} の扉を開けた` : `${noteEsc(jyName(use))} で使えそうだ` : '雨の階層で、ぬれなくなる'}</div>` : '<div class="li">？？？　どこかに落ちている</div>').join('');
  return `<p>鞄</p><p class="s">拾った物は、別の階層で使うと、隠れた出口が開きます。</p><div class="mHist nLv">${rows}</div>`;
};
menus.album = () => [jyBack()];
menuHead.album = () => {
  if (jyWait('album')) return '<p>アルバムを開いています……</p>';
  const a = album(), n = new Set(a.map(p => p.id)).size;
  return `<p>写真アルバム　${a.length} 枚</p><p class="s">写真を撮った階層 ${n} / ${jyAll().length}。写真モードで撮ると、ここに残ります（新しい順に 60 枚まで）。</p><div class="album">${a.map(p => `<figure><img src="${p.src}" alt=""><figcaption>${noteEsc(jyName(p.id))}</figcaption></figure>`).join('')}</div>`;
};
