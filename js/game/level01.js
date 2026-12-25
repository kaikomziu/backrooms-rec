// ---------- Level 0.1（The Danger Zone：危険地帯） ----------
// ・赤い Level 0。東へ行くほど荒れる（js/world/level01map.js）
// ・消灯：一定の間隔で、すべての蛍光灯が止まる（z01Clock。きざし → 真っ暗 → 復旧）。暗いあいだだけ、光る目と息づかいが寄ってくる（z01Eyes）
//   対策は 2 つ。物置に隠れる（中にいれば見つからない）／ カメラのライトを目に向ける（ひるんで下がる。電池は減る）
// ・Skin-Stealer：荒れた側に 1 体だけ（z01Skin）。歩くより速く、走るより遅い。物置に隠れるか、走って離れれば見失う
// ・長くいると、恐怖で幻覚が出る（z01Mind。足音・ささやき・立っている人影。どれも害はない）
// ・虫にあたる実体（設定の 2 種）は出さない。ほかの実体は、遠くの声と幻覚の人影だけ
// ・入口：Level 0 の壁の通気口（T_Z01VENT）→ ダクトを這う ／ 出口：暗い廊下 → 0.7、ガラスの扉 → 1.1（作ると現れる）、白い壁の裂け目 → 0.2（0.7 も 1.1 も無いあいだだけ）
let level01 = null, l01 = null;
const Z01C = { lit: 95, warn: 8, dark: 26, back: 3 }, Z01CYC = Z01C.lit + Z01C.warn + Z01C.dark + Z01C.back;
const z01On = L => scene === 'level01' && l01 === L;
const z01Say = (id, s, sec = 5) => { const L = l01; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + .8; toast(s, sec); return true; };
const z01Duck = () => cam.y < 2;      // ダクトの中か
const z01Clear = (x0, y0, x1, y1) => { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / .2); for (let i = 1; i < n; i++) if (solid(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false; return true; };

function enterLevel01(how) {
  const w = buildLevel01(levelSeed()); w.seed = lastSeed; level01 = w; world = w; scene = 'level01'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const L = l01 = { how, t: 0, c: 0, ph: 'lit', msg: {}, quiet: 0, busy: false, hide: null, hp: 1, hitT: 0, eyes: [], fear: 0, mindT: 40, ghost: null, beat: 0, amb: 5, flowT: 0, flow: null, fl: 1, duct: how === 'l0', skin: null, px: 0, py: 0 };
  setLevelName('LEVEL 0.1'); saveProgress('level01'); if (humGain) humGain.gain.setTargetAtTime(L.duct ? .008 : .06, actx.currentTime, .4);
  if (L.duct) { placePlayer({ x: w.duct.x0 + .7, y: 1.5, a: 0 }); cam.h = .17; } else placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; z01Bodies(L, w);
  state = 'transition'; doGlitch(.4); fadeTo(0, 1.8); setTimeout(() => { if (z01On(L) && state === 'transition' && !L.busy) state = 'game'; }, 900);
  setTimeout(() => { if (!z01On(L) || L.busy) return; L.quiet = L.t + 6.5; toast(L.duct ? '狭い。腹ばいのまま、少しずつ進むしかない。……ずっと先に、赤い光が見える。' : how === 'rewind' ? '……テープはここから続いている。赤い部屋だ。' : 'Level 0 と同じ造りなのに、何もかもが赤い。……ここには、長くいてはいけない気がする。', 6); }, 1800);
}
function z01Step() {
  if (z01Duck()) { noiseHit(.16, 'bandpass', 340 + Math.random() * 120, 5, .16, .01); noiseHit(.3, 'lowpass', 150, 1, .16, .02); return; }      // ダクトの鉄板
  noiseHit(.12, 'lowpass', 320 + Math.random() * 90, 1, .26); if (level01.glass.some(g => Math.hypot(g.x - cam.x, g.y - cam.y) < .55)) { noiseHit(.08, 'highpass', 4200, 2, .16, .002); setTimeout(() => noiseHit(.05, 'highpass', 5600, 3, .08, .002), 50); }     // 絨毯と、割れたガラス
}

// 動く物の部品。目・皮の体・幻覚の人影・物置の羽根板
function z01Bodies(L, w) {
  const c = []; for (let i = 0; i < w.reach.length; i++) if (w.reach[i] > 34 && z01Dec(i % w.MW) > .5) c.push(i); const i = c.length ? pick(c) : 0;
  const S = L.skin = { x: i % w.MW + .5, y: (i / w.MW | 0) + .5, a: 0, ph: 0, run: false, st: 'walk', t: 0, dir: 0, gx: 0, gy: 0, voice: 6, lost: 0, on: !!i }; S.gx = S.x; S.gy = S.y;
  S.part = { x: S.x, y: S.y, r: .6, far: 24, q: [], hidden: true, dyn: () => z01Body(w, S) }; w.parts.push(S.part);
  L.ghostQ = { x: 0, y: 0, k: 0, q: [], tint: [.1, .07, .07] }; w.wraiths.push(L.ghostQ);
  const lit = () => .16; L.slats = { x: 0, y: 0, r: .6, far: 9, hidden: true, q: [] }; L.slatMake = d => { const B = l2Kit(w, [], lit), T = z01Tex(), [a, b] = d.n, X = d.x + .5 + a * .47, Y = d.y + .5 + b * .47, bx = (s0, z0, s1, z1, o = .014) => B.box([X + a * o - b * s0, Y + b * o + a * s0, z0], [X - a * o - b * s1, Y - b * o + a * s1, z1], T.metal, [120, 116, 104]); bx(-.5, 0, .5, .3); bx(-.5, .72, .5, 1); bx(-.5, .3, -.3, .72); bx(.3, .3, .5, .72); for (let k = 0; k < 7; k++) bx(-.3, .335 + k * .056, .3, .352 + k * .056, .012); Object.assign(L.slats, { x: X, y: Y, q: B.Q, hidden: false }); }; w.parts.push(L.slats);
}

// ================= 毎フレーム =================
function updateLevel01(dt) {
  const L = l01, w = level01; if (!L || !w) return; L.t += dt; if (state !== 'game' || L.busy) return; const duct = z01Duck();
  if (duct) { cam.h += (.17 + Math.abs(Math.sin(cam.phase * .5)) * .012 * swayK() - cam.h) * Math.min(1, dt * 6); moveMul = .6; lightLevel = 1; if (cam.x > w.duct.x1 - .75) return z01Drop(L, w); if (cam.x > (w.duct.x0 + w.duct.x1) / 2) z01Say('mid', 'どれくらい這ったのだろう。数分のような気もするし、何時間も経った気もする。', 5); setPrompt(''); return; }
  cam.h += (w.eye - cam.h) * Math.min(1, dt * 7); moveMul = 1; L.hitT -= dt; L.hp = Math.min(1, L.hp + dt * .018);
  z01Clock(dt, L, w); z01Flow(dt, L, w); z01Hiding(L);
  if (z01Eyes(dt, L, w) || z01Skin(dt, L, w)) return; z01Mind(dt, L, w); z01Amb(dt, L); z01Hints(L, w);
  fxFilter = L.hp < .8 ? `saturate(${(.4 + L.hp * .6).toFixed(2)}) brightness(${(.65 + L.hp * .4).toFixed(2)})` : ''; setPrompt(useLabel());
}
function z01Drop(L, w) {
  L.busy = true; state = 'transition'; setPrompt(''); noiseHit(.3, 'bandpass', 600, 5, .4, .005); toast('格子を押すと、あっけなく外れた。……体が、下へ滑り落ちる。', 4); fadeTo(1, .7);
  setTimeout(() => { if (!z01On(L)) return; thump(0); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; cam.h = .15; L.duct = false; L.busy = false; state = 'game'; if (humGain) humGain.gain.setTargetAtTime(.06, actx.currentTime, .4); fadeTo(0, 1.4); setTimeout(() => { if (z01On(L)) { L.quiet = 0; z01Say('red', 'Level 0 と同じ造りなのに、何もかもが赤い。……通気口は、天井の高い所だ。もう、戻れない。', 6); } }, 1300); }, 1500);
}

// ================= 消灯 =================
// マルチプレイでは、時計から決めるので、全員で同じときに消える
function z01Clock(dt, L, w) {
  if (MP.active) L.c = (Date.now() / 1000 + w.seed % 97) % Z01CYC; else { L.c += dt; if (L.c >= Z01CYC) L.c = 0; }
  const a = Z01C.lit, b = a + Z01C.warn, d = b + Z01C.dark, ph = L.c < a ? 'lit' : L.c < b ? 'warn' : L.c < d ? 'dark' : 'back';
  if (ph !== L.ph) z01Phase(L, w, ph);
  let k = 1; if (ph === 'warn') { const q = (L.c - a) / Z01C.warn; k = settings.calm ? 1 - q * .6 : 1 - q * .45 - ((Math.sin(L.t * 23) * Math.sin(L.t * 7.3)) > .55 - q * .5 ? .28 : 0); } else if (ph === 'dark') k = Math.max(.035, .3 - (L.c - b) * 1.4); else if (ph === 'back') k = Math.min(1, .1 + (L.c - d) / Z01C.back);
  lightLevel = L.fl = Math.max(.035, k);
}
function z01Phase(L, w, ph) {
  L.ph = ph; const hum = v => { if (humGain) humGain.gain.setTargetAtTime(v, actx.currentTime, .15); }, clunk = k => setTimeout(() => { if (z01On(L)) noiseHit(.18, 'lowpass', 210, 2, .5, .003); }, k);
  if (ph === 'warn') { hum(.13); L.quiet = L.t + 5; const d = z01Near(w); toast(L.hide ? '灯りが、不安定になってきた。……このまま、隠れていよう。' : L.msg.warn ? '灯りが、ちらつき始めた。……また、来る。' : '蛍光灯の唸りが、大きくなった。灯りがちらつく。……隠れる場所を探せ。緑の灯りの付いた、物置の扉だ。', 5); L.msg.warn = 1; if (d && !L.hide) L.doorNear = d; }
  if (ph === 'dark') { hum(0); for (const k of [0, 170, 380]) clunk(k); z01EyesIn(L, w); L.quiet = L.t + 4.5; setTimeout(() => { if (z01On(L) && L.ph === 'dark' && state === 'game') toast(L.hide ? '……真っ暗だ。扉の向こうで、何かが息をしている。' : L.msg.dark ? '真っ暗だ。……息づかいが、近づいてくる。' : '真っ暗だ。……暗闇の中で、何かの目が光った。ライトを向けると、下がるようだ。', 4.5); L.msg.dark = 1; }, 1100); }
  if (ph === 'back') { clunk(0); clunk(300); hum(.06); L.eyes.forEach(e => { e.part.hidden = true; }); w.parts = w.parts.filter(p => !p.eye); L.eyes = []; L.quiet = L.t + 4; toast('灯りが戻った。……息づかいは、もう聞こえない。', 4); }
  if (ph === 'lit') lightLevel = 1;
}
const z01Near = w => w.doors.map(d => [Math.hypot(d.x + .5 - cam.x, d.y + .5 - cam.y), d]).sort((a, b) => a[0] - b[0])[0][1];
// 自分のいる所からの歩数。追ってくる物は、これが減るほうへ歩く
function z01Flow(dt, L, w) { if ((L.flowT -= dt) > 0 && L.flow) return; L.flowT = .35; const h = L.hide; L.flow = bfs(w, h ? h.x + h.n[0] : cam.x | 0, h ? h.y + h.n[1] : cam.y | 0); }
// e を sp の速さで進める。away：遠ざかる向き
function z01Walk(e, dt, sp, L, w, away) {
  const cx = Math.floor(e.x), cy = Math.floor(e.y), F = L.flow, i = cy * w.MW + cx; let tx = cx + .5, ty = cy + .5, b = F[i] < 0 ? (away ? -1 : 1e9) : F[i];
  for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = F[i + q * w.MW + p]; if (v >= 0 && (away ? v > b : v < b)) { b = v; tx = cx + p + .5; ty = cy + q + .5; } }
  if (!away && F[i] >= 0 && F[i] < 2 && z01Clear(e.x, e.y, cam.x, cam.y)) { tx = cam.x; ty = cam.y; }
  const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy); if (d < .01) return 0; const s = Math.min(d, sp * dt); e.x += dx / d * s; e.y += dy / d * s; e.a = Math.atan2(dy, dx); return s;
}

