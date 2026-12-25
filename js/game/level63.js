// ---------- Level 63η（人工の煉獄） ----------
// ・廃棄物処理場と工場を合わせたような建物と、それを囲む、果てのないゴミの山。腐ったアーモンドウォーターの雨が降り続ける。外は危険度 3/5、中は 4/5
// ・外（w.zn 'out'）：山は、建物から遠いほどもろい。斜面にいるときしむ音 → ほこり → 崩落（pg63Slide）。流れの外へ走れば助かるが、遠くでは間に合わない
// ・上部のオフィス（'off'）：ひびの入った床に乗り続けると抜けて、処理層へ落ちる。天井も、ほこりの後に落ちてくる
// ・処理層（'pl'）：コンベアは止まらず、焼却炉へ流れる。黄色い灯の所だけ、柵が切れていて降りられる。低い所と炉のそばには有毒ガス
// ・廃材で出来た人型が、たまに 1 体だけ起き上がる。歩くより遅く、しばらくすると崩れる。コンベアには乗ってこない
// ・傷は 3 回まで（時間かアーモンドウォーターで癒える）。力つきるとテープが終わる
// ・出口：ゆがんだフェンス → 64η。コンベア 1 を逆走し続ける → 36η / 崩落に呑まれる → 63.1η / 焼却炉に落ちる → まれに 666η は、行き先を作って登録すると自動でつながる
// ・入口：Level 334η の祈り。62η・61η・21η は未作成
// ・名前の頭は pg63・PG63・J63（l63 は Level 263η が使っている）
let level63 = null, pg63 = null;
const PG63TO = { up: 'Level 36 η', fence: 'Level 64 η', heap: 'Level 63.1 η', fire: 'Level 666 η' }, PG63_RARE = .2, PG63_UP = 9;     // PG63_UP：上り口の、くり返しを何回進むと抜けるか
const PG63_AIR = { out: [[188, 187, 168], .017], off: [[70, 64, 54], .035], pl: [[84, 56, 40], .042] };
const pg63On = L => scene === 'level63' && pg63 === L, pg63Say = (id, s, sec = 5) => { const L = pg63; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1.5; toast(s, sec); return true; };
const pg63Later = (L, ms, f) => setTimeout(() => { if (pg63On(L)) f(); }, ms);
// 建物の壁からの遠さ（外だけ）
const pg63Far = (x, y) => { const X = x - J63.M, Y = y - J63.M; return Math.hypot(Math.max(0, Math.abs(X) - 16), Math.max(0, Y > 0 ? Y - 12 : -30 - Y)); };

function enterLevel63(how) {
  const w = buildLevel63(levelSeed()); w.seed = lastSeed; level63 = w; world = w; scene = 'level63'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false;
  const L = pg63 = { how, t: 0, msg: {}, quiet: 0, walk: 0, busy: false, vz: 0, air: 0, hits: 0, hitT: 0, gas: 0, gasN: 0, stag: 0, inst: 0, instN: 0, slide: null, shake: 0, chunkT: 12, chunk: null, b: null, bT: 45, up: 0, amb: 0, clank: 3, cough: 0, crk: 0, got: {} };
  w.blockFn = (x, y, r) => pg63Blocked(w, x, y, r, w.feet, cam.x, cam.y); setLevelName('LEVEL 63η'); saveProgress('level63'); pg63Put(L, w, w.spots.start); if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .5);
  state = 'transition'; doGlitch(.4); fadeTo(0, 2.4, '#000'); pg63Later(L, 1000, () => { if (state === 'transition' && !L.busy) state = 'game'; });
  const m = { l334: '祈った。……目を開けると、鉄と、ゴミの山の前にいた。', rewind: '……テープはここから続いている。錆びた柱と、ゴミの山だ。' };
  pg63Later(L, 1700, () => { if (L.busy) return; L.quiet = L.t + 7; toast(m[how] || '酸っぱい匂いの雨だ。……錆びた柱の向こうに、鉄くずの山が見える。', 5.5); });
}
function pg63Put(L, w, s) {
  placePlayer(s); w.feet = s.z; cam.h = s.z + w.eye; L.px = cam.x; L.py = cam.y; L.vz = 0; L.air = 0; L.inst = 0; L.slide = null; L.b = null; L.chunk = null; w.fx = w.fx.filter(f => f.keep); const z = w.zn = pg63ZoneAt(cam.x); w.fog = PG63_AIR[z][0]; w.fogK = PG63_AIR[z][1]; w.warp = 0; L.bT = Math.max(L.bT, z === 'off' ? 1e9 : 25); if (z !== 'off' && L.bT > 1e6) L.bT = 30;
}
// 場所の移動（扉）
function pg63Go(name, text) {
  const L = pg63, w = level63; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); noiseHit(.5, 'lowpass', 320, 1, .4, .02); noiseHit(.7, 'bandpass', 900, 3, .08, .15); fadeTo(1, .5, '#000');
  pg63Later(L, 620, () => { pg63Put(L, w, w.spots[name]); fadeTo(0, .9); L.busy = false; state = 'game'; if (text) pg63Say('z' + name, text, 5.5); });
}

