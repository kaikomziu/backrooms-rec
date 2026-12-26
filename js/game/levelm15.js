// ---------- Level -1.5η（The Habitable Basements：生存可能地階） ----------
// ・地下 1 階（オフィス）・地下 2 階（ホテル）・地下 3 階（集合住宅）。危険度 1/5。敵はいない。廊下の端の防火扉から、隣の区画へどこまでも続く
// ・階段は実際に歩いて上り下りする（段の途中で、短く暗転して隣のフロアへ）。エレベーターは地下 1〜3 階だけに動き、ほかのボタンは効かない
// ・地下 2 階の扉は、見た目の位置とは別の部屋へつながることがある（つながり方はいつも同じで、戻れば元の所へ出る）
// ・緑のロッカー：食べ物が新鮮なまま入っている。口にすると気が滅入る物も混ざる（m15Low）。赤いロッカー：Level -1η から転移してきた物
// ・種（seed）は、元の種と区画の番号を 1 つの数にまとめたもの。マルチプレイで隣の区画へ行くと、みんな同じ区画へ移る
// ・入口：Level -382η の大広間の扉 ／ Level 20η の列車 ／ Level -1η・158η・-1040η は未作成
// ・出口：地下 2 階『Cheese Pudding』→ Level -382η。ほか（M15_EX）は、行き先を作って登録すると現れる
let levelm15 = null, lm15 = null;
const m15Code = (b, x) => b * 10000 + x + 50, m15On = L => scene === 'levelm15' && lm15 === L;
const m15Say = (id, s, sec = 5) => { const L = lm15; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1.5; toast(s, sec); return true; };

function enterLevelm15(how) {
  let s = levelSeed(); if (s < 1e10) s = m15Code(s + 1e6, 0); lastSeed = s; const base = Math.floor(s / 10000), wx = s % 10000 - 50, side = /^[we]\d\d$/.test(how || ''), keep = side && lm15 && lm15.base === base ? lm15 : null, w = buildLevelm15(base, wx);
  w.seed = s; levelm15 = w; world = w; scene = 'levelm15'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false;
  const L = lm15 = { how, base, t: 0, msg: {}, quiet: 0, amb: 2, far: 22, low: 0, mem: {}, wings: 0, ...(keep || {}), busy: false, ride: null };
  m15Recall(w, L); setLevelName('LEVEL -1.5η'); saveProgress('levelm15'); placePlayer(w.at[how] || w.at.dev); w.zoneNow = L.f = m15F(cam.y); l2Build(w, 90); if (humGain) humGain.gain.setTargetAtTime([.014, .004, .002][L.f], actx.currentTime, .5);
  state = 'transition'; if (!side) doGlitch(how === 'dev' || how === 'rewind' ? .3 : .15); fadeTo(0, side ? .8 : 2, '#000'); setTimeout(() => { if (m15On(L) && state === 'transition' && !L.busy) state = 'game'; }, side ? 400 : 900);
  const m = side ? { 1: '防火扉の先も、同じ地階だった。……階段も、エレベーターも、ちゃんとある。', 4: 'どこまで行っても、地階は続いている。……それでも、迷った気はしない。' }[++L.wings] : { train: '扉が閉まり、電車は行ってしまった。……黒いタイルの床が、つやつやと光っている。どこかの、オフィスの地下らしい。', rewind: '……テープはここから続いている。静かな、地下の廊下だ。', l382: '甘い匂いが、うすれていく。……ホテルの廊下だ。けれど、さっきまでのホテルとは違う。床が、固い。', m1: '古い踊り場から、扉を一枚くぐった。……空気が、軽い。明かりも、ちゃんと点いている。' }[how] || '静かな、地下の廊下だ。壁には、古い写真が並んでいる。……ここは、安全らしい。';
  if (m) setTimeout(() => { if (m15On(L)) { L.quiet = L.t + 7; toast(m, 5.5); } }, side ? 600 : 1600);
}
// 開けた物・取った物は、区画ごとに覚えておく（戻ってきても、そのまま）
const m15Mem = (L, w) => L.mem[w.wx] ||= {};
function m15Recall(w, L) { const M = m15Mem(L, w); for (const o of w.objs15) { const m = M[o.id]; if (!m) continue; if (o.st) Object.assign(o.st, m); if (m.gone) o.gone = true; } for (const d of w.doors) if (M['d' + d.id]) { d.open = true; w.map[d.i] = 0; } w.nmask = null; }
const m15Keep = o => { m15Mem(lm15, levelm15)[o.id] = o.st ? { ...o.st } : { gone: true }; if (o.part) o.part.ok = false; };
function m15Step() { const L = lm15, w = levelm15; if (!w) return; const z = w.stairAt(cam.x, cam.y), fv = w.floorVar[(cam.y | 0) * w.MW + (cam.x | 0)];
  if (z || fv === 0) { noiseHit(.045, 'bandpass', 1900 + Math.random() * 300, 1.7, .13); noiseHit(.08, 'lowpass', 210, 1, .2); if (L.f === 0) setTimeout(() => { if (scene === 'levelm15') noiseHit(.1, 'bandpass', 1500, 1.4, .025, .01); }, 170); }
  else if (fv === 2 || fv === 3 || fv === 1) noiseHit(.1, 'lowpass', 260, 1, .17, .008); else if (fv === 4) { noiseHit(.06, 'lowpass', 340, 1.2, .24); noiseHit(.03, 'bandpass', 900, 2, .06); } else noiseHit(.07, 'lowpass', 420, 1, .2); }