// ================= 暗闇の目 =================
// 見えるのは目だけ。体は、ライトを当てても映らない
function z01EyesIn(L, w) {
  const c = []; for (let i = 0; i < L.flow.length; i++) if (L.flow[i] >= 9 && L.flow[i] <= 17) c.push(i); L.eyes = [];
  for (let k = 0; k < 3 && c.length; k++) {
    const i = c.splice(Math.random() * c.length | 0, 1)[0], e = { x: i % w.MW + .5, y: (i / w.MW | 0) + .5, a: 0, h: .5 + Math.random() * .17, t: -k * 2.4, blink: 2 + Math.random() * 3, breath: Math.random() * 2, fear: 0, sp: .82 + Math.random() * .2 };
    e.part = { eye: true, x: e.x, y: e.y, r: .3, far: 22, q: [], dyn: () => z01EyeQ(e) }; L.eyes.push(e); w.parts.push(e.part);
  }
}
function z01EyeQ(e) {
  const T = z01Tex(), dx = cam.x - e.x, dy = cam.y - e.y, d = Math.hypot(dx, dy) || 1, nx = dx / d, ny = dy / d, Q = [], open = e.blink < .12 ? .12 : e.fear > 0 ? .3 : 1, z0 = e.h + Math.sin(e.t * 1.7) * .008, v = 2.6 * Math.exp(d * .06), r = .0135, o = Array(12).fill(0).map((_, i) => v * [1, .9, .62][i % 3]);
  if (e.t < 0) return Q; for (const s of [-1, 1]) for (const [k, u] of [[r * 1.5, .62], [r * 2.2, .34]]) { const x = e.x - ny * s * .034, y = e.y + nx * s * .034, h = (k === r * 1.5 ? r : r * .55) * open * 1.1, p = (a, b) => [x - ny * a, y + nx * a, z0 + b + a * s * .16]; const A = p(-k, 0), B = p(0, h), C = p(k, 0), D = p(0, -h); Q.push({ P: [...A, ...B, ...C, ...D], U: [0, 0, .2, 0, .2, .2, 0, .2], L: o, nx, ny, nz: 0, tex: T.white, cr: 1.1, cg: 1.1, cb: 1.05, two: true }); }
  return Q;
}
function z01Eyes(dt, L, w) {
  let near = 99; for (const e of L.eyes) {
    e.t += dt; if (e.t < 0) continue; e.blink -= dt; if (e.blink < 0) e.blink = 2 + Math.random() * 4; const dx = e.x - cam.x, dy = e.y - cam.y, d = Math.hypot(dx, dy), see = (dx * Math.cos(cam.a) + dy * Math.sin(cam.a)) / (d || 1); near = Math.min(near, d);
    if (vlight.on && d < 6.5 && see > .86 && !L.hide && z01Clear(cam.x, cam.y, e.x, e.y)) { if (e.fear <= 0) noiseHit(.35, 'bandpass', 900, 3, .16, .03); e.fear = 1.8; } e.fear -= dt;
    if (e.fear > 0) z01Walk(e, dt, 1.7, L, w, true); else if (!L.hide || d > 1.5) z01Walk(e, dt, e.sp, L, w); e.part.x = e.x; e.part.y = e.y;
    if ((e.breath -= dt) < 0 && actx) { e.breath = 1.7 + Math.random() * .8; const v = Math.max(0, 1 - d / 13) ** 1.5 * .3, a = Math.atan2(dy, dx) - cam.a, o = behindWall(Math.sin(a) * .9, 1500 - Math.min(1100, d * 90)); z01Breath(o, v); }
    if (!L.hide && d < .62 && !cheat.god) { z01Dead(L, '暗闇の中で、何かに抱きすくめられた。<br>耳もとの息づかいが、テープの最後の音になった。'); return true; }
  }
  if (L.hide && near < 2.2 && (L.scr = (L.scr || 0) - dt) < 0) { L.scr = 4 + Math.random() * 3; for (let k = 0; k < 4; k++) setTimeout(() => { if (z01On(L)) noiseHit(.22, 'bandpass', 1900 + k * 160, 7, .14, .03); }, k * 130); z01Say('scr', '扉を、何かが引っかいている。……開けられは、しないようだ。', 4.5); }
  if (near < 6 && (L.beat -= dt) < 0) { L.beat = .45 + near * .1; heartbeat(.32 - near * .03); } return false;
}
function z01Breath(out, v) { if (v < .004) return; const t = actx.currentTime; for (const [o, f, k] of [[0, 620, 1], [.75, 400, .8]]) { const s = actx.createBufferSource(), b = actx.createBiquadFilter(), g = actx.createGain(); s.buffer = noiseBuf; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.6; g.gain.setValueAtTime(0, t + o); g.gain.linearRampToValueAtTime(v * k, t + o + .28); g.gain.linearRampToValueAtTime(0, t + o + .66); s.connect(b); b.connect(g); g.connect(out); s.start(t + o, Math.random(), .7); } }