// ================= 立てる所と、ぶつかる所 =================
function pg63Floor(w, x, y, feet) {
  const zn = pg63ZoneAt(x); if (zn === 'off') { const c = w.cells, i = Math.floor(x - J63.OX), j = Math.floor(y - J63.OY); return { z: i < 0 || j < 0 || i >= c.NX || j >= c.NY || c.kind[j * c.NX + i] !== 2 ? 0 : -9, cell: j * c.NX + i }; }
  let z = -9, best = null; for (const s of w.Z[zn].surf) { if (x < s.x0 || x > s.x1 || y < s.y0 || y > s.y1) continue; const v = s.ax ? s.z + (s.zb - s.z) * (x - s.x0) / (s.x1 - s.x0) : s.z; if (v <= feet + .27 && v > z) { z = v; best = s; } }
  if (zn === 'out') { const g = pg63Ground(w, x, y); if (g > z) return { z: g, soil: true }; } else if (z < -8) z = 0; return { z, s: best };
}
function pg63Blocked(w, x, y, r, feet, ox, oy, being) {
  if (x < 3 || y < 3 || y > J63.W - 3) return true; const q = r * .8, zn = pg63ZoneAt(ox); if (zn === 'out' && x > J63.W - 3) return true;
  for (const b of w.Z[zn].solid) { if (x < b.x0 - q || x > b.x1 + q || y < b.y0 - q || y > b.y1 + q || b.z1 < feet + .16 || b.z0 > feet + .62) continue; if (ox > b.x0 - q && ox < b.x1 + q && oy > b.y0 - q && oy < b.y1 + q) { const m = (b.x0 + b.x1) / 2, n = (b.y0 + b.y1) / 2, u = Math.min(x - b.x0, b.x1 - x), v = Math.min(y - b.y0, b.y1 - y), U = Math.min(ox - b.x0, b.x1 - ox), V = Math.min(oy - b.y0, b.y1 - oy); if (Math.min(u, v) < Math.min(U, V) || (x - m) ** 2 + (y - n) ** 2 > (ox - m) ** 2 + (oy - n) ** 2) continue; } return true; }
  if (zn === 'out') { const d = Math.hypot(x - ox, y - oy) || 1, g0 = pg63Ground(w, x, y); if (g0 > feet - .3 && pg63Ground(w, x + (x - ox) / d * .35, y + (y - oy) / d * .35) - g0 > .42) return true; }
  if (being) { const f = pg63Floor(w, x, y, feet); return !!(f.s && (f.s.belt || f.s.ax)) || Math.abs(f.z - feet) > .5; } return false;
}
function pg63Step() {
  const w = level63, L = pg63, f = L.on || {}; if (L.air > .15) return;
  if (w.zn === 'out' && f.soil) { const k = pg63Grid(w.G, w.G.K, cam.x, cam.y) > 128; if (k) { noiseHit(.12, 'bandpass', 1500 + Math.random() * 1700, 2, .16); noiseHit(.09, 'highpass', 3400, 2, .06); noiseHit(.1, 'lowpass', 260, 1, .2); } else { noiseHit(.13, 'bandpass', 620 + Math.random() * 260, 1, .13); noiseHit(.12, 'lowpass', 200, 1, .22); } }
  else if (w.zn === 'off') { noiseHit(.08, 'bandpass', 800 + Math.random() * 300, 1.2, .16); noiseHit(.1, 'lowpass', 190, 1, .22); } else if (f.s && f.s.belt) { noiseHit(.09, 'lowpass', 340, 1, .24); } else { noiseHit(.1, 'bandpass', 1700 + Math.random() * 500, 5, .14); noiseHit(.12, 'lowpass', 240, 2, .24); }
}

// ================= 毎フレーム =================
function updateLevel63(dt) {
  const L = pg63, w = level63; if (!L || !w) return; L.t += dt; w.t = MP.active ? Date.now() / 1000 % 4000 : L.t; pg63Fx(dt, w); if (state !== 'game') return;
  const moved = Math.hypot(cam.x - L.px, cam.y - L.py); L.walk += moved; L.vx = cam.x - L.px; L.vy = cam.y - L.py; L.px = cam.x; L.py = cam.y; L.moved = moved > dt * .2; L.stag = Math.max(0, L.stag - dt); if (L.hits && (L.hitT -= dt) < 0) { L.hits--; L.hitT = 90; }
  // ---- 高さ：段は上り下りでき、足もとが無ければ落ちる ----
  const f = L.on = pg63Floor(w, cam.x, cam.y, w.feet); if (noclip) { w.feet += (Math.max(f.z, 0) - w.feet) * Math.min(1, dt * 8); L.vz = 0; } else if (w.feet > f.z + .32 || (L.air > 0 && w.feet > f.z)) {
    if (!L.air) L.fall0 = w.feet; L.air += dt; L.vz -= 3.3 * dt; w.feet += L.vz * dt; if (w.zn === 'off' && w.feet < -.25) return pg63Drop(L); if (w.feet <= f.z) { w.feet = f.z; const h = L.fall0 - f.z; L.air = 0; L.vz = 0; noiseHit(.18, 'lowpass', 170, 1, Math.min(.5, .2 + h * .2)); if (h > 1.9 && L.how2 !== 'drop') pg63Hit(L, '高い所から落ちた。……足を、ひねったようだ。'); L.how2 = ''; }
  } else { L.air = 0; L.vz = 0; w.feet += (f.z - w.feet) * (1 - Math.exp(-dt * 13)); }
  if (!pg63On(L) || L.busy) return; moveMul = L.stag > 0 ? .5 : L.hits ? .92 : 1; let filt = '';
  if (w.zn === 'out') pg63Outside(dt, L, w, f); else if (w.zn === 'off') pg63Office2(dt, L, w, f); else filt = pg63Works(dt, L, w, f); if (!pg63On(L) || L.busy) return;
  pg63Being(dt, L, w); if (!pg63On(L) || L.busy) return; pg63Sound(dt, L, w);
  L.shake = Math.max(0, L.shake - dt * .8); const sh = L.shake * swayK() * (settings.calm ? .35 : 1); cam.h = w.feet + w.eye + Math.sin(L.t * 41) * .014 * sh; cam.a += Math.sin(L.t * 33) * .006 * sh; fxFilter = filt || (L.hits > 1 ? 'saturate(.75) brightness(.93)' : ''); setPrompt(useLabel());
}
function pg63Fx(dt, w) { for (const f of w.fx) { f.t += dt; f.z += (f.vz || 0) * dt; f.x += (f.vx || 0) * dt; f.y += (f.vy || 0) * dt; if (f.gr) { f.vz -= 3.3 * dt; if (f.z < f.fl) { f.z = f.fl; f.vz = f.vx = f.vy = 0; f.gr = 0; } } if (f.col) f.r += dt * .35; } w.fx = w.fx.filter(f => f.t < f.T); }
const pg63Dust = (w, x, y, z, r = .3, a = .5, col = [150, 136, 112], v = .1) => w.fx.push({ x, y, z, r, a, col, t: 0, T: 1.4 + Math.random(), vz: v, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3 });
const pg63Bit = (w, x, y, z, fl, T = 5, i = Math.random() * J63_BITS.length | 0, vz = 0) => w.fx.push({ q: w.shapes[i][Math.random() * 4 | 0], inst: true, d: 0, r: .7, far: 30, x, y, z, fl: fl + .1, gr: 1, vz, vx: (Math.random() - .5) * .5, vy: (Math.random() - .5) * .5, t: 0, T });
const pg63Creak = (k = 1) => { for (let i = 0; i < 3; i++) pg63Later(pg63, i * 170 + Math.random() * 90, () => { noiseHit(.26, 'bandpass', 330 + Math.random() * 420, 9, .34 * k, .05); noiseHit(.1, 'highpass', 2600, 2, .05 * k); }); };

