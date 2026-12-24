// ---------- Level 394η（赤いチューリップ畑） ----------
// ・赤いチューリップだけが、どこまでも咲く畑。暖かく、甘い香りがする。危険なものは何もいない（虫もいない）
// ・踏み倒した花は、見ていない間に元へ戻る。風車はどれも約 12 秒で 1 回転し、中へは入れない。隣の小屋には入れる
// ・入口：Level 393η・438η・1941η・-699η（どれも未作成。今は CheatMenu から）
// ・出口：止まっている風車の小屋の階段 → Level 232η ／ 小屋に長くいる → Level 420η ／ 窓から麦色の場所を見て、小屋を出る → Level 601 N ／ 真っ白な風車に近寄る → Level -111η
let level394 = null, l394 = null;
const L394_G = .23;                                              // 近くの株の間隔（踏んだ花を覚えるマスの大きさ）

function enterLevel394(how) {
  const w = buildLevel394(levelSeed()); w.seed = lastSeed; level394 = w; world = w; scene = 'level394'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const L = l394 = { how, t: 0, msg: {}, walk: 0, busy: false, belly: 0, amb: 0, rustle: 0, stay: 0, stayMax: 70 + Math.random() * 90, look: 0, saw: false, ear: 0, grind: 0, hut: null, wasHut: false, creak: 3, field: 0 };
  w.flat = new Map(); w.windT = Math.random() * 50; w.weather = { wind: .5 }; w.inHut = null; setLevelName('LEVEL 394η'); saveProgress('level394'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; l394Near(w); if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .5);
  state = 'transition'; doGlitch(.3); fadeTo(0, 2.6, '#fff'); const go = () => { if (scene === 'level394' && l394 === L && state === 'transition' && !L.busy) state = 'game'; };
  if (how === 'l438') {                                           // 仰向けに寝転んでいて、ゆっくり起き上がる
    let t = 0; cam.h = .16; cam.pitch = 640; animFn = dt => { t += dt; const q = Math.max(0, Math.min(1, (t - 2.6) / 2.6)), e = q * q * (3 - 2 * q); cam.h = .16 + (w.eye - .16) * e; cam.pitch = 640 * (1 - e); if (q >= 1) { animFn = null; cam.pitch = 0; cam.h = w.eye; go(); } };
  } else setTimeout(go, 1100);
  const m = { l393: '足もとが抜けた、と思った次の瞬間、赤いチューリップ畑に立ちすくんでいた。', l438: '気がつくと、赤いチューリップ畑に仰向けに寝転んでいた。……空が、青い。', rewind: '……テープはここから続いている。赤いチューリップ畑だ。' };
  setTimeout(() => { if (scene === 'level394' && l394 === L) toast(m[how] || '赤いチューリップが、地平線まで咲いている。左の奥に、小さく風車が見える。', 5.5); }, how === 'l438' ? 1200 : 1900);
}
const l394Say = (id, s, sec = 5) => { const L = l394; if (L.msg[id] || L.t < (L.nextMsg || 9)) return; L.msg[id] = true; L.nextMsg = L.t + sec + 5; toast(s, sec); };   // 文が続けて出ないようにする
function l394Near(w) { const { P, M } = L394; for (const s of w.props) { if (s.bx === undefined) { s.bx = s.x + M; s.by = s.y + M; } s.x = s.bx + Math.round((cam.x - s.bx) / P) * P; s.y = s.by + Math.round((cam.y - s.by) / P) * P; } }
function l394Step() {
  const w = level394; if (w.inHut) { noiseHit(.09, 'bandpass', 420 + Math.random() * 180, 3, .2); noiseHit(.1, 'lowpass', 180, 1, .2); if (Math.random() < .2) noiseHit(.22, 'bandpass', 760, 9, .04); return; }
  if (l394Bare(w, cam.x, cam.y) > .4) { noiseHit(.1, 'lowpass', 300, 1, .24); noiseHit(.14, 'bandpass', 2100 + Math.random() * 600, .9, .09, .01); return; }          // 硬くてもろい荒れ地
  noiseHit(.26, 'bandpass', 1500 + Math.random() * 700, .7, .12, .05); noiseHit(.08, 'bandpass', 620 + Math.random() * 200, 3, .1); noiseHit(.13, 'lowpass', 200, 1, .16);     // 茎を踏み倒す
}