// ================= 皮をまとったもの =================
function z01Skin(dt, L, w) {
  const S = L.skin; if (!S.on) return false; S.t += dt; const dx = S.x - cam.x, dy = S.y - cam.y, d = Math.hypot(dx, dy), dark = L.ph === 'dark', sees = d < 9 && !L.hide && !dark && z01Clear(S.x, S.y, cam.x, cam.y), front = Math.cos(S.a) * -dx + Math.sin(S.a) * -dy > -.2 * d; S.part.hidden = d > 26; S.part.x = S.x; S.part.y = S.y;
  const go = (st, t = 0) => { S.st = st; S.t = t; S.run = st === 'chase'; };
  if (dark) { if (S.st !== 'still') go('still'); if (d < 14 && (S.voice -= dt) < 0) { S.voice = 9 + Math.random() * 6; growl(); } return false; }       // 消灯のあいだは、じっとしている
  if (S.st === 'still') go('walk');
  if (S.st === 'walk') {
    if (sees && (front || d < 3) && L.t > 8 && z01Dec(cam.x) > .22) { go('chase'); S.lost = 0; growl(); noiseHit(1.1, 'bandpass', 1300, 3, .3, .05); doGlitch(.25); L.quiet = 0; if (!z01Say('skin', '人……ではない。人の皮を、かぶった何かだ。……走れ。', 4)) toast('見つかった。……走れ。', 2.5); return false; }
    const r = Math.hypot(S.gx - S.x, S.gy - S.y); if (r < .05) { const X = Math.floor(S.x), Y = Math.floor(S.y), o = [[1, 0], [0, 1], [-1, 0], [0, -1]], ok = k => !w.map[(Y + o[k][1]) * w.MW + X + o[k][0]] && z01Dec(X + o[k][0]) > .42; if (!ok(S.dir) || Math.random() < .12) { const c = [0, 1, 2, 3].filter(k => ok(k) && (k ^ 2) !== S.dir); S.dir = c.length ? pick(c) : S.dir ^ 2; } if (ok(S.dir)) { S.gx = X + o[S.dir][0] + .5; S.gy = Y + o[S.dir][1] + .5; } else { S.gx = X + .5; S.gy = Y + .5; } }
    else { const s = Math.min(r, .62 * dt); S.x += (S.gx - S.x) / r * s; S.y += (S.gy - S.y) / r * s; S.ph += s * 7; S.a = z01Turn(S.a, Math.atan2(S.gy - S.y, S.gx - S.x), dt * 5); }
    if (d < 13 && (S.voice -= dt) < 0) { S.voice = 8 + Math.random() * 7; const o = actx && behindWall(Math.sin(Math.atan2(dy, dx) - cam.a), 800); if (o) z01Breath(o, .28 * (1 - d / 14)); }
  } else if (S.st === 'chase') {
    if (sees) S.lost = 0; else S.lost += dt; const a0 = S.a, s = z01Walk(S, dt, 1.92, L, w); S.ph += s * 5.4; S.a = z01Turn(a0, d < 1.2 ? Math.atan2(-dy, -dx) : S.a, dt * 9); if ((L.beat -= dt) < 0) { L.beat = .42 + d * .05; heartbeat(.3); if (d < 9) noiseHit(.07, 'lowpass', 190, 1, .4 * (1 - d / 10), .004); }
    if (L.hide && d < 2.6) { go('bang'); return false; } if (S.lost > (L.hide ? 1.5 : 4.5) || z01Dec(cam.x) < .1) { go('walk'); S.gx = Math.floor(S.x) + .5; S.gy = Math.floor(S.y) + .5; if (!L.hide) toast('足音が、遠ざかっていく。……見失ったらしい。', 3.5); return false; }
    if (!L.hide && d < .66 && L.hitT <= 0 && !cheat.god) { L.hitT = 1.8; L.hp -= .55; go('stun'); doGlitch(.7); staticBurst(.25, .2); noiseHit(.25, 'lowpass', 260, 1, .7, .004); for (let k = 0; k < 8; k++) if (!blockedAt(cam.x - dx / d * .07, cam.y - dy / d * .07)) { cam.x -= dx / d * .07; cam.y -= dy / d * .07; } if (L.hp <= 0) { z01Dead(L, '長い指が、肩に食い込んだ。<br>……次にこのテープに映る「撮影者」は、もう撮影者ではないのかもしれない。'); return true; } toast('長い爪が、体をかすめた。……次は、もたない。', 3); }
  } else if (S.st === 'stun') { if (S.t > 1.5) go('chase'); }
  else if (S.st === 'bang') { const h = L.hide; if (h) S.a = z01Turn(S.a, Math.atan2(h.y + .5 - S.y, h.x + .5 - S.x), dt * 6); if ((S.voice -= dt) < 0) { S.voice = 1.1; noiseHit(.3, 'lowpass', 240, 3, .7, .003); noiseHit(.2, 'bandpass', 900, 6, .16, .01); if (h) z01Say('bang', '扉が、激しく叩かれている。……音を立てるな。', 4); } if (S.t > 6 || !h) { if (!h && d < 3) go('chase'); else { go('gone'); } } }
  else if (S.st === 'gone') { const s = z01Walk(S, dt, 1, L, w, true); S.ph += s * 7; if (S.t > 7) { go('walk'); S.gx = Math.floor(S.x) + .5; S.gy = Math.floor(S.y) + .5; } }      // あきらめて離れていく
  return false;
}
const z01Turn = (a, b, k) => { const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + d * Math.min(1, k); };