// ================= 外：ゴミの山と崩落 =================
function pg63Outside(dt, L, w, f) {
  const { M } = J63, X = cam.x - M, Y = cam.y - M, d = pg63Far(cam.x, cam.y), e = .35, gx = (pg63Ground(w, cam.x + e, cam.y) - pg63Ground(w, cam.x - e, cam.y)) / (2 * e), gy = (pg63Ground(w, cam.x, cam.y + e) - pg63Ground(w, cam.x, cam.y - e)) / (2 * e), sl = f.soil ? Math.hypot(gx, gy) : 0;
  w.warp = Math.max(0, Math.min(1, (d - 26) / 60)); w.fogK = .017 + Math.max(0, d - 20) * .00012; if (sl > .3) moveMul *= .82;
  // 山のもろさ：建物の近く（12 マスまで）と、出口の金網のそばは崩れない。いちばん外では、谷にいても流れてくる
  const risk = Math.max(0, Math.min(1, (d - 12) / 66)), edge = d > 84, calm = w.fences.some(q => q.bad && Math.hypot(q.x - cam.x, q.y - cam.y) < 5); if (!L.slide) {
    if (!calm && ((risk > 0 && sl > .26) || edge)) L.inst += dt * (.05 + risk * .24) * (L.moved ? keys.ShiftLeft || keys.ShiftRight || touchMove.run ? 1.35 : 1 : .7); else L.inst = Math.max(0, L.inst - dt * .3);
    const n = L.inst > .62 ? 2 : L.inst > .24 ? 1 : 0; if (n > L.instN) { pg63Creak(n === 2 ? 1.1 : .7); L.shake = Math.max(L.shake, n * .35); for (let k = 0; k < n * 4; k++) { const a = Math.random() * 6.28, r = .6 + Math.random() * 1.6; pg63Dust(w, cam.x + Math.cos(a) * r, cam.y + Math.sin(a) * r, w.feet + .1, .22, .4 * n); } if (n === 2) { L.quiet = L.t + 2.5; toast(edge ? '四方の山が、いっせいに鳴っている。……戻ったほうがいい。' : '足もとが動いた。……斜面から降りないと、崩れる。', 3); } else pg63Say('cr1', '足の下で、鉄くずがきしんだ。……この山は、もろい。', 3.5); } L.instN = n;
    if (L.inst >= 1) pg63SlideOn(L, w, gx, gy, sl, risk, edge);
  } else pg63Slide(dt, L, w);
  if (!pg63On(L) || L.busy) return;
  if (L.walk > 9) pg63Say('yard', '廃棄物の処理場と、工場を合わせたような建物だ。……人の気配は無いのに、機械の音がする。', 5.5); if (d > 10) pg63Say('fence', '同じ形の鉄のフェンスが、同じ間隔で立っている。……何かを、囲っているわけではない。', 5);
  if (d > 12 && w.fences.some(q => q.bad && Math.hypot(q.x - cam.x, q.y - cam.y) < 8)) pg63Say('bad', '……1 枚だけ、金網が波打っている。向こう側の景色が、ここと合っていない。', 5);
  if (d > 24) pg63Say('sky', '空に、ゴミの大陸が浮いている。……濁った水が、柱になって立ちのぼっている。', 5.5); if (d > 40) pg63Say('warp', '景色が、波打って見える。建物から離れるほど、ひどくなる。……山も、もろい。', 5); if (d > 66) pg63Say('back', 'これより先の山は、触れただけで崩れそうだ。……建物が見えるうちに、引き返したい。', 5);
  if (X > -9.4 && X < 9.8 && w.feet > 2 && !f.soil) pg63Say('deck', '歩廊の下に、鉄くずの山が見える。……雨で、床が滑りそうだ。', 4.5); void Y;
}
function pg63SlideOn(L, w, gx, gy, sl, risk, edge) { const l = Math.hypot(gx, gy) || 1; L.slide = { x: cam.x, y: cam.y, t: 0, T: 3.5, r: edge ? 9 : 2 + risk * 3.6, dx: sl > .1 ? -gx / l : 0, dy: sl > .1 ? -gy / l : 0, risk, n: 0 }; L.shake = 1.5; noiseHit(3.8, 'lowpass', 190, .7, .7, .25); noiseHit(3.4, 'bandpass', 1400, .8, .22, .3); L.quiet = L.t + 3; toast('崩れる。……流れの外へ、走れ。', 2.5); }
function pg63Slide(dt, L, w) {
  const s = L.slide; s.t += dt; L.shake = 1.3; moveMul *= .62; const px = cam.x + s.dx * dt * .5, py = cam.y + s.dy * dt * .5; if (!blockedAt(px, py)) { cam.x = L.px = px; cam.y = L.py = py; }
  if ((s.n -= dt) < 0) { s.n = LDM ? .13 : .07; const a = Math.random() * 6.28, r = Math.random() * s.r, x = s.x + Math.cos(a) * r, y = s.y + Math.sin(a) * r, z = pg63Ground(w, x, y); pg63Dust(w, x, y, z + .15, .5, .62); if (w.fx.length < 70) { pg63Bit(w, x - s.dx * .8, y - s.dy * .8, z + .5, z, 4); const b = w.fx[w.fx.length - 1]; b.vx = s.dx * 1.6; b.vy = s.dy * 1.6; } if (Math.random() < .4) noiseHit(.12, 'bandpass', 900 + Math.random() * 2400, 5, .2, .003); }
  if (Math.hypot(cam.x - s.x, cam.y - s.y) > s.r) { L.slide = null; L.inst = 0; L.instN = 0; L.quiet = L.t + 4; toast('抜けた。……さっきまで立っていた斜面が、丸ごと流れていった。', 4); return; }
  if (s.t < s.T) return; L.slide = null; L.inst = 0; L.instN = 0; if (cheat.god) return;
  if (s.risk < .3) { state = 'transition'; L.busy = true; fadeTo(1, .35); pg63Later(L, 1500, () => { L.busy = false; state = 'game'; fadeTo(0, 1.4); pg63Hit(L, '埋まりかけたが、山は浅かった。鉄くずをかき分けて、這い出した。'); }); return; }
  pg63Swallow(L, w);
}
function pg63Swallow(L, w) {
  const to = l20Has(PG63TO.heap); L.busy = true; state = 'transition'; setPrompt(''); toast('山が、頭の上から覆いかぶさってきた。', 3.5); noiseHit(2.6, 'lowpass', 150, .7, .8, .1); fadeTo(1, 1.8, '#0a0806'); const h0 = cam.h; let t = 0; animFn = dt => { if (!pg63On(L)) { animFn = null; return; } t += dt; cam.h = h0 - Math.min(.5, t * .32); };
  pg63Later(L, 2700, () => to ? pg63Leave(PG63TO.heap) : pg63Lost('テープの最後には、崩れてくる鉄くずと、暗闇だけが映っている。<br>……暗闇の中で、雨の音だけが、しばらく続いていた。'));
}