// ================= 毎フレーム =================
function updateLevelm15(dt) {
  const L = lm15, w = levelm15; if (!L || !w) return; L.t += dt; const f = m15F(cam.y); if (f !== L.f) { L.f = f; w.zoneNow = f; if (humGain) humGain.gain.setTargetAtTime([.014, .004, .002][f], actx.currentTime, .8); }
  m15Lifts(dt, L, w); l2Build(w, 4); m15Npcs(dt, L, w); m15Low(dt, L);
  const q = w.stairAt(cam.x, cam.y), h = w.eye + (q ? q.z : 0); if (state !== 'paused') cam.h += (h - cam.h) * (1 - Math.exp(-dt * 16)); if (state !== 'game' || L.busy) return;
  if (q && Math.abs(q.z) > .39) return m15Climb(q, L, w);
  // ---- 気づくこと ----
  const cor = w.zone15[(cam.y | 0) * w.MW + (cam.x | 0)] === 1, near = (k, r) => w.objs15.some(o => o.f === f && o.kind === 'locker' && o.red === k && Math.hypot(o.x - cam.x, o.y - cam.y) < r);
  if (f === 0) { if (L.t > 14 && cor) m15Say('b1', 'オフィスの廊下に見える。床のタイルに、天井の光が長く映っている。……写真の中の人は、だれの顔もはっきりしない。', 6); if (near(true, 1.8)) m15Say('red', '赤いロッカーだ。壁にも床にも、運び込んだ跡が無い。……ある日とつぜん、ここへ現れたように見える。', 6); }
  else if (f === 1) { if (cor) m15Say('b2', '地下 2 階だ。……じゅうたんと、壁の灯り。上はオフィスだったのに、ここはホテルになっている。', 5.5); if (near(false, 1.8)) m15Say('green', '緑色のロッカーだ。扉に手を当てると、中がかすかに冷たい。', 4.5); }
  else { if (cor) m15Say('b3', '地下 3 階だ。……集合住宅の廊下らしい。どこかの部屋から、日の光がもれている。', 5.5); else if (w.rooms.some(r => r.f === 2 && r.win && cam.x > r.x0 && cam.x < r.x1 + 1 && cam.y > 70 + r.y0 && cam.y < 71 + r.y1)) m15Say('sun', '窓から、自然の光が注いでいる。……地下 3 階の、はずなのに。', 5.5); }
  m15Sound(dt, L); if (m15On(L) && !L.busy) setPrompt(useLabel());
}
// 階段：段の途中で暗転し、隣のフロアの同じ階段の、対になる段へ出る
function m15Climb(q, L, w) {
  L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, .22); const df = q.right ? -1 : 1; setTimeout(() => {
    if (!m15On(L)) return; const s = q.s, X = 2 * s.x - cam.x; placePlayer({ x: X, y: s.y + df * M15.FH + s.n[1] * .56, a: Math.atan2(-s.n[1], 0) }); L.f = w.zoneNow = m15F(cam.y); const z = w.stairAt(cam.x, cam.y); cam.h = w.eye + (z ? z.z : 0); l2Build(w, 60); L.busy = false; state = 'game'; fadeTo(0, .4); m15Say('st' + L.f, ['階段を上がると、地下 1 階だ。', '踊り場を回ると、地下 2 階だ。', '階段を下りきると、地下 3 階だ。'][L.f], 2.6);
  }, 300);
}

