// ---------- Level [REDACTED]（The Downrooms） ----------
// ・The Void で、量子のゆらぎに触れて外れ落ちた人だけが着く、終わりのない迷路。亜階層 0〜5。敵も、ほかの人もいない
// ・進み方：0（下り階段）→ 1（歩き続けて壁が茶色になる / 鏡）→ 2（明かりのスイッチを切って、また点ける）→ 3（塗りつぶされた札の扉）→ 4（前へ進み続けると、鍵の開いた扉）→ 5（中心の紙）→ The Void
//   ほかの階層への出口は無い。中心まで行くか、5 で足を踏みはずすと、The Void へ落ちる
// ・入口：The Void（落ちている間のゆらぎ・眠って目を覚ましたとき。どちらもまれ）/ Level 6.1η でつまみ出される
// ・いた亜階層は DN_SAVE に残し、REWIND でそこから始まる。地形は js/world/downroomsmap.js
let downrooms = null, dnL = null;
const DN_SAVE = 'brrec-down', DN_KANJI = n => `亜階層 ${n}`;
const dnOn = L => scene === 'downrooms' && dnL === L, dnLater = (L, ms, f) => setTimeout(() => { if (dnOn(L)) f(); }, ms), dnOk = () => scene === 'downrooms' && dnL && !dnL.busy && state === 'game';
const dnSay = (id, s, sec = 5) => { const L = dnL; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1.5; toast(s, sec); return true; }, dnNote = (s, sec = 4.5) => { dnL.quiet = dnL.t + sec + 1; toast(s, sec); };
const dnRel = (o, x = cam.x, y = cam.y) => { const w = downrooms, dx = w.nr(x - o.x), dy = w.nr(y - o.y); return { d: (dx * o.n[0] + dy * o.n[1]) / GC.K, a: (dx * o.n[1] - dy * o.n[0]) / GC.K, r: Math.hypot(dx, dy) }; };