// ================= 上部のオフィス：抜ける床と、落ちてくる天井 =================
function pg63Office2(dt, L, w, f) {
  const c = w.cells, k = f.cell, { OX, OY } = J63; if (c.kind[k] === 1 && !L.air) {
    const a = c.t[k]; c.t[k] += dt; const b = c.t[k], x = OX + k % c.NX + .5, y = OY + (k / c.NX | 0) + .5; if (a === 0) { pg63Creak(.8); L.shake = .3; pg63Dust(w, x, y, .05, .2, .3); if (!L.msg.crk) { L.msg.crk = 1; L.quiet = L.t + 4; toast('ひびの入った床が、沈んだ。……長くは、もたない。', 3); } } if (a < .7 && b >= .7) { pg63Creak(1.2); L.shake = .8; for (let i = 0; i < 4; i++) pg63Dust(w, x + Math.random() - .5, y + Math.random() - .5, .05, .25, .5); }
    if (b > 1.35) { w.breakCell(k); noiseHit(.7, 'lowpass', 220, .8, .7, .01); noiseHit(.5, 'bandpass', 1300, 1, .25); for (let i = 0; i < 6; i++) pg63Dust(w, x + Math.random() - .5, y + Math.random() - .5, .1, .4, .6); }
  }
  pg63Say('off', '机と椅子が、並んだまま残っている。……床も天井も、いつ崩れてもおかしくない。', 5);
  // 天井：ほこりが落ちてきてから、約 2 秒後に落ちる
  const q = L.chunk; if (q) { q.t += dt; if (!q.fell && (q.n -= dt) < 0) { q.n = .13; pg63Dust(w, q.x + (Math.random() - .5) * .3, q.y + (Math.random() - .5) * .3, .92, .1 + q.t * .05, .5, [170, 160, 140], -.55); } if (!q.fell && q.t > 2) { q.fell = 1; q.t = 0; pg63Bit(w, q.x, q.y, .86, .02, 40, 5); w.fx[w.fx.length - 1].vx = w.fx[w.fx.length - 1].vy = 0; noiseHit(.3, 'bandpass', 700, 2, .3); } if (q.fell && q.t > .62) { L.chunk = null; L.chunkT = 13 + Math.random() * 12; noiseHit(.4, 'lowpass', 160, 1, .7); L.shake = .7; for (let i = 0; i < 5; i++) pg63Dust(w, q.x + (Math.random() - .5) * .6, q.y + (Math.random() - .5) * .6, .1, .35, .6); if (Math.hypot(cam.x - q.x, cam.y - q.y) < .4) pg63Hit(L, '天井の塊が、肩に当たった。……ほこりが落ちてきたら、離れたほうがいい。'); } }
  else if ((L.chunkT -= dt) < 0) { const v = .7 + Math.random() * .9, x = cam.x + Math.cos(cam.a) * v, y = cam.y + Math.sin(cam.a) * v; L.chunkT = 3; if (!pg63Blocked(w, x, y, .22, 0, cam.x, cam.y) && pg63Floor(w, x, y, 0).z === 0) { L.chunk = { x, y, t: 0, n: 0 }; pg63Creak(.7); } }
}
function pg63Drop(L) {
  const w = level63; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); noiseHit(1, 'lowpass', 240, .8, .7, .02); fadeTo(1, .3, '#000'); const h0 = cam.h; let t = 0; animFn = dt => { t += dt; cam.h = h0 - t * t * 2; };
  pg63Later(L, 700, () => { animFn = null; pg63Put(L, w, { x: J63.PX + 8.4, y: J63.PY + 7, a: 0, z: 1.7 }); L.how2 = 'drop'; fadeTo(0, .5); L.busy = false; state = 'game'; pg63Hit(L, '床ごと、下の階へ落ちた。……動く帯の上だ。奥で、炎が鳴っている。'); });
}

