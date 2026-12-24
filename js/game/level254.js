// ============================================================
//  Level 254η（The Void Corridor：虚空回廊）
//  薄暗い廊下・階段・スロープ・ロッカー室が、上にも下にも、終わりなく続く。危険度 3/5。だれも、何もいない（敵は出ない）
//  ・見ていないあいだに、廊下がふさがったり、開いたりする（l254Shift。マルチプレイでは、全員の道をそろえるため動かない）
//  ・気持ち（l254.mind）は少しずつすり減る。暗い所・窓の外のもの・幻覚で早く減り、減るほど幻覚が続けて起きる。0 になると記録は終わる
//    落ち着く手段：灯りのそばで息を整える・食べる・水を飲む・黒いスーツに着替える
//  ・幻覚（L254_HAL）：よその階層へ移ったように見えるだけで、体はずっと同じ廊下にある
//  ・入口：The Void（目を覚ましたとき、まれに）。原文でも「再現性のある手段は無い」。ほかの入口は、どれも未作成の階層から
//  ・出口：上層の、昼の空が見える自動扉 → Level 256η（昼）
//    行き先を作ると現れる：黒いロッカー → Level 146η / 白いロッカー → Level -3η / 中層の『虚空寺院』 → Level 379η / 下層の白い自動扉 → Level 254.1η
// ============================================================
let level254 = null, l254 = null, l254Snd = null;
const l254Say = (id, s, sec = 5) => { if (l254.msg[id]) return false; l254.msg[id] = true; toast(s, sec); return true; };
const l254In = L => scene === 'level254' && l254 === L;

function enterLevel254(how) {
  const w = buildLevel254(levelSeed()); w.seed = lastSeed; level254 = w; world = w; scene = 'level254'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const s = w.spawn, open = [0, 1, 2, 3].filter(d => !w.map[(Math.floor(s.y) + D254[d][1]) * w.MW + Math.floor(s.x) + D254[d][0]]), d = open.find(d => !w.AX[(Math.floor(s.y) + 3 * D254[d][1]) * w.MW + Math.floor(s.x) + 3 * D254[d][0]]) ?? open[0] ?? 0; s.a = Math.atan2(D254[d][1], D254[d][0]);
  const L = l254 = { how, t: 0, msg: {}, mind: 1, warned: 0, halT: 62, last: '', busy: false, px: 0, py: 0, walk: 0, still: 0, breath: 0, calm: 0, sit: 0, suit: false, shift: 9, fallT: 7, beat: 0, win: 0, z: 0, seen: {}, tier: 0, fig: null };
  setLevelName('LEVEL 254η'); saveProgress('level254'); placePlayer(s); L.px = cam.x; L.py = cam.y; L.z = l254Z(w, cam.x, cam.y); cam.h = L.z + w.eye;
  if (humGain) humGain.gain.setTargetAtTime(.006, actx.currentTime, .4); l254Audio();
  state = 'transition'; doGlitch(.4); fadeTo(0, 2.8); setTimeout(() => { if (l254In(L) && state === 'transition' && !L.busy) state = 'game'; }, 1100);
  if (how === 'void') { const h = cam.h; let t = 0; cam.h = L.z + .2; cam.pitch = PH * .3; animFn = dt => { t += dt; const k = Math.min(1, Math.max(0, t - .7) / 1.8), q = k * k * (3 - 2 * k); cam.h = L.z + .2 + (h - L.z - .2) * q; cam.pitch = PH * .3 * (1 - q); if (k >= 1) animFn = null; }; }
  setTimeout(() => { if (l254In(L)) toast(how === 'rewind' ? '……テープはここから続いている。薄暗い、コンクリートの廊下だ。' : how === 'void' ? '背中に、固い床がある。……もう、落ちていない。\n薄暗い廊下が、奥まで続いている。どうやって来たのかは、分からない。' : '薄暗い廊下だ。空気は乾ききっていて、物音ひとつしない。', 7); }, 1900);
}