// ================= 毎フレーム =================
function updateLevel394(dt) {
  const L = l394, w = level394; if (!L || !w) return; L.t += dt; w.windT += dt; if (w.sites.some(s => s.hut.open ? s.hut.door < 1 : s.hut.door > 0)) for (const s of w.sites) { const h = s.hut, q = Math.max(0, Math.min(1, h.door + (h.open ? dt : -dt) * 2.2)); if (q !== h.door) { h.door = q; l394Door(h); } }
  l394Sound(dt); if (state !== 'game') return; const { P, M } = L394;
  // 端の無い畑：区画の外へ出たら、反対側へ移す
  for (const k of ['x', 'y']) { const s = cam[k] < M ? P : cam[k] >= M + P ? -P : 0; if (s) { cam[k] += s; L['p' + k] += s; if (w.wheat) w.wheat[k] += s; } }
  l394Near(w); const moved = Math.hypot(cam.x - L.px, cam.y - L.py); L.walk += moved; L.px = cam.x; L.py = cam.y; cam.h += (w.eye - cam.h) * (1 - Math.exp(-dt * 8));
  const hut = w.inHut = l394HutAt(w, cam.x, cam.y), bare = l394Bare(w, cam.x, cam.y), field = !hut && bare < .3; L.belly = Math.max(0, L.belly - dt); moveMul = (field ? .8 : 1) * (L.belly > 0 ? .62 : 1); L.field = field ? 1 : 0;
  l394Trample(w, field);
  // ---- 小屋を出入りしたとき ----
  if (L.wasHut && !hut) { if (L.saw) return l394Out('Level 601 N', '戸口を出ると、赤い花はどこにも無かった。見渡すかぎりの、麦畑だ。……振り返ると、小屋も無い。', l394Front(L.hut)); L.stay *= .5; w.wheat = null; L.look = 0; }
  if (hut && !L.wasHut) { L.hut = hut; if (hut.still) l394Say2('still', '空っぽだ。木箱も、家具も無い。部屋の真ん中に、上り階段だけがある。', 5.5); else l394Say2('hut', '甘い香りが、ふっと消えた。乾いた木の匂いだけがする。……木箱の中は、どれも赤い花でいっぱいだ。', 6.5); } L.wasHut = !!hut;
  if (hut && !hut.still) { L.stay += dt; if (L.stay > L.stayMax) return l394Out('Level 420 η', '外の、葉のこすれる音が聞こえなくなった。……窓の景色が、いつの間にか森に変わっている。', l394Front(hut), 2.2); l394Look(w, hut, dt); }
  // ---- 気づき ----
  if (L.walk > 5) l394Say('smell', '甘い、バラのような香りがする。……花から離れても、濃さが変わらない。', 5.5); if (L.walk > 14 && field) l394Say('path', '振り返っても、踏み倒してきた跡が無い。どの花も、まっすぐ立っている。', 5.5);
  let md = 99, ms = null; for (const s of w.sites) { const d = Math.hypot(l394D(cam.x - M - s.x), l394D(cam.y - M - s.y)); if (d < md) { md = d; ms = s; } }
  if (ms && md < 17) { if (ms.kind === 'still') l394Say('stop', 'あの風車だけ、羽が止まっている。……ほかの風車は、みんな回っているのに。', 5.5); else if (ms.kind === 'white') l394Say('white', '屋根も、壁も、羽も、真っ白な風車だ。', 4.5); else if (md < 9) l394Say('mill', '大きな風車だ。戸口はどこにも無く、窓にはカーテンが引かれている。', 5.5); }
  if (ms && ms.kind === 'white' && md < 3 && !hut) { staticBurst(.5, .15); doGlitch(.7); return l394Out('Level -111 η', '白い壁に手を伸ばした瞬間、足もとの地面が無くなった。……遠くで、ずっと大きな羽が、風を切っている。', { x: cam.x - Math.cos(Math.atan2(l394D(ms.y + M - cam.y), l394D(ms.x + M - cam.x))) * 2.6, y: cam.y - Math.sin(Math.atan2(l394D(ms.y + M - cam.y), l394D(ms.x + M - cam.x))) * 2.6, a: Math.atan2(l394D(cam.y - ms.y - M), l394D(cam.x - ms.x - M)) }); }
  if (L.walk > 45) l394Say('same', '遠くの風車も、近くの風車も、羽の向きがぴたりとそろっている。', 5); if (L.walk > 75) l394Say('ssid', `カメラの画面に、無線の一覧が一瞬だけ出た。「RED_TULIP_${1000 + (w.seed % 9000)}」……つながっても、すぐに切れてしまう。`, 6);
  l394Up(w, dt); if (w.lookUp > 300) l394Say('sun', '真上に近い所に、太陽のようなものが浮かんでいる。……ずっと、同じ場所にある。', 5);
  if (scene === 'level394' && l394 === L && !L.busy) setPrompt(useLabel());
}
const l394Say2 = (id, s, sec) => { const L = l394; if (L.msg[id]) return; L.msg[id] = true; L.nextMsg = L.t + sec + 4; toast(s, sec); };                       // 待たずに出す文
const l394Front = h => { const M = L394.M, d = L394.HD + .75, x = h.x + d * h.s, y = h.y - d * h.c; return { x: M + l394W(x), y: M + l394W(y), a: Math.atan2(-h.c, h.s) }; };           // 小屋の戸口の前
// ふつうに見上げられる上限まで来て、なお見上げていると、天頂の近くまで顔が上がる
function l394Up(w, dt) { const L = l394, on = cam.pitch > PH * .445 && !w.inHut; L.upT = on ? (L.upT || 0) + dt : 0; const to = L.upT > .5 ? 420 : 0, u = w.lookUp || 0; w.lookUp = Math.abs(to - u) < .5 ? to : u + (to - u) * (1 - Math.exp(-dt * (to ? 1.6 : 5))); }
// 踏んだ花は倒れる。画面から外れているあいだに、元どおり立ち上がる
function l394Trample(w, field) {
  const K = Math.round(L394.P / L394_G), g = L394.P / K, M = L394.M, mod = v => ((v % K) + K) % K, r = .24, dx = Math.cos(cam.a), dy = Math.sin(cam.a), t = l394.t;
  if (field) { const x = cam.x - M, y = cam.y - M; for (let j = Math.floor((y - r) / g); j <= Math.floor((y + r) / g); j++) for (let i = Math.floor((x - r) / g); i <= Math.floor((x + r) / g); i++) if (Math.hypot((i + .5) * g - x, (j + .5) * g - y) < r + .05) w.flat.set(mod(j) * K + mod(i), t); }
  for (const [k, seen] of w.flat) { const x = l394D((k % K + .5) * g + M - cam.x), y = l394D((Math.floor(k / K) + .5) * g + M - cam.y), z = x * dx + y * dy, d = Math.hypot(x, y); if (d < .34) continue; if (z > 0 && Math.abs(y * dx - x * dy) < z * 1.15 + .3 && d < 14) w.flat.set(k, t); else if (t - seen > .5) w.flat.delete(k); }
}
// 窓の外を眺めていると、ごくたまに、遠くに麦色の場所が見える
function l394Look(w, h, dt) {
  const L = l394, s = usableNear(), q = l394Loc(h, cam.x, cam.y), a = Math.cos(cam.a) * h.c + Math.sin(cam.a) * h.s, at = Math.abs(q[0]) > .3 && Math.abs(a) > .8 && Math.sign(a) === Math.sign(q[0]) || (s && s.use === 'l394win'); if (!at) { L.look = 0; return; }
  L.look += dt; if (w.wheat && !L.saw && L.look > 1.2) { L.saw = true; l394Say2('wheat', '赤い花の海の、ずっと向こう。一か所だけ、小麦色になっている。……さっきまで、あんな色だったろうか。', 6.5); } if (!w.wheat && L.look > 4 && l20Has('Level 601 N')) { L.look = 0; if (Math.random() < .14) l394Wheat(w); }
}
function l394Wheat(w) { const d = 15; w.wheat = { x: cam.x + Math.cos(cam.a) * d, y: cam.y + Math.sin(cam.a) * d, r: 6.5 }; }
// ---- 音：そよ風と、花どうしの擦れ合う音。風車のそばでは、低くきしむ音 ----
function l394Sound(dt) {
  const L = l394, w = level394; if (!actx || scene !== 'level394') return; const k = w.inHut ? .3 : 1; if ((L.amb -= dt) < 0) { L.amb = 2.6 + Math.random() * 1.6; noiseHit(4.4, 'bandpass', 230 + Math.random() * 90, .8, .1 * k, 1.7); } if ((L.rustle -= dt) < 0) { L.rustle = .7 + Math.random() * 1.3; noiseHit(1.1 + Math.random(), 'bandpass', 2700 + Math.random() * 1300, .6, (.018 + Math.random() * .022) * k, .5); }
  if ((L.creak -= dt) < 0) { L.creak = L394.TURN / 4; let md = 99; for (const s of w.sites) if (s.kind !== 'still') md = Math.min(md, Math.hypot(l394D(cam.x - L394.M - s.x), l394D(cam.y - L394.M - s.y))); if (md < 11) { const v = (1 - md / 11) * k; noiseHit(1.8, 'lowpass', 95, 1.4, .34 * v, .6); noiseHit(.7, 'bandpass', 250, 8, .07 * v, .25); } }
  if (L.ear > 0) { L.ear -= dt; if ((L.grind -= dt) < 0) { L.grind = .52; noiseHit(.5, 'bandpass', 210 + Math.random() * 60, 1.6, .34, .12); noiseHit(.42, 'bandpass', 640 + Math.random() * 160, 1.2, .1, .14); } }
}

