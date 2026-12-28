// ---------- The T4g G 4M3 η（鬼ごっこ） ----------
// ・さまざまな部屋が乱雑につながる、巨大な空間。逃げるものたち（L.men）を全員倒すと、比較的安全な階層へ出る。ほかに、歩いて出る道は無い
// ・逃げるものが、閉じた扉を開けるたびに、その先が新しい空間に作り替わり、数（L.n）が 1 増える。数でセクション（TG_SEC）が進む
//   Ⅰ 明け方 0 / Ⅱ 昼間 50（熱い硝子・毒の噴水）/ Ⅲ 夕暮れ 150（隠れる）/ Ⅳ 夜間 175（襲ってくる・水が凍らせる）/ Ⅴ 深夜 230（凍えていく）/ Ⅵ 明日 280（赤い糸が出る）/ Ⅶ 赤口 290（正気が減る）
// ・攻撃は [E]。武器は床に落ちている。相手は疲れず、ひるまない。こちらは殴られても傷つかず、突き飛ばされるだけ
// ・終わり方：熱・毒・凍えで倒れる ／ 赤口で正気を失う
// ・入口：Level 6 で、自分の幻聴の声に返事をする ／ Level 334η で錯乱する。Level 6η・4635η・影に名前を付ける道は未作成
// ・出口：全員倒す → TG_OUTS のどれか ／ マンホールに落ちる → The Void
// ・マルチプレイ：逃げるものは人数ぶん（4 体まで）。それぞれの画面で動く。空間は作り替えず、数だけが進む
let leveltag = null, vtagL = null;
const TG_OUTS = ['Level 11', 'Level 37', 'Level 107 η', 'Level 393 η', 'Level 3645 η', 'Level -382 η'], TG_HP = 14;
const tgOn = L => scene === 'leveltag' && vtagL === L, tgLater = (L, ms, f) => setTimeout(() => { if (tgOn(L)) f(); }, ms), tgOk = () => scene === 'leveltag' && vtagL && !vtagL.busy && state === 'game';
const tgSay = (id, s, sec = 4.5) => { const L = vtagL; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + .8; toast(s, sec); return true; };
const tgAng = a => Math.atan2(Math.sin(a), Math.cos(a)), tgDist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function enterLeveltag(how) {
  const w = leveltag = buildLeveltag(levelSeed()); w.seed = lastSeed; world = w; scene = 'leveltag'; animFn = null; fxFilter = ''; moveMul = 1; vlight.on = false;
  const L = vtagL = { how, t: 0, msg: {}, quiet: 0, busy: false, n: 0, sec: 0, hp: 1, hurtT: 0, cold: 0, mad: 0, cd: 0, melee: null, gun: 0, string: 0, fast: 0, pvx: 0, pvy: 0, men: [], chime: 3, beat: 0, wind: 1, wifi: false };
  setLevelName('THE T4G G 4M3η'); saveProgress('leveltag'); placePlayer(w.spawn);
  const n = MP.active ? Math.min(4, 1 + MP.peers.size) : 1, st = w.start; for (const e of st.edges) if (e.a === st && !e.ax) tgDoor(w, e, false, 0); tgFlat(w);
  for (let k = 0; k < n; k++) { const g = { x: st.x + 3.4 - k * .8, y: st.y + (k ? (k & 1 ? .8 : -.8) : 0), a: -Math.PI / 2, ph: k, run: 0, atk: 0, wave: 0, fall: 0, hold: k & 1, hp: TG_HP, path: [], idle: 9, dash: 0, cd: 0, hitT: 0, bind: 0, wait: 0, step: 0, gift: false, dead: false }; g.part = { x: g.x, y: g.y, r: .6, far: 40, q: [], dyn: () => tgMan(w, g) }; w.parts.push(g.part); L.men.push(g); }
  tgLook(L, w, 1); state = 'transition'; if (!settings.calm) doGlitch(.4); fadeTo(0, 2.2); tgLater(L, 1000, () => { if (state === 'transition' && !L.busy) state = 'game'; });
  const m = { rewind: '……テープは、ここから続いている。廊下の先に、だれかが立っている。', l6: '返事をすると、声が、笑った。……目を開けると、明るい廊下に立っていた。', l334: '……もういいよ。そう言ったのは、自分だった。目の前に、知らない廊下がある。' };
  tgLater(L, 1700, () => { L.quiet = L.t + 6; toast(m[how] || '知らない廊下だ。……突き当たりに、黒い人影が立っている。', 5); });
}

