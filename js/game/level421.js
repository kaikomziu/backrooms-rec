// ---------- Level 421（Plastic Mariana：プラスチック製のマリアナ海溝） ----------
// ・果てのないボールプール。明かりは無い。胸まで埋まっていて、泳ぐようにゆっくりとしか進めない
// ・急ぐ（走る）と、体が沈み、息が荒くなる。止まれば浮き上がる。沈みきると、どこまでも落ちていく（SIGNAL LOST）
// ・しばらく進むと、何かが足に触れる → 自分ではない何かが泳ぐ音 → 冷たい手に掴まれる（L.th がその近さ。急がない・ライトを点ける・明かりのそばにいると、遅くなる）
// ・掴まれたら、動かずにいると力が弱くなり、[E] で 1 本ずつ剥がせる。もがくと引きずり込まれる
// ・出口：1 色だけのボールの塊を叩く → Level 729。729 が未作成のあいだだけ、黄色の塊 → Level 0、赤い塊 → Level 3（もとの設定には無い。閉じ込められないように足した）
// ・入口：Level 0 の広間と、Level 3 の通路のくぼみにあるボールプール。Level 853・283・458 は未作成
// ・放浪者どうしは出会えないので、マルチプレイでも互いの姿は見えない（mpRiding）
let level421 = null, l421 = null;
const p421On = L => scene === 'level421' && l421 === L, p421Later = (L, ms, f) => setTimeout(() => { if (p421On(L)) f(); }, ms);
const p421Say = (id, s, sec = 5) => { const L = l421; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1; toast(s, sec); return true; };
const P421_TH = [28, 52, 74, 94, 108], P421_NAME = ['赤', '青', '黄色', '緑', '白'];     // 触れられる 1〜3 回目 / 音が近づく / 掴まれる
// 中が空のボールが、ぶつかり合う音
function p421Click(n, vol = 1) { for (let k = 0; k < n; k++) setTimeout(() => { const f = 620 + Math.random() * 1300; noiseHit(.045 + Math.random() * .03, 'bandpass', f, 7, .5 * vol, .001); noiseHit(.03, 'bandpass', f * 2.3, 5, .12 * vol, .001); }, k * 38 + Math.random() * 60); }
function p421Stroke() { const L = l421; if (!L) return; const v = L.mute; p421Click(L.run ? 9 : 5, .42 * v); noiseHit(.4, 'bandpass', 520, .8, .09 * v, .08); }

function enterLevel421(how) {
  const w = buildLevel421(levelSeed()); w.seed = lastSeed; level421 = w; world = w; scene = 'level421'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const L = l421 = { how, t: 0, msg: {}, quiet: 0, busy: false, sink: .35, co: 0, th: 0, n: 0, mute: 1, run: false, px: 0, py: 0, walk: 0, grab: null, amb: 2, breath: 3, follow: 0, warn: 0, bob: 0, free: 0 };
  setLevelName('LEVEL 421'); saveProgress('level421'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; cam.h = jbZ(w, cam.x, cam.y) + w.eye - .06; if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .4);
  state = 'transition'; doGlitch(.3); p421Click(16, .7); fadeTo(0, 2.2, '#000'); p421Later(L, 1100, () => { if (state === 'transition' && !L.busy) state = 'game'; });
  p421Later(L, 1600, () => { if (L.busy) return; L.quiet = L.t + 7; toast(how === 'rewind' ? '……テープはここから続いている。胸まで、ボールに埋まっている。' : '底に、足がつかない。……胸まで、プラスチックのボールに埋まっている。明かりは、どこにも無い。', 6); });
}

