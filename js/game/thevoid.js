// ---------- The Void（虚空） ----------
// ・空気で満たされ、重力が一定の向きに働いているだけの、何も無い空間。危険度 6/5。底も、壁も、出口も無い
// ・入った人は落ち続ける。見えるのは、入ってきた所の光が遠ざかっていく様子だけ。眠るたびに日が過ぎ、鞄の水と食べ物が尽きれば記録は終わる
// ・出口は無い。ただ、眠って目を覚ましたとき、まれに Level 254η の廊下に倒れていることがある（どうして移ったのかは、分からない）
//   もっとまれに、闇がゆらぐことがある（量子のゆらぎ）。触れるか、眠っている間に起きると、Level [REDACTED] へ外れ落ちる（downrooms.js の dnFlux…）
// ・決まった行き先が無いので、ここは記録（REWIND）に残さない。巻き戻すと、来る前の階層から続く
// ・入口：Level 0 の傷んだ床を踏み破った穴 / Level 11 の外側の街で壁へ外れ落ちる・白い両開きの扉 / Level 110η の壁を壊す / Level 1005η の黒い壁 / Level 333η の雲の動く壁 / Level [REDACTED] で足を踏みはずす・その中心
//   どこかで外れ落ちたとき、ごくまれにここへ来る（voidSlip）。Level 999 から落ちる道は未作成
let theVoid = null, vd = null;
// 入ってきた所の光：色（0〜1023）と、半分の幅・高さ
const VD_HOLE = {
  floor: { c: [820, 730, 330], w: .3, h: .3, jag: true }, city: { c: [980, 1000, 960], w: .5, h: .5 }, elev: { c: [760, 780, 790], w: .34, h: .5 },
  storm: { c: [96, 120, 170], w: .6, h: .6, jag: true }, black: { c: [150, 230, 900], w: .5, h: .5 }, door: { c: [1000, 990, 960], w: .4, h: .62 }, noclip: null, l333: { c: [430, 700, 940], w: .5, h: .5 }, eye: { c: [880, 880, 880], w: .5, h: .32 }, tag: { c: [560, 560, 540], w: .34, h: .34 }, down: { c: [900, 760, 520], w: .6, h: .6, jag: true }, dev: { c: [900, 900, 900], w: .5, h: .5 },
};
const voidSlip = () => Math.random() < .02;                  // 外れ落ちたとき、The Void へ来てしまう確率

function buildVoid(seed) {
  return { name: 'void', isVoid: true, open: true, MW: 4000, MH: 4000, map: new Uint8Array(0), nmask: new Uint8Array(1), LR: 1, fogK: .1, eye: .6, fog: [0, 0, 0], sprites: [], boxes: null, tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0),
    seed, sampleFn: () => 0, blockFn: () => false, spawn: { x: 2000, y: 2000, a: 0 } };
}
function enterVoid(how) {
  const a = cam.a;
  theVoid = buildVoid(levelSeed()); theVoid.seed = lastSeed;
  world = theVoid; scene = 'void';
  animFn = null; fxFilter = ''; lightLevel = 1;
  setLevelName('THE VOID'); moveMul = .25;
  vd = { how, t: 0, a, hole: how in VD_HOLE ? VD_HOLE[how] : VD_HOLE.dev, day: 0, life: 3, awake: 0, msg: 0, flap: 1, tape: counter, busy: false, flux: dnFluxRoll() };
  placePlayer({ x: 2000, y: 2000, a }); cam.pitch = PH * .45;   // 仰向けに落ちながら、入ってきた所を見上げている
  vdAudio();
  if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .2);
  state = 'transition'; fadeTo(0, .7);
  setTimeout(() => { if (scene === 'void' && state === 'transition' && !vd.busy) state = 'game'; }, 500);
}