// ---------- 音：何も鳴っていない廊下。自分の足音だけが、遅れて返ってくる ----------
function l254Audio() {
  if (!actx || l254Snd) return; const loop = (type, freq, q) => { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = actx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus); s.start(0, Math.random()); return { f, g }; };
  l254Snd = { air: loop('lowpass', 95, .7), low: loop('lowpass', 210, 1.2), mid: loop('bandpass', 640, .6), high: loop('bandpass', 2500, .5) };
  setInterval(() => { if (scene !== 'level254') for (const k in l254Snd) l254Snd[k].g.gain.setTargetAtTime(0, actx.currentTime, .3); }, 400);   // 階層を出たら止める
}
function l254Step() {
  const w = level254, m = Math.random, h = w.hal && w.hal.k; if (h === 'void') return; if (h === 'hotel') { noiseHit(.16, 'lowpass', 260, 1, .24); return; } if (h === 'plant') { noiseHit(.12, 'bandpass', 1900 + m() * 500, 6, .16, .002); noiseHit(.1, 'lowpass', 200, 1, .2); return; } if (h === 'home') { noiseHit(.08, 'lowpass', 420, 1, .22); return; }
  const st = w.AX[Math.floor(cam.y) * w.MW + Math.floor(cam.x)] > 2; noiseHit(.06, 'bandpass', 1500 + m() * 400, 1.3, .13, .003); noiseHit(.1, 'lowpass', 190, 1, .24);
  for (const [t, v] of st ? [[130, .05], [270, .025]] : [[170, .035]]) setTimeout(() => { if (scene === 'level254') noiseHit(.12, 'bandpass', 900, 1.1, v, .02); }, t);
}