// ================= 物置 =================
// 扉のある面の側に立っているときだけ使える
const z01DoorOf = c => { const d = level01.doors.find(d => d.i === c.i); return d && (cam.x - d.x - .5) * d.n[0] + (cam.y - d.y - .5) * d.n[1] > .5 ? d : null; };
CELL_USE[T_Z01DOOR] = {
  label: c => { const L = l01; if (scene !== 'level01' || !L || L.busy) return ''; if (L.hide) return '[E] 物置から出る'; const s = z01DoorOf(c); return s ? '[E] 物置に隠れる' : ''; },
  use: c => {
    const L = l01, w = level01; if (!L || L.busy) return; const s = L.hide || z01DoorOf(c); if (!s) return; noiseHit(.25, 'bandpass', 520, 5, .3, .01); setTimeout(() => noiseHit(.14, 'lowpass', 260, 2, .4, .003), 160); 
    L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, .22); setTimeout(() => {
      if (!z01On(L)) return; const [a, b] = s.n; L.busy = false; state = 'game'; fadeTo(0, .3);
      if (L.hide) { L.hide = null; L.slats.hidden = true; placePlayer({ x: s.x + .5 + a, y: s.y + .5 + b, a: Math.atan2(b, a) }); } else { placePlayer({ x: s.x + .5 + a * .1, y: s.y + .5 + b * .1, a: Math.atan2(b, a) }); L.hide = s; L.slatMake(s); z01Say('hide', '狭い物置だ。扉の羽根板の隙間から、外が見える。……ここなら、見つからない。', 5); } L.px = cam.x; L.py = cam.y; L.flowT = 0;
    }, 260);
  },
};
function z01Hiding(L) { const h = L.hide; if (!h) return; const [a, b] = h.n, f = Math.atan2(b, a), d = Math.atan2(Math.sin(cam.a - f), Math.cos(cam.a - f)); cam.x = h.x + .5 + a * .1; cam.y = h.y + .5 + b * .1; if (Math.abs(d) > .6) cam.a = cam.ta = f + Math.sign(d) * .6; }