// ================= 処理層：コンベア・ガス・焼却炉 =================
function pg63Works(dt, L, w, f) {
  const { PX, PY } = J63, X = cam.x - PX, Y = cam.y - PY, belt = f.s && f.s.belt && w.feet < .5 ? f.s.belt : 0; w.fogK = X < -2 ? .042 + Math.min(1, (-2 - X) / 4) * .24 : .042;
  if (belt && !noclip) {
    const nx = cam.x + belt * dt; if (!blockedAt(nx, cam.y)) { cam.x = nx; L.px += belt * dt; } pg63Say('belt', '帯が、休まず流れている。……逆らって走っても、少しずつしか戻れない。\n黄色い灯の下だけ、柵が切れている。', 5.5);
    for (const p of w.load) { if (p.k !== (belt === w.belts[0].v ? 0 : 1) || L.stag > .1) continue; const lx = PX + p.bx + (p.o + w.t * p.v) % p.span, dx = cam.x - lx, dy = cam.y - p.y; if (Math.abs(dx) < .42 && Math.abs(dy) < .36) { L.stag = p.big ? .9 : .5; L.shake = Math.max(L.shake, p.big ? .7 : .35); const sy = cam.y + (dy < 0 ? -.12 : .12); if (!blockedAt(cam.x, sy)) cam.y = L.py = sy; noiseHit(.12, 'bandpass', 1500 + Math.random() * 900, 4, .26, .003); noiseHit(.12, 'lowpass', 220, 1, .3); pg63Say('hit', '流れてくる鉄くずに、足を取られた。', 2.5); break; } }
    if (X > 30) pg63Say('hot', '熱い。……この先は、焼却炉だ。降り口は、もう残り少ない。', 4); if (X > 37.8) pg63Say('last', '最後の降り口を過ぎた。……流れに逆らって、走れ。', 4); if (X > J63P.FIRE + .15 && !cheat.god) return pg63Burn(L), '';
  }
  // 流れ出す口の奥：同じ所がくり返す。進んだ数だけ、遠くまで来たことになる
  if (X < -10) { cam.x += 6; L.px += 6; for (const p of w.load) if (p.k === 0) p.o = ((p.o + 6) % p.span + p.span) % p.span; L.up++; if (L.up === 2) toast('奥から、鉄くずが流れてくる。……まだ、先がある。', 4); if (L.up === 5) toast('もう、1 キロは逆らってきた。……後ろの炎の音が、聞こえなくなった。', 4.5); if (L.up >= PG63_UP) { pg63Out(PG63TO.up, '何キロ進んだだろう。……帯の音が止んだ。暗がりの先に、明かりが見える。', 1.8); return ''; } } else if (X > 1) L.up = 0;
  // ガス：沈殿槽の底と、炉のそば
  const b = w.basin, low = w.feet < -.2 && cam.x > b.x0 && cam.x < b.x1, near = X > 39.8; L.gas = Math.max(0, Math.min(1.01, L.gas + dt * (low ? 1 / 17 : near ? 1 / 22 : -1 / 11))); w.warp = Math.max(0, Math.min(1, (X - 26) / 16)) * .7;
  const n = L.gas > .72 ? 3 : L.gas > .45 ? 2 : L.gas > .16 ? 1 : 0; if (n > L.gasN) { L.quiet = L.t + 4; toast(['', '喉が、焼けるように痛い。……ここの空気は、吸わないほうがいい。', '咳が止まらない。目の前が、かすんできた。……離れないと。', '足に、力が入らない。……今すぐ、離れろ。'][n], 3.5); } L.gasN = n;
  if (n && (L.cough -= dt) < 0) { L.cough = 3.4 - n * .7; noiseHit(.16, 'bandpass', 520, 1.4, .3, .01); pg63Later(L, 230, () => noiseHit(.13, 'bandpass', 470, 1.4, .24, .01)); L.shake = Math.max(L.shake, .25); } if (L.gas > .45) moveMul *= .84; if (L.gas >= 1 && !cheat.god) { pg63Faint(L); return ''; }
  pg63Say('pl', '床のほとんどが、動く帯だ。金属のかけらが、奥の炉へ流れていく。……熱気で、息が詰まる。', 5.5); if (Math.abs(X - 15) < 3 && Y > 9) pg63Say('shr', '破砕機は、歯が欠けたまま止まっている。……動いているのは、帯と、焼却炉だけだ。', 5); if (X > 24 && Y < 5.2) pg63Say('bas', '一段低い所に、緑色の液がたまっている。……ガスは、低い所に残る。', 4.5);
  return L.gas > .16 ? `blur(${(L.gas * 1.5 * RK).toFixed(2)}px) saturate(${(1 - L.gas * .5).toFixed(2)}) brightness(${(1 - L.gas * .3).toFixed(2)})` : '';
}
function pg63Burn(L) {
  const to = l20Has(PG63TO.fire) && Math.random() < PG63_RARE; L.busy = true; state = 'transition'; setPrompt(''); toast(to ? '炎に呑まれた。……熱く、ない。炎の向こうに、赤い空が見える。' : '炎が、視界いっぱいに広がった。', 3.5); noiseHit(2.8, 'lowpass', 320, .6, .8, .2); noiseHit(2.4, 'bandpass', 1500, .6, .3, .3); fadeTo(1, 1.2, '#ff9a3c');
  pg63Later(L, 1500, () => fadeTo(1, 1.2, '#1a0802')); pg63Later(L, 2900, () => to ? pg63Leave(PG63TO.fire) : pg63Lost('テープの最後の数秒は、白く焼けて、何も映っていない。<br>……音だけが残っている。帯は、まだ動いている。'));
}
function pg63Faint(L) { L.busy = true; state = 'transition'; setPrompt(''); toast('膝が、床についた。……天井の灯が、遠くなっていく。', 3.5); fadeTo(1, 2.4, '#000'); const h0 = cam.h; let t = 0; animFn = dt => { t += dt; cam.h = h0 - Math.min(.4, t * .24); }; pg63Later(L, 3200, () => pg63Lost('床に落ちたカメラが、横倒しのまま、流れていく鉄くずを映し続けている。<br>……咳の音は、途中で聞こえなくなった。')); }
// 傷。3 回目で力つきる
function pg63Hit(L, text) {
  if (cheat.god) return; L.hits++; L.hitT = 90; L.stag = Math.max(L.stag, .8); L.shake = 1; doGlitch(.5); staticBurst(.2, .2); noiseHit(.25, 'lowpass', 150, 1, .5, .004); L.quiet = L.t + 5; if (L.hits < 3) return toast(text + (L.hits === 2 ? '\n体が重い。……次は、耐えられそうにない。' : ''), 5);
  L.busy = true; state = 'transition'; setPrompt(''); toast('立ち上がれない。……雨と機械の音だけが、聞こえる。', 3.5); fadeTo(1, 2.6, '#000'); pg63Later(L, 3300, () => pg63Lost('テープの最後には、錆びた床と、動き続ける機械の音だけが残っている。<br>……拾い上げられたカメラの横で、鉄くずが、人の形に組み上がっていた。'));
}
function pg63Lost(jp) { animFn = null; fxFilter = ''; moveMul = 1; unlockMouse(); showMsg(`<div>SIGNAL LOST</div><div class="jp">${jp}</div><div class="k">PRESS ENTER</div>`, () => MP.active ? enterLevel63('rewind') : backToTitle()); }

