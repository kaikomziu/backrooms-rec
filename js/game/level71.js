// ---------- Level 71（Void Basement：奈落の地下室） ----------
// ・階段を下りて地下室へ出ると、視界が白黒になる（v71Post）。離れると、来た階段は消えて、壁だけが残る（v71Seal）
// ・明かりは無い。頼りは、カメラのライトと、先に来た人のランタン。電池は、階段の下の箱と、ランタンのそばにある
// ・出口：壁を、右か左へたどった先の階段（遠いほうへ行っても、一周して着く）→ Level 4 ／ 何も無い所に立つ、変な扉 → 陰りゆく灰（作ると現れる） ／ 壁から離れた所の、草の生えた暗がり → Level 72
// ・いるものは 2 体だけ。どちらも、壁から離れた所を歩き回っている
//   皮をまとったもの（v71Skin）：明かりに寄ってくる。明かりを消して離れると、見失う。歩くより速く、走るより遅い
//   犬のようなもの（v71Dog）：足音を聞いて寄ってくる。走ると気付かれる。止まるか、ライトを向ければよい
//   設定にいる虫の実体は、出さない（文章にも書かない）
// ・足音の響き：壁のあるほうから返ってくる（v71Echo）。奥で迷っても、壁へ戻れる
let level71 = null, l71 = null;
const v71On = L => scene === 'level71' && l71 === L;
const v71Say = (id, s, sec = 5) => { const L = l71; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + .8; toast(s, sec); return true; };
const v71Wd = v => v - Math.round(v / V71.P) * V71.P;      // 横のずれを、一周のうち近いほうで測る

function enterLevel71(how) {
  const w = buildLevel71(levelSeed()); w.seed = lastSeed; level71 = w; world = w; scene = 'level71'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const L = l71 = { how, t: 0, msg: {}, quiet: 0, busy: false, in: false, bw: 0, deep: 0, hp: 1, hitT: 0, beat: 0, notes: 0, walk: 0, px: 0, py: 0, step: 1, echo: 3, boom: 80 + Math.random() * 60, amb: 9, ghostT: 150 + Math.random() * 90, ghost: null, h: w.eye };
  setLevelName('LEVEL 71'); saveProgress('level71'); if (humGain) humGain.gain.setTargetAtTime(.012, actx.currentTime, .4); placePlayer(w.spawn); cam.pitch = -PH * .25; L.px = cam.x; L.py = cam.y; v71Height(L, w, 1); v71Bodies(L, w); v71Build(w, 99);
  state = 'transition'; doGlitch(.3); fadeTo(0, 1.8); setTimeout(() => { if (v71On(L) && state === 'transition' && !L.busy) state = 'game'; }, 900);
  setTimeout(() => { if (!v71On(L) || L.busy) return; L.quiet = L.t + 6; toast(how === 'rewind' ? '……テープはここから続いている。地下へ下りる、コンクリートの階段だ。' : how === 'l4' ? 'うしろで、扉の閉まる音がした。……欠けたコンクリートの階段が、真っ暗な戸口へ続いている。' : 'コンクリートの階段が、地下へ続いている。……下りた先は、真っ暗だ。', 6); }, 1700);
}
function v71Step() {
  const L = l71, w = level71; if (cam.y < V71.BOT) { noiseHit(.07, 'bandpass', 880 + Math.random() * 200, 2, .2, .003); noiseHit(.14, 'lowpass', 230, 1, .28, .004); return; }
  noiseHit(.09, 'lowpass', 420 + Math.random() * 90, 1, .2, .008); noiseHit(.1, 'highpass', 3000, 1, .022, .02);            // 埃をかぶったコンクリート
  L.step = -L.step; const c = Math.cos(cam.a), s = Math.sin(cam.a), o = v71Print(cam.x - s * L.step * .045, cam.y + c * L.step * .045, cam.a, 'shoe', L.step); if (cam.y > V71.WY + .1) { w.feet.push(o); if (w.feet.length > 420) w.feet.shift(); }
}