function enterDownrooms(how) {
  const seed = levelSeed(), m = /^dev:([0-5])$/.exec(how || ''), sub = m ? +m[1] : how === 'rewind' ? Math.max(0, Math.min(5, +localStorage.getItem(DN_SAVE) || 0)) : 0;
  scene = 'downrooms'; setLevelName('LEVEL [REDACTED]'); saveProgress('downrooms'); if (humGain) humGain.gain.setTargetAtTime(sub === 3 ? 0 : .012, actx.currentTime, .5); dnEnter(sub, how, seed);
}
const DN_ARR = {
  0: '湿った壁と、低い出入口。……見覚えのある黄色だが、Level 0 ではない。', 1: '上の階と、同じ形をしている。……ただ、色だけが無い。', 2: '花柄の壁紙に、ローズマリーの束。……その下に、ひどい匂いが隠れている。', 3: '……音が、しない。\n大きな店の中に、空の棚だけが並んでいる。', 4: '赤いじゅうたんと、金の壁紙。……ホテルの廊下が、まっすぐ奥へ続いている。', 5: '床が、途中で終わっている。その下には、何も無い。\n……灯りの点いているほうへ、進むしかない。',
};
function dnEnter(sub, how, seed = downrooms.seed, keep = {}) {
  const w = buildDownrooms(seed, sub); w.seed = seed; downrooms = w; world = w; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; setPrompt(''); vlight.on = false; if (!(typeof MP !== 'undefined' && MP.active)) localStorage.setItem(DN_SAVE, sub);
  const L = dnL = { sub, how, t: 0, msg: {}, quiet: 0, busy: false, walk: 0, px: 0, py: 0, amb: 3, brown: 0, bk: 0, sick: 0, fear: 0, off: 0, tries: 0, run: 0, fx: 0, fy: 0, open: null, fin: 0, read: 0, ...keep }; placePlayer(w.spawn); cam.h = w.eye; L.px = cam.x; L.py = cam.y; gcNear(w); gcBuild(w, 80); if (humGain) humGain.gain.setTargetAtTime([.02, .012, .008, 0, .004, 0][sub], actx.currentTime, .5);
  state = 'transition'; if (how !== 'switch') doGlitch(.25); fadeTo(0, how === 'switch' ? .1 : 2); if (how === 'void' || how === 'l61n' || how === 'faint') { let t = 0; const h = cam.h; cam.h = .12; cam.pitch = PH * .3; animFn = dt => { t += dt; const k = Math.min(1, Math.max(0, t - .8) / 1.7), q = k * k * (3 - 2 * k); cam.h = .12 + (h - .12) * q; cam.pitch = PH * .3 * (1 - q); if (k >= 1) animFn = null; }; }
  dnLater(L, how === 'switch' ? 300 : 1200, () => { if (state === 'transition' && !L.busy) state = 'game'; });
  dnLater(L, 1500, () => dnNote((how === 'void' ? '背中に、湿ったじゅうたんの感触がある。……どこかへ、着いてしまった。\n' : how === 'l61n' ? '食堂の外は、廊下ではなかった。\n' : how === 'faint' ? '目を開けると、知らない所にいた。\n' : how === 'rewind' ? '……テープはここから続いている。\n' : '') + DN_ARR[sub], 7));
}
function dnGo(sub, text, col = '#000', sec = 1.5, how = 'sub') { const L = dnL; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); if (text) toast(text, 4.5); fadeTo(1, sec, col); const seed = downrooms.seed; dnLater(L, sec * 1000 + (text ? 1300 : 400), () => dnEnter(sub, how, seed, { sick: L.sick * .6 })); }
// 気を失う：同じ亜階層の、まったく別の所で目を覚ます。まれに、別の亜階層
function dnFaint(text, other) {
  const L = dnL, w = downrooms; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); toast(text, 4); let t = 0; const h = cam.h; animFn = dt => { t += dt; cam.h = Math.max(.1, h - t * .5); cam.pitch += (PH * .25 - cam.pitch) * dt * 2; }; fadeTo(1, .5); if (L.sub !== 3) thump();
  dnLater(L, 3000, () => { if (other) return dnEnter(1 + (Math.random() * 4 | 0), 'faint', w.seed); const x0 = cam.x, y0 = cam.y; animFn = null; for (let k = 0; k < 900; k++) { const x = GC.M + Math.random() * GC.P, y = GC.M + Math.random() * GC.P; if (!w.pit[(y | 0) * w.MW + (x | 0)] && !blockedAt(x, y) && Math.hypot(w.nr(x - x0), w.nr(y - y0)) > 14 && !w.objsD.some(o => o.kind === 'thin' && Math.hypot(w.nr(o.x - x), w.nr(o.y - y)) < .7)) { placePlayer({ x, y, a: Math.random() * 6.28 }); break; } }
    cam.h = w.eye; cam.pitch = 0; L.px = cam.x; L.py = cam.y; L.fear = .25; gcNear(w); gcBuild(w, 80); L.busy = false; state = 'game'; fadeTo(0, 1.8); dnNote('気が付くと、まったく別の場所に立っていた。……どうやって来たのかは、分からない。', 5); });
}
// ---------- 音：3 では、足音も、声も、出たとたんに消える ----------
function dnStep() { const L = dnL; if (!L || L.sub === 3) return; if (L.sub === 2) { noiseHit(.07, 'lowpass', 300 + Math.random() * 90, 1.6, .3, .003); if (Math.random() < .12) noiseHit(.3, 'bandpass', 420 + Math.random() * 200, 9, .05, .08); } else if (L.sub === 5) { noiseHit(.06, 'lowpass', 380 + Math.random() * 160, 1.3, .22, .002); if (Math.random() < .25) noiseHit(.2, 'highpass', 2400, 1, .03, .01); } else noiseHit(.07, 'lowpass', L.sub === 4 ? 210 : 290 + Math.random() * 60, 1, .2, .006); }
function dnSound(dt, L) {
  if ((L.amb -= dt) > 0 || L.sub === 3) return; L.amb = 6 + Math.random() * 9; const r = Math.random(); if (L.sub === 0) { if (r < .5) blip(118 + Math.random() * 6, 2.4, 'sine', .035); else noiseHit(1.8, 'bandpass', 260, 2, .06, .6); } else if (L.sub === 1) noiseHit(2.6, 'lowpass', 140, 1, .13, .9); else if (L.sub === 2) { if (r < .6) noiseHit(.6, 'bandpass', 240 + Math.random() * 160, 11, .06, .2); else blip(66, 3, 'sine', .06); }
  else if (L.sub === 4) { if (r < .4) noiseHit(.09, 'lowpass', 180, 1.5, .1, .004); else blip(98, 3.4, 'sine', .03); } else { L.amb = 2.4; noiseHit(3.2, 'lowpass', 190 + Math.random() * 90, .8, .26, 1.1); }
}

