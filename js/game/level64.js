// ---------- Level 64η（放浪路） ----------
// ・内側から青白く光る柱が等間隔に並ぶ、明るい地下の広い空間。小部屋や店がつながる。危険度 2/5。生き物はいない
// ・扉を開けると、一定の確率で、まったく別の扉の先に出る（L64P.jump）。法則は無い。まれに Level 8η に出る（L64P.out）
// ・だれかが付けた目印は、見ていない間に消える。ときどき電磁パルスで映像が乱れる
// ・長くいると、方向感覚と、さっきまでの記憶があやしくなる（l64Lapse）
// ・不審な音がする。姿は無い。残された持ち物だけが、ところどころにある
// ・出口：扉 → まれに Level 8η ／ 駅のホームのベンチで眠る → Level 20η ／ レストランの扉 → 6.1η・光る柱 → Electric Light η・前衛芸術展 → 65η・煙草 → 69η・見覚えのない扉 → 966η・大理石のドア → -753η は、行き先を作って登録すると現れる
// ・入口：Level 8η の、白く光って見える壁 ／ Level 20η の普通列車 ／ Level 63η のフェンス（63η が登録されると、向こうからつながる） ／ 49η・966η は未作成
let level64 = null, l64 = null;
const L64P = { jump: .24, out: .05, step: .012, free: 3 }, L64TO = { lamp: 'Level Electric Light η', cig: 'Level 69 η' };      // free：最初の何回かは、8η へ出ない / step：扉を開けるたびに、8η へ出やすくなる
const l64On = L => scene === 'level64' && l64 === L, l64Say = (id, s, sec = 5) => { const L = l64; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1.5; toast(s, sec); return true; };
const l64D = (o, x = cam.x, y = cam.y) => Math.hypot(l64Near(o.x + L64.M - x), l64Near(o.y + L64.M - y));      // o：一周ぶんの座標で持つ物