// ================= 廃材で出来た人型 =================
// u：組み上がりぐあい（0 ばらばら 〜 1）/ s：歩み / r：腕の振り上げ
function pg63Body(w, b) {
  const u = b.u, s = Math.sin(b.ph) * .13 * b.go, at = (x, y, z, k) => { const a = k * 2.4, e = 1 - u; return [x * u + Math.cos(a) * .34 * e, y * u + Math.sin(a) * .34 * e, z * u + .07 * e]; }, zn = w.zn, lit = zn === 'out' ? pg63SunLit : (p, n) => .5 + .22 * n[2] + .4 * Math.max(0, n[0] * Math.cos(b.a) - n[1] * Math.sin(b.a));
  return pg63Shape(w, (B, T) => {
    const bob = Math.abs(Math.cos(b.ph)) * .02 * b.go; for (const e of [-1, 1]) { const f = e * s, hip = at(0, e * .09, .32 + bob, 1 + e), ft = at(f, e * .11, .07 + Math.max(0, e * Math.cos(b.ph)) * .05 * b.go, 2 + e); B.tube([hip, at(f * .5 + .03, e * .1, .19, 3 + e), ft], .062, T.steel, undefined, 7); B.box([ft[0] - .07, ft[1] - .06, ft[2] - .07], [ft[0] + .12, ft[1] + .06, ft[2] + .01], T.iron); }
    // 胴：つぶれた鉄の塊を寄せ集めた形。左右はそろっていない
    const c = at(0, 0, .29 + bob, 5), ax = l2V.unit([.12 + .9 * (1 - u), .1, .25 + .7 * u]); B.lathe(c, ax, [[0, 0], [.13, .01], [.17, .08], [.15, .15], [.2, .22], [.19, .3], [.11, .36], [0, .37]], T.scrap, [176, 160, 146], 8);
    const J = [[.13, -.06, .5, .07, .09, .11, T.corr], [-.12, .05, .54, .08, .12, .08, T.iron], [.02, .15, .56, .1, .07, .07, T.steel], [.06, -.17, .47, .09, .05, .1, T.grey], [.12, .08, .37, .06, .08, .06, T.steel]]; J.forEach(([x, y, z, i, j, k, t], n) => { const p = at(x, y, z + bob, 6 + n); B.box([p[0] - i, p[1] - j, p[2] - k], [p[0] + i, p[1] + j, p[2] + k], t, [150, 146, 140]); }); { const p = at(-.1, -.06, .62 + bob, 12); B.tube([p, [p[0] - .12 * u, p[1] - .05, p[2] + .2]], .028, T.steel, undefined, 6); }
    for (const e of [-1, 1]) { const sh = at(0, e * .2, .58 + bob, 7 + e), up = b.r, el = at(.09 + up * .06 - e * s * .8, e * .27, .43 + up * .22 + bob, 8 + e), h = at(.17 + up * .12 - e * s * 1.2, e * .23, (e > 0 ? .22 : .32) + up * (e > 0 ? .6 : .3) + bob, 9 + e); B.tube([sh, el, h], e > 0 ? .06 : .046, T.steel, undefined, 7); if (e > 0) { B.box(h.map(v => v - .085), h.map(v => v + .085), T.conc, [150, 144, 136]); B.box([h[0] - .1, h[1] - .03, h[2] - .12], [h[0] + .1, h[1] + .05, h[2] - .06], T.steel); } else B.box([h[0] - .05, h[1] - .06, h[2] - .09], [h[0] + .06, h[1] + .06, h[2] + .04], T.iron); }
    // 頭：ひしゃげた缶。顔は無く、裂け目が 1 本あるだけ
    const hd = at(.07, .03, .69 + bob, 11); B.lathe([hd[0], hd[1], hd[2] - .07], l2V.unit([.28, .16, 1]), [[0, 0], [.09, 0], [.1, .07], [.075, .15], [.085, .17], [0, .165]], T.steel, [170, 166, 160], 7); B.box([hd[0] + .06, hd[1] - .06, hd[2] + .005], [hd[0] + .112, hd[1] + .06, hd[2] + .025], T.plain, [16, 13, 12]);
  }, b.a, 0, 0, lit);
}
function pg63Being(dt, L, w) {
  let b = L.b; if (!b) {
    if (w.zn === 'off' || (L.bT -= dt) > 0) return; L.bT = 4; if (L.slide || L.gas > .3 || w.feet > 1 || (w.zn === 'out' && pg63Far(cam.x, cam.y) > 60)) return; for (let k = 0; k < 14; k++) { const a = cam.a + (Math.random() - .5) * 1.5, r = 3.4 + Math.random() * 2.4, x = cam.x + Math.cos(a) * r, y = cam.y + Math.sin(a) * r, f = pg63Floor(w, x, y, w.feet + .4); if (pg63ZoneAt(x) !== w.zn || Math.abs(f.z - w.feet) > .45 || (f.s && f.s.belt) || (w.zn === 'pl' && (y < J63.PY + .5 || y > J63.PY + J63P.D - .4)) || pg63Blocked(w, x, y, .3, f.z, x, y)) continue; let ok = true; for (let i = 1; i < 12; i++) if (pg63Blocked(w, cam.x + (x - cam.x) * i / 12, cam.y + (y - cam.y) * i / 12, .2, w.feet, cam.x, cam.y, w.zn === 'pl')) ok = false; if (!ok) continue;
      b = L.b = { x, y, z: f.z, a: Math.atan2(cam.y - y, cam.x - x), u: 0, t: 0, ph: 0, go: 0, r: 0, st: 'rise', life: 22, stuck: 0, r2: 0, tap: 0 }; b.part = { q: [], inst: true, r: .7, far: 40, t: 0, T: 1e9, x, y, z: f.z }; w.fx.push(b.part); noiseHit(1.7, 'bandpass', 900, 2, .3, .5); for (let i = 0; i < 7; i++) pg63Later(L, i * 210, () => noiseHit(.1, 'bandpass', 1100 + Math.random() * 1700, 6, .24, .003)); L.quiet = L.t + 4.5; toast(L.msg.be ? '……また、鉄くずが組み上がっていく。' : '鉄くずが、ひとりでに集まっていく。……人の形だ。離れたほうがいい。', 4); L.msg.be = 1; break; } return;
  }
  b.t += dt; const dx = cam.x - b.x, dy = cam.y - b.y, D = Math.hypot(dx, dy), can = Math.abs(w.feet - b.z) < .6, end = () => { if (b.st !== 'end') { b.st = 'end'; b.t = 0; noiseHit(.9, 'bandpass', 1300, 2, .3, .02); if (!L.msg.bend) { L.msg.bend = 1; toast('人の形が、ばらばらの鉄くずに戻った。', 3); } } };
  if (b.st === 'rise') { b.u = Math.min(1, b.t / 1.8); if (b.t > 2.1) { b.st = 'walk'; b.t = 0; } } else if (b.st === 'end') { b.u = Math.max(0, 1 - b.t * 1.7); b.go = 0; if (b.t > 4) { w.fx = w.fx.filter(f => f !== b.part); L.b = null; L.bT = 60 + Math.random() * 45; return; } }
  else if (b.st === 'hit') { b.go = 0; b.r = b.t < .6 ? b.t / .6 : Math.max(0, 1 - (b.t - .6) * 6); if (!b.done && b.t > .66) { b.done = 1; noiseHit(.2, 'bandpass', 800, 2, .4, .004); if (D < .82 && can && !(L.on.s && L.on.s.belt)) { const k = .35 / (D || 1), X = cam.x + dx * k, Y = cam.y + dy * k; if (!blockedAt(X, Y)) { cam.x = L.px = X; cam.y = L.py = Y; } pg63Hit(L, '重い腕に、なぎ払われた。……動きは遅い。歩いて離れられる。'); if (L.busy) return; } } if (b.t > 2.9) { b.st = 'walk'; b.t = 0; b.r = 0; } }
  else { b.life -= dt; const ta = Math.atan2(dy, dx), da = Math.atan2(Math.sin(ta - b.a), Math.cos(ta - b.a)); b.a += Math.max(-dt * 2.4, Math.min(dt * 2.4, da)); if (D < .66 && can) { b.st = 'hit'; b.t = 0; b.done = 0; noiseHit(.5, 'bandpass', 420, 6, .3, .1); } else { const v = dt * .95, X = b.x + Math.cos(b.a) * v, Y = b.y + Math.sin(b.a) * v, ox = b.x, oy = b.y, bl = (p, q) => pg63ZoneAt(p) !== w.zn || pg63Blocked(w, p, q, .24, b.z, b.x, b.y, true); if (!bl(X, b.y)) b.x = X; if (!bl(b.x, Y)) b.y = Y; const m = Math.hypot(b.x - ox, b.y - oy); b.stuck = m < v * .3 ? b.stuck + dt : 0; b.go = Math.min(1, m / v); b.ph += m * 7; b.z += (pg63Floor(w, b.x, b.y, b.z).z - b.z) * Math.min(1, dt * 10); if ((b.tap -= m) < 0) { b.tap = .44; const k = Math.max(0, 1 - D / 9); noiseHit(.09, 'bandpass', 700, 3, .34 * k, .003); noiseHit(.12, 'lowpass', 150, 1, .4 * k, .003); } } if (b.life < 0 || D > 11 || b.stuck > 2.6) end(); }
  b.part.x = b.x; b.part.y = b.y; b.part.z = b.z; const key = `${b.u.toFixed(2)},${b.ph.toFixed(1)},${b.a.toFixed(2)},${b.r.toFixed(2)}`; if (key !== b.key) { b.key = key; b.part.q = pg63Body(w, b); }
}