// ================= 毎フレーム =================
function updateDownrooms(dt) {
  const L = dnL; let w = downrooms; if (!L || !w) return; L.t += dt; { const { M, P } = GC, dx = cam.x < M ? P : cam.x >= M + P ? -P : 0, dy = cam.y < M ? P : cam.y >= M + P ? -P : 0; if (dx || dy) { cam.x += dx; cam.y += dy; L.px += dx; L.py += dy; } }
  gcNear(w); gcBuild(w, 3); dnSound(dt, L); if (L.fin) return dnFinal(dt, L, w);
  // 小さな出入口では、自然に身をかがめる
  let h = w.eye, slow = 1; const s = L.sub === 0 && dnStair(w); if (s) h += s.z; else if (L.sub < 3) for (const o of w.objsD) if (o.arch) { const q = dnRel(o); if (q.r > .8 || Math.abs(q.a) > o.hw + .45) continue; const e = Math.abs(q.d - o.d), k = Math.max(0, Math.min(1, (1.35 - e) / .75)); if (k > 0) { h = Math.min(h, w.eye + (Math.min(w.eye, (o.zt - .24) * GC.K) - w.eye) * k * k * (3 - 2 * k)); slow = 1 - .35 * k; } }
  if (state !== 'paused' && !animFn) cam.h += (h - cam.h) * (1 - Math.exp(-dt * 11)); dnMood(dt, L); if (state !== 'game' || L.busy) return; moveMul = slow * (1 - L.sick * .3); if (s && s.d < -.7) return dnDown(L);
  const mx = cam.x - L.px, my = cam.y - L.py, m = Math.hypot(mx, my); L.walk += m; L.px = cam.x; L.py = cam.y; if (slow < .8) dnSay('arch', '大人が通るには、低すぎる出入口だ。……かがまないと、くぐれない。', 4.5);
  DN_UP[L.sub](dt, L, w, m, mx, my); if (dnOk() && dnL === L) setPrompt(useLabel());
}
// 体と心の具合：2 の吐き気と、3 の恐怖
function dnMood(dt, L) {
  const t = L.t, c = settings.calm ? .4 : 1, f = []; if (L.sick > .05) { f.push(`hue-rotate(${(Math.sin(t * .5) * 26 * L.sick * c).toFixed(1)}deg)`, `saturate(${(1 + L.sick * .5).toFixed(2)})`, `blur(${(Math.max(0, Math.sin(t * .8)) * 1.6 * L.sick * c).toFixed(2)}px)`); if (state === 'game' && !settings.steady) { cam.a += Math.sin(t * .7) * dt * .05 * L.sick * c; cam.ta = cam.a; } }
  if (L.fear > .1) f.push(`brightness(${(1 - L.fear * .38).toFixed(2)})`, `contrast(${(1 + L.fear * .5).toFixed(2)})`); if (L.off) f.push('brightness(.05)'); if (L.sub !== 2) L.sick = Math.max(0, L.sick - dt * .004); fxFilter = f.join(' ');
}
function dnStair(w) { for (const o of w.objsD) if (o.stair) { const q = dnRel(o); if (Math.abs(q.a) > 1.86 || Math.abs(q.d) > 1.86) continue; return { d: q.d, z: -Math.max(0, (1.5 - q.d) / .37 * .2) * GC.K }; } return null; }
function dnDown(L) { for (let k = 0; k < 5; k++) dnLater(L, k * 260, dnStep); dnGo(1, '下りていくほど、壁の色が抜けていく。', '#000', 1.1); }