// ---------- 幻覚 ----------
// hit：始まったときに減る気持ち / dur：続く秒数 / in・mid・out：始まり・途中・終わりの文章 / snd：音 [低, 中, 高]
const L254_HAL = {
  hotel: { hit: .07, dur: 13, snd: [.13, .02, 0], in: '角を曲がった覚えは無い。……ホテルの廊下に、立っている。', mid: '奥に、だれかが立っている。……こちらを、見ている。', out: 'まばたきをすると、灰色の壁に戻っていた。' },
  plant: { hit: .07, dur: 12, snd: [.22, .09, .02], in: '鼻を刺す匂い。足の下は鉄の格子で、頭の上に、濁った黄色い空がある。', mid: '遠くで、波が鉄の柱に当たっている。……息を吸うたびに、喉が焼ける。', out: '匂いが、消えた。喉も、痛くない。' },
  err: { hit: .08, dur: 11, snd: [.3, .05, 0], in: '熱い。壁の割れ目が、赤く光っている。……うまく、息が吸えない。', mid: '頭が、重い。指の先から、感覚が無くなっていく。', out: '空気は、冷たく乾いたままだ。汗だけが、残っている。' },
  void: { hit: .1, dur: 10, snd: [.35, .1, .02], in: '床が、消えた。', mid: '落ちている。……どこまでも、落ちている。', out: '膝が、床に着いていた。……はじめから、ここに立っていた。' },
  odd: { hit: .09, dur: 11, snd: [.08, .12, .06], in: '……ここは、どこだ。壁が、形を決めかねている。', mid: '床と天井の区別が、つかない。見ていると、自分の名前まで、遠くなる。', out: '壁が、壁の形に戻った。' },
  home: { hit: 0, dur: 14, snd: [.02, 0, .008], in: '明るい。木の床と、白い壁。……知っている匂いがする。', mid: '帰ってきた。……帰ってきたんだ。', out: '灯りが、消えるように遠のいた。……灰色の壁だ。どこにも、帰っていない。', end: .16 },
};
function l254Hal(k) {
  const L = l254, w = level254, H = L254_HAL[k]; if (w.hal || L.busy || !H) return; L.last = k; L.halN = (L.halN || 0) + 1; doGlitch(.5); noiseHit(.8, 'lowpass', 160, 1, .3, .05);
  w.hal = { k, t: 0, mid: false, vd: { t: 0, a: cam.a, hole: { c: [520, 540, 560], w: .3, h: .55 } } }; if (!cheat.god) L.mind = Math.max(.02, L.mind - H.hit); toast(H.in, 5); setPrompt('');
  if (k === 'void') { L.pit = cam.pitch; }
  if (k === 'home') { blip(660, .5, 'sine', .03); setTimeout(() => blip(880, .7, 'sine', .025), 260); }
  // ホテルの奥に立つ、だれか：近づく前に消える。何もしない
  if (k === 'hotel') { for (let d = 7; d > 3; d -= .5) { const x = cam.x + Math.cos(cam.a) * d, y = cam.y + Math.sin(cam.a) * d; if (solid(x, y) || !l254See(x, y)) continue; const s = { x, y, z: l254Z(w, x, y), w: .52, h: .72, tex: l254Tex().figure, r: 0, noShadow: true }; w.sprites.push(s); L.fig = s; break; } }
}
function l254See(x, y) { const d = Math.hypot(x - cam.x, y - cam.y); for (let k = .1; k < d; k += .1) if (solid(cam.x + (x - cam.x) * k / d, cam.y + (y - cam.y) * k / d)) return false; return true; }
function l254NoFig() { const L = l254, w = level254; if (L.fig) { const i = w.sprites.indexOf(L.fig); if (i >= 0) w.sprites.splice(i, 1); L.fig = null; } }
function l254HalStep(dt) {
  const L = l254, w = level254, h = w.hal, H = L254_HAL[h.k]; h.t += dt; h.vd.t += dt * 1.6;
  if (!h.mid && h.t > H.dur * .45) { h.mid = true; if (h.k !== 'hotel' || L.fig) toast(H.mid, 4.5); }
  if (h.k === 'void') { moveMul = 0; cam.pitch += (PH * .42 - cam.pitch) * Math.min(1, dt * 1.6); cam.a += swayK() * (Math.sin(h.t * .7) * dt * .12); } else moveMul = h.k === 'err' ? .7 : 1;
  if (L.fig && (Math.hypot(L.fig.x - cam.x, L.fig.y - cam.y) < 2.4 || h.t > H.dur * .8)) { l254NoFig(); doGlitch(.4); toast('……いなくなった。', 2.5); }
  if (h.t < H.dur) return;
  w.hal = null; l254NoFig(); moveMul = 1; doGlitch(.45); if (h.k === 'void') { cam.pitch = L.pit; thump(0); } if (H.end && !cheat.god) L.mind = Math.max(.02, L.mind - H.end); toast(H.out, 5.5);
  L.halT = L.mind < .4 ? 7 + Math.random() * 8 : L.mind < .65 ? 20 + Math.random() * 16 : 42 + Math.random() * 30;   // 気持ちが弱っていると、続けて起きる
  if (L.halN === 1) setTimeout(() => { if (l254In(L) && state === 'game' && !w.hal) toast('いまのは、幻覚だ。……落ち着かないと、また来る。灯りのそばで、息を整えよう。', 6); }, 6000);
}

// ---------- 見ていないあいだに、廊下が変わる ----------
function l254Shift(dt) {
  const L = l254, w = level254; if (MP.active || (L.shift -= dt) > 0) return; L.shift = 5 + Math.random() * 5; const now = performance.now() / 1000, E = w.edges.filter(e => !e.tree);
  for (let k = 0; k < 6; k++) {
    const e = E[Math.random() * E.length | 0]; let ok = true;
    for (const c of e.cells) l254Copies(w, c, i => { const x = i % w.MW + .5, y = (i / w.MW | 0) + .5, d = Math.hypot(x - cam.x, y - cam.y); if (d < 4 || (d < 24 && now - w.seenF[i] < 1.5)) ok = false; }); if (!ok) continue;
    let near = false; for (const c of e.ends) l254Copies(w, c, i => { if (Math.hypot(i % w.MW - cam.x, (i / w.MW | 0) - cam.y) < 16) near = true; }); if (!near && k < 4) continue;
    l254Set(w, e, !e.open); l254Light(w); L.moved = (L.moved || 0) + 1; return;
  }
}