// ================= エレベーター =================
function m15Ding() { blip(988, .5, 'sine', .035); setTimeout(() => blip(784, .7, 'sine', .03), 260); }
const m15Slide = () => noiseHit(.7, 'bandpass', 520, 1.6, .1, .15);
const m15InCar = l => Math.floor(cam.x) === Math.floor(l.x) && Math.floor(cam.y) === Math.floor(l.cy), m15AtCell = l => Math.abs(cam.x - l.x) < .75 && Math.abs(cam.y - l.y) < .76;
function m15Lifts(dt, L, w) {
  for (const l of w.lifts) {
    if (l.f !== L.f && !l.k) continue; const wide = m15AtCell(l) || m15InCar(l); if (l.want && !wide && !L.ride && (l.hold -= dt) < 0) { l.want = 0; m15Slide(); }
    if (l.want && w.map[l.i]) { w.map[l.i] = 0; w.nmask = null; } l.k = Math.max(0, Math.min(1, l.k + (l.want ? 1 : -1) * dt / .9)); if (!l.k && !l.want && !w.map[l.i] && !m15InCar(l)) { w.map[l.i] = T_M15LIFT; w.nmask = null; }
  }
  const R = L.ride; if (!R) return; R.t += dt; const d = Math.atan2(R.l.n[1], 0) - cam.a, e = Math.atan2(Math.sin(d), Math.cos(d)); cam.a += e * (1 - Math.exp(-dt * 3)); cam.ta = cam.a;
  if (R.st === 0 && R.t > 1.1) { R.st = 1; noiseHit(R.sec + .4, 'lowpass', 120, 1, .3, .4); }
  if (R.st === 1 && R.t > 1.1 + R.sec) { R.st = 2; const to = w.lifts.find(q => q.id === R.l.id && q.f === R.to); cam.y += (R.to - R.l.f) * M15.FH; R.l.k = 0; w.map[R.l.i] = T_M15LIFT; w.map[to.i] = 0; w.nmask = null; L.f = w.zoneNow = R.to; R.l = to; l2Build(w, 60); m15Ding(); to.want = 1; to.hold = 5; m15Slide(); }
  if (R.st === 2 && R.l.k >= 1) { L.ride = null; L.busy = false; state = 'game'; toast(['地下 1 階。', '地下 2 階。', '地下 3 階。'][L.f], 2.4); }
}
CELL_USE[T_M15LIFT] = { label: () => lm15 && !lm15.busy ? '[E] エレベーターを呼ぶ' : '', use: c => { const l = levelm15.lifts.find(q => q.i === c.i); if (!l || l.want) return; blip(1320, .06, 'square', .02); l.want = 1; l.hold = 6; m15Ding(); setTimeout(m15Slide, 200); m15Say('lift', '扉が開いた。……ふつうの、エレベーターだ。床は揺れないし、部屋の広さも変わらない。', 5); } };
async function m15Panel(l) {
  const L = lm15, w = levelm15; talkOpen(); const fl = [0, 1, 2].filter(f => f !== l.f), i = await ask([...fl.map(f => ['地下 1 階', '地下 2 階', '地下 3 階'][f]), '1 階より上のボタン', 'やめる'], '', '操作盤だ。地下 1 階から 3 階までのボタンだけ、縁が橙色に光っている。'); if (!m15On(L)) return; talkClose();
  if (i === fl.length) { blip(220, .09, 'square', .03); return toast('ボタンは沈むが、灯りは点かない。……何度押しても、何も起こらない。', 4.5); } if (i > fl.length) return;
  blip(1320, .06, 'square', .02); L.busy = true; state = 'transition'; setPrompt(''); l.want = 0; m15Slide(); L.ride = { l, to: fl[i], t: 0, st: 0, sec: 1.3 * Math.abs(fl[i] - l.f) + .6 };
}