function updateLevel421(dt) {
  const L = l421, w = level421; if (!L || !w) return; L.t += dt; w.t = L.t; w.jig = Math.max(0, w.jig - dt * 1.6);
  for (const f of w.fx) { f.t += dt; f.vz -= 3.3 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; if (f.vz < 0 && f.z < jbZ(w, f.x, f.y) + .012) { if (f.n++ > 1) f.t = 9; f.vz *= -.45; f.vx *= .6; f.vy *= .6; } } if (w.fx.length) w.fx = w.fx.filter(f => f.t < 3);
  for (const h of w.hands) { h.u += (h.to - h.u) * (1 - Math.exp(-dt * (h.to ? 3.2 : 7))); h.g += (h.gt - h.g) * (1 - Math.exp(-dt * 2.4)); } if (w.hands.some(h => !h.to && h.u < .03)) w.hands = w.hands.filter(h => h.to || h.u >= .03);
  if (state !== 'game' || L.busy) return;
  const mx = cam.x - L.px, my = cam.y - L.py, mv = Math.hypot(mx, my), moved = mv > dt * .08; L.px = cam.x; L.py = cam.y; L.walk += mv; const push = keys.KeyW || keys.KeyA || keys.KeyS || keys.KeyD || keys.ArrowUp || keys.ArrowDown || Math.hypot(touchMove.x, touchMove.y) > .1, run = L.run = !!(push && (keys.ShiftLeft || keys.ShiftRight || touchMove.run));
  if (Math.hypot(cam.x - w.nx, cam.y - w.ny) > 1.5) p421Near(w, cam.x, cam.y);
  if (moved) { w.jig = Math.min(1, w.jig + dt * (run ? 5 : 3)); w.bx = mx / mv; w.by = my / mv; } w.bow += ((moved ? run ? 1 : .55 : 0) - w.bow) * (1 - Math.exp(-dt * 4)); if (run && moved && w.fx.length < 14 && Math.random() < dt * 7) p421Pop(w, 1);

  // ---- 息：急ぐほど、二酸化炭素がたまる ----
  L.co = Math.max(0, Math.min(1, L.co + dt * (run ? .05 : moved ? .006 : -.07)));
  // ---- 沈む：急ぐと沈み、止まれば浮く。頭を水平に保つほど安定する ----
  const level = Math.abs(cam.pitch) < 62; if (!L.grab) { L.sink += dt * (run ? .062 * (1 + L.co * .8) : moved ? (level ? -.03 : .012) : -.11); if (!run) L.sink = Math.max(moved ? .12 : 0, L.sink); }
  if (cheat.god) L.sink = Math.min(L.sink, .7); const wn = L.sink > .72 ? 2 : L.sink > .42 && run ? 1 : 0; if (wn > L.warn) { L.quiet = L.t + 3.5; p421Click(10, .6); toast(wn === 2 ? '口もとまで、沈んだ。……止まれ。じっとしていれば、浮き上がる。' : '急ぐほど、体が沈んでいく。……足の下のボールが、逃げていく。', 3.5); } L.warn = L.sink < .3 ? 0 : Math.max(L.warn, wn);
  if (L.sink >= 1) return p421Sink(L, w);

  if (L.grab) p421Grip(dt, L, w, push); else p421Follow(dt, L, w, moved, run); if (!p421On(L) || L.busy || state !== 'game') return;
  moveMul = L.grab ? 0 : .33 * (1 - Math.min(.45, L.sink * .45)) * (L.free > 0 ? 1.15 : 1); L.free = Math.max(0, L.free - dt);
  const sw = swayK() * (settings.calm ? .4 : 1); cam.h = jbZ(w, cam.x, cam.y) + w.eye - .165 * L.sink + Math.sin(L.t * 1.3) * .004 * sw; if (L.co > .5) cam.a += Math.sin(L.t * .9) * (L.co - .5) * .0035 * sw;
  fxFilter = L.co > .55 ? `saturate(${(1 - (L.co - .55) * .8).toFixed(2)}) blur(${((L.co - .55) * 1.6 * sw).toFixed(2)}px)` : ''; p421Talk(dt, L, w); setPrompt(useLabel());
}
// 飛び出すボール
function p421Pop(w, n, r = .2) { for (let k = 0; k < n; k++) { const a = cam.a + (Math.random() - .5) * 2, x = cam.x + Math.cos(a) * (r + Math.random() * .1), y = cam.y + Math.sin(a) * (r + Math.random() * .1); w.fx.push({ x, y, z: jbZ(w, x, y) + .03, vx: Math.cos(a) * (.1 + Math.random() * .25), vy: Math.sin(a) * (.1 + Math.random() * .25), vz: .35 + Math.random() * .4, c: Math.random() * 5 | 0, t: 0, n: 0 }); } }