// ================= 恐怖と幻覚 =================
function z01Mind(dt, L, w) {
  L.fear = Math.max(0, Math.min(1, L.fear + dt * (L.hide ? -.012 : 1 / 260))); const k = L.fear, G = L.ghostQ;
  if (k > .3) z01Say('f1', '息が、浅くなっている。……誰かに、ずっと見られている気がする。', 5); if (k > .75) z01Say('f2', 'どこまでが本当に聞こえている音なのか、もう分からない。', 5);
  cam.tzoom = 1 + Math.sin(L.t * .7) * .02 * k * swayK(); if (L.blip > 0) { L.blip -= dt; if (!settings.calm) lightLevel *= .55; }
  if (L.ghost) { const g = L.ghost; g.t += dt; const d = Math.hypot(g.x - cam.x, g.y - cam.y), out = g.t > 5 || d < 4.2 || L.ph !== 'lit' || L.hide; g.k = Math.max(0, Math.min(.85, g.k + dt * (out ? -2.6 : .9))); G.k = g.k; if (g.k > .5) z01Say('gh', '廊下の先に、誰かが立っている。……まばたきをすると、いなくなった。', 4.5); if (out && g.k <= 0) L.ghost = null; }
  if (L.ph !== 'lit' || L.hide || (L.mindT -= dt) > 0 || k < .12) return; L.mindT = 24 - k * 13 + Math.random() * 9; const r = Math.random();
  if (r < .34) shuffleSteps(); else if (r < .52) { for (let i = 0; i < 6; i++) setTimeout(() => { if (z01On(L)) noiseHit(.16, 'bandpass', 1500 + Math.random() * 1300, 5, .035 + k * .03, .05); }, i * 150 + Math.random() * 60); } else if (r < .64) { L.blip = .14; } else {
    for (let q = 0; q < 30; q++) { const a = cam.a + (Math.random() - .5) * 1.1, d = 6 + Math.random() * 6, x = Math.floor(cam.x + Math.cos(a) * d) + .5, y = Math.floor(cam.y + Math.sin(a) * d) + .5; if (x < 1 || y < 4 || x > w.MW - 1 || y > w.MH - 1 || solid(x, y) || !z01Clear(cam.x, cam.y, x, y)) continue; L.ghost = { x, y, t: 0, k: 0 }; G.x = x; G.y = y; G.q = z01Body(w, { x, y, a: Math.atan2(cam.y - y, cam.x - x), ph: 0 }); break; }
  }
}
function z01Amb(dt, L) {
  if ((L.amb -= dt) > 0) return; L.amb = 13 + Math.random() * 14; const r = Math.random(); if (L.ph === 'dark') return; if (r < .3) growl(); else if (r < .42) { scream(); setTimeout(() => { if (z01On(L)) growl(); }, 700); z01Say('far', '遠くで、何かと何かが争っている。……人の声では、ない。', 4.5); } else if (r < .7) noiseHit(.5, 'lowpass', 170, 1, .2, .02); else { noiseHit(.05, 'highpass', 4600, 3, .06, .002); setTimeout(() => noiseHit(.07, 'highpass', 5200, 3, .05, .002), 120); }
}
function z01Hints(L, w) {
  const d = z01Dec(cam.x), look = (x, y, r) => { const a = x - cam.x, b = y - cam.y, q = Math.hypot(a, b); return q < r && (a * Math.cos(cam.a) + b * Math.sin(cam.a)) / q > .8 && z01Clear(cam.x, cam.y, x, y); };
  if (L.hide) return; if (w.doors.some(q => look(q.x + .5 + q.n[0] * .7, q.y + .5 + q.n[1] * .7, 5))) z01Say('door', '緑の灯りの付いた、鉄の扉がある。……物置らしい。中に、隠れられそうだ。', 5);
  if (d > .3) z01Say('d1', '壁紙が破れ、染みが広がっている。……奥へ行くほど、ひどくなるようだ。', 5); if (d > .62) z01Say('d2', '壁紙が、何かに切り裂かれている。床には、割れた蛍光灯のガラス。……出口があるとすれば、この先だ。', 5.5);
  for (const e of w.exits) if (look(e.x + .5 + e.n[0] * .7, e.y + .5 + e.n[1] * .7, 5.5)) z01Say('x' + e.type, { torn: '裂けた壁の向こうに、白い光が見える。……白く塗り直された、別の部屋だ。', dark: '灯りのない廊下が、口を開けている。……赤い光も、中までは届いていない。', glass: 'ガラスの扉だ。……向こうは、この赤い場所ではない。' }[e.type], 5);
}