function updateLeveltag(dt) {
  const L = vtagL, w = leveltag; if (!L || !w) return; L.t += dt; tgLook(L, w, dt * .4);
  for (const g of L.men) { if (g.fall && g.fall < 1) g.fall = Math.min(1, g.fall + dt * 1.6); g.part.x = g.x; g.part.y = g.y; }
  if (state !== 'game' || L.busy) return;
  for (const k of ['cd', 'hurtT', 'fast']) L[k] = Math.max(0, L[k] - dt); moveMul = (L.fast > 0 ? 1.12 : 1) * (1 - Math.max(0, L.cold - .5) * .5);
  if (L.pvx || L.pvy) { const r = .001; for (const [x, y] of [[cam.x + L.pvx * dt, cam.y], [cam.x, cam.y + L.pvy * dt]]) if (!blockedAt(x, y)) { cam.x = x; cam.y = y; } const f = Math.exp(-dt * 5); L.pvx *= f; L.pvy *= f; if (Math.abs(L.pvx) + Math.abs(L.pvy) < .05 + r) L.pvx = L.pvy = 0; }
  const s = L.slot = tgSlotAt(w, cam.x, cam.y); if (!s.seen) { s.seen = true; const K = TG_KIND[s.kind]; if (K.say && L.t > 12) tgSay('k' + s.kind, K.say, 4.5); }
  for (const g of L.men) if (!g.dead) tgRun(dt, L, w, g); if (!tgOn(L) || L.busy) return;
  tgBody(dt, L, w, s); if (!tgOn(L) || L.busy || state !== 'game') return; tgAir(dt, L, w, s);
  if (L.t > 14 && !L.msg.how) tgSay('how', L.melee ? '逃げていく。……倒さないかぎり、ここからは出られない。なぜか、そう分かる。' : '床に、鉄パイプが落ちている。……あれを倒さないかぎり、出られない。なぜか、そう分かる。', 5.5);
  if (L.n >= 6) tgSay('open', '開いたままの扉がある。……あれが、通った跡だ。', 4.5); if (L.t > 100) tgSay('clock', '時計は、止まったままだ。……電波だけが、いっぱいに入っている。鍵の無い Wi-Fi だ。', 5);
  setPrompt(useLabel());
}
// 明るさ・霧・空を、いまのセクションへ少しずつ寄せる
function tgLook(L, w, k) {
  k = Math.min(1, k); const S = TG_SEC[L.sec], red = L.sec === 5 ? Math.min(1, (L.n - 280) / 10) * .8 : 0, mix = (a, b) => a + (b - a) * k, to = (c, r) => c.map((v, i) => v + (r[i] - v) * red);
  lightLevel = k >= 1 ? S.light : mix(lightLevel, S.light); w.fogK = mix(w.fogK, S.fogK + red * .05); const f = to(S.fog, TG_SEC[6].fog), y = to(S.sky, TG_SEC[6].sky); w.fog = w.fog.map((v, i) => mix(v, f[i])); w.sky = w.sky.map((v, i) => mix(v, y[i])); w.skyLow = w.fog;
  fxFilter = L.sec === 6 ? 'sepia(.75) hue-rotate(-42deg) saturate(2.6)' : red > .1 ? `sepia(${(red * .7).toFixed(2)}) hue-rotate(${(-40 * red).toFixed(0)}deg) saturate(${(1 + red * 1.3).toFixed(2)})` : L.sec === 4 ? 'saturate(.55) hue-rotate(8deg)' : L.sec === 2 ? 'sepia(.28) saturate(1.2)' : '';
}