// ---------- 部品の用意 ----------
function v71Build(w, n) { for (const p of w.parts) if (p.g && !p.ok71 && Math.hypot(p.x - cam.x, p.y - cam.y) < p.far + 2) { p.q = p.make().q; p.ok71 = true; if (--n <= 0) return; } }
function v71Took(w, g) { g.took = true; for (const p of w.parts) if (p.g === g) p.ok71 = false; v71Build(w, 9); }
function v71Bodies(L, w) {
  w.feet = []; w.parts.push({ x: 0, y: 0, r: 9, far: 40, q: [], ext: true, dyn: (t, p) => { p.x = cam.x; p.y = cam.y; const Q = [], add = o => { if (Math.abs(o.x - cam.x) < 7 && Math.abs(o.y - cam.y) < 7) for (const q of o.q) Q.push(q); }; if (cam.y > V71.WY - .6) { w.tracks.forEach(add); w.feet.forEach(add); } return Q; } });
  const S = L.skin = { x: 0, y: 0, a: 0, ph: 0, run: false, st: 'walk', t: 0, ga: 0, gt: 0, voice: 6, lost: 0 }, D = L.dog = { x: 0, y: 0, a: 0, ph: 0, run: false, low: 0, st: 'walk', t: 0, ga: 0, gt: 0, voice: 9, lost: 0, eye: 0 };
  const ex = L.exA = v71Wd(w.exX - w.inX) > 0 ? 0 : Math.PI, side = Math.random() < .5 ? 1 : -1; Object.assign(S, { x: cam.x + Math.cos(ex) * 30, y: 44 }); Object.assign(D, { x: cam.x - Math.cos(ex) * (24 + side * 6), y: 52 });
  S.part = { x: S.x, y: S.y, r: .6, far: 24, q: [], dyn: () => { const q = z01Body(w, S); for (const f of q) { f.cr *= .52; f.cg *= .52; f.cb *= .52; } return q; } };      // ライトで白く飛ばないように、暗めの皮にする
   D.part = { x: D.x, y: D.y, r: .6, far: 24, q: [], dyn: () => v71Hound(w, D) }; w.parts.push(S.part, D.part); L.ghostQ = { x: 0, y: 0, k: 0, q: [], tint: [.05, .05, .05] }; w.wraiths.push(L.ghostQ);
}