// ================= 扉 =================
function m15Latch(v) { noiseHit(.05, 'bandpass', 1500, 4, v, .002); setTimeout(() => noiseHit(.35, 'bandpass', 360, 3, v * .5, .08), 90); };
CELL_USE[T_M15DOOR] = { label: c => { const d = lm15 && !lm15.busy && levelm15.doors.find(q => q.i === c.i); return d && !d.sw ? '[E] 扉を開ける' : ''; }, use: c => {
  const L = lm15, w = levelm15, d = w.doors.find(q => q.i === c.i); if (!d || d.sw) return; d.sw = performance.now(); m15Latch(.2);
  if (d.f !== 1) return void setTimeout(() => { if (!m15On(L) || levelm15 !== w) return; d.open = true; w.map[d.i] = 0; w.nmask = null; m15Mem(L, w)['d' + d.id] = { open: 1 }; }, 330);
  L.busy = true; state = 'transition'; setPrompt(''); const FH = M15.FH, inn = (cam.y - (d.f * FH + d.y + .5)) * d.n[1] > 0, t = w.doors[inn ? d.to : d.from], s = inn ? -1 : 1; setTimeout(() => { if (m15On(L)) fadeTo(1, .3); }, 160);
  setTimeout(() => { if (!m15On(L)) return; d.sw = 0; placePlayer({ x: t.x + .5, y: t.f * FH + t.y + .5 + s * t.n[1] * .95, a: Math.atan2(s * t.n[1], 0) }); l2Build(w, 40); L.busy = false; state = 'game'; fadeTo(0, .4); if (t !== d) { if (inn) m15Say('warp', `扉の番号は ${d.num} だった。……けれど、中の壁の並びが、廊下から見た場所と合わない。別の部屋に、つながっている。`, 6); else m15Say('back', '戻ると、ちゃんと入ってきた扉の前だった。……つながり方は、決まっているらしい。', 5); } }, 520);
} };
CELL_USE[T_M15GATE] = { label: () => lm15 && !lm15.busy ? '[E] 防火扉を押して、先へ進む' : '', use: c => {
  const L = lm15, w = levelm15, g = w.gates.find(q => (q.x ? w.MW - 1 : 0) === c.cx && q.f * M15.FH + q.y === c.cy); if (!g) return; const x = w.wx + (g.x ? 1 : -1); if (Math.abs(x) > 48) return toast('この扉だけは、向こう側から押さえられているように動かない。', 4);
  L.busy = true; state = 'transition'; setPrompt(''); noiseHit(.6, 'lowpass', 240, 1.5, .3, .05); fadeTo(1, .4); setTimeout(() => { if (!m15On(L)) return; forcedSeed = m15Code(w.base, x); enterLevelm15((g.x ? 'w' : 'e') + g.f + (g.y === M15.C[0] ? 0 : 1)); }, 480);
} };
function m15Out(id) {
  const L = lm15, E = M15_EX[id]; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); m15Latch(.22); toast(E.x, 4.5); const col = id === 'cheese' ? '#f6e4b4' : id === 'snow' || id === 'sky' ? '#eef4fa' : '#000'; fadeTo(1, 1.6, col);
  setTimeout(() => { if (!m15On(L)) return; animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.pitch = 0; l20Go(E.to, 'm15'); }, 2300);
}
const m15ExAt = c => levelm15 && levelm15.ex.find(e => e.i === c.i);
CELL_USE[T_M15EX] = { label: c => { const e = m15ExAt(c); return e && lm15 && !lm15.busy ? '[E] ' + M15_EX[e.id].lb : ''; }, use: c => m15Out(m15ExAt(c).id) };
const m15Snow = () => scene === 'levelm15' && lm15 && !lm15.busy && levelm15.ex.some(e => e.id === 'snow' && Math.hypot(e.x - cam.x, e.y - cam.y) < .75 && Math.sin(cam.a) > .5);
FLOOR_USE.push({ label: () => m15Snow() ? '[E] ' + M15_EX.snow.lb : '', use: () => { if (m15Snow()) m15Out('snow'); } });

