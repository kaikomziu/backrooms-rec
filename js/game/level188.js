// ---------- Level 188（The Courtyard of Windows・窓々の中庭） ----------
// L.z：いる所。'c' 中庭の地面 / 'g' 上の階の通路 / 'r' ゴンドラ / 'i' 建物の中。L.st：階（0〜5）
// ・窓は、ときどき様子が変わる（l188Wins）。開いた窓は通り抜けられる／薄明かりの窓には手を振る影が出る（近付くと吸い込まれる）／暗い窓は開かない
// ・建物の中に長くいると、遠くに黒い影が見え、しばらくして近付いてくる（l188Shade）。動かずにやり過ごす。毛布をかぶっていれば安全
// ・入口：Level 0 の壁の窓・The Hub の壁の窓（T_188IN）。出口：来た窓・別の景色の窓・紙吹雪の窓（Level Fun。登録されると現れる）
let level188 = null, l188 = null;
const l188On = L => scene === 'level188' && l188 === L, L188_FROM = { l0: 'Level 0', hub: 'The Hub' };
const l188Say = (id, s, sec = 5) => { const L = l188; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1.5; toast(s, sec); return true; };

function enterLevel188(how = '') {
  const from = L188_FROM[how] || 'Level 0', w = buildLevel188(levelSeed(), from); w.seed = lastSeed; level188 = w; world = w; scene = 'level188'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false;
  const L = l188 = { how, from, t: 0, z: 'c', st: 0, msg: {}, quiet: 0, busy: false, cover: 0, win: 1.5, silT: 16, amb: 1, odd: 12, got: {}, drink: 0, in: 0, sh: { m: 'wait', t: 62 + Math.random() * 30 }, step: 0 };
  setLevelName('LEVEL 188'); saveProgress('level188'); placePlayer(w.spawn); l188Wins(L, w, 0); l2Build(w, 40); if (humGain && actx) humGain.gain.setTargetAtTime(.012, actx.currentTime, .4);
  state = 'transition'; doGlitch(.4); fadeTo(0, 2, '#000'); setTimeout(() => { if (l188On(L) && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  setTimeout(() => { if (!l188On(L)) return; L.quiet = L.t + 7; toast(how === 'rewind' ? '……テープはここから続いている。窓に囲まれた、薄暗い中庭だ。' : how === 'l0' || how === 'hub' ? '窓を乗り越えると、ひんやりした空気に変わった。……見上げても、空が無い。どこまでも、窓だ。' : 'ひんやりとした、薄暗い中庭だ。……まわりの壁は、すべて窓。空のあるはずの所は、平らな天井でふさがれている。', 6); }, 1500);
}

// ================= 毎フレーム =================
function updateLevel188(dt) {
  const L = l188, w = level188; if (!L || !w) return; L.t += dt; w.court.t = L.t; w.court.on = L.z !== 'i'; l188Wins(L, w, dt); l188Zone(L, w); l2Build(w, LDM ? 1 : 2);
  if (w.court.on) { const g = w.court.g, p = w.gon || (w.gon = { r: 5.5, far: 40, dyn: () => { if (p.kx !== g.x || p.kz !== g.z || !p.qs) { p.qs = ctGondola(w); p.kx = g.x; p.kz = g.z; } return p.qs; }, q: [] }); p.x = g.x; p.y = C8.Y0 + .34; w.parts.push(p); }
  if (L.z === 'r') l188Ride(L, w, dt); else if (!L.cover) moveMul = 1;
  const h = L.low || (L.cover ? .2 : L.z === 'g' ? L.st * C8.SH + .5 : L.z === 'r' ? w.court.g.z + .56 : .5); if (L.z === 'r' || L.z === 'g') cam.h = h; else cam.h += (h - cam.h) * (1 - Math.exp(-dt * 7)); if (Math.abs(cam.h - h) > 1) cam.h = h;
  l188Shade(L, w, dt); if (state !== 'game') return; l188Pull(L, w, dt); if (!l188On(L) || L.busy) return; l188Sound(L, w, dt);
  if (L.z === 'c') { if (L.t > 11) l188Say('look', '明かりのついた窓、カーテンの閉まった窓。……見ているうちに、ひとつ、またひとつと、様子が変わっていく。', 5.5); if (cam.y > C8.Y1 - .6) l188Say('gal', '一方だけは窓が無く、各階の通路が積み重なっている。……青い扉から、建物の中へ入れそうだ。', 5); if (Math.hypot(cam.x - w.court.g.x, cam.y - C8.Y0) < 2.2) l188Say('gon', '壁ぎわに、人の乗れるゴンドラが吊られている。……上のほうの窓まで、届きそうだ。', 5); if (w.kindAt && L.t > 24 && Math.abs(cam.x - w.court.cx) > .6 && Math.abs(cam.y - w.court.cy) > .6) l188Say('moss', '芝生だと思っていたものは、苔だった。……見たことの無い、細かい形をしている。', 4.5); }
  if (L.z === 'i') { if (L.in > 5) l188Say('in', '青と白の、簡素な廊下だ。同じ間隔の灯りが、どこまでも続いている。', 4.5); if (L.in > 30) l188Say('in2', '木目の扉は、どれも開かない。……開いている部屋だけが、きちんと片付いている。', 5); }
  if (L.z === 'i') { const s = w.stains[L.st]; if (s && !L.msg.stain && L.sh.m !== 'come' && Math.hypot(s.x - cam.x, s.y - cam.y) < 2.4 && l188See(s)) { L.quiet = 0; l188Say('stain', BLOOD.off ? '床に、薄い刃が何枚も散らばっている。……カッターの刃に似ている。ここで、だれかがいなくなった。' : '床に、乾いた血のあとがある。……その中に、カッターの刃に似た薄い金属が、何枚も散らばっている。', 6); } }
  setPrompt(useLabel());
}
// 地図のどこにいるかで、いる所を決める（マルチプレイで相手の所へ移ったときも合う）
function l188Zone(L, w) { if (cam.y > C8.FY) { if (L.z !== 'i') L.z = 'i'; L.st = Math.max(0, Math.min(5, Math.floor((cam.y - C8.FY) / C8.FH))); } else if (L.z === 'i') { L.z = cam.h > 1 ? 'g' : 'c'; L.st = L.z === 'g' ? L.st : 0; } }
// 暗転して、別の場所へ
function l188Move(p, z, st, text, sec = .5) { const L = l188; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, sec, '#000'); setTimeout(() => { if (!l188On(L)) return; const a = p.a; placePlayer({ x: p.x, y: p.y, a }); L.z = z; L.st = st; level188.court.on = z !== 'i'; cam.h = z === 'g' ? st * C8.SH + .5 : .5; l2Build(level188, 40); fadeTo(0, .7); L.busy = false; state = 'game'; if (text) { L.quiet = L.t + 6; toast(text, 4.5); } }, sec * 1000 + 120); }

// ---------- 窓の移り変わり ----------
const L188_MODE = { open: q => [q.slack, 1], lit: () => [1, .85], dark: () => [1, 0] };
function l188Wins(L, w, dt) {
  const C = w.court, W8 = C.wins; if ((L.win -= dt) < 0) { L.win = .5 + Math.random() * 1.3; const q = pick(W8), at = l188At(); if (q.base !== 'back' && !(at && at.q === q) && !(C.sil && C.sil.i === q.i)) { const old = q.mode, r = Math.random(); q.mode = q.base !== 'in' ? (old === 'open' && r < .3 ? 'dark' : 'open') : r < .52 ? 'open' : r < .7 ? 'lit' : 'dark'; if (q.mode !== old) { q.fl = .9; if (L.z === 'c' || L.z === 'r') { const X = l188Pos(q); if (Math.hypot(X.x - cam.x, X.y - cam.y, X.z - cam.h) < 4.5) noiseHit(.5, 'bandpass', 1500, .8, .045, .14); } } } }
  for (const q of W8) { const [c, l] = L188_MODE[q.mode](q); if (q.cur !== c) q.cur += Math.sign(c - q.cur) * Math.min(Math.abs(c - q.cur), dt * .75); if (q.lt !== l) q.lt += Math.sign(l - q.lt) * Math.min(Math.abs(l - q.lt), dt * 1.1); if (q.fl > 0) q.fl -= dt; q.lv = q.lt * (q.fl > 0 && Math.sin(q.fl * 47 + q.i) < -.1 ? .25 : 1); }
}
const l188Pos = q => { const u = (q.c + .5) * C8S[q.s].p, z = q.st * C8.SH + .55; return q.s === 2 ? { x: C8.X0 + u, y: C8.Y0, z, nx: 0, ny: 1 } : { x: q.s ? C8.X1 : C8.X0, y: C8.Y0 + u, z, nx: q.s ? -1 : 1, ny: 0 }; };
// 正面の窓（手の届く所だけ）
function l188At(max = 1.15) {
  const L = l188; if (!L || L.z === 'i' || L.z === 'g' || !level188) return null; const c = Math.cos(cam.a), s = Math.sin(cam.a), hit = []; if (c > .01) hit.push([1, (C8.X1 - cam.x) / c]); if (c < -.01) hit.push([0, (C8.X0 - cam.x) / c]); if (s < -.01) hit.push([2, (C8.Y0 - cam.y) / s]); if (!hit.length) return null;
  const [sd, d] = hit.sort((a, b) => a[1] - b[1])[0]; if (d > max) return null; const S = C8S[sd], u = sd === 2 ? cam.x + c * d - C8.X0 : cam.y + s * d - C8.Y0; if (u < 0 || (sd !== 2 && u > 9)) return null; const n = Math.min(S.n - 1, u / S.p | 0); if (Math.abs(u - (n + .5) * S.p) > C8.WW / 2 + .07) return null;
  const st = Math.floor(cam.h / C8.SH), fz = cam.h - st * C8.SH; if (st > 5 || fz < C8.Z0 - .02 || fz > C8.Z1 + .04) return null; return { q: level188.court.wins[c8Id(sd, st, n)], d };
}
const l188Free = () => scene === 'level188' && l188 && !l188.busy && !l188.cover;
function l188WinLabel(q) { const t = level188.court.th[q.th]; if (q.mode === 'dark' || q.cur > .97 && q.lt < .4) return '[E] 窓を開けてみる'; if (q.mode === 'lit' || q.cur > .6) return '[E] 窓をたたく'; return q.base === 'back' ? '[E] 来た窓を戻る' : q.base === 'fun' ? '[E] 紙吹雪の窓をくぐる' : q.base === 'out' ? `[E] 窓をくぐる（${t.tx}）` : '[E] 窓から、部屋へ入る'; }
function l188WinUse(q) {
  const L = l188, w = level188, t = w.court.th[q.th]; if (q.mode === 'dark' || q.cur > .97 && q.lt < .4) { noiseHit(.07, 'bandpass', 700, 4, .14, .002); setTimeout(() => { if (l188On(L)) noiseHit(.07, 'bandpass', 640, 4, .1, .002); }, 170); return toast(pick(['鍵がかかっている。……びくともしない。', 'カーテンの向こうは、真っ暗だ。窓は開かない。']), 3.5); }
  if (q.mode === 'lit' || q.cur > .6) { for (const k of [0, 160]) setTimeout(() => { if (l188On(L)) noiseHit(.06, 'bandpass', 1150, 5, .16, .001); }, k); return toast(pick(['返事は無い。……カーテンの奥で、明かりだけが、かすかに揺れた。', '窓は、内側から押さえられているように重い。……明かりは、ついているのに。']), 4); }
  noiseHit(.5, 'bandpass', 900, 1.5, .09, .12); rustle();
  if (q.base === 'in') { const F = w.floors[q.st].rooms, r = F.length ? F[q.i % F.length] : { ...w.floors[q.st].gate }; return l188Move(r, 'i', q.st, q.th === 1 ? '廊下の窓から入った。……振り返ると、窓は、もう無い。' : '窓から、部屋へ入った。……振り返ると、窓のあった所は、ただの壁だ。'); }
  l188Out(t.to, q.base === 'back' ? '窓の向こうは、さっきまでいた場所だ。……窓枠に足をかけて、戻る。' : q.base === 'fun' ? '紙吹雪が、顔にかかる。……大勢の笑い声のほうへ、体が傾いた。' : `窓枠を越える。……向こうは、${t.tx}だ。`);
}
function l188Out(to, text) { const L = l188; if (L.busy || !l20Has(to)) return; L.busy = true; state = 'transition'; setPrompt(''); toast(text, 4); fadeTo(1, 1.6, '#000'); setTimeout(() => { if (!l188On(L)) return; animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.pitch = 0; l20Go(to, 'l188'); }, 2200); }

// ---------- 手を振る影 ----------
function l188Pull(L, w, dt) {
  const C = w.court, s = C.sil; if (L.z !== 'c' && L.z !== 'r') { C.sil = null; return; }
  if (!s) { if ((L.silT -= dt) > 0) return; const q = C.wins.filter(q => q.st === 0 && q.base === 'in').map(q => { const p = l188Pos(q); return [Math.hypot(p.x - cam.x, p.y - cam.y), q]; }).filter(([d]) => d > 2.6 && d < 7).map(([d, q]) => { const p = l188Pos(q), a = Math.atan2(p.y - cam.y, p.x - cam.x) - cam.a; return [Math.cos(a) > .5 ? d - 4 : d, q]; }).sort((a, b) => a[0] - b[0])[0]; if (!q || L.z === 'r') { L.silT = 5; return; } q[1].mode = 'lit'; C.sil = { i: q[1].i, k: 0, t: 0, p: l188Pos(q[1]) }; return; }
  s.t += dt; const q = C.wins[s.i], d = Math.hypot(s.p.x - cam.x, s.p.y - cam.y), dz = Math.abs(cam.h - s.p.z), leave = s.t > 26 && d > 2.2; s.k += ((leave || q.cur < .95 ? 0 : 1) - s.k) * (1 - Math.exp(-dt * 1.6)); if (leave && s.k < .03) { C.sil = null; q.mode = 'dark'; q.fl = .6; L.silT = 30 + Math.random() * 30; return; }
  const see = Math.cos(Math.atan2(s.p.y - cam.y, s.p.x - cam.x) - cam.a) > .75; if (see && s.k > .6 && d < 7) l188Say('sil', '薄明かりの窓に、人の影が映っている。……こちらに向かって、手を振っている。親しげに。', 5);
  if (s.k < .5 || dz > .4 || d > 1.75 || L.z === 'r') { L.pull = 0; return; }
  L.pull = (L.pull || 0) + dt; if (L.pull < .1) { noiseHit(1.6, 'bandpass', 300, 1.5, .2, .5); L.msg.pull = 0; L.quiet = 0; l188Say('pull', '体が、窓のほうへ引かれる。……離れないと、まずい。', 3); }
  const v = Math.min(1.05, .12 + (1.75 - d) * .4 + L.pull * .16)   /* 歩き（1.3）より必ず弱い＝離れれば助かる */, nx = (s.p.x - cam.x) / d, ny = (s.p.y - cam.y) / d, mv = v * dt; if (!blockedAt(cam.x + nx * mv, cam.y)) cam.x += nx * mv; if (!blockedAt(cam.x, cam.y + ny * mv)) cam.y += ny * mv; glitch = Math.max(glitch, .06); if (Math.random() < dt * 3) noiseHit(.6, 'lowpass', 260, 1, .16, .1);
  if (d < .5 && !(window.cheat && cheat.god)) l188End('カーテンが、ふわりと開いた。……誰もいない部屋が、こちらへ近づいてくる。<br>その後、この人の行方は分かっていない。', '#1a1408');
}
function l188End(text, col) {
  const L = l188; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); doGlitch(.7); noiseHit(1.2, 'lowpass', 180, 1, .5, .1); fadeTo(1, .8, col || '#000');
  setTimeout(() => { if (!l188On(L)) return; bloodLens.stop(); fxFilter = ''; moveMul = 1; unlockMouse(); showMsg(`<div>SIGNAL LOST</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => MP.active ? enterLevel188('rewind') : backToTitle()); }, 1300);
}

// ---------- ゴンドラ ----------
function l188Ride(L, w, dt) {
  const g = w.court.g, on = state === 'game' && !L.busy, f = on ? (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + (touchMove.y || 0) : 0, s = on ? (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + (touchMove.x || 0) : 0, k = 1 - Math.exp(-dt * 3), rt = Math.sin(cam.a) > .3 ? -1 : 1; moveMul = 0;
  g.vz += (f * .55 - g.vz) * k; g.vx += (s * rt * .6 - g.vx) * k; const z = Math.max(0, Math.min(5 * C8.SH, g.z + g.vz * dt)), x = Math.max(C8.X0 + .75, Math.min(C8.X1 - .75, g.x + g.vx * dt)); if (z === g.z) g.vz = 0; if (x === g.x) g.vx = 0; g.z = z; g.x = x; cam.x = x; cam.y = C8.Y0 + .37; L.st = Math.floor(z / C8.SH); cam.phase = 0;
  const v = Math.hypot(g.vx, g.vz); if (v > .06 && (L.mot = (L.mot || 0) - dt) < 0) { L.mot = .32; noiseHit(.42, 'lowpass', 210 + v * 120, 2, .1, .08); if (Math.random() < .12) noiseHit(.3, 'bandpass', 820, 9, .035, .05); } if (z > 3) l188Say('high', '中庭が、遠くなった。……上から見ても、地面のほかに、出口らしいものは見えない。', 5);
}
// ---------- 建物の中の黒い影 ----------
// wait：待っている → far：廊下の先に見える → gone：しばらく何も無い → come：近付いてくる（動くと終わり） → rest
const l188Cells = (a, n) => { const w = level188, dx = Math.round(Math.cos(a)), dy = Math.round(Math.sin(a)); let k = 0; while (k < n && !solid(cam.x + dx * (k + 1), cam.y + dy * (k + 1)) && !w.pit[Math.floor(cam.y + dy * (k + 1)) * w.MW + Math.floor(cam.x + dx * (k + 1))]) k++; return { k, dx, dy }; };
function l188Shade(L, w, dt) {
  const S = L.sh; w.wraiths.length = 0; if (L.z !== 'i') { if (S.m === 'far') { S.m = 'gone'; S.t = 75; } if (S.m !== 'come') return; }
  if (state === 'game') L.in += dt; const live = state === 'game' && !L.busy, g = S.g; if (live && S.m !== 'come' && S.m !== 'far') S.t -= dt;
  if (S.m === 'wait' && S.t < 0 && live) { const q = l188Cells(Math.round(cam.a / (Math.PI / 2)) * Math.PI / 2, 13); if (q.k < 6) { S.t = .8; return; } const d = Math.min(q.k, 11); S.g = { x: Math.floor(cam.x + q.dx * d) + .5, y: Math.floor(cam.y + q.dy * d) + .5, a: Math.atan2(-q.dy, -q.dx), g: 0, v: 0 }; S.m = 'far'; S.k = 0; S.t = 0; S.see = 0; return; }
  if (S.m === 'far') { S.t += dt; const d = Math.hypot(g.x - cam.x, g.y - cam.y), see = Math.cos(Math.atan2(g.y - cam.y, g.x - cam.x) - cam.a) > .8; if (see) S.see += dt; const out = S.see > 3.2 || S.t > 14 || d < 4.5; S.k += ((out ? 0 : .95) - S.k) * (1 - Math.exp(-dt * (out ? 5 : 1.4))); if (S.see > 1 && !S.said) { S.said = 1; L.quiet = L.t + 7; toast('廊下のずっと先に、黒い人影が立っている。……こちらを、見ている。', 4.5); noiseHit(2, 'lowpass', 110, 1, .3, .8); } if (out && S.k < .03) { S.m = 'gone'; S.t = 70 + Math.random() * 20; if (S.said) setTimeout(() => { if (l188On(L) && L.z === 'i') { L.quiet = L.t + 8; toast('いなくなった。……あれが来るとき、反応してはいけない気がする。毛布をかぶるか、じっと動かずに、やり過ごすこと。', 7); } }, 900); } }
  else if (S.m === 'gone' && S.t < 0 && live) { const b = cam.a + Math.PI, r = Math.max(1, Math.min(6, l188Cells(Math.round(b / (Math.PI / 2)) * Math.PI / 2, 6).k)); S.m = 'come'; S.t = 0; S.k = 0; S.g = { x: cam.x + Math.cos(b) * r, y: cam.y + Math.sin(b) * r, a: cam.a, g: 0, v: 1 }; S.b = b; S.r = r; S.base = null; S.foot = 0; L.quiet = L.t + 9; toast('ひた、ひた、と、濡れた足音が近づいてくる。……動くな。見るな。声を出すな。', 5); }
  else if (S.m === 'come') {
    const o = S.g; if (live) S.t += dt; const end = 31, T = S.t; if (live && (S.foot -= dt) < 0 && T < end) { S.foot = T < 8 ? .62 : 1.05; noiseHit(.09, 'lowpass', 420, 2, .1 + Math.min(.22, T * .03), .004); noiseHit(.12, 'bandpass', 1500, 1.5, .03 + Math.min(.05, T * .006), .01); }
    // 後ろから近付き、まわりをゆっくり一周する
    const q = Math.min(1, T / 9), an = S.b + Math.max(0, T - 8) * .29; let rr = S.r + (.85 - S.r) * q; while (rr > .36 && solid(cam.x + Math.cos(an) * (rr + .12), cam.y + Math.sin(an) * (rr + .12))) rr -= .04; S.rr = S.rr ? S.rr + (rr - S.rr) * (1 - Math.exp(-dt * 6)) : rr; if (T < .1) S.rr = rr; const X = cam.x + Math.cos(an) * S.rr, Y = cam.y + Math.sin(an) * S.rr; o.v = 1; o.g += dt * 4.2; o.x = X; o.y = Y; o.a = Math.atan2(cam.y - Y, cam.x - X); S.k += ((T > end ? 0 : .97) - S.k) * (1 - Math.exp(-dt * 2));
    if (T > 6.5 && T < end) { const p = [cam.x, cam.y, cam.a, L.cover]; if (!S.base) S.base = p; else if (live && (Math.hypot(p[0] - S.base[0], p[1] - S.base[1]) > .16 || p[3] < S.base[3] || (!L.cover && Math.abs(p[2] - S.base[2]) > .3))) return l188React(L, S); if (Math.random() < dt * .9) heartbeat(.2); }
    if (T > end && S.k < .04) { S.m = 'rest'; S.t = 260; L.quiet = 0; toast('……足音が、遠ざかっていった。もう、いない。', 5); }
  } else if (S.m === 'rest' && S.t < 0) Object.assign(S, { m: 'wait', t: 40, said: 0 });
  if (S.g && (S.m === 'far' || S.m === 'come') && S.k > .02) w.wraiths.push({ x: S.g.x, y: S.g.y, q: ctFigure(w, S.g), k: S.k, tint: [.35, .35, .42] });
}
// 反応してしまった：体の内側から、薄い刃が出てくる。設定の「血の色」が「なし」なら、暗転だけで終わる
const L188_END = '反応してしまった。……影が、ひどく嬉しそうに、うなずいた。<br>胸の奥で、冷たくて硬いものが動く。';
function l188React(L, S) {
  if (window.cheat && cheat.god) { S.t = 40; return; } if (L.busy) return; if (BLOOD.off) return l188End(L188_END, '#000');
  L.busy = true; state = 'transition'; setPrompt(''); doGlitch(.35); noiseHit(1.4, 'lowpass', 120, 1, .5, .05); toast('影が、ひどく嬉しそうに、うなずいた。……体の内側で、冷たくて硬いものが動く。', 4);
  bloodLens.start(() => l188On(L)); let t = 0, n = 0; const ph = cam.pitch, at = [1.5, 1.95, 2.3, 2.75, 3.1, 3.6, 4.2];
  animFn = dt => {
    if (!l188On(L)) return; t += dt; if (Math.random() < dt * 1.6) heartbeat(.3);
    while (n < at.length && t > at[n]) { n++; bloodLens.blades(n / 5); bloodLens.hit(22 + n * 6); noiseHit(.13, 'bandpass', 3400 + Math.random() * 900, 7, .14, .002); noiseHit(.22, 'lowpass', 480, 1.5, .34, .004); if (!settings.calm) glitch = Math.max(glitch, .2); }
    if (t > 2.6 && !settings.steady) { const k = Math.min(1, (t - 2.6) / 1.8); L.low = .5 - .32 * k * k; cam.pitch = ph + (-46 - ph) * k * k; }   // くずおれる（酔い対策では動かさない）
    if (t > 5) { animFn = null; L.busy = false; l188End('体の内側から、薄い刃が、皮膚を裂いて出てきた。……影は、それを嬉しそうに見ていた。', '#000'); }
  };
}

// ---------- 音 ----------
function l188Sound(L, w, dt) {
  if ((L.amb -= dt) < 0) { L.amb = 3.8 + Math.random() * 2; noiseHit(5, 'lowpass', L.z === 'i' ? 220 : 340, .6, L.z === 'i' ? .035 : .05, 2); }
  if (L.z === 'c' || L.z === 'r') { const d = Math.min(...w.pipes.map(p => Math.hypot(p.x - cam.x, p.y - cam.y))); if (d < 3.5 && (L.wat = (L.wat || 0) - dt) < 0) { L.wat = .8; noiseHit(1.3, 'bandpass', 1300 + Math.random() * 500, .8, .06 * (1 - d / 3.5), .4); } }
  if ((L.odd -= dt) > 0) return; L.odd = 14 + Math.random() * 22; if (L.z === 'i') { noiseHit(.14, 'lowpass', 190, 2, .1, .01); return; } for (let k = 0; k < 2; k++) setTimeout(() => { if (l188On(L)) noiseHit(.1, 'bandpass', 520 - k * 90, 6, .05, .004); }, k * 260); l188Say('shut', '……どこか上の階で、窓の閉まる音がした。', 4);
}
function l188Step() { const L = l188, w = level188; if (!L || !w) return; const hard = (f, v) => { noiseHit(.05, 'bandpass', f + Math.random() * 200, 1.6, v); noiseHit(.09, 'lowpass', 210, 1, .18); }; if (L.z === 'i') { const k = w.kindAt[Math.floor(cam.y) * w.MW + Math.floor(cam.x)]; return k === 1 ? noiseHit(.09, 'lowpass', 340, 1, .16, .012) : hard(k === 3 ? 1700 : 1150, .1); } if (L.z === 'g') return hard(1100, .1); const C = w.court, dx = Math.abs(cam.x - C.cx), dy = Math.abs(cam.y - C.cy); if (cam.y > C8.Y1 - .92 && cam.y < C8.Y1) { noiseHit(.1, 'lowpass', 260, 3, .3, .004); return; } if (Math.min(cam.x - C8.X0, C8.X1 - cam.x, cam.y - C8.Y0) < .5 || Math.hypot(dx, dy) < 1.15 || dx < .42 || dy < .42) return hard(1500, .12); noiseHit(.13, 'lowpass', 520, .8, .13, .02); }

// ================= 触れるもの =================
// 中庭：窓・ゴンドラ・通路の扉・配管・長椅子 ／ 建物の中：壁に付いた扉（w.acts）
const l188Face = () => { const c = facingCell(1.1); if (!c) return null; const dx = c.cx + .5 - cam.x, dy = c.cy + .5 - cam.y, f = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 1) : (dy > 0 ? 2 : 3); return level188.acts.get(c.i * 4 + f) || null; };
const l188Gate = () => { const L = l188; if (Math.sin(cam.a) < .5 || cam.y < C8.Y1 + .02) return null; const x = cam.x - C8.X0; return C8.DX.find(d => Math.abs(x - d) < .6) !== undefined ? { f: L.z === 'g' ? L.st : 0 } : null; };
const l188Near = (x, y, r) => { const dx = x - cam.x, dy = y - cam.y, d = Math.hypot(dx, dy); return d < r && (dx * Math.cos(cam.a) + dy * Math.sin(cam.a)) / d > .5; };
function l188Act() {
  if (!l188Free()) return null; const L = l188, w = level188;
  if (L.z === 'i') {
    const a = l188Face(); if (a) { if (a.k === 'wood') return ['[E] 木目の扉を開けてみる', () => { noiseHit(.08, 'bandpass', 620, 5, .16, .002); toast(pick(['開かない。……取っ手は、飾りのように動かない。', '鍵穴が無い。この扉は、初めから開かないようにできている。', '耳を当てる。……向こうから、何の音もしない。']), 3.5); }]; if (a.k === 'gate') return ['[E] 中庭の通路へ出る', () => l188Move({ x: C8.X0 + C8.DX[0], y: C8.Y1 + .55, a: -Math.PI / 2 }, a.f ? 'g' : 'c', a.f, a.f ? `${a.f + 1} 階の通路に出た。透明な柵の向こうに、中庭が見える。` : '中庭に戻ってきた。')]; if (a.k === 'lift') return ['[E] エレベーターに乗る', () => l188Lift(a.f)]; }
    const s = w.floors[L.st].stairs.find(s => Math.abs(cam.x - s.x) < 1.05 && Math.abs(cam.y - s.y) < .75 && Math.sin(cam.a) * (s.ys[0] - s.y + .5) > 0); if (s) { const up = (cam.x > s.x) === (s.up > s.x - .5), ok = s.has[up ? 0 : 1]; if (ok) return [up ? '[E] 階段を上る' : '[E] 階段を下りる', () => l188Stair(up ? 1 : -1)]; } return null;
  }
  const g = l188Gate(); if (g) return ['[E] 建物の中へ入る', () => { noiseHit(.3, 'bandpass', 480, 3, .12, .05); l188Move(w.floors[g.f].gate, 'i', g.f, L.msg.gate ? '' : '扉の奥は、青と白の廊下だった。……中庭の冷たい空気が、背中で途切れる。'); L.msg.gate = 1; }];
  if (L.z === 'g') return null; const G = w.court.g;
  if (L.z === 'c' && G.z < .06 && l188Near(G.x, C8.Y0 + .3, 1.5)) return ['[E] ゴンドラに乗る', () => { L.z = 'r'; G.vx = G.vz = 0; cam.a = -Math.PI / 2; cam.ta = cam.a; noiseHit(.12, 'bandpass', 420, 4, .18, .003); L.quiet = L.t + 7; toast('ゴンドラに乗った。前後で昇り降り、左右で横に動く。……窓の正面で止めれば、くぐれそうだ。', 6); }];
  const at = l188At(); if (at) return [l188WinLabel(at.q), () => l188WinUse(at.q)];
  if (L.z === 'r') return G.z < .06 ? ['[E] ゴンドラから降りる', () => { L.z = 'c'; moveMul = 1; cam.y = C8.Y0 + 1.05; cam.x = Math.max(C8.X0 + .4, Math.min(C8.X1 - .4, G.x)); noiseHit(.12, 'bandpass', 420, 4, .18, .003); }] : null;
  if (w.pipes.some(p => l188Near(p.x, p.y, 1.15))) return ['[E] 配管の蛇口を調べる', () => { noiseHit(1.4, 'bandpass', 1700, .8, .13, .1); toast('蛇口をひねると、水が出た。……かすかに、苔と金物の匂いがする。これは、飲まないほうがいい。', 5); }];
  const b = w.objs188.find(o => (o.kind === 'bench' || o.kind === 'tset') && l188Near(o.x + o.n[0] * .15, o.y + o.n[1] * .15, 1.15)); if (b) return b.kind === 'bench' ? ['[E] 長椅子で休む', () => { rustle(); toast(pick(['腰を下ろした。……数えきれない窓が、こちらを向いている。', '少し休んだ。水の流れる音だけが、壁を伝っていく。']), 4.5); }] : ['[E] 机を調べる', () => { rustle(); if (L.got.t) return toast('白い机だ。……椅子は、二つとも窓のほうを向いている。', 3.5); L.got.t = 1; addBattery(.4); toast('机の上に、電池と、書きかけの紙。「黄色い明かりの窓で、手を振られた。近付いた者は、」……その先は、書かれていない。', 7); }];
  return null;
}
FLOOR_USE.push({ label: () => { if (scene !== 'level188' || !l188 || l188.busy) return ''; if (l188.cover) return '[E] 毛布から出る'; const a = l188Act(); return a ? a[0] : ''; }, use: () => { if (scene !== 'level188' || !l188 || l188.busy) return; if (l188.cover) return l188Cover(false); const a = l188Act(); if (a) a[1](); } });
function l188Cover(on) { const L = l188; L.cover = on ? 1 : 0; moveMul = on ? 0 : 1; fxFilter = on ? 'brightness(.32) blur(.6px)' : ''; rustle(); noiseHit(.4, 'lowpass', 600, .7, .1, .08); if (on) toast(L.sh.m === 'come' ? '毛布をかぶって、息をひそめた。……足音がいなくなるまで、出てはいけない。' : '毛布をかぶった。……布の向こうで、灯りがぼんやりにじんでいる。', 5); }
function l188Stair(d) { const L = l188, f = L.st + d, F = level188.floors[f], s = F && pick(F.stairs); if (!s) return; for (let k = 0; k < 4; k++) setTimeout(() => { if (l188On(L)) l188Step(); }, k * 230); l188Move({ x: (d > 0 ? s.dn : s.up) + .5, y: s.y, a: s.a }, 'i', f, `${f + 1} 階に着いた。……さっきの階と、よく似ている。`, .8); }
async function l188Lift(f) {
  const L = l188; let k = -1; blip(1300, .05, 'sine', .04); talkOpen(); const o = [0, 1, 2, 3, 4, 5].filter(q => q !== f), tk = TALK.token; const i = await ask([...o.map(q => `${q + 1} 階`), 'やめる'], '', `いまは ${f + 1} 階だ。どの階へ行く？`); if (!l188On(L) || tk !== TALK.token) return; talkClose(); k = o[i]; if (k === undefined) return;
  noiseHit(2.2, 'lowpass', 140, 1, .22, .6); setTimeout(() => { if (l188On(L)) blip(988, .7, 'sine', .04); }, 1250); l188Move(pick(level188.floors[k].lifts), 'i', k, `${k + 1} 階に着いた。`, 1.1);
}
// 建物の中の家具。正面の扉を優先する
const L188_LAB = { coffee: 'コーヒーを淹れる', vend: '自動販売機を使う', bed: '毛布をかぶる', sofa: 'ソファで休む', desk: '机を調べる', sinks: '蛇口をひねる' };
const l188See = s => { for (let k = 1; k < 7; k++) if (solid(cam.x + (s.x - cam.x) * k / 8, cam.y + (s.y - cam.y) * k / 8)) return false; return true; };
SPRITE_LABEL.o188 = s => { const L = l188; if (!L || L.busy) return ''; if (L.cover) return '[E] 毛布から出る'; const a = l188Act(); if (a) return a[0]; if (L.z !== 'i' || !l188See(s)) return ''; return '[E] ' + (s.src.bl ? '毛布をかぶる' : L188_LAB[s.src.kind]); };
SPRITE_USE.o188 = s => {
  const L = l188; if (!L || L.busy) return; if (L.cover) return l188Cover(false); const a = l188Act(); if (a) return a[1](); if (L.z !== 'i' || !l188See(s)) return; const o = s.src, k = o.kind; if (k === 'bed' || o.bl) return l188Cover(true);
  if (k === 'coffee') { noiseHit(2, 'bandpass', 1100, .8, .09, .3); setTimeout(() => { if (l188On(L)) gulp(); }, 2100); return toast(L.drink++ ? '同じ味だ。……熱すぎず、ぬるくもない。' : '紙コップに、熱いコーヒーが落ちた。普通の、おいしいコーヒーだ。……誰が、豆を足しているのだろう。', 5); }
  if (k === 'vend') { noiseHit(.12, 'lowpass', 220, 2, .4, .003); if (L.got[o.id]) return toast('もう一本押したが、「準備中」の灯りがついた。', 3); L.got[o.id] = 1; l110s.bagW++; l110Save(); return toast(`お金を入れる所が無い。押すと、そのまま水が出てきた。……封は切れていない。飲めそうだ。${l36Bag()}`, 5); }
  if (k === 'sofa') { rustle(); return toast('ソファに沈む。……窓の無いラウンジは、昼も夜も同じ明るさだ。', 4); } if (k === 'sinks') { noiseHit(1.5, 'bandpass', 1900, .8, .12, .1); return toast('澄んだ水が出た。鏡の中の廊下に、誰もいないことを確かめる。', 4); }
  if (L.got[o.id]) return toast('もう調べた。', 2); L.got[o.id] = 1; rustle(); const h = l2Hash(o.id, level188.seedK, 9); if (h < .3) { l110s.bagF++; l110Save(); return toast(`引き出しに、個包装の菓子が入っていた。${l36Bag()}`, 4); } if (h < .5) { addBattery(.4); return toast('引き出しに、電池があった。ライトの残りが増えた。', 3.5); } toast(pick(['便せんが 1 枚。「影に会ったら、朝まで布団をかぶっていること。返事をしないこと。」', '宿の案内図だ。……中庭のところだけ、窓の数が、数え直した跡でいっぱいになっている。', '引き出しは空だ。底に、「188」と小さく彫ってある。', '鉛筆と、白い紙。……窓のたくさんある建物の絵が、途中まで描かれている。']), 5.5);
};

// ================= 入口：Level 0 と The Hub の壁に現れる窓 =================
function l188Put0(w, seed) { if (!l20Key('Level 188')) return; const st = w.station; l20PlaceDoor(w, T_188IN, l188Tex().in0, seed ^ 0x188b, 9, 60); w.win188 = w.station; w.station = st; }
function l188PutHub(w, seed) { if (!l20Key('Level 188')) return; const R = mulberry32((seed ^ 0x188c) >>> 0), { MW, map } = w, c = []; for (let d = 7; d < 30; d++) for (const s of [-1, 1]) { const x = w.x0 + d * s; for (const y of [HUB_N, HUB_S]) { const i = y * MW + x; if (map[i] === T_WALL && !w.cellTex.has(i) && [-1, 1].every(q => map[i + q] === T_WALL)) c.push(i); } } if (!c.length) return; const i = c[R() * c.length | 0]; map[i] = T_188IN; w.cellTex.set(i, l188Tex().inH); w.tex.doors = { ...w.tex.doors, [T_188IN]: l188Tex().inH }; w.win188 = { x: i % MW + .5, y: (i / MW | 0) + (i < MW ? 1.5 : -.5) }; }
CELL_USE[T_188IN] = { label: () => state === 'game' ? '[E] 壁の窓をくぐる' : '', use: () => {
  const from = scene === 'hub' ? 'hub' : 'l0', sc = scene; if (sc !== 'hub' && sc !== 'level0') return; state = 'transition'; setPrompt(''); noiseHit(.5, 'bandpass', 900, 1.5, .1, .12); toast('壁に、窓がある。……向こうに見えるのは、たくさんの窓に囲まれた、薄暗い庭だ。', 4); fadeTo(1, 1.7, '#000');
  setTimeout(() => { if (scene !== sc) return; if (sc === 'hub') hubLeave(); enterLevel188(from); }, 2300);
} };
