// ---------- Level 📦η（手作りのダンジョン） ----------
// ・段ボールの箱がすきまなく並んだ、真っ暗な迷路。危険度は、明かりがあれば 2/5、暗闇なら 4/5。敵はいない。気温 28℃・湿度 70%
// ・床は固くて壊れない。壁は、走ってぶつかり続ける（暗いと、歩いて当たるだけでも）と破れる。1 つの箱の壁を 3 枚こわすと、天井が落ちてくる
// ・ときどき、段ボール十数個が消える（LBE）。前ぶれに、その箱のふたが浮いてきしむ。消えた所へ続く道は、新しい段ボールで塞がる
//   残った箱どうしは、必ず行き来できる（levelboxmap.js の lbPlan）。マルチプレイでは時計を合わせ、全員に同じ所が消える
// ・消えたとき、幼いころの親の怒鳴り声が聞こえる（言葉は聞き取れない）。しばらく声が出にくくなり、わけの分からない怒りを感じる
// ・入口：Level 3008η の倉庫の、段ボールの空洞（ほかの入口は、どれも未作成）
// ・出口：消える箱の中にいる → Level 4η ／ 怒鳴り声に謝る → Level 333η ／ ほかは LBX。行き先を作って登録すると現れる
let levelbox = null, lbx = null;
const LBX = { fun: 'Level Fun', sleep: 'Level 568 η', face: 'Level 600 η', kana: 'Level 128 η', sun: 'Level 775 η', phone: 'Level 774 η', game: 'Level 4635 η', snack: 'Level 56 η', hit: 'Level 194 η' };
const LBE = { first: 105, per: 170, warn: 22, sorry: 26 };       // 最初に消えるまで・くり返し・前ぶれ・謝れる長さ（秒）
const lbOn = L => scene === 'levelbox' && lbx === L, lbSay = (id, s, sec = 5) => { const L = lbx; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1.5; toast(s, sec); return true; };
const lbNear = (v, c) => v - Math.round((v - c) / LB.P) * LB.P, lbHere = () => lbSid(Math.floor(cam.x / 2), Math.floor(cam.y / 2));
const lbClock = L => MP.active ? Date.now() / 1000 : L.t + LBE.per - LBE.first;