// ---------- 目の前の壁 ----------
function l254Look(max = 1.2) {
  const w = level254, dx = Math.cos(cam.a), dy = Math.sin(cam.a); let X = Math.floor(cam.x), Y = Math.floor(cam.y);
  for (let d = .02; d < max; d += .02) {
    const x = Math.floor(cam.x + dx * d), y = Math.floor(cam.y + dy * d); if (x === X && y === Y) continue;
    if (x !== X && w.map[Y * w.MW + x]) return { fd: (Y * w.MW + X) * 4 + (x > X ? 0 : 1), d }; if (y !== Y && w.map[y * w.MW + X]) return { fd: (Y * w.MW + X) * 4 + (y > Y ? 2 : 3), d }; X = x; Y = y;
  }
  return null;
}

// ---------- 毎フレーム ----------
const L254_MIND = [[.7, '静かすぎる。……耳の奥で、自分の血の音がする。'], [.48, '壁が、少しずつ近づいている気がする。……落ち着け。灯りのそばで、息を整えるんだ。'], [.28, '何のために歩いているのか、思い出せない。'], [.12, 'もう、座ってしまいたい。']];
function updateLevel254(dt) {
  const L = l254, w = level254; if (!L || !w) return; L.t += dt;
  // 床の高さと、地図の端のつながり
  if (state === 'game') { const N = w.N, M = w.M; let sx = 0, sy = 0; if (cam.x < M) sx = N; else if (cam.x >= M + N) sx = -N; if (cam.y < M) sy = N; else if (cam.y >= M + N) sy = -N; if (sx || sy) { cam.x += sx; cam.y += sy; L.px += sx; L.py += sy; if (L.fig) { L.fig.x += sx; L.fig.y += sy; } w.falls.length = 0; } }
  const z = l254Z(w, cam.x, cam.y); L.z += (z - L.z) * (1 - Math.exp(-dt * 11)); if (!animFn) cam.h = L.z + w.eye - L.sit * .3 + (w.hal && w.hal.k === 'odd' ? Math.sin(L.t * 1.7) * .05 : 0);
  // ちらつく灯り
  for (const l of w.lamps) { if (!l.src.fl) continue; const s = l.src; if (s.ft === undefined || s.at !== L.t) { if (s.at !== L.t) { s.at = L.t; s.ft = (s.ft ?? 1) - dt; if (s.ft < 0) { s.off = !s.off; s.ft = s.off ? .03 + Math.random() * .12 : Math.random() < .5 ? .05 + Math.random() * .2 : 1 + Math.random() * 5; } } } l.k = l.p * (s.off ? .12 : 1); if (l.box) l.box.emit = s.off ? .25 : 1.5; }
  // 自動扉
  for (const d of w.doors) { const [dx, dy] = l254To(d.x, d.y), q = Math.hypot(dx, dy) < 1.7 && !w.hal; if (q && d.o === 0) { noiseHit(.9, 'bandpass', 620, 1.6, .13, .15); blip(980, .12, 'sine', .03); } d.o = Math.max(0, Math.min(1, d.o + (q ? dt * 1.3 : -dt))); }
  // 窓の外を落ちていくもの
  for (let i = w.falls.length - 1; i >= 0; i--) { const f = w.falls[i]; f.v += dt * 1.4; f.z -= f.v * dt; f.a += f.w * dt; if (f.z < f.end) w.falls.splice(i, 1); }
  if (l254Snd) { const n = actx.currentTime, S = w.hal ? L254_HAL[w.hal.k].snd : [0, 0, 0], g = (k, v) => l254Snd[k].g.gain.setTargetAtTime(v, n, .35); g('air', .1); g('low', S[0]); g('mid', S[1] + (w.hal && w.hal.k === 'plant' ? .05 * Math.sin(L.t * .8) : 0)); g('high', S[2]); }
  const bad = Math.max(0, .6 - L.mind) / .6; fxFilter = bad > .03 ? `contrast(${(1 + bad * .25).toFixed(2)}) brightness(${(1 - bad * .12 + Math.sin(L.t * 2.2) * bad * .06).toFixed(3)}) saturate(${(1 - bad * .5).toFixed(2)})` : '';
  if (state !== 'game' || L.busy) return;
  const moved = Math.hypot(cam.x - L.px, cam.y - L.py); L.walk += moved; L.px = cam.x; L.py = cam.y; L.still = moved > dt * .15 ? 0 : L.still + dt;
  if (w.hal) l254HalStep(dt); else if (!L.breath) moveMul = 1;
  // ---- 気持ち ----
  const lit = l254Lit(w, cam.x, cam.y), dark = lit < .06 && !vlight.on;
  if (cheat.god) L.mind = 1; else L.mind = Math.min(1, L.mind + ((L.breath ? .085 : dark ? -1 / 190 : lit > .25 && L.still > 3 && L.mind < .55 ? 1 / 160 : -1 / 430) * (L.suit && !L.breath ? .8 : 1)) * dt);
  while (L.warned < L254_MIND.length && L.mind < L254_MIND[L.warned][0]) { if (!w.hal) toast(L254_MIND[L.warned][1], 5.5); L.warned++; } while (L.warned > 0 && L.mind > L254_MIND[L.warned - 1][0] + .1) L.warned--;
  if (L.mind < .4 && (L.beat -= dt) < 0) { heartbeat(.1 + (.4 - L.mind) * .5); L.beat = 1.5 - (.4 - L.mind) * 1.6; }
  if (L.mind <= .021 && !cheat.god) { L.low = (L.low || 0) + dt; if (L.low > (w.hal ? 6 : 2.5)) return l254Dead(); } else L.low = 0;
  L.calm = Math.max(0, L.calm - dt);
  if (L.breath) { L.breath -= dt; L.sit = Math.min(1, L.sit + dt * 1.5); moveMul = 0; if (L.breath <= 0 || moved > .01) { L.breath = 0; L.calm = 26; toast('……少し、落ち着いた。', 3); } } else L.sit = Math.max(0, L.sit - dt * 1.5);
  if (!w.hal && !L.breath && !cheat.god) { L.halT -= dt * (1 + (1 - L.mind) * 1.6); if (L.halT < 0) { const k = Object.keys(L254_HAL).filter(k => k !== L.last && (k !== 'home' || L.halN > 1)); l254Hal(pick(k)); } }
  l254Shift(dt); l254Notice(w, L, z, lit);
  if (!w.hal) for (const d of w.doors) { const [dx, dy] = l254To(d.x, d.y); if (d.o > .75 && Math.hypot(dx, dy) < .5 && dx * D254[d.d][0] + dy * D254[d.d][1] < .34) return l254Leave(d); }
  setPrompt(w.hal ? '' : useLabel());
}
// ある物（元の 1 枚での座標）への向き。端のつながりを考えて、いちばん近いもの
function l254To(x, y) { const w = level254, f = v => ((v + w.N / 2) % w.N + w.N) % w.N - w.N / 2; return [f(x + w.M - cam.x), f(y + w.M - cam.y)]; }
function l254Notice(w, L, z, lit) {
  const X = Math.floor(cam.x), Y = Math.floor(cam.y), i = Y * w.MW + X, zn = w.zone[i], ax = w.AX[i];
  if (zn === 3 && !w.map[i]) l254Say('room', 'ロッカー室だ。灰色のロッカーが、壁ぎわに並んでいる。……使っていた人がいたとは、思えない。', 5.5);
  if (ax > 2) l254Say('stair', '階段だ。踊り場も、階の表示も無い。', 4); if (L.walk > 45) l254Say('far', '廊下、階段、また廊下。……さっきも、ここを通っただろうか。', 5); if (L.walk > 20) l254Say('dry', '埃も、水の跡も無い。何もかもが、乾ききっている。', 4.5);
  if ((L.moved || 0) > 3 && L.walk > 70) l254Say('shift', '来た道が、壁になっている。……見ていないあいだに、変わっているんだ。', 5.5);
  const tier = z > 3.4 ? 1 : z < -3.4 ? -1 : 0; if (tier !== L.tier) { L.tier = tier; if (tier > 0) l254Say('top', 'ずいぶん、上ってきた。……どこかから、乾いていない風のような匂いがする。', 5.5); if (tier < 0) l254Say('deep', 'ずいぶん、下りてきた。灯りの音さえ、聞こえない。', 5); }
  for (const d of w.doors) { const [a, b] = l254To(d.x, d.y), q = Math.hypot(a, b); if (q < 5 && Math.abs(d.z - L.z) < .5 && l254See(cam.x + a * .9, cam.y + b * .9)) l254Say('door' + d.t, { [F254.sky]: '廊下の突き当たりに、自動扉がある。……ガラスの向こうが、青い。昼の空だ。', [F254.temple]: '紺色の自動扉だ。上に『虚空寺院』と書いてある。', [F254.white]: '艶のない、真っ白な自動扉だ。' }[d.t], 6); }
  // 窓
  const v = l254Look(2.6), win = v && w.feat[v.fd] === F254.window; L.win = win ? L.win + 1 / 60 : 0; if (win) l254Say('win', '窓だ。……外には、何も無い。暗闇だけが、上にも下にも続いている。', 5.5);
  if (win && (L.fallT -= 1 / 60) < 0) { L.fallT = 6 + Math.random() * 12; l254Fall(v.fd); }
}
// 窓の外に、落ちていくものを 1 つ出す
function l254Fall(fd) {
  const L = l254, w = level254, c = fd >> 2, z = w.Z0[c]; w.falls.push({ fd, k: Math.random() * 3 | 0, x: (Math.random() - .5) * 1.1, z: z + 4.4, end: z - 4, D: 1.6 + Math.random() * 1.6, s: 1 + Math.random() * .5, a: Math.random() * 6.28, w: (Math.random() - .5) * 2.6, v: 1.2, b: .3 + Math.random() * .22 });
  setTimeout(() => { if (!l254In(L)) return; if (!cheat.god) L.mind = Math.max(.02, L.mind - .035); if (!l254Say('fall', '……いま、窓の外を、何かが落ちていった。', 5)) l254Say('fall2', 'また、落ちていった。……さっきと同じものかもしれない。ずっと、落ち続けているんだ。', 5.5); }, 1500);
}