// ---- 周りのようすと、ひとりごと ----
function p421Talk(dt, L, w) {
  if ((L.breath -= dt) < 0) { L.breath = L.co > .4 ? 1.5 : 3.6; noiseHit(.5, 'bandpass', 900, 1, .05 + L.co * .16, .16); setTimeout(() => noiseHit(.6, 'bandpass', 560, 1, .04 + L.co * .14, .2), 620); }
  if ((L.amb -= dt) < 0) { L.amb = 3 + Math.random() * 6; p421Click(1 + Math.random() * 3 | 0, .13 * L.mute); }
  if (L.co > .6) p421Say('co', '息が苦しい。……頭が、ぼんやりする。落ち着いて、ゆっくり呼吸したほうがいい。', 5);
  if (!vlight.on && L.t > 9) p421Say('dark', '何も見えない。……ライトを点けたほうがいい。明かりがあるだけで、少し安心する。', 5);
  const t = w.torches.map(t => Math.hypot(t.x - cam.x, t.y - cam.y)); if (t.some(d => d < 7)) p421Say('torch', '遠くで、小さな明かりが光っている。……だれかが落とした、懐中電灯だ。', 5);
  if (L.walk > 3) p421Say('same', '見わたす限り、同じボールが詰まっている。……進んでいるのかどうかも、分からない。', 5);
  for (const m of w.near) { const d = Math.hypot(m.x - cam.x, m.y - cam.y), n = P421_NAME[m.c]; if (d < 4.6 && d > 1.6) p421Say('col', `${n}のボールが、増えてきた。……もっと多い方がある気がする。`, 5); if (d < 1.9) p421Say('mass', `${n}のボールだけが集まって、盛り上がっている。……下が、空洞になっているような音がする。`, 5.5); }
}

// ================= 足に触れるもの =================
function p421Follow(dt, L, w, moved, run) {
  const lit = w.torches.some(t => Math.hypot(t.x - cam.x, t.y - cam.y) < 2.2); L.th += dt * (vlight.on ? .72 : 1.15) * (run ? 1.7 : moved ? 1 : .4) * (lit ? .3 : 1); L.mute = 1 - Math.max(0, Math.min(1, (L.th - 50) / 50)) * .75;
  // 立ち止まっても、ボールの動く音だけが続く
  if (L.th > P421_TH[2]) { if (moved) L.follow = 2.4; else if (L.follow > 0) { L.follow -= dt; if (Math.random() < dt * 5) p421Click(2, .3); if (L.follow < 1.2) p421Say('follow', '止まったのに、ボールの音が続いている。……自分の音では、ない。', 4.5); } }
  const n = P421_TH.filter(v => L.th > v).length; if (n <= L.n) return; L.n = n; w.jig = 1; if (n < 4) { noiseHit(.5, 'lowpass', 160, 1, .5, .05); moveMul = .1; }
  const m = ['何かが、足をかすめた。……ボールとは違う、長くて、なめらかなもの。', '……また、触れた。体温と、同じくらいの温かさだ。', '足もとのボールの音が、小さくなっている。……何かが、まわりを囲んでいる。', '音が、近い。……一つではない。明かりを点けて、同じ色の塊を探せ。'][n - 1]; if (m) { L.quiet = L.t + 4.5; toast(m, 4.5); }
  if (n === 5) { if (cheat.god) { L.th = 0; L.n = 0; return; } p421Seize(L, w); }
}
const p421Hand = (w, a, r) => { const x = cam.x + Math.cos(a) * r, y = cam.y + Math.sin(a) * r; w.hands.push({ x, y, a: a + Math.PI + (Math.random() - .5) * .5, u: 0, to: 1, g: 0, gt: .75, s: 1.25 + Math.random() * .15, m: Math.random() < .5 ? -1 : 1 }); };
function p421Seize(L, w) {
  L.grab = { t: 0, calm: 0, open: false, n: 0, cd: 0, add: 3, st: 0 }; w.jig = 1; for (const [a, r] of [[-.42, .4], [.4, .42], [-.95, .36], [.98, .37], [.02, .5]]) p421Hand(w, cam.a + a, r); L.mute = .1; noiseHit(1.2, 'lowpass', 130, 1, .8, .02); p421Click(14, .5); p421Pop(w, 6, .3); L.quiet = L.t + 4.5; toast('冷たい手が、足を掴んだ。……もがくと、引きずり込まれる。動くな。', 4.5);
}
// 掴まれている間：じっとしている → 雑音が大きくなり、力がゆるむ → [E] で剥がす
function p421Grip(dt, L, w, push) {
  const g = L.grab; g.t += dt; g.cd = Math.max(0, g.cd - dt); if ((g.st -= dt) < 0) { g.st = .45; staticBurst(.5, .02 + Math.min(1, g.calm / 5) * .09); }
  if (!g.open) {
    if (push) { g.calm = Math.max(0, g.calm - dt * 1.5); L.sink += dt * .13; w.jig = 1; if (L.t > (g.say || 0)) { g.say = L.t + 4; toast('もがくほど、深く引かれる。……手を離せ。動くな。', 2.6); } } else { g.calm += dt; L.sink += dt * .012; }
    if (g.calm > 5.5) { g.open = true; g.add = 3.2; for (const h of w.hands) h.gt = .15; L.quiet = L.t + 4; toast('雑音が歪んで、力がゆるんだ。足首、手のひら、指が 3 本。……今のうちに、剥がせ。', 4); }
  } else { L.sink += dt * .045; if ((g.add -= dt) < 0) { g.add = 2.7; p421Hand(w, cam.a + (Math.random() - .5) * 1.7, .36 + Math.random() * .12); w.hands[w.hands.length - 1].gt = .3; noiseHit(.4, 'lowpass', 180, 1, .4, .03); p421Click(4, .4); } }
}
function p421Peel() {
  const L = l421, w = level421, g = L.grab; if (!g || !g.open || g.cd > 0) return; const f = w.hands.filter(h => h.to).sort((a, b) => p421Off(a) - p421Off(b))[0]; if (!f) return; g.cd = .5; f.to = 0; f.gt = 0; noiseHit(.12, 'bandpass', 700, 2, .4, .003); p421Click(6, .5); p421Pop(w, 3, .3); w.jig = 1; L.sink = Math.max(0, L.sink - .02);
  if (w.hands.some(h => h.to)) return; L.grab = null; L.th = 14; L.n = 0; L.mute = 1; L.free = 8; L.quiet = L.t + 5; p421Click(18, .8); toast('最後の指を、引き剥がした。……ボールの音が、戻ってきた。今のうちに、離れろ。', 5);
}
const p421Off = h => Math.abs(Math.atan2(Math.sin(Math.atan2(h.y - cam.y, h.x - cam.x) - cam.a), Math.cos(Math.atan2(h.y - cam.y, h.x - cam.x) - cam.a)));

