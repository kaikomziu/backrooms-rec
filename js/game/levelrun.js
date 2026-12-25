// ---------- Level !（Run For Your Life!：生きるために走れ！） ----------
// ・危険度 5/5。病院のような、赤く点滅する一本の廊下。着くのは、いつも廊下の真ん中
// ・すぐに警報が鳴り、廊下のどちらかから影の群れが迫ってくる（来る方向は、そのたびに変わる）。反対の端まで走る
// ・落ちているベッドや車椅子を避ける。横道は、どれも行き止まり
// ・追いつかれると記録が終わる。両端の扉を抜けると、作成済みのどこかの階層へ（半分より多くは Level 0）
// ・マルチでも、1 人ずつ別の廊下になる（ほかの人は見えない。net/multiplayer.js）
// ・入口：Level 11 のビルの隙間にある「!」の扉 / Level 13 の赤い非常口 / Level 521（l20Has で、向こうが作る）
//   どの階層からでも来られる、という設定の入口は付けていない（前触れなく始まってしまうため）
// ・出口：両端の扉 / 「Fantasy」と書かれた壁 → Level Fantasy（行き先を作って登録すると現れる）
let levelrun = null, lrun = null;
const RUN_WARM = 5, RUN_D0 = 25;      // 影が本気で走り出すまでの秒数 / はじめの距離（マス）
const RUN_TO = ['Level 1', 'Level 2', 'Level 4', 'Level 6', 'Level 9', 'Level 10', 'Level 11', 'Level 13', 'Level 37', 'Level 17'];
const runOn = L => scene === 'levelrun' && lrun === L;