// ================= 毎フレーム =================
function updateLevel71(dt) {
  const L = l71, w = level71; if (!L || !w) return; L.t += dt; v71Height(L, w, dt); w.bw = L.bw = Math.max(0, Math.min(1, L.bw + dt * (cam.y > V71.WY - .15 ? .55 : -.8))); v71Build(w, 2); if (state !== 'game' || L.busy) return;
  const st = cam.y < V71.BOT; moveMul = st ? .72 : 1; const mv = Math.hypot(cam.x - L.px, cam.y - L.py); L.walk += mv; L.sp = (L.sp || 0) + (mv / Math.max(dt, .001) - (L.sp || 0)) * Math.min(1, dt * 6); v71Wrap(L, w); L.px = cam.x; L.py = cam.y;
  if (!L.in && cam.y > V71.WY + .25) { L.in = true; L.quiet = 0; noiseHit(1.6, 'lowpass', 120, 1, .16, .5); v71Say('in', '戸口を抜けたとたん、色が消えた。……カメラの故障ではない。自分の手も、灰色だ。', 5.5); }
  v71Shut(L, w); L.hitT -= dt; L.hp = Math.min(1, L.hp + dt * .016); if (L.in && (v71Skin(dt, L, w) || v71Dog(dt, L, w))) return; v71Sound(dt, L, w); if (w.nook && w.sprites.some(o => o.use === 'v71nook' && Math.hypot(o.x - cam.x, o.y - cam.y) < 7)) v71Say('nook', '……草の匂いがする。コンクリートの地下に、草なんて、あるはずがないのに。', 5); v71Hints(dt, L, w);
  fxFilter = L.hp < .8 ? `brightness(${(.62 + L.hp * .45).toFixed(2)})` : ''; setPrompt(useLabel());
}
// 目の高さ：階段の段に合わせる。天井より高いあいだは、マス目の部屋を描かない
function v71Height(L, w, dt) {
  const z = cam.y < V71.BOT + .1 ? v71StairZ(cam.y) : 0, h = w.eye + (dt >= 1 ? z : Math.ceil(z / V71.RISE - .001) * V71.RISE); L.h += (h - L.h) * (dt >= 1 ? 1 : 1 - Math.exp(-dt * 11)); cam.h = L.h; w.base71.on = cam.h > .985; for (const s of w.shafts) if (s.slab) s.slab.hidden = !w.base71.on;
}
// つなぎ目：横は一周、奥は同じ地形のくり返し。まわりの物も、いっしょに移す
function v71Wrap(L, w) {
  let dx = 0, dy = 0; if (cam.x < V71.M) dx = V71.P; else if (cam.x >= V71.M + V71.P) dx = -V71.P; if (cam.y > V71.Y1) { dy = -V71.Q; L.deep++; } else if (L.deep > 0 && cam.y < V71.Y1 - V71.Q - 2) { dy = V71.Q; L.deep--; } if (!dx && !dy) return;
  cam.x += dx; cam.y += dy; w.offY = L.deep * V71.Q; for (const o of [L.skin, L.dog, L.ghostQ, L.ghost]) if (o) { o.x += dx; o.y += dy; } if (dx || dy) for (const f of w.feet) { f.x += dx; f.y += dy; for (const q of f.q) for (let k = 0; k < 12; k += 3) { q.P[k] += dx; q.P[k + 1] += dy; } }
  const big = L.deep > 2 ? L.deep - 2 : 0; if (big) { L.deep = 2; w.offY = 2 * V71.Q; }          // 奥は 3 回ぶんまで数える。どれだけ進んでも、戻る道のりは長くなりすぎない
}
// 来た階段は、離れて目を離すと消える
function v71Shut(L, w) {
  if (!L.in || L.msg.shut) return; const e = w.entry, dx = v71Wd(e.c - cam.x), dy = V71.WY - cam.y, d = Math.hypot(dx, dy), see = (dx * Math.cos(cam.a) + dy * Math.sin(cam.a)) / d; if (!(d > 2.4 && see < .1) && d < 13) return;
  L.msg.shut = 1; v71Seal(w); noiseHit(.5, 'lowpass', 140, 1, .3, .02); setTimeout(() => { if (v71On(L) && state === 'game') { L.quiet = 0; v71Say('gone', '……うしろの階段が、無い。あるのは、右にも左にも、どこまでも続く壁だけだ。', 6); } }, 1300);
}