// ================= 沈む・抜ける =================
function p421Sink(L, w) {
  const held = !!L.grab; L.busy = true; L.sink = 1; state = 'transition'; setPrompt(''); moveMul = 1; fxFilter = ''; L.mute = 1; p421Click(24, .8); noiseHit(5, 'lowpass', 240, .7, .5, .4); toast(held ? '手が、いっせいに引いた。……海の底へ。' : '支えが、消えた。……どこまでも、沈んでいく。', 4);
  const h0 = cam.h; let t = 0, v = .1, z = 0; const calm = settings.steady; animFn = dt => { if (!p421On(L)) { animFn = null; return; } t += dt; if (t < .8) { cam.h = h0 - t * .09; return; } v = Math.min(calm ? .5 : 1.5, v + dt * .55); z += v * dt; w.fall = { z: -z, only: -1, k: Math.max(0, 1 - (t - .8) / 4.6), glow: .06 }; if (Math.random() < dt * 9) p421Click(2, .4); };
  p421Later(L, 4300, () => fadeTo(1, 1.5)); p421Later(L, 6300, () => { animFn = null; w.fall = null; w.hands = []; unlockMouse(); showMsg(`<div>SIGNAL LOST</div><div class="jp">${held ? 'テープの最後には、いくつもの手に引かれて、遠ざかっていくボールだけが映っている。<br>……雑音の下で、ボールの音は、いつまでも鳴っていた。' : 'テープの最後には、上へ流れていくボールだけが映っている。<br>……底に着く音は、録音されていなかった。'}</div><div class="k">PRESS ENTER</div>`, () => MP.active ? enterLevel421('rewind') : backToTitle()); });
}
function p421Mass() { const L = l421, w = level421; if (scene !== 'level421' || !L || L.busy || L.grab) return null; return w.near.find(m => { const a = m.x - cam.x, b = m.y - cam.y, d = Math.hypot(a, b); return d < .5 || d < 1.35 && (a * Math.cos(cam.a) + b * Math.sin(cam.a)) / d > .6; }) || null; }
function p421Through(m) {
  const L = l421, w = level421; L.busy = true; state = 'transition'; setPrompt(''); moveMul = 1; fxFilter = ''; w.hands = []; noiseHit(.3, 'lowpass', 220, 1, .8, .003); p421Click(20, .8); p421Pop(w, 8, .4); toast(`${P421_NAME[m.c]}のボールを、強く叩いた。……塊が、下へ抜けた。`, 4); w.jig = 1;
  const h0 = cam.h, x0 = cam.x, y0 = cam.y; let t = 0, z = 0; animFn = dt => { if (!p421On(L)) { animFn = null; return; } t += dt; if (t < .9) { const k = Math.min(1, t / .9); cam.x = x0 + (m.x - x0) * k; cam.y = y0 + (m.y - y0) * k; cam.h = h0 - k * k * .16; return; } z += dt * (settings.steady ? .4 : 1.1); w.fall = { z: -z, only: m.c, k: 1, glow: Math.min(1.1, (t - .9) * .5) }; if (Math.random() < dt * 12) p421Click(2, .4); };
  p421Later(L, 2600, () => fadeTo(1, 1.1, '#efe6c8')); p421Later(L, 3900, () => { animFn = null; w.fall = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.pitch = 0; l20Go(m.to, 'l421'); if (m.to === 'Level 0') setTimeout(() => { if (scene === 'level0') toast('湿ったカーペットの上に、転がり出た。……黄色い壁紙と、蛍光灯の音。', 5); }, 1500); });
}
FLOOR_USE.push({ label: () => { const L = l421; return scene === 'level421' && L && !L.busy && L.grab && L.grab.open ? `[E] 手を引き剥がす（あと ${level421.hands.filter(h => h.to).length} 本）` : ''; }, use: p421Peel });
const p421Torch = () => { const L = l421; if (scene !== 'level421' || !L || L.busy || L.grab) return null; return level421.torches.find(t => { const a = t.x - cam.x, b = t.y - cam.y, d = Math.hypot(a, b); return d < .75 && (d < .25 || (a * Math.cos(cam.a) + b * Math.sin(cam.a)) / d > .6); }) || null; };
FLOOR_USE.push({ label: () => p421Torch() ? '[E] 懐中電灯の電池をもらう（明かりは消える）' : '', use: () => { const t = p421Torch(), w = level421; w.taken.add(t.id); p421Near(w, cam.x, cam.y); addBattery(.4); blip(1500, .04, 'square', .04); p421Click(4, .4); toast('電池を、カメラに移した。……まわりが、また暗くなった。', 4); } });
FLOOR_USE.push({ label: () => p421Mass() ? '[E] 同じ色のボールの塊を、強く叩く' : '', use: () => p421Through(p421Mass()) });