const DN_UP = [
  (dt, L) => { if (L.t > 14) dnSay('air', '空気が、少し甘い。……吸いすぎないほうがよさそうだ。', 5); if (L.walk > 16) dnSay('sw', '手の届かない高さに、スイッチがある。……何のための場所なのか、分からない。', 5); if (L.walk > 45) dnSay('lost', '同じような部屋が、どこまでも続いている。……人の声も、気配も、まったく無い。', 5.5); if (L.walk > 80) dnSay('hint', '足もとから、かすかに風が来る。……どこかに、下へ行く階段があるのかもしれない。', 6); },
  (dt, L, w) => {
    if (L.t > 14) dnSay('home', 'だれかの家にあるような家具が、並んでいる。……使われた跡は、ひとつも無い。', 5); const k = L.brown = Math.max(0, Math.min(1, (L.walk - 28) / 62)); if (k - L.bk > .05) { L.bk = k; dnBrown(k); } if (k > .12) dnSay('br1', '……壁の色が、さっきと違う。灰色に、茶色がにじんできた。', 5.5); if (k > .6) dnSay('br2', 'いやな茶色だ。……どこからか、花と、腐ったものの匂いがする。', 5.5);
    if (w.sprites.some(s => s.o.kind === 'mirror' && Math.hypot(s.x - cam.x, s.y - cam.y) < 1.6)) dnSay('mir', '大きな鏡だ。……映っているのは、この部屋ではない。', 5); if (k >= 1) dnGo(2, '灰色は、もうどこにも残っていない。……いつのまにか、花柄の壁に囲まれていた。', '#1a0e06', 2);
  },
  (dt, L) => { L.sick = Math.min(1, L.sick + dt * .0045); if (L.off) { L.off += dt; if (L.off > 3) dnSay('off', '真っ暗だ。……指先は、まだスイッチに触れている。', 4); } if (L.t > 16) dnSay('herb', 'ローズマリーが、壁を覆うように下げてある。……匂いを、ごまかすためだろう。', 5.5); if (L.sick > .3) dnSay('s1', '気分が悪い。……壁の花が、ゆっくり動いて見える。', 5); if (L.sick > .65) dnSay('s2', '長くいるほど、頭がぼんやりしてくる。……明かりのスイッチは、どこだろう。', 5.5); },
  (dt, L, w) => {
    const e = w.objsD.find(o => o.kind === 'exit3'), q = dnRel(e), near = q.r < 7 && q.d > -1; L.fear = Math.max(0, Math.min(1, L.fear + dt * (near ? -.03 : .0055))); if (L.t > 13) dnSay('q', '足音が、鳴らない。手をたたいても、何も聞こえない。', 5); if (L.t > 34) dnSay('fear', 'こわい。……理由は、何も無いのに。', 4.5); if (L.fear > .4) dnSay('f2', '棚の向こうに、だれかいる気がする。……いや、だれもいない。ここには、だれも。', 5.5); if (L.fear > .75) dnSay('f3', '叫んだはずなのに、自分の声が聞こえなかった。', 4.5);
    if (near) dnSay('ex', '札の文字が、黒く塗りつぶされている。……その下に、扉がある。', 5); if (w.sprites.some(s => s.o.kind === 'gond' && Math.hypot(s.x - cam.x, s.y - cam.y) < .7) && L.walk > 25) dnSay('sh', '値札の枠だけが、残っている。……何を売っていた店なのだろう。', 5); if (L.fear >= 1) dnFaint('息ができない。……目の前が、白くなっていく。');
  },
  (dt, L, w, m, mx, my) => {
    // 進んでいる向き。振り返って戻ると、進んだ分が減る
    if (m > 1e-4) { const c = (mx * L.fx + my * L.fy) / m; if (!L.fx && !L.fy) { L.fx = mx / m; L.fy = my / m; } L.run = Math.max(0, L.run + (c > -.2 ? m : -m * 1.5)); if (L.run === 0 || c > -.2) { L.fx += (mx / m - L.fx) * Math.min(1, m * 1.2); L.fy += (my / m - L.fy) * Math.min(1, m * 1.2); } }
    if (L.t > 12) dnSay('sign', '金の札に、矢印がある。……どの矢印も、何も無いほうを指している。', 5); if (L.tries > 2) dnSay('lock', 'どの扉も、鍵がかかっている。……開いている扉が、1 つくらい、あるはずだ。', 5.5); if (L.run > 11) dnSay('go', '壁に、小さく書いてある。「前進し続けろ」', 5);
    if (!L.open && L.run > 24) { const d = Math.hypot(L.fx, L.fy) || 1, ux = L.fx / d, uy = L.fy / d; let b = null, bs = 1e9; for (const o of w.objsD) if (o.door) { const x = w.nr(o.x - cam.x), y = w.nr(o.y - cam.y), f = x * ux + y * uy, s = Math.abs(x * uy - y * ux); if (f < 4.5 || f > 9 || s > .75) continue; const v = Math.abs(f - 6) + s; if (v < bs) { bs = v; b = o; } } if (b) { L.open = b; b.open = true; const p = w.lazy.find(p => p.o === b); if (p) p.ok = false; noiseHit(.05, 'bandpass', 1900, 6, .3, .002); dnLater(L, 160, () => noiseHit(.08, 'bandpass', 900, 5, .3, .002)); dnNote('先のほうで、鍵の回る音がした。', 4.5); } }
    if (L.open && dnRel(L.open).r > 16) { const o = L.open; o.open = false; L.open = null; L.run = 12; const p = w.lazy.find(p => p.o === o); if (p) p.ok = false; }
  },
  (dt, L, w) => {
    const i = Math.floor(cam.y) * w.MW + Math.floor(cam.x), u = cam.x - Math.floor(cam.x), v = cam.y - Math.floor(cam.y); if (w.pit[i]) { const S = (a, b) => !w.pit[(Math.floor(cam.y) + b) * w.MW + Math.floor(cam.x) + a], e = Math.min(S(-1, 0) ? u : 9, S(1, 0) ? 1 - u : 9, S(0, -1) ? v : 9, S(0, 1) ? 1 - v : 9); if (e > .09) return dnSlip(L); dnSay('edge', '足もとの床が、音もなく欠けた。……この先には、何も無い。', 4); }
    if (L.t > 12) dnSay('frag', '黄色い壁、灰色の壁、花柄、金の壁紙。……これまでに見た場所の切れ端が、浮いている。', 6); if (L.walk > 14) dnSay('on', '灯りの下に、文字が彫ってある。「ただ歩き続けろ」', 5); const c = w.core, d = Math.hypot(w.nr(c.x + GC.M - cam.x), w.nr(c.y + GC.M - cam.y)); if (d < 4.5) dnSay('core', '床が、まるく残っている。……机が 1 つ。その上に、紙がある。', 5.5); if (L.read && state === 'game') { L.fin = .001; L.busy = true; state = 'transition'; setPrompt(''); }
  },
];
function dnSlip(L) {
  L.busy = true; state = 'transition'; setPrompt(''); fxFilter = ''; toast('足が、何も無い所を踏んだ。', 3); noiseHit(1.8, 'bandpass', 420, .7, .4, .3); let v = 0; animFn = dt => { v += dt * 2.2; cam.h -= v * dt; cam.pitch = Math.min(PH * .45, cam.pitch + dt * 150); }; setTimeout(() => dnOn(L) && fadeTo(1, .7), 900); dnLater(L, 1900, () => { dnClean(); enterVoid('down'); });
}
function dnClean() { animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.pitch = 0; }
// 中心：紙を読み終えると、上から、自分が落ちてくる
function dnFinal(dt, L, w) {
  L.fin += dt; const t = L.fin; if (!L.me) { let b = 0, bs = -9; for (let k = 0; k < 4; k++) { const n = GC_N[k], v = n[0] * Math.cos(cam.a) + n[1] * Math.sin(cam.a); if (v > bs) { bs = v; b = n; } } const c = w.core; L.me = { x: cam.x + w.nr(c.x + GC.M + b[0] * 1.95 - cam.x), y: cam.y + w.nr(c.y + GC.M + b[1] * 1.95 - cam.y), n: [-b[0], -b[1]] }; dnNote('……上から、風の音が近づいてくる。', 3.5); }
  const M = L.me, to = Math.atan2(M.y - cam.y, M.x - cam.x); if (t < 5.4) { cam.a += Math.atan2(Math.sin(to - cam.a), Math.cos(to - cam.a)) * (1 - Math.exp(-dt * 3)); cam.ta = cam.a; cam.pitch += ((t < 2.4 ? PH * .16 : -PH * .26 * Math.min(1, (t - 2.4) * .8)) - cam.pitch) * (1 - Math.exp(-dt * 4)); }
  const u = Math.max(0, t - 1.2), z = 7.5 - u * 2.6 - Math.max(0, u - 2.6) ** 2 * 6; if (z > -26) { const m = gcMake(w, { kind: 'me', ...M, z, u: t * 5, base: 1 }); w.parts.push({ x: M.x, y: M.y, r: 9, far: 24, q: m.q.concat(m.fine).map(q => { for (let i = 0; i < q.L.length; i++) q.L[i] = Math.max(q.L[i], .95); return q; }), ext: true }); }
  if (t > 2.6 && !L.f1) { L.f1 = 1; noiseHit(1.2, 'bandpass', 600, .8, .4, .25); } if (t > 4.4 && !L.f2) { L.f2 = 1; toast('いま、落ちていったのは……カメラを持った、自分だった。', 4); }
  if (t > 7.6 && !L.f3) { L.f3 = 1; noiseHit(1.4, 'lowpass', 240, 1, .8, .01); doGlitch(.4); toast('床が、崩れた。', 3); let v = 0; animFn = dt => { v += dt * 2; cam.h -= v * dt; cam.pitch = Math.min(PH * .45, cam.pitch + dt * 160); }; dnLater(L, 1000, () => fadeTo(1, .8)); dnLater(L, 2100, () => { localStorage.setItem(DN_SAVE, 0); dnClean(); enterVoid('down'); }); }
}