function enterLevel64(how) {
  const w = buildLevel64(levelSeed()); w.seed = lastSeed; level64 = w; world = w; scene = 'level64'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false;
  const L = l64 = { how, t: 0, msg: {}, quiet: 0, walk: 0, busy: false, doors: 0, amb: 2, odd: 26, emp: 48, pulse: 0, lapse: 130, step: 0, follow: 0, sit: null, opened: {} };
  setLevelName('LEVEL 64η'); saveProgress('level64'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; l2Build(w, 90); if (humGain) humGain.gain.setTargetAtTime(.012, actx.currentTime, .5);
  state = 'transition'; doGlitch(.4); fadeTo(0, 2.2, '#fff'); setTimeout(() => { if (l64On(L) && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const m = { train: '扉が閉まり、電車はトンネルの奥へ走り去った。……降りた所は、もう駅ではない。光る柱の並ぶ、広い地下の通路だ。', rewind: '……テープはここから続いている。光る柱の並ぶ、地下の通路だ。', l8n: '壁をすり抜けた。……白い金属の壁と、内側から光る柱。さっきまでの通路では、ない。' }; setTimeout(() => { if (l64On(L)) { L.quiet = L.t + 7; toast(m[how] || (/^l63/.test(how || '') ? '網の感触が消えて、固い床に落ちた。……光る柱が、等間隔に並んでいる。' : '明るい、地下の通路だ。光る柱が、等間隔に並んでいる。……人の姿は、無い。'), 5.5); } }, 1700);
}
function l64Step(soft) { const k = typeof soft === 'number' ? soft : 1; noiseHit(.05, 'bandpass', 1700 + Math.random() * 300, 1.6, .15 * k); noiseHit(.09, 'lowpass', 200, 1, .22 * k); setTimeout(() => { if (scene === 'level64') noiseHit(.12, 'bandpass', 1300, 1.4, .035 * k, .01); }, 190); }

function updateLevel64(dt) {
  const L = l64, w = level64; if (!L || !w) return; L.t += dt;
  if (state === 'game') l64Wrap(L, w); l2Build(w, 3); if (w.slide) l64Slide(w, dt); l64Lamps(L, w); if (state !== 'game') return;
  const moved = Math.hypot(cam.x - L.px, cam.y - L.py); L.px = cam.x; L.py = cam.y; L.walk += moved; if (L.sit && Math.hypot(cam.x - L.sit.x, cam.y - L.sit.y) > .03) L.sit = null;
  const h = w.eye - (L.sit ? .15 : 0); cam.h += (h - cam.h) * (1 - Math.exp(-dt * 7));
  // ---- 気づくこと ----
  if (L.walk > 16) l64Say('wide', '横へ、横へと広がっている。……看板も案内図もあるのに、文字だけが読めない。', 5.5); if (L.walk > 70) l64Say('same', '形は変わっていない。地図は、作れるはずだ。……なのに、さっき通った場所が思い出せない。', 6);
  const g = l64Base().rg[l64I(cam.x - L64.M, cam.y - L64.M)]; if (g === 4) l64Say('plat', '駅のホームだ。線路は、両側とも暗いトンネルに消えている。……電車の来る気配は無い。', 5.5);
  l64Marks(L, w); l64Pulse(dt, L); l64Sound(dt, L, moved);
  if ((L.lapse -= dt) < 0) { L.lapse = 120 + Math.random() * 90; if (!L.sit && L.quiet < L.t) l64Lapse(L, w); }
  const hd = w.exits.find(e => w.hidden[e.id]); if (hd && L.walk > 170 && l64D(hd) > 9) { delete w.hidden[hd.id]; for (let y = 0; y < w.MH; y++) for (let x = 0; x < w.MW; x++) if (l64I(x - L64.M, y - L64.M) === hd.i && x && y && x < w.MW - 1 && y < w.MH - 1) w.map[y * w.MW + x] = T_L64EX; toast('……どこかで、扉の閉まる音がした。', 4); l64Clank(.3); }
  if (l64On(L) && !L.busy) setPrompt(useLabel());
}
// 真ん中の一周ぶんから出たら反対側へ。部品の写しはちょうど一周の 2 倍ぶんなので、1 つずつ反対側へ移せば、抜けは出ない
function l64Wrap(L, w) {
  const { M, P, E } = L64, dx = cam.x < M ? P : cam.x >= M + P ? -P : 0, dy = cam.y < M ? P : cam.y >= M + P ? -P : 0; if (!dx && !dy) return;
  cam.x += dx; cam.y += dy; L.px += dx; L.py += dy; if (L.sit) { L.sit.x += dx; L.sit.y += dy; }
  for (const p of w.lazy) { const mx = dx ? (p.o.x < P + E ? P : -P) : 0, my = dy ? (p.o.y < P + E ? P : -P) : 0; for (const o of [p, p.fine, p.o]) { o.x += mx; o.y += my; } for (const Q of [p.q, p.fine.q]) for (const q of Q) for (let k = 0; k < 12; k += 3) { q.P[k] += mx; q.P[k + 1] += my; } }
}
// 切れかけた柱のちらつき
function l64Lamps(L, w) { const k = Math.sin(L.t * 2.1) + Math.sin(L.t * 23) * .6 + Math.sin(L.t * 7.3) * .5 > .9 ? .5 : 1; if (k === L.fk) return; L.fk = k; for (const p of w.lazy) if (p.o.flick) for (const q of p.q) if (q.lamp) { if (!q.c0) q.c0 = [q.cr, q.cg, q.cb]; [q.cr, q.cg, q.cb] = q.c0.map(v => v * k); } }

// ================= 扉 =================
const l64Clank = v => { noiseHit(.09, 'bandpass', 420, 5, v, .002); noiseHit(.3, 'lowpass', 170, 1.5, v * .9, .003); };
const l64Key = c => l64I(c.cx - L64.M, c.cy - L64.M);
function l64Slide(w, dt) { const s = w.slide; s.t = Math.min(1, s.t + dt / .5); const q = s.t * s.t * (3 - 2 * s.t) * .46; const r = l64Make(w, { ...s.o, kind: 'slid', off: q }); w.parts.push({ x: s.o.x, y: s.o.y, r: 1, far: 20, q: r.q.concat(r.fine) }); }
L64O.slid = (C, o) => L64O.leaf(C, o, null, o.off);
// 目の前の戸を横へ滑らせる
function l64OpenLeaf(w, key) { const p = w.lazy.filter(p => p.o.kind === 'leaf' && (p.o.ex || p.o.door) === key).sort((a, b) => Math.hypot(a.x - cam.x, a.y - cam.y) - Math.hypot(b.x - cam.x, b.y - cam.y))[0]; if (p) w.slide = { key, o: p.o, t: 0 }; noiseHit(.6, 'bandpass', 640, 2, .13, .12); setTimeout(() => { if (scene === 'level64') l64Clank(.2); }, 460); }
// 扉 d の、s 側（-1 / 1）に立つ場所
const l64Side = (d, s) => { const [a, b] = d.ax ? [0, 1] : [1, 0]; return { x: L64.M + l64M(d.x + a * s) + .5, y: L64.M + l64M(d.y + b * s) + .5, a: Math.atan2(b * s, a * s) }; };
CELL_USE[T_L64DOOR] = { label: () => l64 && !l64.busy ? '[E] 扉を開ける' : '', use: c => {
  const L = l64, w = level64, d = w.doors.find(q => q.i === l64Key(c)); if (!d || L.busy) return; L.busy = true; L.sit = null; state = 'transition'; setPrompt(''); L.doors++;
  const from = Math.sign(d.ax ? cam.y - c.cy - .5 : cam.x - c.cx - .5) || 1, r = Math.random(), out = L.doors > L64P.free ? L64P.out + (L.doors - L64P.free) * L64P.step : 0, go8 = r < out && l20Has('Level 8 η'), jump = !go8 && L.doors > 1 && (Math.random() < L64P.jump || L.doors === 4 && !L.jumps);
  l64OpenLeaf(w, d.id); setTimeout(() => { if (l64On(L)) fadeTo(1, .35, '#eaf2f5'); }, 260);
  setTimeout(() => {
    if (!l64On(L)) return; w.slide = null; if (go8) { animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; return enterLevel8n('l64'); }
    let to = l64Side(d, -from); if (jump) { const q = pick(w.doors.filter(e => e !== d && l64D({ x: e.x + .5, y: e.y + .5 }) > 12)); to = l64Side(q, Math.random() < .5 ? 1 : -1); L.jumps = (L.jumps || 0) + 1; }
    placePlayer(to); L.px = cam.x; L.py = cam.y; l2Build(w, 40); L.busy = false; state = 'game'; fadeTo(0, .5, '#eaf2f5'); if (!jump) return; L.quiet = L.t + 5; glitch = .12;
    toast(L.jumps === 1 ? '……ここは、隣の部屋ではない。扉の外から見えていた場所と、違う。' : L.jumps === 2 ? 'まただ。扉と扉の、つながり方が合わない。……決まりは、無いらしい。' : pick(['……また、知らない場所だ。', '振り返ると、扉はもう閉まっている。……戻っても、同じ所へは出ない。', 'どの扉から出てきたのか、もう分からない。']), 4.5);
  }, 720);
} };
CELL_USE[T_L64EX] = { label: c => { const e = level64 && level64.exits.find(q => q.i === l64Key(c)); return e && l64 && !l64.busy ? '[E] ' + L64_EXITS[e.id].lb : ''; }, use: c => { const e = level64.exits.find(q => q.i === l64Key(c)), E = L64_EXITS[e.id]; l64OpenLeaf(level64, e.id); l64Out(E.x, 1.5, '#000', () => l20Go(E.to, 'l64')); } };
function l64Out(text, sec, col, go) {
  const L = l64; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); toast(text, 4.5); fadeTo(1, sec, col);
  setTimeout(() => { if (!l64On(L)) return; animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.pitch = 0; go(); }, sec * 1000 + 700);
}
// 光る柱（行き先の Level Electric Light η が登録されたときだけ）
FLOOR_USE.push({ label: () => l64Pillar() ? '[E] 光る柱に、手をつく' : '', use: () => { if (!l64Pillar()) return; doGlitch(.5); l64Out('手が、光の中へ沈んだ。……まぶしい。体ごと、引き込まれていく。', 1.6, '#fff', () => l20Go(L64TO.lamp, 'l64')); } });
const l64Pillar = () => { if (scene !== 'level64' || !l64 || l64.busy || !l20Has(L64TO.lamp)) return null; const x = cam.x + Math.cos(cam.a) * .45, y = cam.y + Math.sin(cam.a) * .45; return l64Base().cols.find(c => Math.hypot(l64Near(c[0] + L64.M - x), l64Near(c[1] + L64.M - y)) < .3) || null; };

// ================= 異常 =================
// 目印：一度見て、目を離して離れると、消える
function l64Marks(L, w) { for (const m of w.marks) { if (m.gone) continue; const d = l64D(m); if (d < 5 && inView(cam.x + l64Near(m.x + L64.M - cam.x), cam.y + l64Near(m.y + L64.M - cam.y), 5, .7)) { m.seen = L.t; if (d < 3) l64Say('mark', '青いテープの矢印と、目印の置き物。……だれかが、道しるべを付けていったらしい。', 5); } else if (m.seen && d > 7 && L.t - m.seen > 3) { m.gone = true; m.lost = true; } }
  if (!L.msg.gone) { const m = w.marks.find(m => m.lost && l64D(m) < 2.6); if (m && inView(cam.x + l64Near(m.x + L64.M - cam.x), cam.y + l64Near(m.y + L64.M - cam.y), 3, .7)) l64Say('gone', '……矢印が、無い。確かに、ここにあった。剥がした跡も、残っていない。', 5.5); } }
// 電磁パルス：映像が乱れ、灯りが揺らぐ。ライトは消える
function l64Pulse(dt, L) {
  if ((L.emp -= dt) < 0) { L.emp = 65 + Math.random() * 60; L.pulse = 1.5; doGlitch(.55); noiseHit(1.3, 'lowpass', 90, 2, .3, .02); blip(3100, .5, 'sine', .012); if (vlight.on) { vlight.on = false; l64Say('light', '……ライトが、勝手に消えた。', 3); } else l64Say('emp', '映像が乱れた。……カメラだけではない。柱の光も、一瞬揺らいだ。強い電磁波が、来ている。', 5.5); }
  if (L.pulse > 0) { L.pulse -= dt; if (L.pulse < .7 && L.pulse + dt >= .7) glitch = .2; const k = Math.max(0, L.pulse / 1.5); lightLevel = settings.calm ? 1 - k * .15 : 1 - k * (.2 + Math.random() * .25); fxFilter = L.pulse > 0 ? `saturate(${(1 - k * .7).toFixed(2)}) contrast(${(1 + k * .25).toFixed(2)})` : ''; if (L.pulse <= 0) lightLevel = 1; }
}
// 方向感覚と、短い間の記憶が抜け落ちる：白くなって、気がつくと別の向きを見ている
function l64Lapse(L, w) {
  L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, .5, '#dfe8ec'); setTimeout(() => {
    if (!l64On(L)) return; const a = cam.a + (Math.random() < .5 ? 1 : -1) * (1.6 + Math.random() * 1.5); placePlayer({ x: cam.x, y: cam.y, a }); L.busy = false; state = 'game'; fadeTo(0, 1.1, '#dfe8ec'); L.quiet = L.t + 5; L.laps = (L.laps || 0) + 1;
    toast(L.laps === 1 ? '……今、どちらから歩いてきたんだっけ。' : pick(['……立ち止まっていた、ようだ。どのくらいの間だろう。', '何かを、探していたはずだ。……何を。', 'この柱は、数えた。……たぶん、数えた。', '……カメラの録画時間だけが、進んでいる。']), 4.5);
  }, 620);
}
// ---------- 音：灯りの唸り・遠い空調と、出どころの分からない音 ----------
function l64Sound(dt, L, moved) {
  if ((L.amb -= dt) < 0) { L.amb = 3.4 + Math.random() * 2; noiseHit(4.4, 'lowpass', 320, .6, .05, 1.7); }
  // 自分のものではない足音：歩いている間だけ続き、止まると、一歩だけ遅れて止まる
  if (L.follow > 0) { const walking = moved > dt * .3; if (walking) L.stopT = 0; else L.stopT = (L.stopT || 0) + dt; if ((L.step -= dt) < 0) { L.step = .56; if (L.follow === 1 || L.stopT > .7) { L.follow = 0; l64Say('foot', '……足音が、一つ多い。立ち止まると、向こうも止まった。後ろには、だれもいない。', 5.5); } else { L.follow--; l64Step(.4); } } }
  if ((L.odd -= dt) > 0) return; L.odd = 34 + Math.random() * 40; const k = Math.random();
  if (k < .34) { L.follow = 7; L.step = .4; L.stopT = 0; } else if (k < .56) { l64Clank(.16); setTimeout(() => { if (l64On(L)) l64Clank(.06); }, 340); l64Say('slam', '遠くで、扉の閉まる音がした。……だれかが、開けたのだろうか。', 4.5); }
  else if (k < .78) { for (let i = 0; i < 5; i++) setTimeout(() => { if (l64On(L)) noiseHit(.55, 'bandpass', 300 + i * 22, 6, .055, .12); }, i * 640); l64Say('drag', '……何か重いものを、引きずる音。ずっと奥の通路からだ。すぐに、聞こえなくなった。', 5.5); }
  else { [784, 659, 523].forEach((f, i) => setTimeout(() => { if (l64On(L)) blip(f, .7, 'sine', .022); }, i * 420)); setTimeout(() => { if (l64On(L)) { noiseHit(1.4, 'bandpass', 900, 1.5, .035, .2); l64Say('pa', '放送のチャイムが鳴った。……そのあとは、息を吸う音だけで、切れた。', 5); } }, 1500); }
}

// ================= 触れるもの =================
const L64_LAB = { lockers: 'ロッカーを調べる', vend: '自動販売機を調べる', shelf: '棚を調べる', counter: 'レジを調べる', crates: 'コンテナを調べる', desk: '机を調べる', cabinet: '引き出しを調べる', panel: '制御盤を見る', board: '案内図を見る', poster: '貼り紙を見る', lost: '残された物を調べる', mark: '矢印を見る' };
const L64_IT = { water: 'アーモンドウォーターを拾う', food: '缶詰を拾う', cell: '電池を拾う', cig: '煙草を拾う' };
// 扉を正面に見ているときは、そばの物より扉を優先する
const l64DoorAt = () => { const c = facingCell(); return c && (c.t === T_L64DOOR || c.t === T_L64EX) && CELL_USE[c.t].label(c) ? c : null; };
SPRITE_LABEL.l64obj = s => {
  const L = l64, o = s.src; if (!L || L.busy) return ''; const c = l64DoorAt(); if (c) return CELL_USE[c.t].label(c); if (o.gone) return L.cig ? '[E] 煙草に火を付ける' : '';
  if (o.kind === 'bench') return L.sit ? o.metro ? '[E] 線路を見ながら、眠る' : '[E] 通路を眺める' : '[E] ベンチに座る'; return '[E] ' + (o.kind === 'item' ? L64_IT[o.it] : L64_LAB[o.kind]);
};
// 棚やロッカーの中身：場所ごとに、まれに物資が入っている
const l64Find = (o, L, none) => { if (L.opened[o.base]) return toast('もう調べた。……はずだ。', 2.5); L.opened[o.base] = 1; rustle(); const h = l2Hash(o.base * 1.7, level64.seed % 977, 3); if (h > .22) return toast(pick(none), 4); l64Give(h < .09 ? 'water' : h < .17 ? 'food' : 'cell'); };
function l64Give(k) { rustle(); if (k === 'cell') { addBattery(.45); return toast('電池だ。ライトの残りが増えた。', 3.5); } l110s[k === 'water' ? 'bagW' : 'bagF']++; l110Save(); toast(`${k === 'water' ? 'アーモンドウォーター' : '缶詰'}を鞄に入れた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 4); }
const L64_LOST = ['靴が、壁のほうを向けて、きちんとそろえてある。隣に、たたんだ上着。……持ち主は、壁の前で靴を脱いだことになる。', '鞄と、電源の入らない電話。……鞄の中の水も食べ物も、手つかずのままだ。', '三脚に載ったカメラが、何も無い壁を写し続けている。電池は、とっくに切れている。……撮っていた人は、いない。', '寝具が敷いたままになっている。書きかけの紙には「扉を開けるな。数えるな。眠」……そこで、終わっている。'];
const L64_DO = {
  bench(s, L) {
    if (!L.sit) { rustle(); placePlayer({ x: cam.x, y: cam.y, a: cam.a }); L.sit = { x: cam.x, y: cam.y }; return toast(s.src.metro ? 'ベンチに腰を下ろした。暗い線路の向こうに、何も書かれていない駅名標が見える。……少し、眠い。' : 'ベンチに腰を下ろした。柱の光が、低く唸っている。', 4.5); }
    if (!s.src.metro) return toast(pick(['柱の光が、床の石に長く映っている。', 'だれも通らない。……通った足音だけが、ときどき聞こえる。', '柱を、端から数えてみる。……途中で、いくつまで数えたか分からなくなった。']), 4.5);
    noiseHit(5, 'lowpass', 95, 1, .35, 2.2); l64Out('線路の奥から、風が吹いてきた。まぶたが、重い。……電車の音が、近づいてくる。', 2.6, '#000', () => enterLevel20n('l64'));
  },
  item(s, L) { const o = s.src; o.gone = true; if (o.it === 'cig') { L.cig = true; rustle(); return toast('煙草とライターだ。……ここで火を付けたら、何か起きるだろうか。', 4); } l64Give(o.it); },
  lost(s) { toast(L64_LOST[s.src.so], 6.5); }, mark() { toast('テープは、まだ新しい。……矢印の先には、同じ柱が並んでいるだけだ。', 4); },
  board(s, L) { toast(L.map ? 'さっき見た案内図と、同じ……だろうか。比べようとすると、さっきの図が思い出せない。' : '案内図だ。通路の形は、合っている。……店の名前と、「現在地」の印だけが、かすれて消えている。', 5.5); L.map = 1; },
  poster() { toast('「前衛芸術展」。矢印が、通路の先を指している。', 4); },
  vend(s, L) { const o = s.src; blip(660, .1, 'square', .03); if (L.opened[o.base]) return toast('ボタンを押しても、もう何も出ない。', 3); L.opened[o.base] = 1; if (o.on && l2Hash(o.base, level64.seed % 977) < .45) { l64Clank(.25); setTimeout(() => { if (l64On(L)) l64Give('water'); }, 600); } else toast(o.on ? '灯りは点いているが、ボタンは反応しない。……どの缶にも、名前が書かれていない。' : '電源が入っていない。', 4); },
  shelf: (s, L) => l64Find(s.src, L, ['空の容器ばかりだ。ラベルは、どれも白い。', '値札だけが残っている。……数字が、かすれて読めない。', 'ほこりは、積もっていない。']), lockers: (s, L) => l64Find(s.src, L, ['空だ。鍵は、全部付いたままになっている。', '中に、同じロッカーの鍵が入っていた。……番号は、消えている。']), crates: (s, L) => l64Find(s.src, L, ['空のコンテナだ。', '梱包材だけが詰まっている。']), cabinet: (s, L) => l64Find(s.src, L, ['白紙の束だ。……何枚めくっても、白い。', '引き出しは、空だ。']), desk: (s, L) => l64Find(s.src, L, ['画面は、真っ暗だ。電源を入れても、点かない。', '日誌がある。最後の行は「さっき書いたことを、もう一度書く」。']), counter: (s, L) => l64Find(s.src, L, ['レジの引き出しは、開いたままだ。中には、何も無い。', '「すぐ戻ります」の札が、裏返しに置いてある。']),
  panel() { blip(1200, .05, 'square', .02); toast('ランプが、不規則に点いたり消えたりしている。……どの計器も、振り切れたまま止まっている。', 4.5); },
};
SPRITE_USE.l64obj = s => {
  const L = l64; if (!L || L.busy) return; const c = l64DoorAt(); if (c) return CELL_USE[c.t].use(c); const o = s.src; if (o.gone) { if (L.cig) { L.cig = false; noiseHit(.2, 'highpass', 2500, 1, .1); l64Out('火が付いた。煙が、天井へ昇っていく。……煙の向こうの柱が、一本ずつ見えなくなった。', 2, '#c8ccce', () => l20Go(L64TO.cig, 'l64')); } return; }
  L64_DO[o.kind](s, L);
};