// ================= 音 =================
function pg63Sound(dt, L, w) {
  if ((L.amb -= dt) < 0) { L.amb = 2.2; if (w.zn === 'out') { noiseHit(3.4, 'highpass', 2300, .4, .05, .9); noiseHit(3.6, 'bandpass', 620, .5, .035, 1); const k = Math.max(0, 1 - pg63Far(cam.x, cam.y) / 40); noiseHit(3.4, 'lowpass', 120, .8, .1 * k, .9); } else if (w.zn === 'off') { noiseHit(3.4, 'lowpass', 150, .8, .13, .9); noiseHit(3.4, 'highpass', 2600, .4, .012, .9); } else { const X = cam.x - J63.PX, k = Math.max(0, Math.min(1, X / 40)); noiseHit(3.2, 'lowpass', 210, .8, .22, .7); noiseHit(3.2, 'bandpass', 480, .7, .05 + k * .07, .7); if (k > .3) noiseHit(3.2, 'lowpass', 420, .5, (k - .3) * .34, .7); } }
  if ((L.clank -= dt) < 0) { L.clank = w.zn === 'pl' ? .5 + Math.random() * 1.4 : 4 + Math.random() * 7; const v = w.zn === 'pl' ? .11 : .05; noiseHit(.25, 'bandpass', 700 + Math.random() * 2200, 9, v, .003); if (w.zn === 'out' && Math.random() < .5) pg63Later(L, 260, () => noiseHit(.5, 'bandpass', 420, 8, .045, .06)); }
}