// ================= 逃げるもの =================
const TG_TURN = ['', '明るくなった。……息が苦しいほど、暑い。逃げるものが、遠くから、こちらを見ている。', '日が傾いた。……どこからか、チャイムが聞こえる。早く、帰らないと。', '夜だ。……足音が、近づいてくる。逃げていたはずのものが、こちらへ。', '寒い。壁も床も、白く凍っている。……じっとしていると、動けなくなる。', '朝のような明るさが戻った。……空気が、わずかに赤い。これが、最後の機会かもしれない。', '空が、赤い。雨も、赤い。……考えが、まとまらない。'];
function tgCount(L, w) {
  L.n++; const k = tgSecOf(L.n); if (k === L.sec) return; L.sec = k; for (const g of L.men) { g.wait = 0; g.gift = false; } L.cold = k > 3 ? L.cold : 0; L.quiet = 0; tgSay('sec' + k, TG_TURN[k], 6); thump(0); if (k === 6 && !settings.calm) doGlitch(.5);
}
// 扉を開ける。閉じた扉なら、その先を作り替える
function tgPass(L, w, g, e, to) {
  const d = tgDist(e, cam); if (e.open) return; const a = Math.atan2(e.y - cam.y, e.x - cam.x) - cam.a, v = Math.max(.01, .2 / (1 + d * .16)); oddNoise(a, .16, 'lowpass', 300, 1, v * 2.2, .004); oddNoise(a, .3, 'bandpass', 760, 4, v * .5, .05);
  const free = !MP.active && L.slot !== to && !L.men.some(m => m !== g && !m.dead && tgSlotAt(w, m.x, m.y) === to);
  if (free) {
    for (const o of to.edges) { if (o === e || [cam, ...L.men].some(m => tgDist(m, o) < 1.1)) continue; tgDoor(w, o, false, tgPickGen(w.R, L.sec)); }
    tgRoom(w, to, tgPickKind(w.R, e.gen, L.sec), L.sec);
  }
  tgDoor(w, e, true); tgFlat(w); tgCount(L, w);
}
// 次の扉を選ぶ。プレイヤーのそばを通る道は避ける
function tgPick(L, w, g, calm) {
  const s = tgSlotAt(w, g.x, g.y); let best = null, bv = -1e9;
  for (const e of s.edges) {
    const o = e.a === s ? e.b : e.a; if (g.from === o && Math.random() < .6 && calm) continue; const pd = tgDist(cam, e), gd = tgDist(g, e); let v = tgDist(o, cam) * .35 + Math.random() * 5 + (e.open ? 0 : 4) + o.edges.length * .8;
    if (L.slot === o) v -= 30; if (L.slot === s && pd < gd + .6) v -= 22; const to = Math.atan2(e.y - g.y, e.x - g.x), pa = Math.atan2(cam.y - g.y, cam.x - g.x); if (tgDist(cam, g) < 4 && Math.cos(to - pa) > .7) v -= 16;
    if (v > bv) { bv = v; best = { e, o, v }; }
  }
  if (!best) return null; const { e, o } = best, off = () => (Math.random() - .5) * .3, onAxis = e.ax ? Math.abs(g.x - s.x) < .4 : Math.abs(g.y - s.y) < .4;
  const D = e.a === s ? 1 : -1, dir = e.ax ? [0, D] : [D, 0]; g.path = [...(onAxis ? [] : [{ x: s.x + (e.ax ? 0 : g.x - s.x > 0 === D > 0 ? g.x - s.x : 0), y: s.y + (e.ax ? (g.y - s.y > 0 === D > 0 ? g.y - s.y : 0) : 0) }]), { x: e.x - dir[0] * .72, y: e.y - dir[1] * .72, e, o }, { x: e.x + dir[0] * .8, y: e.y + dir[1] * .8 }, { x: o.x + off(), y: o.y + off(), end: true }]; g.from = s; return best;
}
function tgRun(dt, L, w, g) {
  const S = TG_SEC[L.sec], d = tgDist(g, cam), sees = d < 11 && pfClear(g.x, g.y, cam.x, cam.y), toMe = Math.atan2(cam.y - g.y, cam.x - g.x), turn = (a, k) => { g.a += tgAng(a - g.a) * Math.min(1, dt * k); };
  for (const k of ['dash', 'cd', 'hitT', 'bind', 'idle']) g[k] = Math.max(0, g[k] - dt); g.wave = 0;
  if (sees && d < 8) tgSay('see', '黒い。……影ではない。輪郭のほかに、何も見えない。なのに、どこか、懐かしい。', 5);
  // 振りかぶって、突き飛ばす
  if (g.atk) { g.atk = Math.max(0, g.atk - dt * 2.6); turn(toMe, 12); g.run *= .8; if (!g.atk) { if (d < 1.35) { const p = 5.2; L.pvx = Math.cos(toMe) * p; L.pvy = Math.sin(toMe) * p; thump(0); noiseHit(.14, 'lowpass', 420, 1, .4, .004); if (!settings.calm) doGlitch(.18); padRumble(.8, .7, .2); L.quiet = 0; tgSay('hit', '殴られて、後ろへ飛ばされた。……痛くない。傷も、ない。この体は、おかしい。', 5); } g.dash = 1.5; g.cd = 4 + Math.random() * 3; g.path = []; tgPick(L, w, g); } return; }
  if (g.bind) { g.run *= .7; g.ph += dt * 9; return; }
  const near = [6.5, 5.5, 3.6, 6.5, 12, 3, 12][L.sec], threat = (sees && d < near) || d < 1.9, always = L.sec === 4 || L.sec === 6;
  // 夜間は、向こうから来る
  if (L.sec === 3 && sees && !g.cd && !g.dash) { if (d < 1.15) { g.atk = 1; return; } g.path = []; tgStep(dt, L, w, g, { x: cam.x, y: cam.y }, 1.95); return; }
  if (!g.path.length) {
    if (threat || always || (!sees && !g.idle)) { const b = tgPick(L, w, g, !threat); if (threat && b && b.v < -8 && d < 1.5 && !g.cd) { g.path = []; g.atk = 1; return; } g.idle = 9 + Math.random() * 6; g.fleeing = threat || always; }
    else {      // 立ち止まって、こちらを見ている
      g.run *= Math.exp(-dt * 6); if (g.run < .05) g.ph = 0; if (sees) turn(toMe, 3); if (L.sec === 5 && sees) { g.wave = L.t; tgSay('wave', '手を、振っている。……こちらに向かって。', 4.5); } if (L.sec === 1 && sees) tgSay('watch', '離れた所で止まって、こちらを見ている。……近づいたぶんだけ、離れる。', 5); return;
    }
  }
  if (threat && !g.fleeing) { g.fleeing = true; g.path = []; tgPick(L, w, g); if (L.sec === 5 && !g.gift) tgGift(w, g); }
  // 行く手をふさがれたら、道を選び直す。逃げ場が無ければ、武器を振る
  if ((g.wait -= dt) < 0) { g.wait = .35; const p = g.path[0]; if (p && d < 2.6 && !g.dash && Math.cos(Math.atan2(p.y - g.y, p.x - g.x) - toMe) > .6) { const b = tgPick(L, w, g); if (d < 1.4 && !g.cd && b && b.v < -8) { g.atk = 1; return; } } }
  const p = g.path[0]; if (!p) return; const v = (g.fleeing || threat ? S.run : 1.05) * (g.dash ? 1.35 : 1);
  if (tgStep(dt, L, w, g, p, v)) { if (p.e && !p.e.open) { g.hold2 = (g.hold2 || 0) + dt; if (g.hold2 < .22) return; g.hold2 = 0; tgPass(L, w, g, p.e, p.o); } g.path.shift(); if (p.end) { g.idle = (g.fleeing ? 3 : 9) + Math.random() * 6; g.fleeing = false; } }
}
// p へ 1 歩。着いたら true。家具はよける。よけられないときは、すり抜ける
function tgStep(dt, L, w, g, p, v) {
  const dx = p.x - g.x, dy = p.y - g.y, l = Math.hypot(dx, dy); if (l < .12) return true; const m = Math.min(l, v * dt), nx = g.x + dx / l * m, ny = g.y + dy / l * m, hit = (x, y) => solid(x, y);
  if (!hit(nx, ny)) { g.x = nx; g.y = ny; } else if (!hit(nx, g.y) && Math.abs(dx) > .05) g.x += Math.sign(dx) * m; else if (!hit(g.x, ny) && Math.abs(dy) > .05) g.y += Math.sign(dy) * m; else { const s = tgSlotAt(w, g.x, g.y); g.path = [{ x: s.x, y: s.y, end: true }]; if ((g.stuck = (g.stuck || 0) + dt) > 1) { g.stuck = 0; g.x = s.x; g.y = s.y; } return false; }
  g.stuck = 0; g.a += tgAng(Math.atan2(dy, dx) - g.a) * Math.min(1, dt * 12); g.run += ((v > 1.4 ? 1 : .35) - g.run) * Math.min(1, dt * 6); g.ph += dt * (v > 1.4 ? 5.4 * v : 5.2);
  if ((g.step -= dt * v) < 0) { g.step = v > 1.4 ? .75 : .5; const d = tgDist(g, cam), k = L.sec === 4 ? .5 : 1; if (d < 26) oddNoise(Math.atan2(g.y - cam.y, g.x - cam.x) - cam.a, .11, 'lowpass', 260 + Math.random() * 60, 1.4, k * (v > 1.4 ? .3 : .1) / (1 + d * .16), .005); }
  return false;
}
function tgGift(w, g) {      // 明日：赤い糸を落としていく
  g.gift = true; const s = tgSlotAt(w, g.x, g.y), x = g.x - s.x, y = g.y - s.y, n0 = s.boxes.length, B = (a, b, c, d, z0, z1, col, o) => s.boxes.push({ x0: s.x + a - c / 2, x1: s.x + a + c / 2, y0: s.y + b - d / 2, y1: s.y + b + d / 2, z0, z1, col, ...o }); tgItemBox(B, 'string', x, y);
  s.sprites.push({ x: g.x, y: g.y, w: .3, h: .3, r: 0, hidden: true, tex: l61Smoke[0], use: 'leveltag_item', slot: s, item: 'string', boxes: s.boxes.slice(n0) }); tgFlat(w); tgSay('gift', '何かを、床に置いていった。……赤い、糸の束だ。', 5);
}

