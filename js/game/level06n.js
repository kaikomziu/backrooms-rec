// ---------- Level 0.6η（グリッチロビー） ----------
// ・何もかもが同じ灰色の、Level 0 によく似た場所。灰が舞い、歩き回ると咳き込む。蛍光灯は点滅するが、害はない
// ・見ていない所の造りは、歩くたびに置き換わる。来た道は、もう同じではない（js/world/level06nmap.js）
// ・足もとの床が、ときどき不安定になる。離れなければ外れ落ちる。落ちた先は、7 割が The Void、残りがほかの階層
// ・ときどき、長く続く強い電磁波。めまいと倦怠感で足が重くなり、カメラのライトは壊れる（この階層を出るまで）
// ・長くいると、左右上下の感覚が、だんだん無くなっていく（画面の傾き。酔い対策の「勝手に動く視点を止める」で止まる）
// ・人と会うことは、めったにない。マルチプレイでも、ここでは互いの姿が見えない（造りも、歩いた道で一人ずつ変わる）
// ・入口：Level 0 の、水のたまったバケツを飲み続ける ／ Level 4η の、灰色にちらつく壁に飛び込む
// ・出口：「Infinity」の扉 → Level 0 ／ 無と化した廃墟 → Level ! ／ 腐食した所の外側にある物 → Level 33（作ると現れる）
let level06n = null, l06n = null;
const G6_FALL = ['Level 1', 'Level 3', 'Level 4', 'Level 8', 'Level 9', 'Level 10', 'Level 11', 'Level 37'], G6_VOID = .7;
const g6On = L => scene === 'level06n' && l06n === L;
const g6Broke = () => scene === 'level06n' && !!l06n && l06n.broke;   // ライトが壊れているか
const g6Garble = () => scene === 'level06n' && !!l06n && l06n.em > .3;  // 時刻の表示が乱れているか
const g6Say = (id, s, sec = 5) => { if (l06n.msg[id]) return; l06n.msg[id] = 1; toast(s, sec); };