function enterLevelrun(how) {
  const w = buildLevelrun(levelSeed()); w.seed = lastSeed; levelrun = w; world = w; scene = 'levelrun'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false;
  const dir = Math.random() < .5 ? 1 : -1, L = lrun = { how, t: 0, dir, front: Math.random() < .5, hs: w.mid - dir * RUN_D0, p: 0, v: 0, gap: RUN_D0, msg: {}, busy: false, br: null, alarm: 0, thud: 0, beat: 0, F: [], near: 0, stuck: 0, slip: 0, px: 0, py: 0, run: 0 };      // dir：逃げる向き（+1 で x の大きいほう）
  for (let k = 0; k < 9; k++) L.F.push({ b: k < 3 ? k * .22 : .5 + (k - 3) * .42 + Math.random() * .2, v: [0, -.36, .37, -.18, .24, -.44, .06, .42, -.28][k], h: .66 + Math.random() * .08, ph: Math.random() * 6.28, sp: .92 + Math.random() * .16 });
  w.spawn.a = (dir > 0) === L.front ? Math.PI : 0;      // front：影は、前から来る
  for (const f of L.F) { f.s = { x: 0, y: 0, z: 0, w: .62, h: .86, tex: shadowSprite, shadow: true, alpha: .6, noShadow: true }; w.sprites.push(f.s); } L.crowd = Array.from({ length: 9 }, (_, k) => { const s = { x: 0, y: 0, z: 0, w: .7, h: .86 + Math.random() * .08, tex: shadowSprite, shadow: true, alpha: .92, noShadow: true, b: 2.4 + k * .5, v: ((k * 5) % 9 - 4) * .13 }; w.sprites.push(s); return s; });
  setLevelName('LEVEL !'); saveProgress('levelrun'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; runGlow(L, w, 0); l2Build(w, 60); runLight(w, L); if (humGain) humGain.gain.setTargetAtTime(.004, actx.currentTime, .3); runAudio();
  state = 'transition'; doGlitch(.4); fadeTo(0, 1.1, '#000'); setTimeout(() => { if (runOn(L) && state === 'transition' && !L.busy) state = 'game'; }, 700);
  setTimeout(() => { if (runOn(L) && !L.busy) toast(L.front ? '警報だ。……前から、影の群れが来る。うしろへ走れ。' : '警報だ。……うしろから、影の群れが来る。前へ走れ。', 5); }, 1000);
}
function runStep() { noiseHit(.06, 'bandpass', 1500 + Math.random() * 400, 1.4, .2, .002); noiseHit(.1, 'lowpass', 240, 1, .24, .003); }

function updateLevelrun(dt) {
  const L = lrun, w = levelrun; if (!L || !w) return; L.t += dt;
  if (state === 'game' && !L.busy) { runMove(dt, L, w); if (runOn(L)) runChase(dt, L, w); } if (!runOn(L)) return;
  runGlow(L, w, dt); for (const p of w.lazy) if (p.ok && Math.abs(p.x - cam.x) > 44) { p.ok = false; p.q = []; p.fine.q = []; } l2Build(w, 3); runLight(w, L); runFar(L, w); runHorde(L, w); runSound(dt, L, w);
  const sw = settings.bob ? 1 : 0; w.tilt = sw * (.034 * Math.sin(L.t * .47 + 1.1) + .02 * Math.min(1, L.near)); if (state !== 'game' || L.busy) return;
  // ---- 出口 ----
  const e = cam.x < RN.X0 + .5 ? -1 : cam.x > RN.MW - RN.X0 - .5 ? 1 : 0; if (e) return runExit(L);
  const left = L.dir > 0 ? RN.MW - RN.X0 - cam.x : cam.x - RN.X0; if (left < 24) runSay(L, 'end', '廊下の突き当たりに、白い光が見えた。……扉だ。', 4); else if (left < 110) runSay(L, 'half', '同じ扉が、いつまでも続いている。……止まるな。', 3.5);
  setPrompt(useLabel());
}
const runSay = (L, id, s, sec) => { if (L.msg[id]) return; L.msg[id] = 1; toast(s, sec); };

// ---------- 走る人：物に引っ掛かったら、空いている側へ少しずつ体をずらす ----------
function runMove(dt, L, w) {
  const mv = Math.hypot(cam.x - L.px, cam.y - L.py), go = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + touchMove.y, c = Math.cos(cam.a) * Math.sign(go); L.run += mv; L.px = cam.x; L.py = cam.y;
  const d = Math.sign(c), o = Math.abs(go) < .3 || Math.abs(c) < .6 || Math.abs(cam.y - RN.C) > RN.FREE + .02 ? null : w.hit(cam.x + d * .12, cam.y, PLAYER_R * .8 + .02); if (!o) return;
  L.slip = -o.sd;      // 物は必ずどちらかの壁ぎわにあり、反対側が空いている
  const y = cam.y + L.slip * dt * .95, ok = v => Math.abs(y - RN.C) <= RN.FREE && !blockedAt(v, y); if (ok(cam.x)) { cam.y = y; L.py = y; } else { const x = cam.x - d * dt * .7; if (ok(x)) { cam.x = L.px = x; cam.y = L.py = y; } else if (!blockedAt(x, cam.y)) cam.x = L.px = x; }
  if ((L.stuck -= dt) < 0) { L.stuck = .8; noiseHit(.12, 'bandpass', 700 + Math.random() * 500, 3, .22, .002); noiseHit(.2, 'lowpass', 200, 1, .2, .002); }
}

// ================= 影の群れ =================
// p：先頭が進んだ道のり。廊下を L.dir の向きへ進み、人が横道に逃げ込んでいれば、そこで曲がる
const runAt = (L, p) => { const b = L.br, x = L.hs + L.dir * p; if (!b) return { x, y: RN.C, t: 0 }; const q = (b.x + .5 - L.hs) * L.dir; return p <= q ? { x, y: RN.C, t: 0 } : { x: b.x + .5, y: RN.C + b.s * (p - q), t: 1 }; };
function runChase(dt, L, w) {
  const b = w.brOf(cam.x, cam.y); if (b && Math.abs(cam.y - RN.C) > RN.HW) L.br = b; else if (L.br && Math.abs(cam.y - RN.C) < RN.HW && L.p < (L.br.x + .5 - L.hs) * L.dir + .3) L.br = null;
  const me = L.br ? (L.br.x + .5 - L.hs) * L.dir + Math.abs(cam.y - RN.C) : (cam.x - L.hs) * L.dir; L.gap = me - L.p;
  const want = L.t < RUN_WARM ? 1.1 : L.gap > 13 ? 2.72 : L.gap > 6 ? 2.24 : 1.96 + Math.max(0, L.gap) * .02; L.v += (want - L.v) * (1 - Math.exp(-dt * 1.6)); L.p += L.v * dt; L.near += ((L.gap < 9 ? 1 - Math.max(0, L.gap) / 9 : 0) - L.near) * (1 - Math.exp(-dt * 2));
  if (L.br && Math.abs(cam.y - RN.C) > 1.6) runSay(L, 'dead', '行き止まりだ。……この扉は、鍵が掛かっている。', 3.5); if (L.gap < 4.5) runSay(L, 'close', 'すぐうしろだ。……振り返るな。', 3);
  if (L.gap < .55 && !cheat.god) runGrab(L); else if (L.gap < .55) L.p = me - .55;
}
// 逃げる向きへ流れる、赤い光の波。群れのうしろは、灯りが消えていく
function runGlow(L, w, dt) {
  const calm = settings.calm, f = calm ? .35 : .8, A = calm ? .2 : .4, N = RN.N, Q = RN.R, hx = L.hs + L.dir * Math.min(L.p, L.br ? (L.br.x + .5 - L.hs) * L.dir : 1e9), dk = x => { const d = (hx - x) * L.dir - 3; return d <= 0 ? 1 : d >= 9 ? 0 : 1 - d / 9; };
  const i0 = Math.max(0, Math.floor((cam.x - 66) / 4)), i1 = Math.min(N - 1, Math.ceil((cam.x + 66) / 4)); for (let i = i0; i <= i1; i++) { const l = w.lamps[i]; l.k = (1 - A + A * Math.sin(L.t * f * 6.2832 - i * L.dir * .95 + l.ph)) * dk(RN.X0 + 2 + i * 4); }
  for (let j = Math.max(0, Math.floor((cam.x - 50) * Q)), e = Math.min(RN.MW * Q + 1, Math.ceil((cam.x + 50) * Q)); j <= e; j++) { const x = j / Q, i = Math.round((x - RN.X0 - 2) / 4); let v = .075; for (let k = i - 1; k <= i + 1; k++) if (k >= 0 && k < N) { const d = x - RN.X0 - 2 - k * 4; v += w.lamps[k].k * 1.18 / (1 + d * d * .5); } const en = Math.min(x - RN.X0, RN.MW - RN.X0 - x); if (en < 5) v += .8 * Math.max(0, 1 - en / 5) ** 2; w.eT[j] = v * 1.2 * (.1 + .88 * dk(x)); }
}
// 遠くの誘導灯：霧の奥まで、点々と見える
function runFar(L, w) {
  const T = runTex(), Q = [], a = cam.x; for (let i = 0; i < RN.N; i++) { const x = RN.X0 + 2 + i * 4, d = Math.abs(x - a); if (d < 25 || d > 62 || (x - a) * Math.cos(cam.a) < 0) continue; const e = x > a ? -1 : 1, y = w.lamps[i].y, k = (.25 + w.lamps[i].k * 1.6) * Math.exp((d - 25) * .034), l = Array(12).fill(k), h = .2; Q.push({ P: [x, y + e * h, .94, x, y - e * h, .94, x, y - e * h, .795, x, y + e * h, .795], U: [0, 0, .999, 0, .999, .999, 0, .999], L: l, nx: e, ny: 0, nz: 0, tex: T.exitF, cr: 1, cg: 1, cb: 1, two: true }); }
  if (Q.length) w.parts.push({ x: a, y: RN.C, r: 64, far: 70, ext: true, q: Q, dyn: () => Q }); w.far = 64;
}
// 群れの前列：黒い、輪郭の揺らぐ人影。走る形を、毎フレーム組み立てる
function runBody(w, f, x, y, c, s, t, d, Q) {
  const T = runTex().black, h = f.h, sg = d < 5 ? 7 : 5, e0 = .16 + w.eAt(x) * .5, st = t * 7.4 * f.sp + f.ph, W3 = [112, 80, 82], P = (a, b, z) => [x + (c * a - s * b) * h, y + (s * a + c * b) * h, Math.max(.01, z * h)], PR = [[-1, 0], [-.6, .8], [0, 1]];
  const cap = (a, b, r0, r1) => {
    const ax = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...ax) || .001; ax[0] /= l; ax[1] /= l; ax[2] /= l; const u = Math.abs(ax[2]) > .9 ? [0, ax[2], -ax[1]] : [-ax[1], ax[0], 0], ul = Math.hypot(...u) || 1; u[0] /= ul; u[1] /= ul; u[2] /= ul; const v = [ax[1] * u[2] - ax[2] * u[1], ax[2] * u[0] - ax[0] * u[2], ax[0] * u[1] - ax[1] * u[0]], pr = []; for (const [k, q] of PR) pr.push([r0 * h * q, r0 * h * k]); for (let k = 2; k >= 0; k--) pr.push([r1 * h * PR[k][1], l - r1 * h * PR[k][0]]);
    let pv = null; for (const [r, o] of pr) { const ring = []; for (let k = 0; k < sg; k++) { const g = k / sg * 6.2832, C = Math.cos(g) * r, S = Math.sin(g) * r; ring.push([a[0] + ax[0] * o + u[0] * C + v[0] * S, a[1] + ax[1] * o + u[1] * C + v[1] * S, a[2] + ax[2] * o + u[2] * C + v[2] * S, u[2] * C + v[2] * S]); } if (pv) for (let k = 0; k < sg; k++) { const m = (k + 1) % sg, A = pv[k], B = pv[m], D = ring[m], E = ring[k], l0 = e0 * (.6 + Math.max(-.5, Math.min(1.6, (E[3] + D[3]) / (r0 * h) * .6))); Q.push({ P: [A[0], A[1], A[2], B[0], B[1], B[2], D[0], D[1], D[2], E[0], E[1], E[2]], U: [0, 0, .3, 0, .3, .3, 0, .3], L: [l0, l0, l0, l0, l0, l0, l0, l0, l0, l0, l0, l0], nx: 0, ny: 0, nz: 0, tex: T, cr: W3[0] / 200, cg: W3[1] / 200, cb: W3[2] / 200, two: true }); } pv = ring; }
  };
  const bo = Math.abs(Math.sin(st)) * .03, sw = Math.sin(st), hip = .5 + bo, tw = sw * .03; cap(P(0, 0, hip), P(.12, 0, .76 + bo), .085, .125); cap(P(.1, -.13 - tw, .8 + bo), P(.1, .13 + tw, .8 + bo), .06, .06); cap(P(.15, 0, .84 + bo), P(.2, 0, .96 + bo), .055, .078);
  for (const e of [-1, 1]) { const q = sw * e, b = Math.max(0, -Math.cos(st) * e), kx = q * .2 + .06, kz = .27 + b * .06; cap(P(0, e * .055, hip), P(kx, e * .062, kz), .07, .052); cap(P(kx, e * .062, kz), P(q * .3 - .06 - b * .1, e * .06, .05 + b * .16), .052, .04); const ex = .1 - q * .16, hx = .26 - q * .2; cap(P(.1, e * .17, .79 + bo), P(ex, e * .2, .62 + bo), .046, .042); cap(P(ex, e * .2, .62 + bo), P(hx, e * .16, .62 + bo - q * .05), .042, .038); }
}
function runHorde(L, w) {
  const t = L.t, dx = L.hs + L.dir * L.p - cam.x, far = Math.abs(dx) > 40;
  for (const s of L.crowd) { const q = runAt(L, L.p - s.b), y = s.v + Math.sin(t * 5 + s.b * 7) * .05; s.x = q.x + (q.t ? y * .5 : 0); s.y = q.y + (q.t ? 0 : y); s.z = Math.abs(Math.sin(t * 7 + s.b * 3)) * .03; s.hidden = far; }
  for (const f of L.F) { const q = runAt(L, L.p - f.b + Math.sin(t * 1.3 + f.ph) * .12), v = f.v + Math.sin(t * 2.1 + f.ph) * .06; f.x = q.x + (q.t ? v * .5 : 0); f.y = q.y + (q.t ? 0 : v); f.c = q.t ? 0 : L.dir; f.sn = q.t ? L.br.s : 0; f.s.x = f.x; f.s.y = f.y; f.s.hidden = far; }
  if (far) return; const c = runAt(L, L.p - 1.2); w.parts.push({ x: c.x, y: c.y, r: 2.4, far: 34, ext: false, q: [], dyn: () => { const Q = []; for (const f of L.F) { const d = Math.hypot(f.x - cam.x, f.y - cam.y); if (d > .3) runBody(w, f, f.x, f.y, f.c, f.sn, t, d, Q); } return Q; } });
}
function runGrab(L) {
  L.busy = true; state = 'transition'; setPrompt(''); doGlitch(.8); staticBurst(.5, .28); noiseHit(.9, 'lowpass', 160, 1, .6, .01); fadeTo(1, .5, '#000');
  setTimeout(() => { if (!runOn(L)) return; animFn = null; fxFilter = ''; moveMul = 1; levelrun.tilt = 0; unlockMouse(); showMsg('<div>SIGNAL LOST</div><div class="jp">テープの最後には、赤い廊下を埋めた、たくさんの人影だけが映っている。<br>……警報は、録画が切れるまで鳴りやまなかった。</div><div class="k">PRESS ENTER</div>', () => { if (MP.active) { forcedSeed = levelrun.seed; enterLevelrun('rewind'); } else backToTitle(); }); }, 1500);
}