// ================= 出口 =================
// 作られていれば行き、無ければメッセージのあと、back の場所へ戻る
function l394Out(name, text, back, sec = 1.6) {
  const L = l394; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, sec, '#fff'); if (text) toast(text, 5);
  setTimeout(() => {
    if (scene !== 'level394' || l394 !== L) return; animFn = null; moveMul = 1; fxFilter = ''; if (l20Go(name, 'l394')) return;
    unlockMouse(); showMsg(`<div>${l20Name(name)}</div><div class="jp">${text}<br>この先（${name}）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>`, () => { if (scene !== 'level394' || l394 !== L) return; const w = level394; Object.assign(L, { busy: false, saw: false, stay: 0, stayMax: 70 + Math.random() * 90, look: 0, wasHut: false }); w.wheat = null; placePlayer(back); L.px = cam.x; L.py = cam.y; l394Near(w); state = 'game'; fadeTo(0, 1.6, '#fff'); toast(pick(['……気がつくと、赤いチューリップ畑に戻っていた。', '……甘い香りがする。もとの畑だ。']), 4); });
  }, sec * 1000 + 1100);
}
// ================= 調べる =================
const l394Def = (id, label, use) => { SPRITE_LABEL[id] = s => l394 && !l394.busy ? typeof label === 'function' ? label(s, l394) : label : ''; SPRITE_USE[id] = s => { if (!l394.busy) use(s, l394); }; };
l394Def('l394door', s => s.hut.open ? '[E] 扉を閉める' : '[E] 小屋の扉を開ける', s => { const h = s.hut; if (h.open) { const q = l394Loc(h, cam.x, cam.y); if (Math.abs(q[0]) < .5 && Math.abs(q[1] + L394.HD) < .3) return; } h.open = !h.open; noiseHit(.5, 'bandpass', 380, 7, .14, .1); noiseHit(.12, 'lowpass', 220, 1, .3); });
l394Def('l394wall', s => s.site.kind === 'white' ? '' : '[E] 壁に耳を近づける', (s, L) => { if (s.site.kind === 'still') { L.ear = 0; return toast('……何も聞こえない。', 3.5); } L.ear = 5; L.grind = 0; toast('羽の回る音に混じって、ゴリゴリと、石臼で何かを挽くような音がする。……中には、誰が？', 6); });
l394Def('l394sack', '[E] 麻袋を調べる', () => { rustle(); toast('空の麻袋が、何枚か重ねて置いてある。広げれば、大人ひとりが入れるくらい大きい。', 5); });
l394Def('l394crate', '[E] 木箱を調べる', (s, L) => { rustle(); L.cr = (L.cr || 0) + 1; toast(['赤いチューリップの、花の部分だけが、箱からあふれるほど詰まっている。', 'どの花も、今摘んだばかりのように鮮やかだ。茎も葉も、どこにも見当たらない。', '底まで探ってみた。……花だけだ。'][Math.min(2, L.cr - 1)], 5); });
l394Def('l394shelf', '[E] 棚を調べる', () => toast('棚に並んでいるのも、花の詰まった木箱だけだ。', 3.5)); l394Def('l394shear', '[E] 園芸バサミを見る', () => toast('少し錆びた園芸バサミ。刃に、赤い汁の跡が残っている。……花のものだ。', 5));
l394Def('l394water', s => s.hut.bottles ? '[E] 水のペットボトルを取る' : '', s => { const h = s.hut; if (!h.bottles) return; h.bottles--; h.bq.pop(); l110s.bagW++; l110Save(); noiseHit(.12, 'bandpass', 900, 3, .12); toast(`水のペットボトルを鞄に入れた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 4); });
l394Def('l394win', '[E] 窓の外を眺める', (s, L) => { const h = s.hut, x = h.c * s.e, y = h.s * s.e; cam.a = Math.atan2(y, x); cam.pitch = 0; toast(L.saw ? '小麦色の場所は、まだそこにある。' : pick(['赤い花が、窓の外いっぱいに揺れている。', '花の波が、向こうから順に、こちらへ寄せてくる。', '風車の影が、ゆっくりと畑を横切っていく。']), 4); });
l394Def('l394stair', '[E] 階段を上る', (s, L) => {
  L.busy = true; state = 'transition'; setPrompt(''); const h = s.hut, M = L394.M, x0 = cam.x, y0 = cam.y, h0 = cam.h, a1 = Math.atan2(h.c, -h.s), a0 = cam.a + Math.atan2(Math.sin(cam.a - a1), Math.cos(cam.a - a1)) * 0, da = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)), bx = x0 + l394D(h.x + M - x0), by = y0 + l394D(h.y + M - y0); let t = 0, k = 0;
  animFn = dt => { t += dt; const q = Math.min(1, t / 2.6), y = -.95 + q * 1.35; cam.a = a0 + da * Math.min(1, t * 2); cam.x = x0 + (bx - y * h.s - x0) * Math.min(1, t * 3); cam.y = y0 + (by + y * h.c - y0) * Math.min(1, t * 3); cam.h = h0 + Math.max(0, q - .12) * 1.05; if (t > k * .36 && k < 7) stairStep(k++); };
  setTimeout(() => { if (scene === 'level394' && l394 === L) { L.busy = false; l394Out('Level 232 η', '四角い穴をくぐると、よその家の中だった。畳まれた洗濯物と、消えたテレビ。……窓の外は、もう赤くない。', l394Front(h), 1.3); } }, 2000);
});
l394Def('l394pond', '[E] 池のそばにしゃがむ', (s, L) => l394Pond(L));
async function l394Pond(L) {
  if (state === 'talk') return; talkOpen(); L.busy = true; let k = await ask(['手を洗う', '水を飲む', '匂いをかぐ', 'やめる'], '', '水は、かすかに赤い。底には、葉や茎が敷き詰められている。'); if (l394 !== L || scene !== 'level394') return; L.busy = false; if (TALK.on) talkClose(); L.px = cam.x; L.py = cam.y;
  if (k === 0) { noiseHit(.5, 'bandpass', 760, 2, .14, .05); toast('土の汚れが、きれいに落ちた。……ぬるくて、少しとろみがある。', 4.5); } else if (k === 2) toast('甘い香りの下に、葉をすり潰したような、青臭い匂いがある。飲み水には、向かなそうだ。', 5);
  else if (k === 1) { gulp(); toast('青臭く、ぬるい。……とろりと、のどに残る。', 4); if (!cheat.god) setTimeout(() => { if (scene === 'level394' && l394 === L) { L.belly = 25; toast('腹が、きりきりと痛みだした。しばらく、ゆっくりしか歩けない。', 4.5); } }, 5000); }
}