// ================= 触れるもの =================
function dnPick() {
  const L = dnL, w = downrooms; if (!dnOk()) return null; const fx = Math.cos(cam.a), fy = Math.sin(cam.a); let b = null, bs = .74; for (const s of w.sprites) { if (!s.dn) continue; const o = s.o, dx = s.x - cam.x, dy = s.y - cam.y, d = Math.hypot(dx, dy); if (d > (o.kind === 'note' || o.kind === 'lap' || o.kind === 'radio' ? .75 : .85)) continue; if (o.kind === 'gond' || o.kind === 'thing' || o.kind === 'bed' || o.kind === 'till' || o.kind === 'herb' && d > .6) continue; const c = d < .12 ? 1 : (dx * fx + dy * fy) / d, v = c - d * .1; if (c > .8 && v > bs) { bs = v; b = o; } } return b;
}
const dnLabel = o => { const L = dnL; switch (o.kind) {
  case 'thin': return o.blind ? '[E] ふさがれた窓をたたく' : '[E] 窓ガラスを割ってみる'; case 'sw': return o.live ? (o.on ? '[E] 明かりを消す' : '[E] もう一度、明かりを点ける') : o.z1 < 1.9 ? '[E] スイッチを押してみる' : ''; case 'mirror': return '[E] 鏡に手を触れる'; case 'exit3': return '[E] 「██████」の扉を通る'; case 'hdoor': return o.open ? '[E] 鍵の開いた扉を開ける' : '[E] 取っ手を回してみる';
  case 'note': return o.id === 'fx' && L.read ? '' : '[E] 紙を拾って読む'; case 'radio': return '[E] 無線機の録音を聞く'; case 'lap': return '[E] 画面をのぞく'; case 'clock': return '[E] 時計を見る'; case 'tv': return '[E] テレビのつまみを回す'; case 'herb': return '[E] ローズマリーの匂いをかぐ'; case 'frame': return '[E] 額の絵を見る'; } return ''; };