function enterLevelbox(how) {
  const w = buildLevelbox(levelSeed()); w.seed = lastSeed; levelbox = w; world = w; scene = 'levelbox'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const L = lbx = { how, t: 0, msg: {}, quiet: 0, walk: 0, busy: false, push: 0, pushE: null, creak: 0, amb: 5, k: 0, plan: null, step: 0, mad: 0, sorry: 0, sn: 0, snack: 0, far: null, farT: 24, cols: new Map(), dark: 0, mag: 0, play: null, count: 0 };
  L.k = Math.floor(lbClock(L) / LBE.per); lbApply(w, MP.active ? lbMakePlan(w, L.k) : null);
  setLevelName('LEVEL 📦η'); saveProgress('levelbox'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; lbLamps(L, w); lbItems(L, w); lbSee(w); if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .5);
  state = 'transition'; doGlitch(.3); fadeTo(0, 2.4); setTimeout(() => { if (lbOn(L) && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const m = { l43n: '段ボールの中は、外から見るより、ずっと広かった。……振り返っても、路地の空は、もう無い。', l3n: '空洞を抜けた。……振り返っても、来た道は無い。上も下も、段ボールだ。', rewind: '……テープはここから続いている。段ボールの、箱の中だ。' };
  setTimeout(() => { if (lbOn(L)) { L.quiet = L.t + 7; toast(m[how] || '段ボールで出来た、低い部屋だ。……明かりは、床に落ちている懐中電灯だけ。', 5.5); } }, 1700);
}
function lbStep() { noiseHit(.1, 'lowpass', 210, 1.6, .24, .004); noiseHit(.05, 'bandpass', 720 + Math.random() * 240, 1.6, .07, .003); if (Math.random() < .3) noiseHit(.12, 'bandpass', 1700, 1, .02, .02); }
function lbCreak(pan, v) { if (!actx) return; const out = behindWall(pan, 1500), t = actx.currentTime; for (let k = 0; k < 3; k++) { const s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain(), a = t + k * .07 + Math.random() * .05; s.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = 9; f.frequency.setValueAtTime(420 + Math.random() * 500, a); f.frequency.linearRampToValueAtTime(300 + Math.random() * 300, a + .14); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + .015); g.gain.exponentialRampToValueAtTime(.0001, a + .16); s.connect(f); f.connect(g); g.connect(out); s.start(a, Math.random(), .2); } };
const lbPan = (x, y) => Math.max(-1, Math.min(1, Math.sin(Math.atan2(y - cam.y, x - cam.x) - cam.a)));

function updateLevelbox(dt) {
  const L = lbx, w = levelbox; if (!L || !w) return; if (state === 'game' || MP.active) L.t += dt;
  // ---- 端で反対側へ ----
  const { M, P } = LB, dx = cam.x < M ? P : cam.x >= M + P ? -P : 0, dy = cam.y < M ? P : cam.y >= M + P ? -P : 0; if (dx || dy) { cam.x += dx; cam.y += dy; L.px += dx; L.py += dy; if (L.far) for (const p of [...L.far.path, L.far]) { p.x += dx; p.y += dy; } for (const l of w.lights) l.key = ''; }
  const amb = .035 + videoLight * .17; w.amb = Math.round(amb * 100) / 100; lbEvent(dt, L, w); lbFar(dt, L, w); lbLamps(L, w); lbItems(L, w); lbSag(dt, L, w); lbSee(w); if (L.far && L.far.part) w.parts.push(L.far.part); if (state !== 'game') return;
  const moved = Math.hypot(cam.x - L.px, cam.y - L.py); L.px = cam.x; L.py = cam.y; L.walk += moved;
  // ---- 怒り ----
  L.mad = Math.max(0, L.mad - dt / 60); L.sorry = Math.max(0, L.sorry - dt); const a = L.mad * L.mad * (3 - 2 * L.mad); fxFilter = a < .03 ? '' : `sepia(${(a * .3).toFixed(2)}) saturate(${(1 + a * .7).toFixed(2)}) hue-rotate(${(-a * 12).toFixed(1)}deg) contrast(${(1 + a * .08).toFixed(3)})`;
  if (L.mad > .3 && L.mad < .8 && L.sorry < 16) { lbSay('mad', 'わけの分からない怒りが、こみ上げてくる。……何に怒っているのか、自分でも分からない。', 5); lbSay('voice', '声を出そうとしても、かすれた息しか出ない。', 4); }
  lbPush(dt, L, w, moved);
  // ---- 気づくこと ----
  const lit = videoLight > .1; L.dark = lit ? 0 : L.dark + dt; if (L.dark > 14 && !w.lights.length) lbSay('dark', '何も見えない。……壁にぶつかると、段ボールがへこむ。明かりを点けたほうがいい。', 5);
  if (L.walk > 9) lbSay('room', '次の部屋も、段ボールだ。壁と壁のあいだに、細いすき間がある。……その奥は、照らしても黒いままだ。', 5.5); if (L.walk > 34) lbSay('hot', '蒸し暑い。息がこもって、段ボールの匂いがする。……床だけは、叩いてもへこまない。', 5); if (L.walk > 70) lbSay('hand', '切り口は、どれも不ぞろいだ。だれかが、手で切ったのだと思う。', 4.5);
  if ((L.amb -= dt) < 0) { L.amb = 5 + Math.random() * 9; lbCreak(Math.random() * 2 - 1, .03 + Math.random() * .03); }
  if (lbOn(L) && !L.busy) setPrompt(useLabel());
}

// ================= 明かり =================
function lbLamps(L, w) {
  const A = []; for (const g of w.items) if (g.on && !g.took) { const x = lbNear(g.s.wx, cam.x), y = lbNear(g.s.wy, cam.y), d = Math.hypot(x - cam.x, y - cam.y); if (d < 15) A.push([d, g.L = Object.assign(g.L || { z: .16, k: .95, c: [1, .84, .56] }, { x: x + Math.cos(g.r) * .2, y: y + Math.sin(g.r) * .2 })]); }
  if (L.far && L.far.k > .02) A.push([L.far.d, L.far]); if (L.play) A.push([0, L.play]); if (MP.active) for (const p of MP.peers.values()) if (p.spriteWorld === w && p.light) A.push([Math.hypot(p.x - cam.x, p.y - cam.y), Object.assign(p.lbL ||= { z: .5, k: .7, c: [1, .97, .9] }, { x: p.x, y: p.y })]);
  A.sort((p, q) => p[0] - q[0]); w.lights = A.slice(0, 4).map(q => q[1]); for (const l of w.lights) lbReach(w, l);
}
// 通れる所をたどって、近くの箱を調べる
function lbWalk(w, n) { const I = Math.floor(cam.x / 2), J = Math.floor(cam.y / 2), o = new Map([[lbSid(I, J), [0, I, J]]]); let q = [[I, J]]; for (let k = 1; k <= n; k++) { const r = []; for (const [i, j] of q) for (const [d, a, b, x, y] of [[0, i, j, i - 1, j], [0, i + 1, j, i + 1, j], [1, i, j, i, j - 1], [1, i, j + 1, i, j + 1]]) { const s = lbSid(x, y); if (o.has(s) || w.gone[s] || !lbPass(lbState(w, lbEdge(w, d, a, b)))) continue; o.set(s, [k, x, y]); r.push([x, y]); } q = r; } return o; }
// 遠くに、ほかの進入者の明かりが見える。近づくと、いなくなっている
function lbFar(dt, L, w) {
  const f = L.far; if (!f) {
    if ((L.farT -= dt) > 0 || state !== 'game') return; L.farT = 6; const m = lbWalk(w, 7), seen = [...m.values()].filter(q => q[0] >= 4 && w.slots && w.slots.has(lbSid(q[1], q[2]))), all = [...m.values()].filter(q => q[0] >= 4 && q[0] <= 6), c = seen.length ? seen : L.t > 90 ? all : []; if (!c.length) return;
    let [, i, j] = pick(c); const path = [{ x: i * 2 + 1, y: j * 2 + 1 }], been = new Set([lbSid(i, j)]); for (let k = 0; k < 4; k++) { const o = []; for (const [d, a, b, x, y] of [[0, i, j, i - 1, j], [0, i + 1, j, i + 1, j], [1, i, j, i, j - 1], [1, i, j + 1, i, j + 1]]) { const s = lbSid(x, y), e = lbEdge(w, d, a, b), st = lbState(w, e), q = m.get(s); if (been.has(s) || w.gone[s] || !lbPass(st) || (q && q[0] < 4)) continue; const h = st === -1 ? 0 : e.c; o.push([x, y, d ? { x: x * 2 + 1 + h, y: b * 2 } : { x: a * 2, y: y * 2 + 1 + h }]); } if (!o.length) break; const n = pick(o); path.push(n[2], { x: n[0] * 2 + 1, y: n[1] * 2 + 1 }); [i, j] = n; been.add(lbSid(i, j)); }
    if (path.length < 3) return; L.far = { path, n: 1, x: path[0].x, y: path[0].y, z: .5, k: 0, t: 0, c: [1, .93, .78], d: 9 }; return;
  }
  f.t += dt; const g = f.path[f.n]; f.d = Math.hypot(f.x - cam.x, f.y - cam.y); if (g && f.t > 1.5) { const x = g.x - f.x, y = g.y - f.y, v = Math.hypot(x, y); if (v < .06) f.n++; else { f.x += x / v * dt * .8; f.y += y / v * dt * .8; } } if (!g || f.d < 4.2) f.end = true;
  f.k += ((f.end ? 0 : 1.1 + Math.sin(f.t * 3.1) * .1) - f.k) * Math.min(1, dt * 2.4); f.z = .5 + Math.sin(f.t * 5) * .02; if (f.end && f.k < .02) { L.far = null; L.farT = 45 + Math.random() * 50; return; }
  if (w.slots && w.slots.has(lbSid(Math.floor(f.x / 2), Math.floor(f.y / 2))) && f.k > .4 && inView(f.x, f.y, 14, .7)) lbSay('far', '……遠くで、明かりが動いている。だれか、いるのだろうか。', 4.5);
  const K = lbKit(w), e = f.k * 3; K.lathe([f.x, f.y, f.z - .025], [0, 0, 1], [[0, 0], [.02, .012], [.022, .028], [0, .05]], lbTex().solid, [255, 248, 226], 7, [e, e * .95, e * .82]); for (const q of K.Q) q.glow = 1; f.part = { x: f.x, y: f.y, r: .1, far: 20, q: K.Q };
}

// ================= 段ボールの消失 =================
function lbMakePlan(w, k) {
  const { N } = LB, R = mulberry32((w.seed ^ Math.imul(k, 40503)) >>> 0); if (MP.active) { const keep = new Set([0, 1, 2, lbSid(-1, 0), lbSid(0, 1), lbSid(0, -1), lbSid(1, 1), lbSid(1, -1)]); return lbPlan(w, k, [0, 1, 2].map(() => R() * N * N | 0), keep); }
  const near = [...lbWalk(w, 4).entries()].filter(([, q]) => q[0] >= 2 && q[0] <= 4).map(q => q[0]); return lbPlan(w, k, [near.length ? pick(near) : lbSid(Math.floor(cam.x / 2) + 3, Math.floor(cam.y / 2))], new Set());
}
function lbEvent(dt, L, w) {
  if (state !== 'game' && !MP.active) return; const c = lbClock(L), k = Math.floor(c / LBE.per), left = LBE.per - (c - k * LBE.per);
  if (k !== L.k) { const p = L.plan && L.plan.k === k ? L.plan : null; L.k = k; L.plan = null; if (p) lbVanish(L, w, p); else if (MP.active) lbApply(w, lbMakePlan(w, k)); return; }
  if (left > LBE.warn || L.busy) return;
  if (!L.plan) { const p = lbMakePlan(w, k + 1); p.k = k + 1; p.list = []; p.gone.forEach((v, s) => { if (v && !w.gone[s]) p.list.push(s); }); L.plan = p; L.step = 0; L.creak = 0; }
  const p = L.plan, q = 1 - left / LBE.warn, st = Math.min(6, q * 8 | 0), here = p.gone[lbHere()]; if (st !== L.step) { L.step = st; for (const s of p.list) { w.loose[s] = st / 6; lbDirtyS(w, s); } }
  const O = p.list.map(s => [lbNear(s % LB.N * 2 + 1, cam.x), lbNear((s / LB.N | 0) * 2 + 1, cam.y)]).sort((a, b) => Math.hypot(a[0] - cam.x, a[1] - cam.y) - Math.hypot(b[0] - cam.x, b[1] - cam.y))[0]; if (O && (L.creak -= dt) < 0) { L.creak = Math.max(.35, 1.5 - q * 1.2) * (.7 + Math.random() * .6); lbCreak(here ? Math.random() * 2 - 1 : lbPan(...O), (here ? .22 : .2 / (1 + Math.hypot(O[0] - cam.x, O[1] - cam.y) * .22)) * (.4 + q)); }
  if (here && st > 1 && !L.msg['w1' + L.k]) L.quiet = 0;
  if (here && st > 1) lbSay('w1' + L.k, '天井のふたが浮いて、黒いすき間が開いている。……この箱は、まわりから外れかけている。', 5); else if (st > 0) lbSay('w0' + (L.count ? 1 : 0), L.count ? '……また、きしみ始めた。ふたの浮いた箱が、近くにあるはずだ。' : 'どこかで、段ボールがきしんでいる。……音は、だんだん増えている。', 4.5);
}
function lbVanish(L, w, p) {
  const inside = !!p.gone[lbHere()], O = p.list.map(s => [lbNear(s % LB.N * 2 + 1, cam.x), lbNear((s / LB.N | 0) * 2 + 1, cam.y)]).sort((a, b) => Math.hypot(a[0] - cam.x, a[1] - cam.y) - Math.hypot(b[0] - cam.x, b[1] - cam.y))[0]; L.count++; if (L.far) L.far.end = true;
  doGlitch(.35); noiseHit(.5, 'lowpass', 130, 1, .7, .003); noiseHit(.12, 'bandpass', 900, 1, .3, .002); lbShout(inside ? 0 : lbPan(...O));
  if (inside) { if (L.busy) return; if (state === 'talk') talkAbort(); return lbOut('まわりの箱が、いっせいに無くなった。……床の下にも、何も無い。怒鳴り声だけが、上のほうへ遠ざかっていく。', 2.2, '#000', 'Level 4 η'); }
  lbApply(w, p); L.push = 0; lbFree(w); L.mad = 1; L.sorry = LBE.sorry; L.sn = 0; L.quiet = L.t + 6; toast('怒鳴り声が、段ボールを震わせている。……幼いころに聞いた、親の声だ。何と言っているのかは、聞き取れない。', 6);
  setTimeout(() => { if (lbOn(L)) lbSay('seal', '……さっきまで無かった壁がある。新しい段ボールだ。道が、塞がれている。', 5); }, 13000);
}
// 壁が現れて、体が挟まったときは、いちばん近い空いた所へ動かす
function lbFree(w) { if (!lbBlock(w, cam.x, cam.y, PLAYER_R)) return; const x = cam.x, y = cam.y; for (let r = .05; r < 2; r += .05) for (let k = 0; k < 16; k++) { const a = k * .3927, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (!w.gone[lbSid(Math.floor(X / 2), Math.floor(Y / 2))] && !lbBlock(w, X, Y, PLAYER_R)) { cam.x = X; cam.y = Y; lbx.px = X; lbx.py = Y; return; } } }
// こもった怒鳴り声。音の高さと区切りだけを、人の声に似せる（言葉は無い）
function lbShout(pan) {
  if (!actx) return; const t = actx.currentTime + .25, out = behindWall(pan * .8, 620), far = behindWall(-pan * .5, 300), o = actx.createOscillator(), o2 = actx.createOscillator(), g = actx.createGain(), f1 = actx.createBiquadFilter(), f2 = actx.createBiquadFilter(), g1 = actx.createGain(), g2 = actx.createGain(); o.type = 'sawtooth'; o2.type = 'square'; f1.type = f2.type = 'bandpass'; f1.Q.value = 3.2; f2.Q.value = 5; g1.gain.value = 1.5; g2.gain.value = .8; g.gain.setValueAtTime(0, t);
  let a = t, base = 168; for (let s = 0; s < 5; s++) { const n = 3 + Math.random() * 4 | 0; base = 160 + Math.random() * 46; for (let k = 0; k < n; k++) { const d = .13 + Math.random() * .1, top = base * (1.35 - k / n * .45 + (k === n - 1 && Math.random() < .5 ? .4 : 0)), v = .34 + Math.random() * .16; for (const q of [o, o2]) { q.frequency.setValueAtTime(top * .9, a); q.frequency.linearRampToValueAtTime(top, a + d * .3); q.frequency.linearRampToValueAtTime(top * .8, a + d); } f1.frequency.setValueAtTime(380 + Math.random() * 420, a); f2.frequency.setValueAtTime(900 + Math.random() * 700, a); g.gain.setValueAtTime(.02, a); g.gain.linearRampToValueAtTime(v, a + .025); g.gain.linearRampToValueAtTime(v * .7, a + d * .7); g.gain.linearRampToValueAtTime(.015, a + d); a += d + .015; } a += .22 + Math.random() * .3; }
  g.gain.linearRampToValueAtTime(0, a); o.connect(g); const h = actx.createGain(); h.gain.value = .3; o2.connect(h); h.connect(g); g.connect(f1); g.connect(f2); f1.connect(g1); f2.connect(g2); for (const q of [g1, g2]) { q.connect(out); q.connect(far); } o.start(t); o2.start(t); o.stop(a + .1); o2.stop(a + .1); for (const s of [.9, 2.6, 4.4]) setTimeout(() => noiseHit(.22, 'lowpass', 110, 1, .4, .004), s * 1000);
}

// ================= 壁を破る =================
// 正面の壁：{ e, t（距離）, a（壁の中心から横のずれ） }
function lbFace(w, max) {
  const c = Math.cos(cam.a), s = Math.sin(cam.a), L = []; for (let d = 0; d < 2; d++) { const u = d ? cam.y : cam.x, v = d ? s : c, o = d ? cam.x : cam.y, q = d ? c : s; if (Math.abs(v) < 1e-4) continue; for (let k = v > 0 ? Math.ceil(u / 2) : Math.floor(u / 2), n = 0; n < 2; n++, k += Math.sign(v)) { const t = (k * 2 - u) / v; if (t >= 0 && t <= max) L.push([t, d, k, o + q * t]); } }
  for (const [t, d, k, p] of L.sort((a, b) => a[0] - b[0])) { const n = Math.floor(p / 2), e = d ? lbEdge(w, 1, n, k) : lbEdge(w, 0, k, n), st = lbState(w, e), h = lbHole(st, e), a = p - n * 2 - 1; if (st === -1 || (h && a > h[0] && a < h[1])) continue; return { e, st, t, a }; } return null;
}
function lbPush(dt, L, w, moved) {
  const go = keys.KeyW || keys.ArrowUp || touchMove.y > .5, run = keys.ShiftLeft || keys.ShiftRight || touchMove.run, dark = videoLight < .1 && lbFloorL(w, cam.x, cam.y) < .16, f = go && moved < dt * .35 && !L.busy ? lbFace(w, .62) : null, sp = !f || f.st === 5 || f.st === 1 ? 0 : (run ? 1 : dark ? .5 : 0) * (f.st === 4 ? 2 : 1);
  if (!sp) { L.push = Math.max(0, L.push - dt); return; } if (L.pushE !== f.e) { L.pushE = f.e; L.push = 0; } const b = L.push; L.push += dt * sp;
  if (b < .5 && L.push >= .5) { noiseHit(.2, 'bandpass', 480, 2, .3, .004); lbSay('dent', '体の重みで、段ボールがへこんだ。……このまま押せば、破れる。', 4); } else if ((L.push * 3 | 0) !== (b * 3 | 0)) lbCreak(0, .16); if (L.push > 1.6) { L.push = 0; lbBreak(L, w, f); }
}
function lbBreak(L, w, f) {
  const e = f.e; if (f.st === 6) e.sealB = true; else e.broken = true; e.c = Math.max(-.46, Math.min(.46, f.a)); e.h += 3.1; w.rev++; lbDirtyE(w, e); noiseHit(.55, 'bandpass', 950, .7, .5, .004); noiseHit(.3, 'lowpass', 240, 1, .5, .003); for (let k = 0; k < 4; k++) setTimeout(() => noiseHit(.12, 'highpass', 1600, 1, .12, .01), 80 + k * 90); doGlitch(.12);
  if (w.gone[e.a] || w.gone[e.b]) { L.quiet = 0; L.msg.pit = 0; return void lbSay('pit', '破れた向こうには、床も、壁も無い。……ただ、黒い。', 4.5); }
  let fell = false; for (const b of new Set([w.box[e.a], w.box[e.b]])) if (++w.dmg[b] === 3) { fell = true; for (const s of w.boxes[b]) w.sag[s] = .001; }
  if (fell) { noiseHit(1.1, 'lowpass', 300, 1, .6, .03); const in3 = w.sag[lbHere()] > 0; if (in3 && l20Has(LBX.fun)) return lbOut('天井が折れて、上から段ボールがなだれ込んできた。……どこかで、にぎやかな音楽が鳴っている。', 1.8, '#000', LBX.fun); L.quiet = L.t + 5; toast(in3 ? '支えを失った天井が、頭の上に垂れてきた。……軽い段ボールだ。かがめば、抜けられる。' : '壁を破りすぎた。……箱が、つぶれかけている。', 5); } else lbSay('brk', '壁が破れて、隣の箱につながった。……壊しすぎると、天井が落ちてくるかもしれない。', 5);
}
// 垂れてくる天井と、かがむ動き
function lbSag(dt, L, w) {
  for (let s = 0; s < w.sag.length; s++) if (w.sag[s] > 0 && w.sag[s] < 1) { w.sag[s] = Math.min(1, w.sag[s] + dt * .9); lbDirtyS(w, s); } const k = w.sag[lbHere()], u = cam.x / 2 - Math.floor(cam.x / 2), v = cam.y / 2 - Math.floor(cam.y / 2), h = k ? Math.min(w.eye, LB.H - k * .5 * Math.pow(Math.sin(u * Math.PI) * Math.sin(v * Math.PI), .6) - .16) : w.eye; if (!L.busy) { cam.h += (h - cam.h) * Math.min(1, dt * 7); moveMul = h < w.eye - .08 ? .6 : 1; }
}

// ================= 出口 =================
function lbOut(text, sec, col, name) {
  const L = lbx; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); doGlitch(.4); toast(text, 4.5); fadeTo(1, sec, col);
  setTimeout(() => { if (!lbOn(L)) return; animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.pitch = 0; l20Go(name, 'lbox'); }, sec * 1000 + 500);
}
// 怒鳴り声が聞こえているあいだだけ、謝れる。声が出にくいので、3 回目でやっと言葉になる
const lbSorry = () => lbx && scene === 'levelbox' && !lbx.busy && lbx.sorry > 0 && l20Has('Level 333 η');
FLOOR_USE.push({ label: () => lbSorry() ? ['[E] 謝る', '[E] もう一度、声を出す', '[E] もう一度、声を出す'][lbx.sn] : '', use: () => {
  const L = lbx; if (L.said > L.t) return; L.said = L.t + 1.3; L.sn++; L.quiet = L.t + 3.5; noiseHit(.5, 'bandpass', 700, 1.4, .12, .08); if (L.sn < 3) { L.sorry = Math.max(L.sorry, 12); return toast(['……声が、出ない。息だけが、漏れた。', '「……ご、……」'][L.sn - 1], 3); }
  lbOut('「……ごめんなさい」\n怒鳴り声が、ぴたりと止んだ。……目の前の段ボールが、青く塗られていく。', 2.4, '#fff', 'Level 333 η');
} });
// 傷んだ壁は、押し破れる
const lbWeak = () => { if (scene !== 'levelbox' || !lbx || lbx.busy) return null; const f = lbFace(levelbox, .8); return f && f.st === 4 ? f : null; };
FLOOR_USE.push({ label: () => lbWeak() ? '[E] 破れかけた壁を、押し破る' : '', use: () => lbBreak(lbx, levelbox, lbWeak()) });
// 他者への暴力（マルチプレイで、目の前に人がいるとき）。行き先の階層ができたら現れる
const lbPeer = () => { if (scene !== 'levelbox' || !MP.active || lbx.busy || !l20Has(LBX.hit)) return null; for (const p of MP.peers.values()) if (p.spriteWorld === levelbox && Math.hypot(p.x - cam.x, p.y - cam.y) < .9 && inView(p.x, p.y, 1, .5)) return p; return null; };
FLOOR_USE.push({ label: () => lbPeer() ? '[E] 突き飛ばす' : '', use: () => lbOut('手が、勝手に出ていた。……相手の姿が無い。段ボールも、無い。', 1.6, '#000', LBX.hit) });

// ================= 落ちている物 =================
const LB_LAB = { torch: '懐中電灯を拾う', snack: '菓子を食べる', drink: '飲み物を飲む', mag: '雑誌を開く', game: 'ゲーム機で遊ぶ', cart: 'カセットを拾う', bed: '段ボールの上で眠る', crayon: 'クレヨンで床に描く', phone: '古い携帯電話の電源を入れる' };
function lbItems(L, w) {
  for (const g of w.items) { const s = g.s; if (s.wx === undefined) { s.wx = g.i * 2 + 1 + g.a; s.wy = g.j * 2 + 1 + g.b; } s.x = lbNear(s.wx, cam.x); s.y = lbNear(s.wy, cam.y); const d = Math.hypot(s.x - cam.x, s.y - cam.y); s.use = !g.took && LB_LAB[g.o] && d < 1.3 && ((s.x - cam.x) * Math.cos(cam.a) + (s.y - cam.y) * Math.sin(cam.a)) / (d || 1) > .72 && !(L.sorry > 0 && l20Has('Level 333 η')) && !w.gone[g.sid] && lbClear(w, cam.x, cam.y, s.x, s.y) ? 'lbitem' : ''; }
}
const lbTake = (g, L) => { g.took = true; g.s.use = ''; lbDirtyS(levelbox, g.sid); };
const LB_MAG = ['『わくわく号』……ふろくのページだけが、切り取られている。残っているのは、「のりしろ」の文字だけだ。', '『ひみつきちを つくろう』……用意するもの：段ボール、はさみ、テープ。「おとなには ないしょ」と、赤い字で書いてある。', '『よみもの はこのなか』……「もういいかい」で始まって、次のページから、ずっと白紙だ。', '『おたよりコーナー』……「おこられるので、しばらく かくれています」。はがきの日付は、にじんで読めない。'];
const LB_DO = {
  torch(g, L) { lbTake(g, L); noiseHit(.06, 'highpass', 2500, 2, .15); addBattery(.4); toast(`${g.on ? '点いたままの懐中電灯だ。' : '懐中電灯だ。だれかが使った跡がある。'}……中の電池を、カメラのライトに入れ替えた。`, 4); },
  snack(g, L) { lbTake(g, L); rustle(); L.snack++; L.mad = Math.max(0, L.mad - .3); if (L.snack >= 5 && l20Has(LBX.snack)) return lbOut('5 つめを食べ終えた。……甘い匂いが、部屋じゅうに広がっていく。', 1.8, '#fff', LBX.snack); toast(['袋は開いていて、少し減っている。……しけってはいない。なつかしい味がする。', 'また、食べかけだ。……ひとつ残らず、食べてしまった。', '甘い。……だれかに、怒られるような気がした。'][Math.min(2, (L.snack - 1) % 3)], 4.5); },
  drink(g, L) { lbTake(g, L); gulp(); const m = L.mad > .1; L.mad = 0; toast(m ? 'ぬるい清涼飲料水だ。……飲み込むと、喉のつかえと、怒りが、すっと引いた。' : 'ふたの開いた、ぬるい清涼飲料水だ。……飲んでも、体に変わりはない。', 4.5); },
  mag(g, L) { rustle(); toast(LB_MAG[L.mag++ % LB_MAG.length], 6); },
  cart(g, L) { lbTake(g, L); L.cart = (L.cart || 0) + 1; blip(1200, .04, 'square', .03); toast('ゲームのカセットだ。裏に、知らない子の名前が書いてある。……インクが薄れて、読めない。', 4.5); },
  game(g, L) {
    if (L.busy || L.play) return; const dark = videoLight < .1; g.play = 1; lbDirtyS(levelbox, g.sid); L.play = { x: g.s.x, y: g.s.y, z: .12, k: .4, c: [.8, 1, .55] }; [523, 659, 784, 1047, 784, 1047].forEach((f, i) => setTimeout(() => { if (lbOn(L)) blip(f, .09, 'square', .03); }, i * 120));
    if (dark && l20Has(LBX.game)) return lbOut('暗闇の中で、小さな画面だけが光っている。……顔を上げても、画面の外が見えない。', 2.2, '#000', LBX.game);
    toast(L.cart ? '拾ったカセットを差した。……段ボールの迷路を、小さな人が歩くゲームだ。その人も、明かりを持っている。' : '電源が入った。箱から箱へ跳ぶだけの、短いゲームだ。……続きは、別のカセットが要るらしい。', 5.5); setTimeout(() => { if (!lbOn(L)) return; L.play = null; g.play = 0; lbDirtyS(levelbox, g.sid); }, 6500);
  },
  bed(g, L) { lbOut('たたんだ段ボールの上に、横になった。……床の固さが、少しずつ分からなくなる。', 2.6, '#000', LBX.sleep); },
  phone(g, L) { blip(880, .3, 'sine', .06); lbOut('画面が点いた。……白い光が、段ボールの色を消していく。', 1.8, '#fff', LBX.phone); },
  async crayon(g, L) { const o = [[LBX.face, '似顔絵を描く', '描き終えた。……似ているかどうか、もう思い出せない。床の顔が、こちらを見た。'], [LBX.kana, 'ひらがなを書く', '「ん」まで書いた。……字が、床から浮き上がってくる。'], [LBX.sun, '丸い太陽を描く', '太陽を描いた。……段ボールの部屋が、少しずつ明るくなる。']].filter(q => l20Has(q[0])); talkOpen(); const i = await ask([...o.map(q => q[1]), 'やめる'], '', '使いかけのクレヨンだ。床に、何を描こう。'); if (!lbOn(L)) return; talkClose(); if (o[i]) lbOut(o[i][2], 2.2, '#fff', o[i][0]); },
};
SPRITE_LABEL.lbitem = s => lbx && !lbx.busy ? `[E] ${LB_LAB[s.g.o]}` : ''; SPRITE_USE.lbitem = s => { if (lbx && !lbx.busy) LB_DO[s.g.o](s.g, lbx); };