// ================= 出口 =================
function pg63Leave(name) { animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.pitch = 0; l20Go(name, 'l63'); }
function pg63Out(name, text, sec) { const L = pg63; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); doGlitch(.4); toast(text, 4.5); fadeTo(1, sec, '#000'); pg63Later(L, sec * 1000 + 600, () => pg63Leave(name)); }

// ================= 触れるもの =================
const PG63_LAB = { doorOff: '扉を開ける', doorPl: '半開きの戸をくぐる', offOut: '外の歩廊へ出る', offPl: '下り階段の扉を開ける', plOff: '上の階へ戻る', plOut: '戸をくぐって、外へ出る', sSlide: '注意書きを読む', sEnd: '案内板を読む', sFloor: '注意書きを読む', sGas: '注意書きを読む', sRule: '作業心得を読む', desk: '机の引き出しを開ける', desk2: '机の書類を見る', board: '白板を見る', locker: 'ロッカーを開ける', water: '瓶を取る', water2: '瓶を取る', stop: '赤いボタンを押す', shred: '破砕機を見る', fence: 'ゆがんだ金網に、身を預ける' };
SPRITE_LABEL.pg63obj = s => { const L = pg63; return !L || L.busy || Math.abs(s.z - level63.feet) > .7 || L.got[s.o] ? '' : `[E] ${PG63_LAB[s.o]}`; };
SPRITE_USE.pg63obj = s => { const L = pg63; if (!L || L.busy || !SPRITE_LABEL.pg63obj(s)) return; PG63_DO[s.o](s, L); };
const PG63_DESK = ['引き出しは空だ。……底に、錆の粉だけがたまっている。', '乾いた印鑑と、曲がったクリップ。使えそうな物は、無い。', '名札が 1 枚。名前の所だけ、焼けている。', '止まった腕時計が入っていた。……針だけが、逆に回っている。'], PG63_PAPER = ['「搬入量」の欄だけが、毎日増えている。「搬出量」は、いつもゼロだ。', '「床の補修を依頼済み。回答なし」……日付は、読めない。', '「機械を止める方法について」という書類だ。……2 ページ目から先が、無い。'];
const pg63Water = (s, L) => { L.got[s.o] = 1; if (s.o === 'water2') level63.basinBox.q = level63.basinBox.q.filter(q => q.tex === J63T.wood); else for (const p of level63.Z.off.props) if (Math.hypot(p.x - s.x, p.y - s.y) < .2) p.q = p.q.filter(q => q.tex !== J63T.plain || q.cr < 1.05 || q.cb > .9); const n = s.o === 'water2' ? 2 : 1; l110s.bagW += n; l110Save(); gulp(); const h = L.hits; L.hits = 0; toast(`アーモンドウォーターの瓶だ。封が切られていない。${h ? 'ひと口飲むと、痛みが引いていった。' : ''}${l36Bag()}`, 4.5); };
const PG63_DO = {
  doorOff: () => pg63Go('office', '薄暗い事務所だ。……床のところどころに、ひびが入っている。'), doorPl: () => pg63Go('plant'), offOut: () => pg63Go('deckDoor'), offPl: () => pg63Go('plantUp'), plOff: () => pg63Go('officeP'), plOut: () => pg63Go('yardDoor'),
  sSlide: () => toast('「崩落注意。きしんだら、すぐに斜面を降りること。\n建物から離れるほど、山はもろくなります」', 5.5), sEnd: () => toast('「第 63 処理場。ここから先は、終わりがない」\n……その下に、「戻れるうちに戻ること」と、手書きで足してある。', 6), sFloor: () => toast('「床 崩落。ひびの上で立ち止まるな」\n……抜けると、下の処理層まで落ちるらしい。', 5),
  sGas: () => toast('「有毒ガス。低い所と、炉のそばにたまる」\n……長くいてはいけない。', 4.5), sRule: () => toast('「一、流れに逆らうな。二、黄色い灯で降りろ。三、機械は止まらない」\n……三だけが、赤い字で書き直されている。', 6),
  desk: (s, L) => { rustle(); toast(PG63_DESK[L.dk = ((L.dk ?? -1) + 1) % PG63_DESK.length], 4); }, desk2: (s, L) => { rustle(); toast(PG63_PAPER[L.pp = ((L.pp ?? -1) + 1) % PG63_PAPER.length], 5); }, board: () => toast('「本日の処理量」の線が、右へ上がり続けている。……端に、∞ とある。', 4.5), locker: () => { noiseHit(.3, 'bandpass', 900, 4, .2); toast('作業着が、きれいに掛かっている。……どれも、袖だけが焦げている。', 4.5); },
  water: pg63Water, water2: pg63Water, stop: (s, L) => { noiseHit(.08, 'lowpass', 500, 1, .4); L.st = (L.st || 0) + 1; if (L.st === 1) pg63Later(L, 500, () => { noiseHit(1, 'lowpass', 160, 1, .5, .2); L.shake = .6; }); toast(L.st === 1 ? '大きな音がして、灯が一度だけ揺れた。……帯は、止まらない。' : '何度押しても、止まらない。……線が、どこにもつながっていない。', 4.5); }, shred: () => toast('歯のあいだに、鉄くずが詰まっている。……もう、長いこと動いていないようだ。', 4.5),
  fence: () => pg63Out(PG63TO.fence, '金網が、水面のようにへこんだ。……体が、向こう側へ抜け落ちていく。', 1.5),
};