// ================= いるもの =================
// 仕切りが無いので、まっすぐ歩く。置いてある物には、少しだけ避ける力が働く
function v71Move(o, a, s, w) {
  let vx = Math.cos(a), vy = Math.sin(a); for (const b of w.solids) { const x = Math.max(b.x0, Math.min(b.x1, o.x)), y = Math.max(b.y0, Math.min(b.y1, o.y)), dx = o.x - x, dy = o.y - y, d = Math.hypot(dx, dy); if (d < .5) { const k = (.5 - d) * 4 / (d + .05); vx += dx * k - dy * k * .6; vy += dy * k + dx * k * .6; } }
  const l = Math.hypot(vx, vy) || 1; o.x += vx / l * s; o.y = Math.max(V71.WY + .35, o.y + vy / l * s);
}
// 遠くなりすぎたら、闇の中の、見えない所に置き直す
function v71Far(o, d, L) { if (d < 62) return; for (let k = 0; k < 20; k++) { const a = Math.random() * 6.283, x = cam.x + Math.cos(a) * 40, y = cam.y + Math.sin(a) * 40; if (y > V71.WY + 9 && y < V71.MH - 6) { o.x = x; o.y = y; o.st = 'walk'; return; } } }
function v71Roam(o, dt, sp, w, y0) { if ((o.gt -= dt) < 0) { o.gt = 4 + Math.random() * 6; o.ga += (Math.random() - .5) * 2; } if (o.y < y0 && Math.sin(o.ga) < 0) o.ga = -o.ga; o.a = z01Turn(o.a, o.ga, dt * 2.5); v71Move(o, o.a, sp * dt, w); }
function v71Bite(L, o, dx, dy, d, text, end) {
  L.hitT = 2; L.hp -= .55; doGlitch(.7); staticBurst(.25, .2); noiseHit(.25, 'lowpass', 260, 1, .7, .004); for (let k = 0; k < 8; k++) if (!blockedAt(cam.x - dx / d * .07, cam.y - dy / d * .07)) { cam.x -= dx / d * .07; cam.y -= dy / d * .07; }
  if (L.hp <= 0) { v71Dead(L, end); return true; } L.quiet = L.t + 3; toast(text, 3); return false;
}
const v71Lit = () => videoLight > .1;
function v71Skin(dt, L, w) {
  const S = L.skin; S.t += dt; const dx = S.x - cam.x, dy = S.y - cam.y, d = Math.hypot(dx, dy) || .01, lit = v71Lit() || w.lamps.some(l => Math.hypot(l[0] - cam.x, l[1] - cam.y) < 1.6), front = Math.cos(S.a) * -dx + Math.sin(S.a) * -dy > -.1 * d, sees = d < (lit ? 11 : 1.9) && (front || d < 3); S.part.x = S.x; S.part.y = S.y;
  const go = st => { S.st = st; S.t = 0; S.run = st === 'chase'; }; v71Far(S, d, L);
  if (S.st === 'walk') {
    // 明かりは、遠くからでも見えている。まっすぐではなく、少しずつ寄ってくる
    if (lit && d < 34 && d > 9 && L.t > 25) S.ga = z01Turn(S.ga, Math.atan2(-dy, -dx), dt * .22); v71Roam(S, dt, .62, w, V71.WY + 5); S.ph += .62 * dt * 7;
    if (sees && L.t > 14 && !cheat.god) { go('chase'); S.lost = 0; growl(); noiseHit(1.1, 'bandpass', 1300, 3, .28, .05); doGlitch(.22); L.quiet = 0; if (!v71Say('skin', '人……ではない。人の皮をかぶった何かが、明かりを見ている。……ライトを消して、離れろ。', 5)) toast('見つかった。……明かりを消して、離れろ。', 3); return false; }
    if (d < 14 && (S.voice -= dt) < 0 && actx) { S.voice = 8 + Math.random() * 6; const o = soundFrom(Math.atan2(dy, dx), 800); if (o) z01Breath(o, .28 * (1 - d / 15)); }
  } else if (S.st === 'chase') {
    S.lost = sees ? 0 : S.lost + dt; const a = Math.atan2(-dy, -dx); if (S.lost < .8) S.ga = a; S.a = z01Turn(S.a, S.ga, dt * 6); v71Move(S, S.a, 1.92 * dt, w); S.ph += 1.92 * dt * 5.4; if ((L.beat -= dt) < 0) { L.beat = .42 + d * .05; heartbeat(.28); if (d < 9) noiseHit(.07, 'lowpass', 190, 1, .36 * (1 - d / 10), .004); }
    if (S.lost > 3.4 || cam.y < V71.BOT) { go('walk'); S.gt = 7; S.ga = S.a; if (cam.y >= V71.BOT) toast('足音が、別のほうへ遠ざかっていく。……見失ったらしい。', 3.5); return false; }
    if (d < .66 && L.hitT <= 0 && !cheat.god) { go('stun'); return v71Bite(L, S, dx, dy, d, '長い爪が、体をかすめた。……次は、もたない。', '長い指が、肩に食い込んだ。<br>……白黒の映像の中で、それはカメラを拾い、撮影者の顔をして笑った。'); }
  } else if (S.t > 1.6) go('chase');
  return false;
}
function v71Dog(dt, L, w) {
  const D = L.dog; D.t += dt; const dx = D.x - cam.x, dy = D.y - cam.y, d = Math.hypot(dx, dy) || .01, a = Math.atan2(-dy, -dx), aim = (dx * Math.cos(cam.a) + dy * Math.sin(cam.a)) / d, loud = L.sp > 1.75 ? 13 : L.sp > .3 ? 4.2 : 0, hear = d < loud && cam.y > V71.WY, lamp = v71Lit() && d < 6.5 && aim > .9; D.part.x = D.x; D.part.y = D.y;
  const go = st => { D.st = st; D.t = 0; D.run = st !== 'walk' && st !== 'sniff'; }; D.low += ((D.st === 'sniff' ? 1 : 0) - D.low) * Math.min(1, dt * 4); D.eye = v71Lit() && d < 13 ? 1.5 : .12; v71Far(D, d, L);
  const flee = () => { go('flee'); noiseHit(.5, 'bandpass', 760, 5, .24, .02); setTimeout(() => noiseHit(.35, 'bandpass', 980, 6, .16, .02), 190); if (!v71Say('dogl', '光を向けると、悲鳴を上げて離れていった。……ライトを、怖がっている。', 4.5)) return; };
  if (D.st === 'walk') {
    v71Roam(D, dt, .8, w, V71.WY + 4); D.ph += .8 * dt * 9; if (hear && L.t > 20 && !cheat.god) { go('sniff'); D.a = a; D.ga = a; growl(); L.quiet = 0; v71Say('dog', '暗闇で、爪の音が止まった。……足音を、聞かれている。動くな。', 4.5); }
    if (d < 15 && (D.voice -= dt) < 0 && actx) { D.voice = 7 + Math.random() * 5; for (let k = 0; k < 5; k++) setTimeout(() => { if (v71On(L)) { const o = soundFrom(Math.atan2(D.y - cam.y, D.x - cam.x), 2600), t = actx.currentTime, s = actx.createBufferSource(), g = actx.createGain(); s.buffer = noiseBuf; g.gain.setValueAtTime(.2 * (1 - Math.min(1, d / 16)), t); g.gain.exponentialRampToValueAtTime(.0005, t + .03); s.connect(g); g.connect(o); s.start(t, Math.random(), .05); } }, k * 130); }
  } else if (D.st === 'sniff') {      // 身を低くして、聞き耳を立てる。動けば来る。じっとしていれば、離れていく
    D.a = z01Turn(D.a, a, dt * 3); if (lamp && D.t > .4) flee(); else if (hear && D.t > 1.3) { go('chase'); D.lost = 0; growl(); doGlitch(.18); } else if (D.t > 5.5) { go('walk'); D.ga = a + Math.PI + (Math.random() - .5); D.gt = 9; if (d < 10) toast('爪の音が、離れていく。……気付かれなかった。', 3.5); }
  } else if (D.st === 'chase') {
    D.lost = hear ? 0 : D.lost + dt; if (D.lost < .5) D.ga = a; D.a = z01Turn(D.a, D.ga, dt * 5); v71Move(D, D.a, 2.55 * dt, w); D.ph += 2.55 * dt * 5; if ((L.beat -= dt) < 0) { L.beat = .4 + d * .05; heartbeat(.26); }
    if (lamp) flee(); else if (D.lost > 2.6 || cam.y < V71.BOT) { go('sniff'); } else if (d < .7 && L.hitT <= 0 && !cheat.god) { flee(); L.quiet = 0; return v71Bite(L, D, dx, dy, d, '腕に、歯が食い込んだ。……振りほどいた。次は、もたない。', '暗闇から飛びかかった重みに、押し倒された。<br>……映像の終わりに、四つ足で立ち上がる、撮影者の影が映っている。'); }
  } else { D.a = z01Turn(D.a, a + Math.PI, dt * 8); v71Move(D, D.a, 2.7 * dt, w); D.ph += 2.7 * dt * 5; if (D.t > 5) { go('walk'); D.ga = D.a; D.gt = 10; } }
  return false;
}

