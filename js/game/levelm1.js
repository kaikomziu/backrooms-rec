// ---------- Level -1η（無人地階） ----------
// ・地下 1 階（エレベーターホール）・地下 2 階（ホテルのロビーと廊下）・地下 3 階（ロッカールーム）。理解度 65%・危険度 2/5。だれもいない
// ・階の行き来は、連絡階段を歩く。段の途中で、同じ形の吹き抜けの写しへ移す（m1Climb）
// ・地下 1 階のエレベーターは安全そうに見えるが、着くのは危険な階層だけ。まれに、似た別の階層へずれる（M1_LIFTS）
// ・出口：エレベーター・通路の突き当たりの扉 → 作ってある危険な階層 ／ -1.5η・66η・6210η・190η・-8η・480η・-3η・-7η・1.1η は、行き先を作って登録すると現れる
// ・出口（この作品だけ）：踊り場の磨かれた手すりを滑り下りる → Level -10000η
// ・入口：-1.5η の扉 → 地下 2 階と 3 階の間の踊り場。0η・15η・66η・-61η は未作成（着く場所だけ用意してある：M1_IN）
let levelm1 = null, lm1 = null;
const M1_IN = { m15: 'm2', l0n: 'b2', l15n: 'b1', l66n: 'b3', lm61: 'm1' }, lm1On = L => scene === 'levelm1' && lm1 === L;
const lm1Say = (id, s, sec = 5) => { const L = lm1; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1.5; toast(s, sec); return true; };
const lm1I = (x = cam.x, y = cam.y) => Math.floor(y) * levelm1.MW + Math.floor(x), lm1Kind = () => levelm1.plateAt.has(lm1I()) ? 6 : levelm1.kindAt[lm1I()];
const lm1Dirty = (...o) => { for (const q of o) if (q && q.part) q.part.ok = false; };