// ================= 人影 =================
// 追いかけてこない。近くに立つと足を止めて、こちらを向くだけ
function m15Npcs(dt, L, w) {
  for (const g of w.npcs) {
    if (g.f !== L.f) continue; const dx = cam.x - g.x, dy = cam.y - g.y, d = Math.hypot(dx, dy); let to = g.a;
    if (d < 2.1) { g.mode = 'stand'; to = g.point > 0 ? g.pa : Math.atan2(dy, dx); if (d < 1.9) g.kind === 'hood' ? m15Say('hood', '青い面をつけ、フードをかぶった人が立っている。……面は、笑っている。怖い感じは、しない。', 5.5) : m15Say('face', '顔の無い人だ。……こちらに気づいて足を止めた。それ以上は、何もしてこない。', 5.5); }
    else if ((g.wait -= dt) > 0) g.mode = 'stand'; else { g.mode = 'walk'; const k = .55 * dt; g.x += g.dir * k; g.leg += k * 9; to = g.dir > 0 ? 0 : Math.PI; if (g.x < g.x0 + .3 && g.dir < 0 || g.x > g.x1 - .3 && g.dir > 0) { g.dir *= -1; g.wait = 3 + Math.random() * 5; } }
    const e = Math.atan2(Math.sin(to - g.a), Math.cos(to - g.a)); g.a += e * (1 - Math.exp(-dt * 4)); g.act = Math.max(0, (g.act || 0) - dt); g.point = Math.max(0, (g.point || 0) - dt); const q = Math.sin(Math.min(1, g.act / 1.6) * Math.PI); g.bow = g.kind === 'face' ? q * .5 : 0; g.wave = g.kind === 'hood' ? Math.max(q, Math.min(1, g.point)) : 0;
    g.p.x = g.spr.x = g.x; g.p.y = g.spr.y = g.y; if (d > 22) continue; g.p.q = m15Body(w, g, l2Kit(w, [], (p, v) => sampleL(w, w.lmap, p[0], p[1]) * (.86 + .16 * v[2] + .1 * v[0]))); w.parts.push(g.p);
  }
}
function m15Greet(g) {
  const L = lm15, w = levelm15; g.act = 1.6; if (g.kind === 'face') return toast(L.bow ? pick(['もう一度、会釈が返ってきた。', '相手は、少しだけ道をあけてくれた。']) : '会釈をすると、向こうも静かに頭を下げた。', 3.5), L.bow = 1;
  const s = w.stairs.filter(q => q.f === g.f).sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y))[0]; g.point = 4; g.pa = Math.atan2(s.y - g.y, s.x - g.x); if (!m15Mem(L, w)['n' + g.f]) { m15Mem(L, w)['n' + g.f] = {}; rustle(); l110s.bagW++; l110Save(); return toast(`声は出さずに、アーモンドウォーターを 1 本差し出してくれた。……それから、階段のほうを指した。${m15Bag()}`, 5.5); } toast('手を振って、階段のある方向を指してくれた。', 3.5);
}