// ================= 攻撃 =================
function tgAim() {
  if (!tgOk() || vtagL.cd > 0) return null; const L = vtagL, M = L.melee ? TG_ITEM[L.melee] : { ja: '素手', dmg: 1, reach: .95, cd: .6 };
  let r = null; for (const g of L.men) { if (g.dead) continue; const d = tgDist(g, cam), a = Math.abs(tgAng(Math.atan2(g.y - cam.y, g.x - cam.x) - cam.a)); if (d > 9 || !pfClear(cam.x, cam.y, g.x, g.y)) continue; if (d < M.reach && a < .75) return { g, d, M, k: 'melee' }; if (L.string && L.sec >= 5 && !g.bind && d < 5 && a < .3) r = { g, d, k: 'string' }; else if (!r && L.gun && a < .1 + .12 / d) r = { g, d, M: TG_ITEM.gun, k: 'gun' }; }
  return r;
}
function tgHit(L, g, dmg) {
  g.hp -= dmg; g.hitT = .3; g.fleeing = true; padRumble(.5, .6, .12); if (!g.bind) g.dash = Math.max(g.dash, 2.2); L.quiet = Math.min(L.quiet, L.t); if (g.hp > 0) { tgSay('hurt', '手ごたえは、ある。……なのに、声も上げず、ひるみもしない。', 4.5); if (g.hp <= 5) tgSay('weak', '黒い輪郭が、ところどころ、薄くなってきた。', 4); return; }
  g.dead = true; g.fall = .01; g.run = 0; g.atk = 0; thump(0); noiseHit(1.4, 'lowpass', 200, 1, .3, .05); const left = L.men.filter(m => !m.dead).length;
  if (left) { L.quiet = 0; toast(`倒れた。音も無く、床の影になっていく。……あと、${left} 人。`, 5); return; }
  L.busy = true; setPrompt(''); toast('倒れた。音も無く、床の影になっていく。……「つかまえた」。言ったのは、自分の声だった。', 5);
  tgLater(L, 4200, () => { state = 'transition'; toast('手の中の物が、消えていく。……明かりが、ゆっくり落ちた。', 4); fadeTo(1, 2); const to = TG_OUTS.filter(n => l20Has(n)), i = Math.random() * to.length | 0; tgLater(L, 2300, () => { fxFilter = ''; moveMul = 1; lightLevel = 1; l20Go(to[i] || 'Level 0', 'leveltag'); }); });
}
FLOOR_USE.unshift({
  label: () => { const a = scene === 'leveltag' && tgAim(); return !a ? '' : a.k === 'string' ? '[E] 赤い糸を投げる' : a.k === 'gun' ? `[E] 撃つ（あと ${vtagL.gun} 発）` : a.M.ja === '素手' ? '[E] 殴る' : `[E] ${a.M.ja}を振る`; },
  use: () => {
    const a = tgAim(), L = vtagL; if (!a) return;
    if (a.k === 'string') { L.string--; L.cd = .5; a.g.bind = 6; a.g.path = []; noiseHit(.25, 'bandpass', 2400, 5, .14, .01); L.quiet = 0; tgSay('bind', '糸が、足にからんだ。……逃げるものが、はじめて、止まった。', 4.5); return; }
    L.cd = a.M.cd; cam.pitch += a.k === 'gun' ? 7 : -4;
    if (a.k === 'gun') { L.gun--; noiseHit(.32, 'lowpass', 1500, .8, .55, .002); noiseHit(.6, 'bandpass', 400, 1, .2, .01); if (Math.random() < .9 - a.d * .07) tgHit(L, a.g, a.M.dmg); else { tgSay('miss', '外れた。', 2); a.g.fleeing = true; } return; }
    noiseHit(.13, 'bandpass', 900, 1.5, .2, .03); tgLater(L, 90, () => { noiseHit(.12, 'lowpass', 300, 1.2, .5, .003); if (!a.g.dead) tgHit(L, a.g, a.M.dmg); });
  },
});
// 扉（だれが開けても、作り替わるのは、逃げるものが開けたときだけ）
TG_GEN.forEach((G, k) => { CELL_USE[TG.D0 + k] = { label: () => tgOk() ? `[E] ${G.ja}を開ける` : '', use: c => { if (!tgOk()) return; const e = leveltag.edges.find(e => e.i === c.i); if (!e || e.open) return; noiseHit(.16, 'lowpass', 320, 1, .3, .004); noiseHit(.3, 'bandpass', 760, 4, .08, .05); tgDoor(leveltag, e, true); tgFlat(leveltag); } }; });
SPRITE_LABEL.leveltag_item = s => tgOk() ? `[E] ${TG_ITEM[s.item].ja}を${s.item === 'water' ? '飲む' : '拾う'}` : '';
SPRITE_USE.leveltag_item = s => {
  if (!tgOk()) return; const L = vtagL, k = s.item, I = TG_ITEM[k], q = s.slot; q.boxes = q.boxes.filter(b => !s.boxes.includes(b)); q.sprites = q.sprites.filter(p => p !== s); tgFlat(leveltag); rustle(); L.quiet = L.t + 3.5;
  if (k === 'water') { L.fast = 14; L.cold = Math.max(0, L.cold - .3); L.mad = Math.max(0, L.mad - .35); L.hp = Math.min(1, L.hp + .5); toast('アーモンドウォーターを飲んだ。……体が、少し軽い。', 3.5); }
  else if (k === 'warm') { L.cold = Math.max(0, L.cold - .6); toast('カイロを、懐に入れた。……あたたかい。', 3.5); }
  else if (k === 'gun') { L.gun += I.n; toast(`拳銃を拾った。……弾は、${L.gun} 発。`, 3.5); }
  else if (k === 'string') { L.string++; toast('赤い糸の束を拾った。……端に、だれかの指の跡がある。投げれば、足を止められそうだ。', 5); }
  else { if (L.melee && TG_ITEM[L.melee].dmg >= I.dmg && L.melee !== k) { toast(`${I.ja}を拾った。……今の物のほうが、よさそうだ。`, 3.5); return; } L.melee = k; toast(`${I.ja}を拾った。`, 3); }
};