// ---------- 描画：黒。入ってきた所の光だけが、小さくなっていく ----------
function vdFallen(t) { return 1.1 + (t < 9 ? t * t * 1.1 : 89 + (t - 9) * 20); }
function renderVoid(w, dirX, dirY, F, horizon, vd0 = vd) {   // vd0：Level 254η の幻覚からは、別の記録を渡す
  buf.fill(0xff000000); dbuf.fill(1e9); zbuf.fill(1e9); if (dnFluxOn()) dnFluxDraw(vd0.t, vd0.awake - vd0.flux);
  const vd = vd0, h = vd && vd.hole; if (!h || vd.t > 26) return;
  const y = vdFallen(vd.t), D = y * 1.15, ca = Math.cos(vd.a), sa = Math.sin(vd.a), z = D * (ca * dirX + sa * dirY), lat = D * (sa * dirX - ca * dirY);
  if (z < .1) return;
  const px = W / 2 + F * lat / z, py = horizon - F * y / z, rx = F * h.w / z, ry = F * h.h / z * .75, k = Math.min(1, rx * ry * 2) * Math.min(1, (26 - vd.t) / 8);
  const RX = Math.max(rx, .7), RY = Math.max(ry, .7), gl = Math.max(3, RX * 1.7);
  for (let j = Math.max(0, Math.floor(py - RY - gl)); j <= Math.min(H - 1, py + RY + gl); j++) for (let i = Math.max(0, Math.floor(px - RX - gl)); i <= Math.min(W - 1, px + RX + gl); i++) {
    const u = (i + .5 - px) / RX, v = (j + .5 - py) / RY, an = h.jag ? 1 + .13 * Math.sin(Math.atan2(v, u) * 5 + 1) + .08 * Math.sin(Math.atan2(v, u) * 11) : 1;
    const d = h.jag ? Math.hypot(u, v) / an : Math.max(Math.abs(u), Math.abs(v)), o = Math.max(0, d - 1) * RX / gl;
    const l = d <= 1 ? k : k * .16 * Math.max(0, 1 - o) ** 2; if (l <= .002) continue;
    buf[j * W + i] = 0xff000000 | (TONE[Math.min(1023, h.c[2] * l) | 0] << 16) | (TONE[Math.min(1023, h.c[1] * l) | 0] << 8) | TONE[Math.min(1023, h.c[0] * l) | 0];
  }
}

// ---------- 音：風だけ ----------
let vdSnd = null;
function vdAudio() {
  if (!actx || vdSnd) return;
  const loop = (type, freq, q) => { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = actx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus); s.start(0, Math.random()); return { f, g }; };
  vdSnd = { low: loop('lowpass', 260, .6), rush: loop('bandpass', 700, .5) };
}
function vdQuiet() { if (vdSnd) for (const k in vdSnd) vdSnd[k].g.gain.setTargetAtTime(0, actx.currentTime, .3); }

// ほかの階層・タイトルへ移ったとき（osd.js の setLevelName から）：音を止め、進めたテープの時間を戻す
function vdLeave() { vdQuiet(); if (vd) { counter = vd.tape; vd = null; } }