// ================= 触れる物 =================
const m15Bag = () => `（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`;
function m15Give(k, pre = '') { rustle(); if (k === 'cell') { addBattery(.45); return toast(pre + '電池だ。ライトの残りが増えた。', 3.5); } l110s[k === 'water' ? 'bagW' : 'bagF']++; l110Save(); toast(`${pre}${k === 'water' ? 'アーモンドウォーター' : '食べ物'}を鞄に入れた。${m15Bag()}`, 4); }
const M15_LAB = { drone: '無人機を調べる', pics: '写真を見る', mail: '郵便受けを見る', win: '窓の外を眺める', panel: '操作盤を見る', npc: '会釈をする', supply: '物資の箱を探る' }, M15_IT = { water: 'アーモンドウォーターを拾う', food: '缶詰を拾う', cell: '電池を拾う' };
const m15DoorAt = () => { const c = facingCell(); return c && c.t >= T_M15DOOR && c.t <= T_M15GATE && CELL_USE[c.t].label(c) ? c : null; };
function m15Lab(o) { if (o.use === 'panel') return m15InCar(o.lift) ? M15_LAB.panel : ''; if (o.gone) return ''; if (o.use === 'red' || o.use === 'green') return !o.st.open ? 'ロッカーを開ける' : o.k === 'none' || o.st.took ? '' : '中の物を取り出す'; if (o.use === 'item') return M15_IT[o.it]; if (o.use === 'supply') return o.st.n > 0 ? M15_LAB.supply : ''; return M15_LAB[o.use]; }
SPRITE_LABEL.m15 = s => { const L = lm15; if (!L || L.busy || s.src.f !== L.f) return ''; const c = m15DoorAt(); if (c) return CELL_USE[c.t].label(c); const t = m15Lab(s.src); return t ? '[E] ' + t : ''; };
SPRITE_USE.m15 = s => { const L = lm15; if (!L || L.busy) return; const c = m15DoorAt(); if (c) return CELL_USE[c.t].use(c); const o = s.src; if (o.f === L.f && m15Lab(o)) M15_DO[o.use](o, L); };
const m15Open = o => { noiseHit(.06, 'bandpass', 1100, 5, .2, .002); noiseHit(.4, 'bandpass', 480, 3, .08, .06); o.st.open = true; m15Keep(o); }, m15Took = o => { o.st.took = true; m15Keep(o); };
const M15_DO = {
  panel: o => m15Panel(o.lift), npc: o => m15Greet(o.g), item(o) { o.gone = true; m15Keep(o); m15Give(o.it); }, supply(o) { o.st.n--; m15Keep(o); m15Give(['water', 'food', 'cell', 'food'][l2Hash(o.id, levelm15.seedK, o.st.n) * 4 | 0]); },
  drone() { blip(1500, .05, 'square', .015); toast(lm15.dr ? '灯りは点いているが、動かない。……電池は、まだ残っているらしい。' : '調査用の、小さな無人機だ。記録は、別の廊下で赤いロッカーの横を飛んでいるところで途切れている。……ロッカーと、いっしょに運ばれてきたらしい。', lm15.dr ? 3.5 : 6.5); lm15.dr = 1; },
  pics(o) { toast(['額の中は、社員の写真だろうか。……顔のところだけ、どれも薄くなっている。', '集合写真だ。並んだ人の影が、ひとり分だけ多い。……数え直すと、合っていた。', '建物の写真だ。窓の並び方が、上の階だけ途中で切れている。'][o.id % 3], 5); }, mail() { toast(pick(['郵便受けには、どの部屋も名前が入っていない。', '広告が 1 枚。「空室あり。日当たり良好」。']), 4); }, win() { toast(lm15.wn++ ? pick(['枝が、ゆっくり揺れている。……風の音は、聞こえない。', '日ざしの角度は、さっきと変わっていない。']) : '木々の間から、光が差している。窓は開かない。……あの森へ行く方法は、まだ、だれにも分かっていない。', 5.5); lm15.wn ||= 1; },
  red(o) { if (!o.st.open) { m15Open(o); return toast(o.k === 'none' ? pick(['中は空だ。……底に、うすく砂がたまっている。', '空だ。扉の裏に、知らない廊下の番号が書いてある。', '作業着が 1 着分だけ入りそうな、空のロッカーだ。']) : '中に、何か残っている。', 3.8); } m15Took(o); m15Give(o.k); },
  async green(o, L) {
    if (!o.st.open) { m15Open(o); toast({ fresh: '冷たい空気が、流れ出た。……焼きたてのようなパンと、つやのある果物だ。', water: '冷えたアーモンドウォーターが入っている。', sad: '灰色がかった、小さなケーキがひとつ。青いろうそくが 1 本。……そばに、何も書かれていない紙。', none: '空だ。……冷たい空気だけが、きれいに保たれている。' }[o.k], 4.8); return; }
    if (o.k === 'water') { m15Took(o); return m15Give('water'); } const good = o.k === 'fresh'; talkOpen(); const i = await ask(good ? ['食べる', '鞄に入れる', 'やめる'] : ['食べる', 'やめる'], '', good ? 'いつからここにあるのか分からない。それなのに、少しも傷んでいない。' : '傷んではいない。……けれど、見ているだけで、少しさびしくなる。'); if (!m15On(L)) return; talkClose(); if (i === (good ? 2 : 1)) return; m15Took(o); if (good && i === 1) return m15Give('food', 'パンと果物を包んだ。');
    setTimeout(gulp, 300); if (good) { const was = L.low > 0; L.low = 0; return toast(was ? 'さくっとした皮と、あたたかい味。……重かった気持ちが、ほどけていく。' : 'パンはまだやわらかく、果物はみずみずしい。……体に、力が戻ってきた。', 5); } L.low = 26; toast('甘いはずなのに、味がしない。……急に、何もかもが遠く感じられる。足が、重い。', 5.5);
  },
};
// 気が滅入る：色がうすくなり、足が重くなる。しばらくすると治る
function m15Low(dt, L) { if (L.low > 0) { L.low -= dt; if (L.low <= 0) { L.low = 0; toast('……気持ちが、少し軽くなってきた。', 3.5); } } const k = Math.min(1, L.low / 5); if (k === L.lk) return; L.lk = k; moveMul = 1 - k * .28; fxFilter = k ? `saturate(${(1 - k * .75).toFixed(2)}) brightness(${(1 - k * .1).toFixed(2)})` : ''; }
// ---------- 音：地下 1 階は空調、地下 2 階は遠い生活の音、地下 3 階は窓の外の風 ----------
function m15Sound(dt, L) {
  if ((L.amb -= dt) < 0) { L.amb = 3.6 + Math.random() * 2; if (L.f === 2) noiseHit(4.6, 'bandpass', 700 + Math.random() * 300, .5, .02, 2); else noiseHit(4.2, 'lowpass', L.f ? 190 : 280, .6, L.f ? .035 : .05, 1.6); }
  if ((L.far -= dt) > 0) return; L.far = 26 + Math.random() * 34; if (L.f === 0) { noiseHit(.5, 'lowpass', 150, 1.4, .07, .02); setTimeout(() => { if (m15On(L)) m15Ding(); }, 900); } else if (L.f === 1) { for (let k = 0; k < 3; k++) setTimeout(() => { if (m15On(L)) blip(1900 + k * 260, .16, 'sine', .006); }, k * 230); } else [523, 659, 587].forEach((q, i) => setTimeout(() => { if (m15On(L)) blip(q, 1, 'sine', .01); }, i * 520));
}