function enterLevel06n(how) {
  const w = buildLevel06n(levelSeed()); w.seed = lastSeed; level06n = w; world = w; scene = 'level06n'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const g = w.grey6; g.ox = g.oy = 0;
  const L = l06n = { how, t: 0, msg: {}, busy: false, broke: false, em: 0, emT: 55 + Math.random() * 30, emLeft: 0, dust: .15, cough: 9, slow: 0, lost: 0, slip: null, slipT: 38 + Math.random() * 20, fl: 0, dip: 0, hum: 0, last: -9, far: 0, tone: null };
  setLevelName('LEVEL 0.6η'); saveProgress('level06n'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; if (humGain) humGain.gain.setTargetAtTime(.012, actx.currentTime, .4);
  state = 'transition'; doGlitch(.9); staticBurst(.7, .2); fadeTo(0, 2, '#7a7a7a'); setTimeout(() => { if (g6On(L) && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const m = { l0: '……色が、消えた。Level 0 のはずなのに、何もかもが、同じ灰色だ。', l4n: 'ちらつく壁を、突き抜けた。……色の無い、灰色のロビーだ。', rewind: '……テープはここから続いている。画面に、色が無い。' };
  setTimeout(() => { if (g6On(L) && !L.busy) toast(m[how] || '何もかもが、同じ灰色だ。Level 0 に、よく似ている。', 5.5); }, 1600);
  setTimeout(() => { if (g6On(L) && !L.busy) g6Say('ash', '灰が舞っている。……走ると、吸い込んでしまいそうだ。', 5); }, 9500);
}
function g6Step() { noiseHit(.13, 'lowpass', 300 + Math.random() * 80, 1, .24); noiseHit(.16, 'bandpass', 2600 + Math.random() * 900, .8, .035, .03); }   // 灰の積もったカーペット
function g6Cough() { const n = 2 + (Math.random() * 2 | 0); for (let k = 0; k < n; k++) setTimeout(() => { if (scene !== 'level06n') return; noiseHit(.16, 'bandpass', 620 + Math.random() * 160, 1.6, .5, .006); noiseHit(.1, 'lowpass', 260, 1, .3, .004); l06n.kick = 1; }, k * 330); }

function updateLevel06n(dt) {
  const L = l06n, w = level06n; if (!L || !w) return; L.t += dt; const g = w.grey6; g6Shimmer(dt);
  // ---- 蛍光灯：近くの灯りが、ばらばらに点滅する ----
  L.fl -= dt; if (L.fl < 0) { L.fl = .06 + Math.random() * .3; const x = cam.x + (Math.random() - .5) * 22 | 0, y = cam.y + (Math.random() - .5) * 22 | 0, i = y * w.MW + x; if (w.lightGrid[i]) w.lightGrid[i] = 3 - w.lightGrid[i]; }
  L.dip -= dt; if (L.dip < -4 - (L.t * 7 % 5)) L.dip = .09; lightLevel = settings.calm ? 1 : L.dip > 0 ? .72 : 1;
  g.n = L.em; w.fogK = cheat.bright ? .04 : .085;
  if (state !== 'game' || L.busy) return;
  const mv = Math.hypot(cam.x - L.px, cam.y - L.py), run = mv > dt * 1.7; L.px = cam.x; L.py = cam.y;
  g6Sick(dt, L, w); g6Dust(dt, L, mv, run); moveMul = (1 - .4 * L.em) * (L.slow > 0 ? .55 : 1); L.slow -= dt;
  // ---- となりの区画へ移ったら、地図をずらす ----
  const B = G6.B, gx = cam.x / B | 0, gy = cam.y / B | 0, c0 = G6.N >> 1;
  if (gx !== c0 || gy !== c0) { const s = g6Shift(w, gx, gy); cam.x += s.dx; cam.y += s.dy; L.px += s.dx; L.py += s.dy; g.ox += s.dx; g.oy += s.dy; if (L.slip) { L.slip.x += s.dx; L.slip.y += s.dy; } g6SlipPaint(L, w); if (s.changed > 6 && w.moved > 2) { if (Math.random() < .35) { noiseHit(.5, 'lowpass', 120, 1, .22, .1); } if (w.moved > 4) g6Say('swap', '……振り返ると、来た道が無い。壁の並びが、さっきと違う。', 5); } }
  if (g6Slip(dt, L, w)) return;
  g6Finds(dt, L, w); if (!g6On(L) || L.busy) return; setPrompt(useLabel());
}

// ================= 電磁波・めまい・方向の感覚 =================
function g6Sick(dt, L, w) {
  if (L.emLeft > 0) { L.emLeft -= dt; if (L.emLeft <= 0) { L.emT = 70 + Math.random() * 50; toast('……耳鳴りが、引いていった。', 3.5); } } else { L.emT -= dt; if (L.emT < 0) { L.emLeft = 16 + Math.random() * 8; toast('強い電磁波だ。……めまいがする。吐き気と、ひどいだるさ。', 5); if (actx) blip(3100, .5, 'sine', .015); } }
  L.em += ((L.emLeft > 0 ? 1 : 0) - L.em) * Math.min(1, dt * .8);
  if (L.em > .55 && !L.broke) { L.broke = true; const on = vlight.on; vlight.on = false; blip(180, .2, 'square', .05); staticBurst(.4, .15); setTimeout(() => { if (scene === 'level06n' && l06n === L && !L.busy) toast(on ? 'ライトが消えた。スイッチを押しても、もう点かない。……壊れている。' : 'カメラのライトから、焦げたにおいがする。……壊れたらしい。', 4.5); }, 5200); }
  L.buzz = (L.buzz || 0) - dt; if (L.em > .3 && L.buzz < 0 && actx) { L.buzz = 1.1; const t = actx.currentTime; for (const [f, v] of [[2960, .006], [97, .05], [103, .05]]) { const o = actx.createOscillator(), q = actx.createGain(); o.type = f > 999 ? 'sine' : 'sawtooth'; o.frequency.value = f; q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(v * L.em, t + .4); q.gain.linearRampToValueAtTime(0, t + 1.5); o.connect(q); q.connect(bus); o.start(t); o.stop(t + 1.55); } if (Math.random() < .3) doGlitch(.18); }
  L.lost = Math.min(1, L.lost + dt / 240); if (L.lost > .35) g6Say('lost', 'どこを見ても、同じ色だ。……右と左が、分からなくなってきた。', 5);
  L.kick = Math.max(0, (L.kick || 0) - dt * 5); const s = swayK(); w.tilt = s * (Math.sin(L.t * .11) * .13 * L.lost + Math.sin(L.t * .9) * .05 * L.em + L.kick * .012);
  const a = L.t * .05 * (1 + L.lost), q = w.grey6; q.dx = Math.cos(a + .78) > 0 ? 1 : -1; q.dy = Math.sin(a + .78) > 0 ? 1 : -1;       // 輪郭の、白と黒の側も入れかわる
}
// ================= 灰 =================
function g6Dust(dt, L, mv, run) {
  L.dust = Math.max(0, Math.min(1, L.dust + dt * (run ? .045 : mv > dt * .3 ? .009 : -.03))); L.cough -= dt * (.3 + L.dust * 2);
  if (L.cough < 0) { L.cough = 9 + Math.random() * 8; if (L.dust > .1) { g6Cough(); if (L.dust > .6) { L.slow = 1.6; g6Say('cough', '灰を吸い込んで、咳が止まらない。……立ち止まれば、おさまりそうだ。', 5); } } }
}

// ================= 外れ落ちる =================
// 前ぶれ（床が砂嵐のようにちらつく）から 3.6 秒のあいだに、3×3 マスの外へ出れば助かる
function g6SlipPaint(L, w) { const s = L.slip; if (!s) return; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const x = s.x + a, y = s.y + b, i = y * w.MW + x; if (x > 0 && y > 0 && x < w.MW && y < w.MW && !w.map[i]) { if (!s.on) { if (!s.keep.has(a + ',' + b)) w.floorVar[i] = 0; } else { if (w.floorVar[i] && !s.set) s.keep.add(a + ',' + b); w.floorVar[i] = 1; } } } s.set = 1; }
function g6Slip(dt, L, w) {
  const X = Math.floor(cam.x), Y = Math.floor(cam.y), s = L.slip;
  if (s) {
    s.t += dt; const inn = Math.abs(X - s.x) < 2 && Math.abs(Y - s.y) < 2; s.beep -= dt; if (s.on && s.beep < 0) { s.beep = Math.max(.12, .5 - s.t * .1); noiseHit(.09, 'bandpass', 500 + s.t * 500, 2, inn ? .22 : .08); }
    if (s.t > 3.6 && s.on) { if (inn && !cheat.god) return g6Fall(L, s.x + .5, s.y + .5), true; if (!s.hold) { s.hold = 1; g6Say('safe', '……さっきまで立っていた床が、抜けている。', 4); } if (inn && !cheat.god) return g6Fall(L, cam.x, cam.y), true; }
    if (s.t > 9) { s.on = false; g6SlipPaint(L, w); L.slip = null; L.slipT = 34 + Math.random() * 26; }
    if (s.on) return false;
  } else { L.slipT -= dt; if (L.slipT < 0 && L.emLeft <= 0) { L.slip = { x: X, y: Y, t: 0, on: true, beep: 0, keep: new Set() }; g6SlipPaint(L, w); doGlitch(.15); if (L.msg.slip) toast('足もとが、ちらついている。……離れろ。', 3); g6Say('slip', '足もとの床が、砂嵐のようにちらついている。……抜ける。離れろ。', 3.6); return false; } }
  // もとから不安定な床
  if (w.floorVar[Y * w.MW + X] === 1 && !L.slip) { const u = cam.x - X, v = cam.y - Y; if (Math.min(u, v, 1 - u, 1 - v) > .12 && !cheat.god) { g6Fall(L, X + .5, Y + .5); return true; } }
  return false;
}
function g6Fall(L, tx, ty) {
  if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fallSound(); doGlitch(.8); toast('床をすり抜けた。', 2.5);
  animFn = dt => { cam.x += (tx - cam.x) * Math.min(1, dt * 5); cam.y += (ty - cam.y) * Math.min(1, dt * 5); cam.h = Math.max(.02, cam.h - dt * .7); cam.pitch = Math.max(-PH * .5, cam.pitch - dt * 170 * swayK()); };
  const to = Math.random() < G6_VOID ? '' : pick(G6_FALL.filter(n => l20Has(n))); setTimeout(() => fadeTo(1, .5), 700);
  setTimeout(() => { if (g6On(L)) to ? g6Leave(L, to) : (g6Clean(L), enterVoid('noclip')); }, 2300);
}

// ================= 出口 =================
function g6Clean(L) { animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; L.busy = true; cam.pitch = 0; }
function g6Leave(L, name) { g6Clean(L); l20Go(name, 'l06n'); if (name === 'Level 1') fadeTo(0, 1.6); }
function g6Finds(dt, L, w) {
  let near = 99; const B = G6.B, dx = Math.cos(cam.a), dy = Math.sin(cam.a), look = (x, y, r) => { const a = x - cam.x, b = y - cam.y, d = Math.hypot(a, b); return d < r && (a * dx + b * dy) / d > .75; };
  for (const c of w.chunks) {
    if (c.inf && c.q) { const x = c.px + 5.5, y = c.py + 5; near = Math.min(near, Math.hypot(x - cam.x, y - cam.y)); if (cam.y > y && look(x, y, 11) && g6Seen(w).has((c.py / B) * G6.N + c.px / B)) g6Say('inf', '黄色い光だ。……この灰色の中で、あの扉だけに、色がある。', 5); }
    if (c.ruin && c.q) { const [x0, y0, x1, y1] = c.ruin; if (look(c.px + 5.2, c.py + 5, 7)) g6Say('ruin', 'くずれた廃墟だ。……中に、何も無い。暗いのではなく、「無」がある。', 5.5); if (cam.x > c.px + x0 && cam.x < c.px + x1 && cam.y > c.py + y0 && cam.y < c.py + y1 - .12) return g6Ruined(L); }
    if (c.rust && c.q && look(c.px + 5.5, c.py + 6.1, 6)) g6Say('rust', '壁が、灰色のまま腐食している。……その外側に、何かが置いてある。', 5);
  }
  // 扉の向こうの、Level 0 の蛍光灯の唸り。近いほど大きい
  const v = .008 + .1 * Math.max(0, 1 - near / 24) ** 2; if (humGain && Math.abs(v - L.hum) > .002) { L.hum = v; humGain.gain.setTargetAtTime(v, actx.currentTime, .3); } if (near < 17) g6Say('hum', 'どこかから、聞き覚えのある、蛍光灯の唸りがする。', 5);
}
function g6Ruined(L) {
  if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); toast('「無」の中へ、足を踏み入れた。……音が、消えた。', 3.5); if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .1); fadeTo(1, .35);
  setTimeout(() => { if (g6On(L)) { doGlitch(.8); g6Leave(L, 'Level !'); } }, 2400);
}
const g6InfFace = c => c.t === T_G6INF && cam.y > c.cy + 1;
CELL_USE[T_G6INF] = { label: c => scene === 'level06n' && g6InfFace(c) ? '[E] 「Infinity」と書かれた扉を開ける' : '', use: () => {
  const L = l06n; if (!L || L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); noiseHit(.3, 'bandpass', 700, 3, .25); setTimeout(() => noiseHit(.8, 'bandpass', 420, 6, .12, .2), 220); toast('扉を開ける。……湿ったカーペットのにおい。黄色い光が、あふれてくる。', 4); fadeTo(1, 1.2, '#e8d68a');
  setTimeout(() => { if (!g6On(L)) return; g6Leave(L, 'Level 0'); setTimeout(() => { if (scene === 'level0') toast('色が、戻ってきた。黄色い壁紙。……Level 0 だ。', 5); }, 1800); }, 1900);
} };
// 腐食した所の外側にある物（Level 33 を作ると現れる）
FLOOR_USE.push({ label: () => { if (scene !== 'level06n' || !level06n || l06n.busy) return ''; const c = level06n.chunks.find(c => c.rust && c.q && Math.hypot(c.px + c.rust[0] - cam.x, c.py + c.rust[1] - cam.y) < .9); return c ? '[E] 小さな物を手に取る' : ''; }, use: () => {
  const L = l06n; L.busy = true; state = 'transition'; setPrompt(''); rustle(); fadeTo(1, 1); setTimeout(() => { if (g6On(L)) l20Gate('Level 33', '手に取ったとたん、まわりの灰色が、はがれ落ちた。', () => { L.busy = false; state = 'game'; fadeTo(0, 1); }, 'l06n'); }, 1500);
} });

// ================= 入口 1：Level 0 の、水のたまったバケツ =================
// 雨漏りの下に、だれかがバケツを 3 つ並べている。続けて 6 回飲むと、色が抜けていく
const G6_DRINK = 6;
function g6Put0(w, seed, o) {
  if (!l20Key('Level 0.6 η')) return; const R = mulberry32((seed ^ 0x06e7) >>> 0), T = l0Tex3(), { MW } = w, c = [];
  for (const i of o.cells) { const x = i % MW, y = (i / MW) | 0, d = w.reach[i]; if (d < 9 || d > 30 || w.floor[i] || w.map[i] || o.free8(x, y) < 9 || !o.clear(x, y, 4) || w.props.some(p => Math.hypot(p.x - x - .5, p.y - y - .5) < 3) || w.weak.some(p => Math.hypot(p.x - x, p.y - y) < 4) || [w.station, w.win188].some(p => p && Math.hypot(p.x - x - .5, p.y - y - .5) < 3)) continue; c.push(i); }
  if (!c.length) return; const i = c[R() * c.length | 0], X = i % MW + .5, Y = ((i / MW) | 0) + .5, B = l2Kit(w, []), GAL = [178, 182, 186], WAT = [150, 156, 120]; w.pails = { x: X, y: Y };
  for (const [a, b, r] of [[-.24, -.05, .11], [.06, .16, .1], [.2, -.17, .12]]) {
    const x = X + a, y = Y + b, h = r * 2; B.lathe([x, y, 0], [0, 0, 1], [[r * .72, 0], [r, h], [r * 1.07, h], [r * 1.07, h + .012], [r * .94, h + .012], [r * .9, h * .84]], T.metal, GAL, 14); B.lathe([x, y, h * .84], [0, 0, 1], [[r * .92, 0], [0, .001]], T.white, WAT, 14);
    const q = R() * 3; B.tube(Array.from({ length: 7 }, (_, k) => { const t = k / 6 * Math.PI, u = Math.cos(t) * r * 1.05; return [x + Math.cos(q) * u, y + Math.sin(q) * u, h + Math.sin(t) * r * .35]; }), .006, T.dark, [150, 150, 150], 5);
    w.solids.push({ x0: x - r, y0: y - r, x1: x + r, y1: y + r }); w.sprites.push({ x, y, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: 'g6pail' });
  }
  B.box([X - .3, Y - .3, .985], [X + .3, Y + .3, 1], T.dark, [40, 34, 24]); w.parts.push({ x: X, y: Y, r: 1.1, far: 24, q: B.Q }); l0Wet(w, X, Y, .9);
}
let g6Drunk = 0, g6DrunkT = 0;
SPRITE_LABEL.g6pail = () => g6Drunk ? '[E] もっと飲む' : '[E] バケツの水を飲む';
SPRITE_USE.g6pail = () => {
  const n = performance.now(), w = world; if (n - g6DrunkT < 1300) return; if (n - g6DrunkT > 25000) g6Drunk = 0; g6DrunkT = n; g6Drunk++; gulp();
  const m = ['バケツにたまった水を、すくって飲んだ。……ぬるい。かすかに、アーモンドのにおいがする。', 'もうひと口。……のどが、渇いてくる。', '飲んでも、飲んでも、足りない。', '……壁紙の黄色が、少し、うすくなった気がする。', '灰の味がする。……手が、止まらない。'];
  if (g6Drunk < G6_DRINK) { toast(m[g6Drunk - 1], 4); fxFilter = g6Drunk > 2 ? `grayscale(${(g6Drunk - 2) * .24})` : ''; const k = g6Drunk; setTimeout(() => { if (g6Drunk === k && world === w && state !== 'transition') { g6Drunk = 0; fxFilter = ''; if (k > 2) toast('……飲むのをやめると、色が戻ってきた。', 3.5); } }, 25500); return; }
  g6Drunk = 0; fxFilter = 'grayscale(1)'; state = 'transition'; setPrompt(''); toast('色が、抜けていく。……床が、灰色に沈んだ。', 4); doGlitch(.6); fadeTo(1, 2.2, '#7a7a7a'); setTimeout(() => { if (scene === 'level0') enterLevel06n('l0'); }, 2600);
};

// ================= 入口 2：Level 4η の、灰色にちらつく壁 =================
// 使っていない壁の辺 2 か所に、ちらつく面を張る。rs：部屋の一覧 / free(r)：空いている辺
function g6Put4n(w, rs, free, seed) {
  if (!l20Key('Level 0.6 η')) return; const R = mulberry32((seed ^ 0x4e06) >>> 0), T = g6Tex(), a = rs.filter(r => free(r).length && !['gym', 'dark', 'ladder', 'car', 'ball'].includes(r.type)); w.rifts = [];
  while (w.rifts.length < 2 && a.length) {
    const r = a.splice(R() * a.length | 0, 1)[0], f = free(r), s = f[R() * f.length | 0], c = r.sides[s], ns = s < 2, p = s === 0 ? 0 : s === 1 ? r.h : s === 2 ? 0 : r.w, g = s % 2 ? -1 : 1;
    for (let k = 0; k < 16; k++) { const u = k % 4, v = k >> 2, e = (u === 0 || u === 3 || v === 0 || v === 3) && R() < .35 ? 1 : 0; if (e) continue; const d = .008 + R() * .05, a0 = c + .04 + u * .23, z0 = v * .23, lo = Math.min(p, p + g * d), hi = Math.max(p, p + g * d), o = { tex: T.shim.near, emit: .8, far: 30, ts: 128 }; ns ? r.K.BOX(a0, lo, a0 + .23, hi, z0, z0 + .23, o) : r.K.BOX(lo, a0, hi, a0 + .23, z0, z0 + .23, o); }
    const x = ns ? c + .5 : p + g * .1, y = ns ? p + g * .1 : c + .5; r.K.use(x, y, 'g6rift'); w.rifts.push({ r, x, y });
  }
}
SPRITE_LABEL.g6rift = '[E] ちらつく壁に飛び込む';
SPRITE_USE.g6rift = () => { if (scene !== 'level4n' || l4n.busy) return; const L = l4n; L.busy = true; state = 'transition'; setPrompt(''); staticBurst(.8, .3); doGlitch(.8); toast('灰色にちらつく壁へ、体ごと飛び込んだ。', 3); fadeTo(1, .9, '#7a7a7a'); setTimeout(() => { if (scene === 'level4n' && l4n === L) enterLevel06n('l4n'); }, 1400); };