// ================= 音と、気配 =================
function v71Sound(dt, L, w) {
  // 14〜16 時間おきに響く音。テープでは 1 時間を 1 分に縮めて、14〜16 分おきに鳴らす。初めの 1 回だけは、早めに鳴る
  if (L.in && (L.boom -= dt) < 0) { L.boom = 840 + Math.random() * 120; v71Boom(L); }
  if ((L.amb -= dt) < 0) { L.amb = 10 + Math.random() * 12; if (Math.random() < .6) noiseHit(5, 'lowpass', 130, .8, .06, 2); else { const f = 500 + Math.random() * 500; noiseHit(.05, 'bandpass', f, 9, .06, .002); setTimeout(() => { if (v71On(L)) noiseHit(.3, 'bandpass', f, 6, .018, .02); }, 420); } }
  v71Echo(dt, L, w); if (!L.in) return;
  // 遠くの人影：明かりの届かない所に、一度か二度だけ立つ。害は無い
  const G = L.ghostQ, g = L.ghost; if (g) { g.t += dt; const d = Math.hypot(G.x - cam.x, G.y - cam.y), out = g.t > 7 || d < 5; G.k = Math.max(0, Math.min(.8, G.k + dt * (out ? -1.6 : .5))); if (G.k > .4) v71Say('gh', '明かりの端に、だれかが立っていた。……前にも、別の地下で見た気がする。', 5); if (out && G.k <= 0) L.ghost = null; }
  else if ((L.ghostT -= dt) < 0 && L.skin.st === 'walk' && L.dog.st === 'walk') { const l = w.lamps.find(l => { const d = Math.hypot(l[0] - cam.x, l[1] - cam.y); return d > 7 && d < 17; }); L.ghostT = l ? 260 + Math.random() * 120 : 3; if (l) { const a = Math.atan2(l[1] - cam.y, l[0] - cam.x), x = l[0] + Math.cos(a) * 1.1, y = Math.max(V71.WY + .5, l[1] + Math.sin(a) * 1.1); L.ghost = { x, y, t: 0 }; G.x = x; G.y = y; G.k = 0; G.q = z01Body(w, { x, y, a: a + Math.PI, ph: 0 }); } }
}
function v71Boom(L) {
  for (const [o, v] of [[0, 1], [1300, .5], [2900, .25]]) setTimeout(() => { if (!v71On(L)) return; blip(41, 2.6, 'sine', .3 * v); blip(62, 1.7, 'sine', .14 * v); noiseHit(2.4, 'lowpass', 90, 1, .5 * v, .04); if (v === 1) padRumble(.5, .2, .6); }, o);
  if (!settings.calm) doGlitch(.12); setTimeout(() => { if (v71On(L) && state === 'game') { L.quiet = 0; v71Say('boom', '床の底から、大きな音が響いた。……どこから鳴ったのか、方向が分からない。', 5.5); } }, 2100);
}
// 足音が、壁のほうから返ってくる。遠いほど遅く、小さく返る
function v71Echo(dt, L, w) {
  if (!actx || cam.y < V71.WY || L.sp < .5) return; if ((L.echo -= dt) > 0) return; L.echo = 1.5; const d = cam.y - V71.WY + L.deep * V71.Q; if (d < 5) return; const v = Math.max(.035, .13 / (1 + d * .03));
  setTimeout(() => { if (!v71On(L)) return; const o = soundFrom(-Math.PI / 2, 1100, 2), t = actx.currentTime, s = actx.createBufferSource(), g = actx.createGain(); s.buffer = noiseBuf; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + .22); s.connect(g); g.connect(o); s.start(t, Math.random(), .25); }, Math.min(900, 120 + d * 9));
  if (d > 14) v71Say('echo', '壁が、見えなくなった。……足音の響きが、一つの方向からだけ返ってくる。壁は、そちらだ。', 6);
}
function v71Hints(dt, L, w) {
  if (!L.in) { if (cam.y > V71.LAND + .8) v71Say('head', '梁に、「頭上注意」の札。……段の縁が、ひどく欠けている。', 4.5); return; } if (!L.msg.shut) return;
  if (!v71Lit() && !vlight.battery) v71Say('bat', '電池が切れた。……ランタンの明かりを探せ。そばに、だれかが電池を残している。', 5);
  const lm = w.lamps.find(l => Math.hypot(l[0] - cam.x, l[1] - cam.y) < 15); if (lm) v71Say('lamp', '暗闇の先に、小さな明かりが見える。……だれかが、ランタンを置いていったらしい。', 5);
  if (w.tracks.some(o => o.kind === 'shoe' && Math.abs(o.x - cam.x) < 1 && Math.abs(o.y - cam.y) < 1)) v71Say('trk', '積もった埃に、古い足跡が残っている。……壁に沿って、続いている。', 5);
  if (cam.y < 14 && !L.deep && Math.abs(v71Wd(w.exit.c - cam.x)) < 8) v71Say('ex', '壁の先に、薄い光がもれている。……上りの階段だ。', 5);
  if (L.walk > 45) v71Say('big', '柱が、一本も無い。……これだけの天井を、何が支えているのだろう。', 5); if (L.walk > 130) v71Say('far', '歩いても、歩いても、何も変わらない。……壁から離れないほうがいい。', 5);
}