// ---------- 触れるもの ----------
const L254_NOTES = [
  '<p>暗い所に、長くいるな。ひとりで黙っていると、来る。</p><p>来たら、立ち止まって、灯りを探せ。壁に背中をつけて、<b>ゆっくり息をする</b>。見えているものは、ぜんぶ、ここには無い。</p>',
  '<p>壁を叩いた。椅子で殴った。傷ひとつ、付かない。外れ落ちることも、できない。</p><p>歩くしかない。</p>',
  '<p>上だ。<b>上り階段の印（↑）</b>をたどって、いちばん上まで行け。</p><p>突き当たりの扉の向こうに、昼の空が見えた。</p>',
  '<p>来た道が、無くなる。道に印を付けても、印ごと無くなる。</p><p>けれど、どこにも行けなくなったことは、一度も無い。</p>',
  '<p>家に帰った。玄関の匂いも、床のきしむ所も、同じだった。</p><p>三度目で、やっと分かった。<b>あの家は、ここに無い。</b></p>',
];
SPRITE_LABEL.l254lk = s => level254.hal ? '' : s.lk.gate ? `[E] ${s.lk.gate === 'black' ? '黒い' : '白い'}ロッカーを開ける` : !s.lk.open ? '[E] ロッカーを開ける' : s.lk.has ? { food: '[E] 食べ物を取る', suit: '[E] 黒いスーツを着る', note: '[E] 書き置きを読む' }[s.lk.has] : '';
SPRITE_USE.l254lk = s => {
  const l = s.lk, T = l254Tex(); if (level254.hal) return;
  if (l.gate) return l254Gate(l.gate === 'black' ? 'Level 146 η' : 'Level -3 η', l.gate === 'black' ? '黒いロッカーには、奥の板が無かった。暗がりを手探りで進むと、街の灯りが見えてきた。' : '白いロッカーには、奥の板が無かった。白い暗がりが、どこまでも続いている。', '……ロッカーの扉に、寄りかかっていた。');
  if (!l.open) {
    l.open = true; for (const b of l.bx) { b.body.tex = T.lkOpen; b.leaf.hidden = false; } noiseHit(.16, 'bandpass', 1300, 5, .16, .003); setTimeout(() => noiseHit(.4, 'bandpass', 520, 7, .07, .05), 90);
    if (!l.has) toast(pick(['空っぽだ。', '何も入っていない。塵ひとつ無い。', '針金のハンガーが、1 本だけ掛かっている。']), 2.5); else toast({ food: '乾パンの包みが 1 つ、棚に置いてある。', suit: '上下の黒いスーツが、掛かっている。しわひとつ無い。', note: '扉の内側に、紙が貼ってある。' }[l.has], 4); return;
  }
  const h = l.has; if (h === 'food') { l.has = ''; rustle(); l110s.bagF++; l110Save(); toast(`乾ききった、味気ない乾パンだ。鞄に入れた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 4.5); }
  if (h === 'suit') { l.has = ''; rustle(); if (l254.suit) return toast('同じスーツだ。大きさまで、まったく同じだった。', 4); l254.suit = true; l254.mind = Math.min(1, l254.mind + .2); toast('黒いスーツに袖を通した。測ったように、ぴったりだ。……背筋が伸びて、少しだけ、気持ちが落ち着いた。', 6); }
  if (h === 'note') { rustle(); openReader([L254_NOTES[l.note]], 0); }
};
const l254Eat = () => l254.mind < .7 ? (l110s.bagW ? 'W' : l110s.bagF ? 'F' : '') : '';
FLOOR_USE.push({
  label: () => {
    if (scene !== 'level254' || !l254 || l254.busy || level254.hal || l254.breath) return ''; const v = l254Look(), f = v ? level254.feat[v.fd] : 0;
    if (f === F254.steel) return '[E] 鉄の扉を開ける'; if (f === F254.window) return '[E] 窓の外をのぞき込む';
    const e = l254Eat(); if (e) return e === 'W' ? `[E] 水を飲む（残り ${l110s.bagW}）` : `[E] 食べ物を食べる（残り ${l110s.bagF}）`;
    return l254.mind < .9 && !l254.calm && l254Lit(level254, cam.x, cam.y) > .12 ? '[E] 灯りのそばで、息を整える' : '';
  },
  use: () => {
    const L = l254, w = level254, v = l254Look(), f = v ? w.feat[v.fd] : 0;
    if (f === F254.steel) { noiseHit(.14, 'bandpass', 700, 5, .22, .003); setTimeout(() => noiseHit(.2, 'lowpass', 180, 1, .3), 60); return toast(pick(['びくともしない。取っ手さえ、動かない。', '扉の形をしているだけの、壁みたいだ。', '叩いても、音が向こう側へ抜けていかない。']), 3.5); }
    if (f === F254.window) { const k = Math.random() < .55; toast(k ? '額を、ガラスにつけた。……冷たくも、温かくもない。下のほうで、何かが小さくなっていく。' : '底は見えない。上も、見えない。自分の顔だけが、うっすら映っている。', 5); if (k) l254Fall(v.fd); if (!cheat.god) L.mind = Math.max(.02, L.mind - .03); return; }
    const e = l254Eat(); if (e) { if (e === 'W') { l110s.bagW--; gulp(); } else { l110s.bagF--; rustle(); } l110Save(); L.mind = Math.min(1, L.mind + (e === 'W' ? .5 : .32)); return toast(e === 'W' ? '水を飲んだ。乾いた喉に、しみていく。……頭が、はっきりしてきた。' : '乾パンを、ゆっくり噛んだ。……噛む音が、廊下に響く。少し、落ち着いた。', 4.5); }
    L.breath = 4.6; toast('壁に背中をつけて、目を閉じた。……吸って。……吐いて。', 4); for (let k = 0; k < 2; k++) { setTimeout(() => noiseHit(1, 'bandpass', 900, .7, .06, .5), k * 2200); setTimeout(() => noiseHit(1.1, 'bandpass', 520, .7, .07, .3), 1100 + k * 2200); }
  },
});

// ---------- 出口 ----------
function l254Leave(d) {
  const L = l254, w = level254; if (d.t === F254.temple) return l254Gate('Level 379 η', '自動扉の先は、香の匂いのする、暗い板の間だった。', '……紺色の扉の前に、立っていた。'); if (d.t === F254.white) return l254Gate('Level 254.1 η', '白い扉の先も、よく似た廊下だった。……けれど、色が、逆さまだ。', '……白い扉の前に、立っていた。');
  L.busy = true; state = 'transition'; setPrompt(''); const [a, b] = D254[d.d]; let t = 0; animFn = dt => { t += dt; cam.x += a * dt * .32; cam.y += b * dt * .32; }; toast('まぶしい。……草の匂いのする風が、顔に当たった。', 4); noiseHit(2.6, 'bandpass', 900, .6, .3, .8); fadeTo(1, 1.7, '#e6f1fb');
  setTimeout(() => { if (!l254In(L)) return; animFn = null; moveMul = 1; fxFilter = ''; enterLevel256('corridor'); }, 2200);
}
function l254Gate(name, text, back) {
  const L = l254; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.4);
  setTimeout(() => { if (l254In(L)) l20Gate(name, text, () => { if (!l254In(L)) return; for (const d of level254.doors) { const [x, y] = l254To(d.x, d.y); if (Math.hypot(x, y) < 1) { cam.x -= D254[d.d][0] * .8; cam.y -= D254[d.d][1] * .8; } } L.busy = false; L.px = cam.x; L.py = cam.y; state = 'game'; fadeTo(0, 1.5); toast(back, 4.5); }, 'l254'); }, 1600);
}

// ---------- 気力が尽きる ----------
function l254Dead() {
  const L = l254; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); level254.hal = null; l254NoFig(); moveMul = 0; const h = cam.h, p = cam.pitch; let t = 0;
  animFn = dt => { t += dt; const k = Math.min(1, t / 3), q = k * k * (3 - 2 * k); cam.h = h - q * .52; cam.pitch = p + (-PH * .12 - p) * q; }; toast('……少しだけ、座ろう。', 4); rustle(); heartbeat(.4); setTimeout(() => { if (l254In(L)) fadeTo(1, 2.4); }, 3600);
  setTimeout(() => { if (!l254In(L)) return; animFn = null; fxFilter = ''; moveMul = 1; unlockMouse(); showMsg('<div>SIGNAL LOST</div><div class="jp">撮影者は、壁にもたれて座ったまま、立ち上がらなかった。<br>テープには、同じ廊下だけが、最後まで映っている。</div><div class="k">PRESS ENTER</div>', () => MP.active ? enterLevel254('rewind') : backToTitle()); }, 6400);
}