// ---------- 毎フレーム ----------
const VD_LINES = [
  [[2.5, '落ちている。……入ってきた所の光が、遠ざかっていく。'], [15, '光が、見えなくなった。'], [24, '……底に、着かない。'], [38, '風の音だけがする。息はできる。……それ以外に、何も無い。'], [54, 'どれだけ落ちたのか、もう分からない。']],
  [[2, '目が覚めた。……まだ、落ちている。'], [22, '叫んでみた。声は、どこからも返ってこなかった。']],
  [[2, 'また、目が覚めた。上も下も、変わらない。'], [22, '落ちているのか、浮いているのか、区別がつかなくなってきた。']],
  [[2, '……体に、力が入らない。カメラが、やけに重い。'], [20, '目を開けていても、閉じていても、同じ景色だ。']],
];
function updateVoid(dt) {
  if (!vd) return;
  vd.t += dt;
  const sp = Math.min(1, vd.t / 8);
  if (vdSnd) { const n = actx.currentTime, a = vd.busy ? .35 : 1, w = Math.sin(vd.t * .9) * .12 + Math.sin(vd.t * 2.3) * .08; vdSnd.low.g.gain.setTargetAtTime((.1 + .5 * sp) * a, n, .2); vdSnd.rush.g.gain.setTargetAtTime((.02 + .13 * sp) * (1 + w) * a, n, .15); vdSnd.rush.f.frequency.setTargetAtTime(420 + 420 * sp + w * 500 + Math.abs(cam.pitch) * 1.2, n, .15); }
  if (state !== 'game') return;
  vd.awake += dt;
  if ((vd.flap -= dt) < 0) { vd.flap = .12 + Math.random() * .5; noiseHit(.07, 'bandpass', 380 + Math.random() * 300, 1.2, .05 + .08 * sp); }   // 服のはためき
  const L = VD_LINES[Math.min(vd.day, VD_LINES.length - 1)];
  if (vd.msg < L.length && vd.awake > L[vd.msg][0]) { const s = L[vd.msg++][1]; if (vd.hole || !/光が/.test(s)) toast(s, 5); }
  if (vlight.on && !vd.lit && vd.t > 5) { vd.lit = true; toast('ライトを点けた。光は、何にも当たらなかった。', 4.5); }
  dnFluxTick();
  if (vd.awake > 80) return vdSleep();                       // 起きていられるのも、限りがある
  setPrompt(useLabel());
}
// 鞄の水と食べ物があるあいだは、少しだけ長く記録が続く
const vdMeal = () => vd.ate !== vd.day && vd.life < 10 ? (l110s.bagW ? 'W' : l110s.bagF ? 'F' : '') : '';
FLOOR_USE.push({
  label: () => scene !== 'void' || !vd || vd.awake < (vd.day ? 5 : 27) ? '' : vdMeal() ? (vdMeal() === 'W' ? '[E] 鞄の水を飲む' : '[E] 鞄の食べ物を食べる') : '[E] 目を閉じて、眠る',
  use: () => {
    const m = vdMeal(); if (!m) return vdSleep();
    if (m === 'W') { l110s.bagW--; gulp(); } else { l110s.bagF--; rustle(); }
    l110Save(); vd.ate = vd.day; vd.life++;
    toast(`${m === 'W' ? '風にこぼれないように、少しずつ飲んだ。空き瓶は手を離しても、すぐ隣を一緒に落ちている。' : '落ちながら、食べた。……味は、よく分からない。'}（残り 水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 5.5);
  },
});
function vdSleep() {
  if (vd.busy) return;
  vd.busy = true; state = 'transition'; setPrompt(''); vlight.on = false;
  fadeTo(1, 1.8);
  setTimeout(() => {
    if (scene !== 'void') return;
    vd.day++; counter += 86400 - 3600 * Math.random() * 5;   // テープは回り続けている
    const r = Math.random(); if (r < .3) return enterLevel254('void'); if (r < .42) return enterDownrooms('void');   // 目を覚ますと、別の場所にいることがある
    if (vd.day >= vd.life) return vdEnd();
    toast(`${vd.day} 日が過ぎた。`, 2.6);
    setTimeout(() => { if (scene !== 'void') return; vd.awake = 0; vd.msg = 0; vd.flux = dnFluxRoll(); vd.fluxed = false; vd.busy = false; state = 'game'; fadeTo(0, 1.6); }, 2400);
  }, 2100);
}
function vdEnd() {
  vdQuiet(); unlockMouse();
  const n = vd.day;
  showMsg(`<div>SIGNAL LOST</div><div class="jp">${n} 日目を最後に、撮影者の声は記録されていない。<br>テープには、そのあとも風の音だけが入っている。……カメラは、今も落ち続けている。</div><div class="k">PRESS ENTER</div>`, () => {
    if (!MP.active) return backToTitle();
    enterLevel0(true); placePlayer(level0.spawn); fadeTo(0, 1.5); state = 'game';      // マルチプレイ：全員で新しい Level 0 から
  });
}

// ================= Level 0 の床を踏み破る =================
// 傷んだ床（w.weak。階層に 3 か所だけ）を見下ろして踏み続けると、下地が割れて、その下の何も無い所へ抜ける。ほかの床は踏めない
const L0_STOMPS = 9, L0_WEAK = 3;                              // 割れるまでの段階と、はじめから傷んでいる段階
function l0Spot() {                                          // 踏める床（少し前のマス）
  if (scene !== 'level0' || cam.pitch > -PH * .1) return -1;
  const w = level0, x = Math.floor(cam.x + Math.cos(cam.a) * .75), y = Math.floor(cam.y + Math.sin(cam.a) * .75), i = y * w.MW + x;
  return x < 1 || y < 1 || x >= w.MW - 1 || y >= w.MH - 1 || !w.crack.has(i) || w.crack.get(i) >= 1 ? -1 : i;
}
FLOOR_USE.push({
  label: () => { const i = l0Spot(); return i < 0 ? '' : level0.crack.get(i) * L0_STOMPS > L0_WEAK + .5 ? '[E] もう一度、踏みつける' : '[E] 傷んだ床を踏みつける'; },
  use: () => {
    const w = level0, i = l0Spot(); if (i < 0) return;
    const n = Math.round((w.crack.get(i) || 0) * L0_STOMPS) + 1; w.crack.set(i, n / L0_STOMPS);
    thump(0); noiseHit(.12, 'lowpass', 300, 1, .4, .004); if (n > 2) noiseHit(.16, 'bandpass', 1500 + Math.random() * 900, 2, .1 + n * .015, .004); doGlitch(.06);
    if (n === L0_STOMPS) { noiseHit(1.1, 'lowpass', 420, 1, .7, .01); noiseHit(.7, 'bandpass', 1700, 1, .25, .02); doGlitch(.35); toast('床が抜けた。破片は落ちていったのに、いつまでたっても音がしない。\n……穴の中には、何も無い。', 6); }
    else if ({ 4: 1, 7: 1 }[n]) toast({ 4: '湿った下地が、鈍い音を立てた。', 7: 'ひびが広がる。……割れ目から、冷たい空気が吹き上げてくる。' }[n], 3.5);
  },
});
function l0IntoVoid() {
  const w = level0;
  const x = Math.floor(cam.x), y = Math.floor(cam.y); if (!(w.crack.get(y * w.MW + x) >= 1)) return false;
  if (Math.hypot(cam.x - x - .5, cam.y - y - .5) > .25) return false;
  state = 'transition'; setPrompt(''); noiseHit(1.2, 'bandpass', 500, .7, .35, .3);
  const tx = x + .5, ty = y + .5; let v = 0;
  animFn = dt => { v += dt * 2; cam.x += (tx - cam.x) * Math.min(1, dt * 8); cam.y += (ty - cam.y) * Math.min(1, dt * 8); cam.h = Math.max(.02, cam.h - v * dt); cam.pitch = Math.max(-PH * .6, cam.pitch - dt * 120); };
  setTimeout(() => fadeTo(1, .3), 550);
  setTimeout(() => { if (scene === 'level0') enterVoid('floor'); }, 1000);
  return true;
}
// 割れた床の色（renderer.js から。何も無ければ 0 を返し、ふつうの床を描く）。c は {r,g,b} の明るさ 0〜1
const l0CrackC = [0, 0, 0];
function l0Crack(k, u, v) {
  const x = u - .5, y = v - .5, a = Math.atan2(y, x), j = 1 + .08 * Math.sin(a * 3 + 1) + .05 * Math.sin(a * 7 + 2) + .035 * Math.sin(a * 17), d = Math.hypot(x, y) / j, c = l0CrackC;
  if (k >= 1 && d < .33) { c[0] = c[1] = c[2] = 0; return 1; }                                      // 抜けた所：完全な黒
  const R = k >= 1 ? .41 : k > .2 ? .14 + .25 * k : 0;
  if (d < R) {                                               // むき出しの下地と、ひび
    const q = Math.abs(((a * 6 / 6.283 + .3 * Math.sin(a * 2 + 1) + .16 * Math.sin(d * 34 + a * 2) + .07 * Math.sin(d * 90)) % 1 + 1) % 1 - .5), g = k > .4 && q < .035 + k * .03 ? 22 : 92 + ((x * 97 | 0) * 31 + (y * 89 | 0) * 17) % 13 - (R - d < .025 ? 50 : 0);
    c[0] = g; c[1] = g * .97; c[2] = g * .9; return 1;
  }
  return 0;
}