// ================= 体 =================
function tgBody(dt, L, w, s) {
  L.hp = Math.min(1, L.hp + dt * .035);
  if (!L.hurtT) for (const h of s.hz) if (Math.hypot(h.x - cam.x, h.y - cam.y) < h.r) {
    if (h.k === 'ice' && L.sec !== 3 && L.sec !== 4) continue; L.hurtT = 1.1; L.hp -= .34; noiseHit(.4, 'highpass', 3000, 1, .2, .01); padRumble(.6, .8, .2); L.quiet = 0; if (!settings.calm) doGlitch(.15);
    const m = { acid: '噴水のしぶきが、腕にかかった。……皮膚が、焼けるように痛い。', hot: '硝子に触れた。……熱い。触れたところが、白くなっている。', ice: '水に触れたとたん、靴が凍りついた。……足の先の、感覚が無い。' }; if (!tgSay('hz' + h.k, m[h.k], 4.5)) toast(h.k === 'ice' ? '……冷たい。' : '……熱い。', 2); if (L.hp <= 0) return tgDead(L, '息を吸うたびに、のどの奥が焼ける。<br>だれかの足音が、すぐそばを、通りすぎていった。'); break;
  }
  if (L.sec === 4) { const mv = Math.hypot(cam.x - (L.lx || cam.x), cam.y - (L.ly || cam.y)) / Math.max(dt, .001); L.cold = Math.min(1, L.cold + dt / (mv > 1.6 ? 420 : 210)); if (L.cold > .45) tgSay('cold1', 'まつげが、凍っている。……あたたかい物を、探さないと。', 4.5); if (L.cold > .8) tgSay('cold2', '足が、動かなくなってきた。', 4); if (L.cold >= 1) return tgDead(L, '床と靴の境目が、もう、分からない。<br>凍った廊下に、足音だけが、遠ざかっていく。'); }
  if (L.sec === 6) { L.mad = Math.min(1, L.mad + dt / 330); if (L.mad > .4) tgSay('mad1', 'どうして、追いかけているのだったか。……それとも、追われているのか。', 5); if (L.mad > .8) tgSay('mad2', '自分の手が、黒い。……光の、せいだ。', 5); if (L.mad >= 1) return tgDead(L, 'もう、だれも追ってこない。<br>黒い手で、次の扉を、開けた。'); }
  L.lx = cam.x; L.ly = cam.y;
}
function tgDead(L, text) {
  if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); staticBurst(.6, .25); const h0 = cam.h; let t = 0; animFn = dt => { t += dt; cam.h = Math.max(h0 - .36, h0 - t * .5); }; fadeTo(1, 1.4);
  tgLater(L, 2100, () => { animFn = null; fxFilter = ''; moveMul = 1; unlockMouse(); showMsg(`<div>SIGNAL LOST</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => MP.active ? (forcedSeed = leveltag.seed, enterLeveltag('rewind')) : backToTitle()); });
}
// 風・チャイム・赤い雨
function tgAir(dt, L, w, s) {
  if ((L.wind -= dt) < 0) { L.wind = 2.2; const o = TG_KIND[s.kind].out, k = L.sec; noiseHit(3, k === 6 && o ? 'highpass' : 'lowpass', k === 6 && o ? 2600 : k === 1 ? 520 : 240, .7, (o ? .05 : .018) * (k === 3 || k === 4 ? 1.7 : 1), 1); }
  if (L.sec === 2 && (L.chime -= dt) < 0) { L.chime = 13; [392, 330, 440, 294, 349, 262].forEach((f, i) => tgLater(L, i * 720, () => oddTone(1.2, [f, f * 2.01], 1.5, .035, 'sine', 1500))); }
  if (L.sec >= 4 && (L.beat -= dt) < 0) { L.beat = 1.3; heartbeat(.12 + .3 * Math.max(L.cold, L.mad)); }
  const rain = L.sec === 6 && TG_KIND[s.kind].out; if (rain && !w.rain) { w.rain = { x: cam.x, y: cam.y, r: 5, far: 9, q: [], dyn: t => { const B = l2Kit(w, [], () => .5), T = snTex().plain; for (let i = 0; i < 70; i++) { const x = Math.floor(cam.x / 6 + 1 - (i * .618 % 1)) * 6 + (i * .618 % 1) * 6 - 3, y = Math.floor(cam.y / 6 + 1 - (i * .381 % 1)) * 6 + (i * .381 % 1) * 6 - 3, z = 1.3 - ((t * 2.6 + i * .37) % 1.35); B.tube([[x, y, z], [x, y, z + .11]], .0035, T, [200, 30, 24], 3); } return B.Q; } }; w.parts.push(w.rain); } else if (!rain && w.rain) { w.parts = w.parts.filter(p => p !== w.rain); w.rain = null; } if (w.rain) { w.rain.x = cam.x; w.rain.y = cam.y; }
}
// マンホール：下は、完全な暗闇
SPRITE_LABEL.leveltag_hole = () => tgOk() ? '[E] 蓋をずらして、下へ降りる' : '';
SPRITE_USE.leveltag_hole = () => {
  if (!tgOk()) return; const L = vtagL; L.busy = true; state = 'transition'; setPrompt(''); noiseHit(.7, 'bandpass', 300, 3, .3, .05); toast('蓋の下は、暗い。……はしごに足をかけたつもりが、何も、無かった。', 4.5); fadeTo(1, 1.8);
  tgLater(L, 2300, () => { fxFilter = ''; moveMul = 1; lightLevel = 1; l20Go('The Void', 'tag'); });
};

// ================= Level 6 からの入口 =================
// 幻聴のひとつが、自分の声で呼ぶ。6 秒のあいだ、返事ができる
let tgVoiceT = -1e9;
const tgVoiceOn = () => scene === 'level6' && state === 'game' && performance.now() - tgVoiceT < 6500;
function tgVoice() { if (!l20Has('The T4g G 4M3 η')) return false; tgVoiceT = performance.now(); l6Call(); toast(pick(['「もういいかい」……自分の声だ。後ろから、聞こえた。', '「おにさん、こちら」……自分の声だ。', '自分の声が、自分を呼んだ。……今、口は開けていない。']), 6); return true; }
FLOOR_USE.push({ label: () => tgVoiceOn() ? '[E] 自分の声に、返事をする' : '', use: () => { if (!tgVoiceOn()) return; tgVoiceT = -1e9; state = 'transition'; setPrompt(''); toast('「……もういいよ」', 3); noiseHit(1.2, 'bandpass', 700, 3, .16, .3); fadeTo(1, 1.8); setTimeout(() => { if (scene === 'level6') { lightLevel = 1; l20Go('The T4g G 4M3 η', 'l6'); } }, 2100); } });