// ================= 終わり =================
function z01Dead(L, text) {
  if (L.dead) return; L.dead = L.busy = true; state = 'transition'; setPrompt(''); doGlitch(1); staticBurst(.7, .28); noiseHit(.8, 'lowpass', 160, 1, .7, .01); const h0 = cam.h; let t = 0; animFn = dt => { t += dt; cam.h = Math.max(.1, h0 - t * .4); }; fadeTo(1, 1.1);
  setTimeout(() => { if (!z01On(L)) return; z01Clean(); unlockMouse(); showMsg(`<div>SIGNAL LOST</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => MP.active ? (forcedSeed = level01.seed, enterLevel01('rewind')) : backToTitle()); }, 1900);
}
function z01Clean() { animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.zoom = cam.tzoom = 1; cam.pitch = 0; }

// ================= 出口 =================
function z01Out(label, text, to, snd) {
  return { label: () => scene === 'level01' && l01 && !l01.busy ? label : '', use: () => {
    const L = l01; L.busy = true; state = 'transition'; setPrompt(''); snd(); toast(text, 4); fadeTo(1, 1.3); setTimeout(() => { if (!z01On(L)) return; z01Clean(); l20Gate(to, text, () => { if (!z01On(L)) return; L.busy = false; state = 'game'; fadeTo(0, 1); }, 'l01'); }, 1900);
  } };
}
CELL_USE[T_Z01DARK] = z01Out('[E] 暗い廊下へ進む', '灯りのない廊下を、手さぐりで進む。……うしろの赤い光が、小さくなっていく。', 'Level 0.7', () => { for (let k = 0; k < 4; k++) setTimeout(() => noiseHit(.12, 'lowpass', 300, 1, .24), k * 420); });
CELL_USE[T_Z01GLASS] = z01Out('[E] ガラスの扉を開ける', 'ガラスの扉を、押し開けた。……冷たい空気が、流れ込んでくる。', 'Level 1.1', () => noiseHit(.6, 'bandpass', 700, 4, .22, .05));
CELL_USE[T_Z01TORN] = z01Out('[E] 裂け目をくぐる', '裂けた壁に、体を押し込んだ。……赤い色が、背中のほうへ遠ざかっていく。', 'Level 0.2', () => { rustle(); setTimeout(rustle, 400); });

// ================= 入口：Level 0 の壁の通気口 =================
function z01Put0(w, seed) { if (!l20Key('Level 0.1')) return; const st = w.station, v = l20PlaceDoor(w, T_Z01VENT, z01Tex().vents[0], seed ^ 0x101a, 10, 60); if (v) { const x = v.cx | 0, y = v.cy | 0; w.tex.doors[T_Z01VENT] = z01Tex().vents[(x < w.MW / 2 ? 0 : 1) + (y < w.MH / 2 ? 0 : 2)]; w.vent01 = v; } w.station = st; }
CELL_USE[T_Z01VENT] = { label: () => scene === 'level0' && state === 'game' ? '[E] 通気口に入る' : '', use: c => {
  const w = level0, v = w.vent01; if (scene !== 'level0' || !v) return; state = 'transition'; setPrompt(''); noiseHit(.4, 'bandpass', 520, 6, .3, .02); toast('格子が外れている。……大人ひとりが、やっと這って通れる広さだ。', 4); const a = Math.atan2(v.cy - v.y, v.cx - v.x), tx = v.x + (v.cx - v.x) * .25, ty = v.y + (v.cy - v.y) * .25;
  animFn = dt => { const k = Math.min(1, dt * 3); cam.h += (.24 - cam.h) * k; cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; cam.a = z01Turn(cam.a, a, k); cam.pitch += (0 - cam.pitch) * k; }; setTimeout(() => fadeTo(1, 1), 1100); setTimeout(() => { if (scene === 'level0' && world === w) enterLevel01('l0'); }, 2300);
} };