FLOOR_USE.push({ label: () => { const o = scene === 'downrooms' && dnPick(); return o ? dnLabel(o) : ''; }, use: () => { const o = dnPick(); if (o && dnLabel(o)) DN_DO[o.kind](o, dnL); } });
const dnClick = () => { if (dnL.sub !== 3) { noiseHit(.02, 'bandpass', 2600, 6, .3, .001); noiseHit(.03, 'lowpass', 500, 2, .2, .001); } };
const DN_PAGE = {
  radio: ['<h3>ファイル 1　無線の録音</h3><p class="k">閲覧できる人：GAMMA 以上</p><p>チャールズ：……聞こえるか。こちらはチャールズだ。基地オメガ、応答してくれ。</p><p>ケビン：聞こえる。いま、どこにいる。</p><p>チャールズ：分からない。Level ∞ から、虚空へ落ちた。……何日も落ちて、気が付いたら、ここにいた。壁は黄色い。だが、Level 0 じゃない。</p>', '<p>ケビン：周りに、何が見える。</p><p>チャールズ：形のおかしい出入口だ。かがまないと、くぐれない。向こうに、うす暗い部屋がある。……窓もある。だが、外は無い。また、部屋だ。</p><p>ケビン：落ち着け。おそらく、量子のゆらぎだ。きみの位置は……測れない。こちらの機械では、どこにもいないことになっている。</p><p>チャールズ：待て。壁に、何か書いて――　_╖╞↕╢└╞→○</p><p class="k">（ここから先は、雑音だけが続く）</p>'],
  f1: ['<h3>立ち入りについて</h3><p>この階層の名前と番号は、伏せられている。<br>閲覧できる人：GAMMA 以上</p><p>・いくつもの「亜階層」に分かれた、終わりのない迷路<br>・虚空を落ちている間に、ごくまれに起こる「量子のゆらぎ」でだけ、着くことがある<br>・生き物は、見つかっていない。ほかの人も、いない<br>・出口は、見つかっていない</p>', '<p>【亜階層 0】</p><p>窓を割ろうとした者は、全員その場で気を失い、別の場所で目を覚ました。……割らないこと。</p><p>下へ向かう階段が、どこかにある。見つけるまでに、ふつうは 3 日から 4 週間かかる。</p><p class="k">棄てられた廊下を、彷徨う……</p>'],
  f2: ['<h3>日誌 1　「閉じ込められた」</h3><p>3 日になる。まだ、出られない。</p><p>化け物は、いない。はじめは、それがうれしかった。……いまは、何でもいいから、出てきてほしい。</p><p>Level 11 の拠点に、妻と子どもがいる。「夕飯までに戻る」と言って、出てきた。</p><p>窓を割るのは、もうやめた。割るたびに、知らない部屋で目が覚める。</p>'],
  f3: ['<h3>日誌 2　「亜階層 2」</h3><p>ひどい花柄の壁紙だ。……子どものころ、いとこの家が、こんなふうだった。</p><p>匂いが、ひどい。ローズマリーが山ほど下げてあるのに、少しも隠せていない。</p><p>ここに長くいると、頭がやられる。きのう書いたはずの字が、読めない。</p><p>本物のスイッチが、いくつかある。消して、もう一度点けると……いや、自分で試してくれ。音もしないで、変わる。</p>'],
  f4: ['<h3>日誌 3</h3><p>方法を、思いついた。</p><p>あのハードディスクには、まだ見つかっていない亜階層の写真が入っていた。撮った人は、どうやって持ち出した？……つまり、あれは、外とつながっている。</p><p>線をつなぎかえれば、ほんの少しの間だけ、現実の世界への穴が開くはずだ。</p>', '<p>うまくいかなければ、とても大きな爆発が起きる。この店ごと、無くなるかもしれない。</p><p>それでも、妻と子に会いたい。</p><p>これを読んでいる人へ。店の出口は、黒く塗りつぶされた札の下にある。まだ間に合うなら、離れてくれ。</p><p>幸運を祈る。</p>'],
  fx: ['<h3>ファイル █</h3><p>これが、中心だ。</p><p>The Void は、もう十分に長く、待っていた。</p><p>おめでとう。すべての最期に、外れ落ちていく自分を、見ることができる。</p>', '<p>……そして、ここには、だれもいない。</p><p>エントロピーが、虚空が、待っている。</p><p>君は、苦しむだろうね。</p>'],
};
const dnRead = k => { rustle(); openReader(DN_PAGE[k]); };
const DN_DO = {
  thin(o, L) { if (o.blind) { noiseHit(.12, 'lowpass', 220, 1.4, .4, .003); return dnNote('こもった音がした。……窓の向こうは、すぐに壁だ。', 3.5); } dnFaint('こぶしがガラスに触れる、その直前。……すべての音が、消えた。', Math.random() < .15); },
  sw(o, L) {
    dnClick(); if (!o.live) return dnNote(pick(['カチ。……何も起きない。', '何度押しても、何も変わらない。', '電気は、来ていないようだ。']), 3); o.on = !o.on; const p = downrooms.lazy.find(p => p.o === o); if (p) p.ok = false; if (!o.on) { L.off = .01; if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .05); return; }
    L.off = 0; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, .02); const seed = downrooms.seed; dnLater(L, 160, () => dnEnter(3, 'switch', seed, { sick: L.sick * .6 }));
  },
  mirror(o, L) { if (L.sub !== 3) blip(1760, 1.6, 'sine', .03); dnGo(o.to, '指が、冷たい面を通り抜けた。……体ごと、引きこまれる。', '#c8d0d4', 1.4); }, exit3(o) { dnGo(4, '扉が開いた。……急に、自分の息の音が聞こえた。', '#1a0a06', 1.4); },
  hdoor(o, L) { if (o.open) { noiseHit(.6, 'bandpass', 300, 5, .14, .1); return dnGo(5, '扉の先に、部屋は無かった。', '#000', 1.4); } L.tries++; noiseHit(.04, 'bandpass', 1500, 5, .3, .002); dnLater(L, 130, () => noiseHit(.05, 'bandpass', 1200, 5, .25, .002)); dnNote(pick(['鍵がかかっている。', '取っ手は、少しも回らない。', '鍵がかかっている。……中から、音はしない。', '扉の番号は、読めない字で書いてある。鍵は、閉まったままだ。']), 2.8); },
  note(o, L) { dnRead(o.id); if (o.id === 'fx') { readerOnClose = () => { if (dnOn(L)) L.read = 1; }; } }, radio() { noiseHit(.5, 'bandpass', 1900, 2, .14, .01); dnRead('radio'); },
  lap() { dnNote('写真が、何百枚も入っている。……どれも、見たことのない廊下と、部屋だ。\n「亜階層」の後ろの番号が、どれも、消されている。', 6); }, clock() { dnNote('数字が、13 個ある。……針は、止まっている。', 4); }, tv() { dnClick(); dnNote('画面は、暗いままだ。……映った自分の顔だけが、少し遅れて動いた気がした。', 4.5); },
  herb(o, L) { L.sick = Math.max(0, L.sick - .18); dnNote('青く、すっとする匂いだ。……少しだけ、頭がはっきりした。', 4); }, frame(o, L) { dnNote(o.c % 4 < 2 ? 'どこかの丘の絵だ。……描いた人の名前は、削り取られている。' : '人の肖像画だ。……目の所だけ、塗りつぶされている。', 4); },
};

