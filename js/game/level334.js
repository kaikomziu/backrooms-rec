// ---------- Level 334η（The Blue Room） ----------
// ・すべてがベリーブルーのガムで出来た小部屋が、どこまでも続く。気温 10〜15℃・湿度 80%。危険度 2/5。敵はいない
// ・部屋どうしは、曲がり方のばらばらな通路でつながる。通路は、見ていないあいだに曲がり方が変わる（一人のときだけ）
// ・気持ち（L.mind：1 → L34MIN）は急に落ちていき、正気を失う手前で止まる。これだけで記録が終わることはない
//   落ちると、恐れ（L34FEAR）が 1 つずつ、かわるがわる出る。ソファに座っていると落ち着く。使えるランプ（1 つだけ）のそばでは、落ちない
// ・冷蔵庫の中の物は食べられるが、吐き気と頭痛がする
// ・入口：Level 333η の、壁紙に隠された扉。Level 12η・500η から来る道は、そちらを作るときに
// ・出口：落ち着きを取り戻す → 335η / 祈る → 63η / 錯乱する → The T4g G 4M3 η。63η のほかは、行き先を作って登録すると現れる
//   来た扉（Level 333η へ戻る）は設定には無い。行き先が 1 つも無いあいだに閉じ込められないよう、ゲームとして足したもの
let level334 = null, l334 = null;
const L34TO = { calm: 'Level 335 η', pray: 'Level 63 η', tag: 'The T4g G 4M3 η' }, L34MIN = .14, L34CALM = .8;
const l34On = L => scene === 'level334' && l334 === L, l34Say = (id, s, sec = 5) => { const L = l334; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1.5; toast(s, sec); return true; };
// 恐れの種類：zoom 見える広さ / dark 暗さ / echo 足音の返り
const L34FEAR = [
  { k: 'narrow', zoom: 1.22, say: '……壁が、近づいてきている。測れば、きっと同じはずなのに。' },
  { k: 'long', zoom: .74, say: '通路が、さっきより長い。……歩いても、向こうの部屋が近くならない。' },
  { k: 'dark', dark: .42, say: '暗くなってきた。……照明は、はじめから無かったはずだ。' },
  { k: 'echo', echo: 1, say: '足音が、1 つ多い。……立ち止まると、向こうも止まる。' },
  { k: 'gaze', gaze: 1, say: '本棚のほうから、見られている気がする。……あるのは、本の背だけだ。' },
  { k: 'far', blur: 1, say: '自分の手が、遠い。……だれかの撮った映像を、見ているみたいだ。' },
];