function enterLevelm1(how = '') {
  const w = buildLevelm1(levelSeed()); w.seed = lastSeed; levelm1 = w; world = w; scene = 'levelm1'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false;
  const at = M1_IN[how] || (/^at_/.test(how) ? how.slice(3) : 'any'), L = lm1 = { how, t: 0, msg: {}, quiet: 0, walk: 0, busy: false, amb: 2, odd: 24, opened: {}, key: false, glasses: false, hum: -1, gloss: 0 };
  setLevelName('LEVEL -1η'); saveProgress('levelm1'); placePlayer(w.spots[at] || w.spots.b2); L.px = cam.x; L.py = cam.y; l2Build(w, 90); lm1Pre(w);
  state = 'transition'; doGlitch(.4); fadeTo(0, 2, '#000'); setTimeout(() => { if (lm1On(L) && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  setTimeout(() => {
    if (!lm1On(L)) return; L.quiet = L.t + 7; const pl = w.plateAt.has(lm1I()), f = m1Floor(cam.x, cam.y);
    toast(how === 'rewind' ? '……テープはここから続いている。地下の建物だ。だれもいない。' : how === 'm15' ? '扉の先は、階段の踊り場だった。……人の声が、背中のほうで途切れた。上にも下にも、階段が続いている。' : pl ? '階段の踊り場だ。……上にも下にも、続いている。足音は、自分のものだけだ。' : ['エレベーターの並ぶ、静かなホールだ。灯りは点いている。……人の姿は、無い。', '古いホテルのロビーのような部屋だ。灯りは点いているのに、だれもいない。', 'ロッカーが、何列も並んでいる。……窓は無い。地下のようだ。'][f], 5.5);
  }, 1500);
}
// 足音：石 / 絨毯 / 光る床 / 絨毯 / タイル / コンクリート / 鉄の段
function lm1Step() {
  const k = lm1Kind(); if (k === 6) { noiseHit(.05, 'bandpass', 900 + Math.random() * 200, 3, .13); noiseHit(.22, 'bandpass', 310, 7, .11, .004); return; }
  if (k === 1 || k === 3) return noiseHit(.09, 'lowpass', 330, 1, .17, .012); const hi = [1900, 0, 1350, 0, 1600, 800][k] || 1000; noiseHit(.05, 'bandpass', hi + Math.random() * 250, 1.6, k === 5 ? .07 : .13); noiseHit(.09, 'lowpass', 210, 1, .2); if (k !== 5) setTimeout(() => { if (scene === 'levelm1') noiseHit(.12, 'bandpass', hi * .8, 1.4, .025, .01); }, 170);
}

function updateLevelm1(dt) {
  const L = lm1, w = levelm1; if (!L || !w) return; L.t += dt; lm1Climb(L, w, dt); lm1Leaves(L, w, dt); l2Build(w, LDM ? 1 : 2); lm1Hum(L, w, dt); if (state !== 'game') return;
  const moved = Math.hypot(cam.x - L.px, cam.y - L.py); L.px = cam.x; L.py = cam.y; L.walk += moved; const k = lm1Kind();
  if (k === 6) lm1Say('st', '鉄の階段だ。段の縁が、すり減っている。……ずいぶん多くの人が、使ったらしい。', 5);
  if (k === 0 && L.walk > 7) lm1Say('b1', '「避難経路 地上 1F」。どのエレベーターにも、同じ案内が付いている。……ずいぶん、親切だ。', 5.5);
  if (k === 5) lm1Say('ps', 'エレベーターの無い、細い通路だ。灯りが、半分しか点いていない。', 4.5);
  if (k === 2) lm1Say('co', 'クリーム色に塗られたブロックの壁。床だけが、磨いたばかりのように光っている。', 5);
  if (k === 3) lm1Say('ho', 'ホテルの廊下だ。……客室の扉が、一つも無い。', 4.5);
  if (k === 1 && L.walk > 5) lm1Say('b2', '呼び鈴も、鍵の棚もある。いつ客が来てもいいように、片付いている。……ほこりだけが、薄く積もっている。', 5.5);
  if (k === 4 && L.walk > 5) lm1Say('b3', 'ロッカーが、部屋ごとに並び方を変えて、どこまでも続いている。', 4.5);
  if (L.walk > 130) lm1Say('same', '扉の先に、また同じような部屋。……来た道を、覚えておいたほうがいい。', 5);
  lm1Sound(dt, L, k); if (lm1On(L) && !L.busy) setPrompt(useLabel());
}
// ---------- 連絡階段 ----------
function lm1Climb(L, w, dt) {
  let z = lm1Kind() === 2 ? .03 : 0; const pl = w.plateAt.get(lm1I());
  if (pl) {
    let { u, v } = m1UV(pl, cam.x, cam.y), s = m1Step(pl.id, u, v); z = s.z;
    if (s.k > .54 && pl.S.c[s.to]) { const a = pl.S.c[pl.id], b = pl.S.c[s.to], q = s.to > pl.id ? M1.H : -M1.H; cam.x += b.x - a.x; cam.y += b.y - a.y; cam.h += q; z += q; L.px += b.x - a.x; L.py += b.y - a.y; l2Build(w, 4); }
    lm1Pre(w);
  }
  const h = w.eye + z; cam.h += (h - cam.h) * (1 - Math.exp(-dt * 16)); cam.h = Math.max(.08, Math.min(.94, cam.h));
}
// 隣の写しを、先に組み立てておく（移った瞬間に引っかからないように）
function lm1Pre(w) { const pl = w.plateAt.get(lm1I()); if (!pl) return; for (const id of [pl.id, pl.id - 1, pl.id + 1]) { const o = w.objsM1.find(o => o.kind === 'shaft' && o.S === pl.S && o.id === id), p = o && o.part; if (!p || p.ok) continue; const r = p.make(); p.q = r.q; p.fine.q = r.fine; p.ok = true; if (id !== pl.id) return; } }

// ---------- 扉とエレベーターの戸の動き ----------
function lm1Clank(v) { noiseHit(.08, 'bandpass', 520, 5, v, .002); noiseHit(.22, 'lowpass', 180, 1.5, v * .8, .003); }
function lm1Ding(v) { blip(1046, .7, 'sine', v); setTimeout(() => { if (scene === 'levelm1') blip(784, 1, 'sine', v * .8); }, 260); };
function lm1Leaves(L, w, dt) {
  for (const D of w.doors) {
    const d = Math.hypot(D.x + .5 - cam.x, D.y + .5 - cam.y); if (D.want && !L.busy && d > (D.shaft ? 1.5 : 2.7)) { D.want = 0; w.map[D.i] = T_M1DOOR; if (d < 6) setTimeout(() => { if (lm1On(L)) lm1Clank(.1); }, 380); }
    if (D.k !== D.want) { D.k = D.want > D.k ? Math.min(1, D.k + dt / .45) : Math.max(0, D.k - dt / .4); lm1Dirty(...D.leaf); if (D.want && D.k > .45) w.map[D.i] = 0; }
  }
  for (const e of w.exits) if (e.want && e.k < 1 && e.leaf) { e.k = Math.min(1, e.k + dt / .6); lm1Dirty(...e.leaf); }
  for (const l of w.lifts) {
    if (l.want && !L.busy && Math.hypot(l.x - cam.x, l.y - cam.y) > 3.4) { l.want = 0; l.call = false; lm1Dirty(l.parts[0]); }
    if (l.k === l.want) continue; l.k = l.want > l.k ? Math.min(1, l.k + dt / 1.1) : Math.max(0, l.k - dt / 1.1); lm1Dirty(l.parts[1]); w.map[l.i] = l.k > 0 ? 0 : T_M1LIFT;
  }
}
const lm1Lift = () => scene === 'levelm1' && levelm1.lifts.find(l => l.i === lm1I()) || null;
CELL_USE[T_M1DOOR] = { label: c => { if (!lm1 || lm1.busy) return ''; const D = levelm1.doors.find(d => d.i === c.i); if (!D || D.want) return ''; return !D.shaft ? '[E] 扉を開ける' : lm1Kind() === 6 ? `[E] 「B${m1Floor(cam.x, cam.y) + 1}」の扉を開ける` : '[E] 階段室の扉を開ける'; }, use: c => { const D = levelm1.doors.find(d => d.i === c.i); if (!D || D.want) return; D.want = 1; lm1.nd = (lm1.nd || 0) + 1; lm1Clank(.2); noiseHit(.5, 'bandpass', 430, 4, .05, .15); } };
CELL_USE[T_M1LIFT] = { label: c => { const l = lm1 && !lm1.busy && levelm1.lifts.find(l => l.i === c.i); return l && !l.call ? '[E] エレベーターを呼ぶ' : ''; }, use: c => {
  const L = lm1, l = levelm1.lifts.find(l => l.i === c.i); if (!l || l.call) return; l.call = true; lm1Dirty(l.parts[0]); blip(1400, .05, 'sine', .04); noiseHit(1.8, 'lowpass', 150, 1, .16, .6);
  setTimeout(() => { if (!lm1On(L) || !l.call) return; lm1Ding(.045); l.want = 1; levelm1.map[l.i] = 0; noiseHit(1, 'bandpass', 700, 2, .07, .2); lm1Say('lift', '戸が開いた。中は明るく、きれいに掃除されている。……「1F」のボタンだけが、光っている。', 5); }, 1700);
} };
// かごの中：1F を押す
FLOOR_USE.push({ label: () => { const l = lm1Lift(); return l && !lm1.busy && l.k > .9 ? '[E] 「1F」のボタンを押す' : ''; }, use: () => {
  const L = lm1, l = lm1Lift(), w = levelm1; if (!l || L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); blip(1400, .05, 'sine', .04); l.want = 0; noiseHit(1, 'bandpass', 700, 2, .07, .2);
  const to = lm1Pick(l.to, true); toast('戸が閉まり、かごが動き出した。……階数の表示は、「B1」のままだ。', 4.5); setTimeout(() => { if (lm1On(L)) noiseHit(4, 'lowpass', 120, 1, .3, 1); }, 1100);
  setTimeout(() => { if (lm1On(L)) { toast('上がっているはずなのに、体が、下へ引かれている。', 3.5); doGlitch(.3); fadeTo(1, 1.8, '#000'); } }, 4300); setTimeout(() => { if (lm1On(L)) lm1Go(to); }, 6700);
} });
// ふだんの行き先か、まれに、似た別の階層。up：「地上 1 階」のエレベーター（ごくまれに Level 254η）
function lm1Pick([a, b], up) { const r = Math.random(); if (up && r < .04 && l20Has('Level 254 η')) return 'Level 254 η'; return (r > .8 ? [b, a] : [a, b]).find(n => l20Has(n)); }
function lm1Go(to) { animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.pitch = 0; l20Go(to, 'm1'); }
function lm1Out(text, sec, col, to) { const L = lm1; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); toast(text, 4.5); fadeTo(1, sec, col); setTimeout(() => { if (lm1On(L)) lm1Go(to); }, sec * 1000 + 700); }
CELL_USE[T_M1EX] = { label: c => { const e = lm1 && !lm1.busy && levelm1.exits.find(q => q.i === c.i); return e ? '[E] ' + (e.vault ? '「貯蔵庫」の扉を開ける' : e.lb) : ''; }, use: c => {
  const L = lm1, e = levelm1.exits.find(q => q.i === c.i); if (!e || L.busy) return;
  if (e.vault && !L.key) { lm1Clank(.12); return toast('鍵が掛かっている。……鍵穴のまわりが、青く塗られている。', 4); }
  e.want = 1; lm1Clank(.22); lm1Out(e.vault ? '青い鍵が、回った。……扉の向こうから、冷えた空気が流れてくる。' : e.tx, 1.6, '#000', e.lifts ? lm1Pick(e.lifts) : e.to);
} };
// 薄暗いメガネ（行き先の Level -7 η が登録されたときだけ落ちている）
const lm1Dim = () => scene === 'levelm1' && lm1 && !lm1.busy && lm1.glasses && lm1Kind() === 5;
FLOOR_USE.push({ label: () => lm1Dim() ? '[E] 薄暗いメガネをかける' : '', use: () => { if (!lm1Dim()) return; lm1.glasses = false; doGlitch(.3); lm1Out('メガネをかけた。通路の灯りが、一つずつ暗くなっていく。……外しても、暗いままだ。', 2.2, '#000', 'Level -7 η'); } });

// ---------- 音：空調・遠くのチャイム・水道管 ----------
function lm1Hum(L, w, dt) { const k = lm1Kind(), g = [.3, .05, .3, .04, .13, .05, 0][k] || 0; w.gloss += (g - w.gloss) * (1 - Math.exp(-dt * 3)); if (w.gloss < .01) w.gloss = .01; if (k !== L.hum && humGain) { L.hum = k; humGain.gain.setTargetAtTime([.01, .007, .016, .008, .014, .018, .012][k] || .01, actx.currentTime, .6); } }
function lm1Sound(dt, L, k) {
  if ((L.amb -= dt) < 0) { L.amb = 3.6 + Math.random() * 2; noiseHit(4.6, 'lowpass', 260, .6, .045, 1.8); } if ((L.odd -= dt) > 0) return; L.odd = 30 + Math.random() * 40;
  if (k === 0 || k === 5) { lm1Ding(.012); lm1Say('ding', '……遠くで、エレベーターの着く音がした。だれも、呼んでいないのに。', 4.5); } else if (k === 4) { for (let i = 0; i < 4; i++) setTimeout(() => { if (lm1On(L)) noiseHit(.12, 'bandpass', 380 - i * 30, 9, .07, .004); }, i * 330 + Math.random() * 90); lm1Say('pipe', '壁の中で、水道管が鳴った。……どこかで、まだ水が使われているのだろうか。', 5); } else if (k === 6) noiseHit(1.2, 'bandpass', 240, 8, .05, .2); else { noiseHit(2.6, 'lowpass', 420, 1, .05, .9); if (k === 1) lm1Say('m2', 'この内装を、どこかで見た気がする。……もっと嫌な場所に、よく似ている。ここには、何もいないけれど。', 5.5); }
}

// ================= 触れるもの =================
const M1_LAB = { bench: '長椅子で休む', bin: 'ごみ箱を調べる', guide: '案内板を見る', sofa: 'ソファで休む', counter: '受付を調べる', clock: '柱時計を見る', cart: '荷物台車を調べる', pic: '絵を見る', lockers: 'ロッカーを開ける', sink: '蛇口をひねる', scale: '体重計に乗る', scar: '床の跡を調べる', bump: '天井に向かって、跳んでみる' }, M1_IT = { water: 'アーモンドウォーターを拾う', food: '缶詰を拾う', cell: '電池を拾う', glasses: '薄暗いメガネを拾う' };
// 扉を正面に見ているときは、そばの物より扉を優先する。かごの中では、ボタンだけ
const lm1Cell = () => { if (lm1Lift()) return FLOOR_USE.find(f => f.label()) || { label: () => '', use() {} }; const c = facingCell(1.1), u = c && (c.t === T_M1DOOR || c.t === T_M1LIFT || c.t === T_M1EX) && CELL_USE[c.t]; return u && u.label(c) ? { label: () => u.label(c), use: () => u.use(c) } : null; };
const lm1See = s => { for (let k = 1; k < 8; k++) if (solid(cam.x + (s.x - cam.x) * k / 8, cam.y + (s.y - cam.y) * k / 8)) return false; return true; };       // 壁の向こうの物は、調べられない
SPRITE_LABEL.m1obj = s => { const L = lm1, o = s.src; if (!L || L.busy) return ''; const c = lm1Cell(); if (c) return c.label(); if (!lm1See(s)) return ''; return '[E] ' + (o.kind === 'item' ? M1_IT[o.it] : o.blue && !L.key ? '青いロッカーを開ける' : M1_LAB[o.kind]); };
function lm1Give(k) { rustle(); if (k === 'cell') { addBattery(.45); return toast('電池だ。ライトの残りが増えた。', 3.5); } l110s[k === 'water' ? 'bagW' : 'bagF']++; l110Save(); toast(`${k === 'water' ? 'アーモンドウォーター' : '缶詰'}を鞄に入れた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 4); }
function lm1Find(id, L, rate, none) { if (L.opened[id]) return toast('もう調べた。', 2); L.opened[id] = 1; rustle(); const h = l2Hash(id * 1.7, levelm1.seed % 977, 3); if (h > rate) return toast(pick(none), 4); lm1Give(h < rate * .4 ? 'water' : h < rate * .75 ? 'food' : 'cell'); }
const M1_DO = {
  item(s, L) { const o = s.src; o.gone = true; levelm1.sprites.splice(levelm1.sprites.indexOf(s), 1); if (o.it !== 'glasses') return lm1Give(o.it); L.glasses = true; rustle(); toast('レンズの黒い、薄暗いメガネだ。……ここでは、かける気になれない。もっと暗い、細い通路なら。', 5); },
  bench() { rustle(); toast(pick(['腰を下ろした。……エレベーターは、一台も来ない。', '少し休んだ。空調の音だけが、続いている。']), 4); }, sofa() { rustle(); toast(pick(['体が沈む。……革ではなく、古い布の匂いがする。', '少し休んだ。だれかが来る気配は、まったく無い。', 'ここで眠ってしまっても、起こしに来る人はいない。']), 4); },
  bin: (s, L) => lm1Find(s.src.base, L, .16, ['空だ。袋だけが、新しい。', '折れた切符のような紙が 1 枚。……行き先は、印刷されていない。']),
  guide() { toast('案内板だ。「B1 エレベーターホール」。その上に、大きく「1F 地上」。……B2 から下のことは、何も書かれていない。', 5.5); },
  counter(s, L) { if (!L.bell) { L.bell = 1; blip(2093, 1.3, 'sine', .05); return toast('呼び鈴を鳴らした。澄んだ音が、廊下の奥まで届いて、消えた。……だれも、来ない。', 5); } if (L.opened[s.src.base]) return toast('宿帳は、どのページも白い。', 3); lm1Find(s.src.base, L, .5, ['宿帳を開いた。日付だけが並んでいて、名前の欄は、全部空いている。']); },
  clock() { noiseHit(.03, 'bandpass', 1500, 6, .1); toast(`柱時計は、動いている。……${['3 時 40 分', '9 時 10 分', '12 時ちょうど'][levelm1.seed % 3]}。昼なのか夜なのかは、分からない。`, 4.5); }, cart: (s, L) => lm1Find(s.src.base, L, .4, ['鞄は、どれも空だ。……重さだけは、だれかが使っていた鞄の重さだ。']),
  pic: s => toast(['丘と、低い空の絵だ。……どこにも、建物が描かれていない。', '夕方の野原の絵だ。地平線だけが、少し傾いている。', '夜の湖の絵だ。額の裏には、何も隠されていない。'][s.src.base % 3], 4.5),
  lockers(s, L) { if (s.src.blue && !L.key) { L.key = true; rustle(); blip(1800, .2, 'sine', .03); return toast('青いロッカーの中に、青い鍵が 1 本だけ掛かっていた。……札に「貯蔵庫」とある。上の階だろうか。', 5.5); } lm1Clank(.13); lm1Find(s.src.base + (s.side < 0 ? 5000 : 0), L, .15, ['空だ。……中の壁に、鍵の跡だけが付いている。', 'ハンガーが 1 本、揺れている。', '空だ。隣も、その隣も、たぶん同じだろう。', '畳んだ作業着が入っていた。名札は、白いままだ。']); },
  sink() { noiseHit(1.6, 'bandpass', 1900, .8, .12, .1); toast('水が出た。濁ってはいないが、飲む気にはなれない。……鏡は、くもっている。', 4.5); }, scale(s, L) { L.kg = (L.kg || 0) + 1; toast(L.kg > 1 ? '針は、さっきと少し違う所で止まった。' : '針が揺れて、止まった。……目盛りの数字が、すり減っていて読めない。', 4); },
  scar(s, L) { if (L.scar) return toast('赤い塗料の粉が、指に付いた。', 3); L.scar = 1; toast('ロッカーが 4 つ、並んでいた跡だ。縁に、赤い塗料が残っている。……調べていた人の記録板とケーブルが、跡の所で、すっぱり切れている。', 7.5); },
  // 天井に頭をぶつける（行き先の Level 480 η が登録されたときだけ、傷んだ天井がある）
  bump(s, L) { L.busy = true; state = 'transition'; setPrompt(''); const h = cam.h; let t = 0; animFn = dt => { t += dt; cam.h = Math.min(.92, h + Math.sin(Math.min(1, t / .28) * 1.57) * .42); if (t < .28) return; animFn = null; noiseHit(.2, 'lowpass', 160, 2, .6, .002); doGlitch(.5); L.busy = false; lm1Out('頭を、思いきりぶつけた。……目の前が、白くなる。', 1.1, '#fff', 'Level 480 η'); }; },
};
SPRITE_USE.m1obj = s => { const L = lm1; if (!L || L.busy) return; const c = lm1Cell(); if (c) return c.use(); if (lm1See(s)) M1_DO[s.src.kind](s, L); };

// ---------- 踊り場の手すり → Level -10000η ----------
// 記事では「Level -999η の手すりを、最下階まで滑り下りる」と着く。その -999η が未作成なので、それまでの代わり（この作品だけの入口）。-999η を登録すると、ここは消える
const lm1Rail = () => { if (scene !== 'levelm1' || !lm1 || lm1.busy || state !== 'game' || l20Has('Level -999 η') || !l20Has('Level -10000 η')) return false; const pl = levelm1.plateAt.get(lm1I()); if (!pl || pl.id % 2 === 0) return false; const { u, v } = m1UV(pl, cam.x, cam.y), o = pl.S.o; return u > M1.U1 - .15 && Math.abs(v - 1) < .5 && Math.cos(cam.a) * o[0] + Math.sin(cam.a) * o[1] < -.6; };
FLOOR_USE.push({ label: () => { if (!lm1Rail()) return ''; lm1Say('rail', '手すりが、そこだけ、鏡のように磨かれている。……映っているのは、白と黒の、市松模様だ。', 5.5); return '[E] 手すりに腰かけて、滑り下りる'; }, use: () => { if (!lm1Rail()) return; noiseHit(1.6, 'bandpass', 900, .8, .16, .3); const L = lm1, z = cam.h; lm1Out('手すりに腰かけて、手を離した。……下の階を過ぎても、止まらない。', 2, '#000', 'Level -10000 η'); let t = 0; animFn = dt => { if (!lm1On(L)) { animFn = null; return; } t += dt; cam.h = Math.max(.12, z - t * t * .3); }; } });