// ================= 出口 =================
function runLeave(L, text, col, go) {
  L.busy = true; state = 'transition'; setPrompt(''); noiseHit(.5, 'bandpass', 380, 3, .4, .01); noiseHit(.4, 'lowpass', 140, 1, .5, .01); toast(text, 4); fadeTo(1, 1, col);
  setTimeout(() => { if (!runOn(L)) return; animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.pitch = 0; levelrun.tilt = 0; go(); }, 1700);
}
function runExit(L) { runLeave(L, '体ごと、扉を押し開けた。……閉めた扉の向こうで、足音が、いっせいに止まった。', '#fff', () => { const c = Math.random() < .55 ? [] : RUN_TO.filter(n => l20Has(n)); if (!c.length || !l20Go(pick(c), 'run')) arriveLevel0(); }); }
SPRITE_LABEL.lrun = s => lrun && !lrun.busy && Math.abs(s.x - cam.x) < .8 ? '[E] 「Fantasy」と書かれた壁に触れる' : '';
SPRITE_USE.lrun = () => { const L = lrun; if (L && !L.busy) runLeave(L, '指が、絵の具の中へ沈んだ。……警報が、オルゴールの音に変わっていく。', '#fff', () => l20Go('Level Fantasy', 'run')); };

// ================= 音 =================
// 鳴り続ける音は 1 組だけ作り、毎フレーム少し先までの音量を予約する。階層を出れば、ひとりでに消える
let runA = null;
function runAudio() {
  if (!actx || runA) return; const g = () => { const a = actx.createGain(); a.gain.value = 0; return a; }, pan = actx.createStereoPanner(), sir = g(), rum = g(), lp = actx.createBiquadFilter(), sl = actx.createBiquadFilter(), o1 = actx.createOscillator(), o2 = actx.createOscillator(), n = actx.createBufferSource(), v = actx.createOscillator();
  o1.type = 'sawtooth'; o2.type = 'square'; o1.frequency.value = 620; o2.frequency.value = 623; sl.type = 'lowpass'; sl.frequency.value = 2100; o1.connect(sl); o2.connect(sl); sl.connect(sir); sir.connect(bus); n.buffer = noiseBuf; n.loop = true; lp.type = 'lowpass'; lp.frequency.value = 260; n.connect(lp); v.frequency.value = 38; v.type = 'triangle'; v.connect(lp); lp.connect(rum); rum.connect(pan); pan.connect(bus); for (const q of [o1, o2, n, v]) q.start(); runA = { pan, sir, rum, lp, o1, o2 };
}
function runSound(dt, L, w) {
  if (!actx) return; runAudio(); const A = runA, now = actx.currentTime, hold = (g, v) => { g.gain.cancelScheduledValues(now); g.gain.setTargetAtTime(v, now, .05); g.gain.setTargetAtTime(0, now + .2, .08); }, dead = state !== 'game' && L.t > 2;
  const hx = L.hs + L.dir * L.p - cam.x, sd = Math.max(-1, Math.min(1, -Math.sign(hx) * Math.sin(cam.a))), near = Math.max(0, 1 - Math.abs(L.gap) / 30);
  // 2 つの高さを行き来する警報。はじめは大きく、数秒で奥へ引く
  if ((L.alarm -= dt) < 0) { L.alarm = 1.1; L.hi = !L.hi; for (const o of [A.o1, A.o2]) o.frequency.setTargetAtTime((L.hi ? 760 : 560) + (o === A.o2 ? 4 : 0), now, .025); }
  hold(A.sir, dead ? 0 : L.t < 5.5 ? .13 : .13 - Math.min(.095, (L.t - 5.5) * .03)); A.pan.pan.setTargetAtTime(sd * .85, now, .06); A.lp.frequency.setTargetAtTime(170 + near * near * 620, now, .1); hold(A.rum, dead ? 0 : .12 + near * near * .75);
  if (state === 'game' && (L.thud -= dt) < 0) { L.thud = .13 + Math.random() * .12; const k = near * near; if (k > .03) { const g = actx.createGain(); const s = actx.createBufferSource(), f = actx.createBiquadFilter(), p = actx.createStereoPanner(); s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = 180 + Math.random() * 160 + k * 300; p.pan.value = Math.max(-1, Math.min(1, sd * .85 + (Math.random() - .5) * .3)); g.gain.setValueAtTime(.5 * k, now); g.gain.exponentialRampToValueAtTime(.0001, now + .14); s.connect(f); f.connect(g); g.connect(p); p.connect(bus); s.start(now, Math.random() * 1.5, .16); } }
  if (state === 'game' && (L.beat -= dt) < 0) { L.beat = 1.05 - near * .5; if (L.gap < 14) heartbeat(.08 + near * .16); }
}