// ================= 触れるもの =================
const v71Ok = () => scene === 'level71' && l71 && !l71.busy;
const V71_NOTE = ['「壁から離れた所に、倒れかかった板のすき間がある。コンクリートなのに、草が生えている。奥から、風が来る」', '「皮をかぶったものは、明かりを見て寄ってくる。見られたら、明かりを消して、静かに離れろ」', '「犬のようなものは、足音を聞いている。走るな。近くに来たら、止まるか、ライトを向けろ」', '「十四時間から十六時間おきに、床が鳴る。どこから響いているのか、だれも突き止めていない」', '「遠くに、Level -1 で見たものと同じ影が立っていた……と思う。自信は、無い」'];
SPRITE_LABEL.v71box = s => v71Ok() && cam.y > V71.WY ? s.g.took ? '[E] 箱の貼り紙を読む' : '[E] 箱の電池をもらう' : '';
SPRITE_USE.v71box = s => { const L = l71; if (!v71Ok()) return; L.quiet = L.t + 5; if (!s.g.took) { addBattery(1); v71Took(level71, s.g); noiseHit(.12, 'bandpass', 1400, 3, .2, .004); toast('電池を入れ替えた。……箱に、貼り紙がある。\n「電池を置いていく。壁を右か左へ、ずっとたどれ。離れるな」', 6); } else { rustle(); toast('「電池を置いていく。壁を右か左へ、ずっとたどれ。離れるな」', 5); } };
SPRITE_LABEL.v71camp = s => v71Ok() ? s.g.took ? '[E] 手帳を読む' : '[E] 残された荷物を調べる' : '';
SPRITE_USE.v71camp = s => { const L = l71, g = s.g; if (!v71Ok()) return; rustle(); if (g.note === undefined) g.note = L.notes++ % V71_NOTE.length; L.quiet = L.t + 6.5; let a = ''; if (!g.took) { addBattery(.6); L.hp = 1; v71Took(level71, g); a = '電池と、アーモンドウォーターが残っていた。……手帳に、こう書いてある。\n'; } toast(a + V71_NOTE[g.note], 6.5); };
SPRITE_LABEL.v71in = () => v71Ok() && cam.y < V71.LAND + .35 && !l71.in ? '[E] 扉を開ける' : '';
SPRITE_USE.v71in = () => { if (!v71Ok()) return; noiseHit(.2, 'bandpass', 420, 4, .35, .003); toast('びくともしない。……向こう側から、板を打ちつける音がする。', 4.5); };
SPRITE_LABEL.v71up = () => v71Ok() && cam.y < V71.LAND + .35 ? '[E] 扉を開ける' : '';
SPRITE_USE.v71up = () => { if (!v71Ok()) return; noiseHit(.3, 'bandpass', 480, 4, .3, .005); v71Out('扉を押し開けた。……白い光と、忘れていた色が、いっぺんに目に飛びこんでくる。', '#fff', () => { v71Clean(); enterLevel4('l71'); }); };
SPRITE_LABEL.v71nook = () => v71Ok() ? '[E] 暗がりに、身をかがめて入る' : '';
SPRITE_USE.v71nook = () => { if (!v71Ok()) return; rustle(); v71Out('コンクリートのすき間へ、身をかがめて入った。……奥に、草の匂いがする。', '#000', () => { v71Clean(); enterLevel72('l71'); }); };
SPRITE_LABEL.v71gray = () => v71Ok() ? '[E] 変な扉を開ける' : '';
SPRITE_USE.v71gray = () => { if (!v71Ok()) return; noiseHit(.9, 'bandpass', 300, 6, .2, .2); const tx = '壁も無い所に立つ、扉を開けた。……向こうは、ここよりも、もっと深い灰色だ。', L = l71; v71Out(tx, '#6a6a6a', () => l20Gate(V71_GRAY, tx, () => { if (!v71On(L)) return; L.busy = false; state = 'game'; fadeTo(0, 1); }, 'l71', v71Clean)); };
function v71Out(text, col, f) { const L = l71; L.busy = true; state = 'transition'; setPrompt(''); toast(text, 4.5); fadeTo(1, 1.6, col); setTimeout(() => { if (v71On(L)) f(); }, 2300); }
function v71Clean() { animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.zoom = cam.tzoom = 1; cam.pitch = 0; }
function v71Dead(L, text) {
  if (L.dead) return; L.dead = L.busy = true; state = 'transition'; setPrompt(''); doGlitch(1); staticBurst(.7, .28); noiseHit(.8, 'lowpass', 160, 1, .7, .01); const h0 = L.h; let t = 0; animFn = dt => { t += dt; L.h = cam.h = Math.max(.1, h0 - t * .4); }; fadeTo(1, 1.1);
  setTimeout(() => { if (!v71On(L)) return; v71Clean(); unlockMouse(); showMsg(`<div>SIGNAL LOST</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => MP.active ? (forcedSeed = level71.seed, enterLevel71('rewind')) : backToTitle()); }, 1900);
}

// ================= 白黒 =================
// w.bw：色の抜け具合（0〜1）。暗い所は黒くつぶし、明るい所は少し持ち上げて、古い写真の調子にする
const V71_TONE = Uint8Array.from({ length: 256 }, (_, i) => { const v = i / 255; return Math.max(0, Math.min(255, (v + (v * v * (3 - 2 * v) - v) * .45) * 262)); });
function v71Post(w) { const k = w.bw * 256 | 0, q = 256 - k; if (k < 1) return; for (let i = 0, n = W * H; i < n; i++) { const c = buf[i], r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255, y = V71_TONE[(r * 77 + g * 151 + b * 28) >> 8] * k; buf[i] = 0xff000000 | ((b * q + y) >> 8) << 16 | ((g * q + y) >> 8) << 8 | ((r * q + y) >> 8); } }

// ================= 入口：Level 4 の、板でふさがれた扉 =================
// 有志がふさいだ扉。板を 3 枚はずすと、開けられる（js/world/level71map.js の L4O.base71）
const v71Plank = s => s.o.n71;
SPRITE_LABEL.base71 = s => scene !== 'level4' ? '' : v71Plank(s) ? `[E] 打ちつけられた板をはずす（あと ${v71Plank(s)} 枚）` : '[E] 扉を開けて、階段を下りる';
SPRITE_USE.base71 = s => {
  const w = world; if (scene !== 'level4' || state !== 'game') return;
  if (s.o.n71) { s.o.n71--; noiseHit(.3, 'bandpass', 900, 5, .3, .004); setTimeout(() => noiseHit(.2, 'lowpass', 300, 1, .4, .003), 260); toast(['板が、全部はずれた。……扉のすき間から、冷たい、埃のにおいのする空気がもれてくる。', 'もう 1 枚。……釘が、きしみながら抜けた。', '板の裏に、書いてある。「見つけた人へ。ふさいでおいてください」'][s.o.n71], 4.5); return; }
  state = 'transition'; setPrompt(''); noiseHit(.5, 'bandpass', 380, 4, .26, .06); toast('扉の向こうは、下りの階段だった。……明かりは、下までは届いていない。', 4); fadeTo(1, 1.3); setTimeout(() => { if (scene !== 'level4' || world !== w) return; animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.pitch = 0; enterLevel71('l4'); }, 1900);
};