// ================= The Void からの入口：量子のゆらぎ =================
// vd.flux：ゆらぎが見える時刻（起きてからの秒）。まれにしか起きない。触れられるのは、数秒の間だけ
const DN_FLUX = .2, dnFluxRoll = () => Math.random() < DN_FLUX ? 30 + Math.random() * 24 : 0, dnFluxOn = () => scene === 'void' && vd && !vd.busy && vd.flux && vd.awake > vd.flux && vd.awake < vd.flux + 9;
function dnFluxTick() { if (dnFluxOn() && !vd.fluxed) { vd.fluxed = true; vd.fluxT = 0; blip(52, 5, 'sine', .2); noiseHit(2.4, 'bandpass', 2400, 1.4, .08, .8); toast('……闇が、ゆらいだ。', 4); } }
function dnFall() { const V = vd; V.busy = true; state = 'transition'; setPrompt(''); toast('指先が、何かの裏側に触れた。', 3); doGlitch(.8); staticBurst(.4, .14); fadeTo(1, 1.2, '#cfc6ff'); setTimeout(() => { if (scene === 'void' && vd === V) { cam.pitch = 0; enterDownrooms('void'); } }, 1900); }
// ゆらぎの見た目：目の前の闇に、色のずれた粒が、わき立つ（thevoid.js の renderVoid から）
function dnFluxDraw(t, p) { const k = Math.min(1, p, (9 - p) * .8), cx = W * .5, cy = H * .46, R = H * (.16 + .05 * Math.sin(t * 2.3)); for (let y = Math.max(0, cy - R * 1.6 | 0); y < Math.min(H, cy + R * 1.6); y++) for (let x = Math.max(0, cx - R * 1.6 | 0); x < Math.min(W, cx + R * 1.6); x++) { const u = (x - cx) / R, v = (y - cy) / R, r = Math.hypot(u, v) + Math.sin(Math.atan2(v, u) * 5 + t * 3) * .16 + Math.sin(Math.atan2(v, u) * 9 - t * 4) * .08; if (r > 1.3) continue; const h = l2HashI(x >> 1, (y >> 1) + (t * 11 | 0) * 97), a = Math.max(0, 1.3 - r) * k, e = h > .82 ? 1 : h * .22, q = Math.sin(r * 14 - t * 5) * .5 + .5; buf[y * W + x] = 0xff000000 | Math.min(255, 230 * a * e + 60 * a * q) << 16 | Math.min(255, 150 * a * e * h + 24 * a * q) << 8 | Math.min(255, 200 * a * e + 34 * a * (1 - q)); } }
FLOOR_USE.unshift({ label: () => dnFluxOn() ? '[E] ゆらぎに、手をのばす' : '', use: () => { if (dnFluxOn()) dnFall(); } });