function enterLevel334(how) {
  const w = buildLevel334(levelSeed()); w.seed = lastSeed; level334 = w; world = w; scene = 'level334'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false;
  const L = l334 = { how, t: 0, msg: {}, quiet: 0, walk: 0, busy: false, mind: 1, low: 0, deep: false, fear: null, fearT: 0, fearI: 0, order: L34FEAR.map((_, i) => i).sort(() => Math.random() - .5), fk: 0, sit: null, sitT: 0, sick: 0, sickT: 0, amb: 2, beat: 0, gazeT: 3, bendT: 20, bent: 0, zoom: 1, light: 1, room: -1, book: -1 };
  setLevelName('LEVEL 334η'); saveProgress('level334'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; l2Build(w, 60); if (humGain) humGain.gain.setTargetAtTime(.004, actx.currentTime, .5);
  state = 'transition'; doGlitch(.4); fadeTo(0, 2.2, '#000'); setTimeout(() => { if (l34On(L) && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  setTimeout(() => { if (l34On(L)) { L.quiet = L.t + 7; toast(how === 'rewind' ? '……テープはここから続いている。何もかもが、同じ青い色の部屋だ。' : '壁も、床も、家具も、同じ青だ。……カメラの故障では、ない。', 5.5); } }, 1700);
}
// 足音：ガムの床。離れるときに、少し粘る
function l34Step() {
  const go = v => { noiseHit(.12, 'lowpass', 240, 1, .17 * v, .006); setTimeout(() => noiseHit(.07, 'bandpass', 620 + Math.random() * 260, 3.2, .05 * v, .02), 95); }; go(1);
  const L = l334; if (L && L.fear && L.fear.echo) setTimeout(() => { if (l34On(L)) go(.5 * L.fk); }, 340);
}

function updateLevel334(dt) {
  const L = l334, w = level334; if (!L || !w) return; L.t += dt;
  if (state === 'game') l34Wrap(L, w); l2Build(w, 2); for (const k in w.fridgeTo) { const a = w.fridge[k] || 0, b = w.fridgeTo[k]; if (a !== b) w.fridge[k] = a < b ? Math.min(b, a + dt * 1.5) : Math.max(b, a - dt * 1.5); }
  if (state !== 'game') return;
  const moved = Math.hypot(cam.x - L.px, cam.y - L.py); L.px = cam.x; L.py = cam.y; L.walk += moved;
  if (L.sit) l34Sitting(dt, L, w); if (!l34On(L) || L.busy) return;
  l34Mind(dt, L, w); if (!l34On(L) || L.busy) return; l34Fear(dt, L, w);
  // ---- 気づくこと ----
  if (L.t > 9) l34Say('cold', '寒い。……それなのに、空気は湿っていて、肌に張りつく。', 4.5);
  if (L.walk > 3) l34Say('gum', '床が、靴の裏に少しだけ付いてくる。……甘い匂い。全部、ガムだ。', 4.5);
  const X = w.wrapP, rx = (((cam.x - L34.M) % X) + X) % X, ry = (((cam.y - L34.M) % X) + X) % X, r = w.rooms.find(q => { const a = (rx - q.x + X) % X, b = (ry - q.y + X) % X; return a < 3 && b < 3; });
  if (r && r.id !== L.room) { L.room = r.id; L.rooms = (L.rooms || 0) + 1; if (L.rooms > 2) l34Say('room', r.kind === 'kitchen' ? '台所だ。皿も、やかんも、きちんと片づいている。……だれが、使うのだろう。' : 'また、部屋だ。きちんと片づいている。……人の住んでいた跡は、どこにも無い。', 5); }
  l34Bend(dt, L, w, r); l34Sound(dt, L); if (l34On(L) && !L.busy) setPrompt(useLabel());
}
// 真ん中の一周ぶんから出たら反対側へ。組み立て済みの物は、作り直さずに一緒に動かす
function l34Wrap(L, w) {
  const { M, P } = L34, dx = cam.x < M ? P : cam.x >= M + P ? -P : 0, dy = cam.y < M ? P : cam.y >= M + P ? -P : 0; if (!dx && !dy) return;
  cam.x += dx; cam.y += dy; L.px += dx; L.py += dy; if (L.sit) { L.sit.x += dx; L.sit.y += dy; L.sit.bx += dx; L.sit.by += dy; }
  for (const p of w.lazy) { const mv = (v, d) => { if (!d) return 0; const n = v + d; return n < 0 ? n + 2 * P < w.MW ? d + 2 * P : d + P : n > w.MW ? n - 2 * P > 0 ? d - 2 * P : d - P : d; }, mx = mv(p.x, dx), my = mv(p.y, dy); for (const o of [p, p.fine, p.dyn2, p.o]) if (o) { o.x += mx; o.y += my; } for (const Q of [p.q, p.fine.q]) for (const q of Q) for (let k = 0; k < 12; k += 3) { q.P[k] += mx; q.P[k + 1] += my; } }
}

// ================= 気持ち =================
const l34Lamp = w => w.glow34().some(g => Math.hypot(g[0] - cam.x, g[1] - cam.y) < 1.5);
function l34Mind(dt, L, w) {
  const lamp = Object.keys(w.lit34).length && l34Lamp(w); L.calm = lamp || (L.sit && L.sitT > 2);
  if (L.calm) L.mind = Math.min(L34CALM, L.mind + dt * (L.sit && lamp ? .03 : .02)); else if (L.t > 14) L.mind = Math.max(L34MIN, L.mind - dt * (.0085 + .004 * (L.mind > .5)));
  if (L.mind < .72) l34Say('m1', '……胸のあたりが、ざわざわする。理由が、見つからない。', 4.5); if (L.mind < .45) l34Say('m2', '息が浅い。この色を見ていると、頭の中まで同じ色になっていく。', 5);
  L.low = L.mind <= L34MIN + .005 ? L.low + dt : 0; if (L.low > 3) { L.deep = true; l34Say('m3', '……ここまでだ。これより下へは、落ちない。正気のふちに、指が掛かったまま止まっている。', 6); }
  if (L.low > 60 && l20Has(L34TO.tag)) return l34Out('笑い声がした。……自分の声だった。だれかが、数を数えはじめている。', 2.2, '#000', () => l20Go(L34TO.tag, 'l334'));      // 錯乱する
  if (L.deep && L.mind >= L34CALM - .02 && L.sit && l20Has(L34TO.calm)) return l34Out('息が、深く吸えた。……目を開けると、部屋の色が変わっていた。', 2.4, '#fff', () => l20Go(L34TO.calm, 'l334'));   // 落ち着きを取り戻す
}
function l34Fear(dt, L, w) {
  const bad = Math.max(0, Math.min(1, (.8 - L.mind) / .6)) * (L.calm ? .35 : 1);
  if ((L.fearT -= dt) < 0) { if (L.fear) { L.fear = null; L.fearT = 6 + Math.random() * 6; } else if (L.mind < .68 && !L.calm) { L.fear = L34FEAR[L.order[L.fearI++ % L.order.length]]; L.fearT = 26 + Math.random() * 12; } else L.fearT = 2; }
  L.fk += ((L.fear ? bad : 0) - L.fk) * (1 - Math.exp(-dt * .7)); const F = L.fear || L.was || {}, k = L.fk; if (L.fear) { L.was = L.fear; if (k > .12) l34Say('f' + L.fear.k, L.fear.say, 5); }
  const br = Math.sin(L.t * .8), sw = swayK();       // 息に合わせて、ゆっくり動く
  L.zoom = 1 + ((F.zoom || 1) - 1) * k + br * .012 * bad; cam.zoom = cam.tzoom = sw ? L.zoom : 1; lightLevel = 1 - (F.dark || 0) * k - (br + 1) * .02 * bad;
  // 吐き気
  if (L.sick > 0) { L.sick -= dt; const s = Math.min(1, L.sick / 6); cam.a += sw * Math.sin(L.t * 1.3) * s * dt * .16; moveMul = 1 - .35 * s; if ((L.sickT -= dt) < 0) { L.sickT = 5 + Math.random() * 3; noiseHit(.5, 'bandpass', 380, 1.4, .13, .12); } } else moveMul = 1;
  const bl = (F.blur ? 1.1 * k : 0) + (L.sick > 0 ? Math.min(1, L.sick / 6) * (.9 + .5 * Math.sin(L.t * 1.9)) : 0); fxFilter = (bl > .05 ? `blur(${bl.toFixed(2)}px) ` : '') + (bad > .05 ? `contrast(${(1 + bad * .16).toFixed(3)})` : '');
  if (F.gaze && k > .2 && (L.gazeT -= dt) < 0) { L.gazeT = 5 + Math.random() * 5; noiseHit(.9, 'bandpass', 1500, 4, .03 * k, .35); }
}
// 見えていない通路の曲がり方を、ときどき変える。部屋の中にいるときだけ・一人のときだけ
function l34Bend(dt, L, w, room) {
  if ((L.bendT -= dt) > 0 || !room || MP.active) return; L.bendT = 14 + Math.random() * 10; const { M, P } = L34, near = (x, y) => { const X = x + M, Y = y + M; for (let j = -2; j < 2; j++) for (let i = -2; i < 2; i++) { const a = X + i * P + .5, b = Y + j * P + .5, d = Math.hypot(a - cam.x, b - cam.y); if (d < 4.5 || (d < 16 && l33Clear(a, b))) return true; } return false; };
  const c = w.edges.filter(e => !e.cells.some(([x, y]) => near(x, y))); if (!c.length) return; const e = pick(c), k0 = e.k, s0 = JSON.stringify(e.cells); for (let t = 0; t < 6; t++) { e.k = Math.random() * 64 | 0; const n = l34Path(e.p, e.q, e.a, e.k); if (JSON.stringify(n) !== s0) { if (n.some(([x, y]) => near(x, y))) { e.k = k0; return; } w.rebend(); if (++L.bent > 2) l34Say('bend', '……この通路は、さっきは反対へ曲がっていなかったか。', 4.5); return; } } e.k = k0;
}
// ---------- 音：湿った空気の低いうなりと、胸の音 ----------
function l34Sound(dt, L) {
  if ((L.amb -= dt) < 0) { L.amb = 4 + Math.random() * 3; noiseHit(4.8, 'lowpass', 210, .7, .05, 1.8); if (Math.random() < .3) { const f = 300 + Math.random() * 200; noiseHit(.35, 'bandpass', f, 6, .05, .12); } }      // ときどき、どこかでガムがきしむ
  const b = Math.max(0, (.6 - L.mind) / .5) * (L.calm ? .4 : 1); if (b > .05 && (L.beat -= dt) < 0) { L.beat = 1.05 - b * .32; const v = .16 * b; noiseHit(.12, 'lowpass', 95, 1.4, v * 1.6, .008); setTimeout(() => { if (l34On(L)) noiseHit(.12, 'lowpass', 78, 1.4, v, .008); }, 190); }
}

// ================= 出口 =================
function l34Out(text, sec, col, go) {
  const L = l334; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); doGlitch(.4); toast(text, 4.5); fadeTo(1, sec, col);
  setTimeout(() => { if (!l34On(L)) return; animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.zoom = cam.tzoom = 1; cam.pitch = 0; go(); }, sec * 1000 + 500);
}
// 継ぎ目のある面を、部屋の中から見ているときだけ使える
const l34BackAt = c => { const w = level334, { M, P } = L34; return !!w && w.backs.some(b => (((c.cx - M - b.x) % P) + P) % P === 0 && (((c.cy - M - b.y) % P) + P) % P === 0 && (cam.x - c.cx - .5) * b.n[0] + (cam.y - c.cy - .5) * b.n[1] > .5); };
CELL_USE[T_L34BACK] = { label: c => l334 && !l334.busy && !l334.sit && l34BackAt(c) ? '[E] 光のもれる、四角い継ぎ目を押す' : '', use: () => { noiseHit(.6, 'bandpass', 420, 2, .2, .08); l34Out('壁が、ゆっくり伸びて裂けた。……向こうに、青空の壁紙が見える。', 1.5, '#fff', () => enterLevel333('l334')); } };

// ================= 座る =================
function l34Sit(s, L) {
  const m = level334; L.sit = { x: s.x + s.n[0] * .05, y: s.y + s.n[1] * .05, bx: cam.x, by: cam.y, a: Math.atan2(s.n[1], s.n[0]), t: 0 }; L.sitT = 0; noiseHit(.5, 'lowpass', 300, 1, .16, .08); if (!L.msg.sit) { L.msg.sit = 1; L.quiet = L.t + 6; toast('体が、ゆっくり沈む。……目を閉じて、息だけを数える。', 4.5); }
}
function l34Sitting(dt, L, w) {
  const S = L.sit; S.t += dt; L.sitT += dt; const k = 1 - Math.exp(-dt * 6); cam.x += (S.x - cam.x) * k; cam.y += (S.y - cam.y) * k; cam.h += (.36 - cam.h) * k; if (S.t < .8) { const d = S.a - cam.a; cam.a = cam.ta = cam.a + Math.atan2(Math.sin(d), Math.cos(d)) * k; } L.px = cam.x; L.py = cam.y;
  if (L.mind > .6 && L.deep) l34Say('calm', '少し、落ち着いた。……青いだけの、静かな部屋だ。', 4.5);
  if (S.t > .9 && (keys.KeyW || keys.KeyS || keys.KeyA || keys.KeyD || keys.ArrowUp || keys.ArrowDown || Math.hypot(touchMove.x, touchMove.y) > .4)) l34Stand(L, w);
}
function l34Stand(L, w) { const S = L.sit; L.sit = null; cam.x = S.bx; cam.y = S.by; cam.h = w.eye; L.px = cam.x; L.py = cam.y; noiseHit(.3, 'bandpass', 500, 2, .1, .05); }

// ================= 触れるもの =================
const L34BOOK = ['『色の名前』……どのページも同じ色で塗られ、名前の欄だけが、少しずつ違う。', '『間取り図集』……どの図にも、今いる部屋が載っている。通路の先は、描かれていない。', '『よく眠るために』……最後まで読んだ人の、しおりが挟まっている。', '表紙も、中のページも、くっついて開かない。……本の形をした、ガムだ。', '『静かな部屋の歩き方』……「恐れは、ここより下へは行かない」とだけ、書いてある。', '日記のようだ。日付は毎日同じで、天気の欄には、いつも「青」とある。'];
const l34Fridge = b => level334.fridgeTo[b] ? 1 : 0;
// いちばん正面にある物を選ぶ（家具が並んでいるので、近さだけでは隣の物になる）。はっきり向いていなければ、何も出さない
function l34Pick() {
  const fx = Math.cos(cam.a), fy = Math.sin(cam.a); let best = null, bs = -9;
  for (const s of level334.sprites) { if (s.use !== 'l34obj') continue; const dx = s.x - cam.x, dy = s.y - cam.y, d = Math.hypot(dx, dy); if (d > 1.05) continue; const c = d < .12 ? 1 : (dx * fx + dy * fy) / d, v = c - d * .3; if (c > .8 && v > bs) { bs = v; best = s; } } return best;
}
SPRITE_LABEL.l34obj = s => {
  const L = l334, w = level334; if (!L || L.busy) return ''; if (L.sit) return L.sit.t > .9 ? '[E] 立ち上がる' : ''; const c = facingCell(); if (c && c.t === T_L34BACK) { const t = CELL_USE[T_L34BACK].label(c); if (t) return t; } s = l34Pick(); if (!s) return '';
  if (s.o === 'fridge') return !l34Fridge(s.base) ? '[E] 冷蔵庫を開ける' : w.eaten[s.base] ? '[E] 冷蔵庫を閉める' : '[E] 中の物を食べる'; if (s.o === 'lamp') return w.lit34[s.base] ? '[E] ランプを消す' : '[E] ランプのひもを引く';
  return `[E] ${{ wallshelf: '本を開く', lowshelf: '本を開く', sofa: 'ソファに座る', coffee: 'ノートパソコンを調べる', desk: 'ノートパソコンを調べる', counter: '蛇口をひねる', bed: 'ベッドに触れる', nightstand: 'ラジオのつまみを回す', radio: 'ラジオのつまみを回す', wardrobe: '洋服だんすを開ける', altar: 'ひざをついて祈る' }[s.o]}`;
};
const L34DO = {
  wallshelf(s, L) { rustle(); toast(L34BOOK[L.book = (L.book + 1) % L34BOOK.length], 5); }, lowshelf(s, L) { L34DO.wallshelf(s, L); },
  sofa: l34Sit,
  lamp(s, L) {
    const w = level334; noiseHit(.04, 'bandpass', 2100, 6, .22, .001); if (s.base !== w.goodLamp) return toast(pick(['ひもが伸びるだけで、明かりはつかない。', '手ごたえが、やわらかい。……つかない。形だけの、ランプだ。']), 3.5);
    if (w.lit34[s.base]) delete w.lit34[s.base]; else { w.lit34[s.base] = 1; blip(420, .4, 'sine', .03); toast('……ついた。ここへ来て初めて、ちゃんと動く物を見つけた。', 5); } w.rebend(); for (const p of w.lazy) p.ok = false;
  },
  coffee() { toast('キーが、1 枚につながっている。画面には、何も映らない。', 4); }, desk() { toast('キーを押すと、指の形にへこんだまま、戻ってこない。', 4); },
  counter() { noiseHit(.9, 'bandpass', 320, 3, .13, .25); toast('水は出ない。……代わりに、細い糸のようなガムが、ゆっくり伸びてくる。', 4.5); },
  bed() { rustle(); toast('手をのせると、形が残った。……ここで眠るのは、やめておこう。', 4); },
  nightstand(s, L) { L34DO.radio(s, L); }, radio(s, L) { noiseHit(1.3, 'bandpass', 240, 5, .09, .2); toast('つまみは回るが、鳴らない。……耳を近づけると、ガムのきしむ音だけがする。', 4.5); },
  wardrobe() { noiseHit(.5, 'lowpass', 260, 2, .16, .08); toast('扉は、伸びるだけで開かない。中まで、ひとかたまりのガムだ。', 4); },
  fridge(s, L) {
    const w = level334, b = s.base; if (!l34Fridge(b)) { w.fridgeTo[b] = 1; noiseHit(.4, 'bandpass', 300, 2, .16, .04); toast(L.sicked ? 'また、同じ食べ物が並んでいる。……さっきの気持ち悪さを、思い出す。' : '冷えてはいない。瓶も、果物も、同じ青だ。……食べ物、なのだろうか。', 4.5); return; }
    if (w.eaten[b]) { w.fridgeTo[b] = 0; noiseHit(.2, 'lowpass', 200, 1, .2, .01); return; }
    w.eaten[b] = 1; L.sicked = true; L.sick = 22; L.sickT = 2; L.mind = Math.max(L34MIN, L.mind - .12); L.quiet = L.t + 6; noiseHit(.3, 'bandpass', 500, 2, .14, .03); toast('甘い。……すぐに、頭が割れるように痛みだした。吐き気がする。食べるべきでは、なかった。', 5.5);
  },
  altar(s, L) { l34Out('ひざをついて、目を閉じた。……だれに祈ればいいのかも、分からないまま。', 2.6, '#fff', () => l20Go(L34TO.pray, 'l334')); },
};
SPRITE_USE.l34obj = s => { const L = l334; if (!L || L.busy) return; if (L.sit) { if (L.sit.t > .9) l34Stand(L, level334); return; } const c = facingCell(); if (c && c.t === T_L34BACK && l34BackAt(c)) return CELL_USE[T_L34BACK].use(c); s = l34Pick(); if (s) L34DO[s.o](s, L); };