// ================= 入口：ボールプールに入る（Level 0・Level 3） =================
SPRITE_LABEL.jbpit = s => Math.hypot(s.x - cam.x, s.y - cam.y) < 1.1 ? '[E] ボールプールに入る' : '';
SPRITE_USE.jbpit = s => {
  if (state !== 'game' || !SPRITE_LABEL.jbpit(s)) return; const w = world, sc = scene, p = s.pit, x0 = cam.x, y0 = cam.y, h0 = cam.h, x1 = (p.x0 + p.x1) / 2, y1 = (p.y0 + p.y1) / 2, on = () => world === w && scene === sc; state = 'transition'; setPrompt(''); p421Click(10, .6); toast('縁をまたいで、中に入った。……思ったより、深い。', 3.2); let t = 0;
  animFn = dt => { if (!on()) { animFn = null; return; } t += dt; const k = Math.min(1, t / 1.1), e = k * k * (3 - 2 * k), q = Math.max(0, t - 1.3) / 3; cam.x = x0 + (x1 - x0) * e; cam.y = y0 + (y1 - y0) * e; cam.h = h0 + Math.sin(k * Math.PI) * .05 - Math.min(1, q) ** 1.4 * (h0 - p.z + .03); p.dip = Math.min(1, Math.max(0, t - .6)) * (1 - Math.min(1, q)); if (Math.random() < dt * 5) p421Click(2, .4); };
  setTimeout(() => { if (on()) { toast('底が、無い。……体が、沈んでいく。', 3); noiseHit(2.4, 'lowpass', 260, .8, .4, .3); } }, 2200); setTimeout(() => { if (on()) fadeTo(1, 1); }, 3500); setTimeout(() => { if (on()) { animFn = null; p.dip = 0; enterLevel421(sc === 'level0' ? 'l0' : 'l3'); } }, 4700);
};
