// ---------- Level 17η（静寂、あるいは喧騒の森） ----------
// ・太陽の昇らない、真っ暗な森。姿のある敵はいない。危険なのは、新月の夜に外にいることと、満月の嵐だけ
// ・月は、着いた日の本物の月と同じ欠け方から始まり、W17_CY 秒でひと回りする（L.ph：0 新月 / .5 満月）。小屋かテントで眠ると、月が進む
// ・新月に近いほど：湿って冷え、遠吠え・茂みの音・笑い声・戸をたたく音などが増える。新月のあいだ、戸を閉めて固定した建物の外にいると、行方不明になる
// ・満月に近いほど：乾いて暖かくなり、何も聞こえなくなる。満月のあいだに森を歩くと、天気（L.wx）ごとに別の階層へ出る。嵐だけは The Void
// ・入口：Level 5η・14η・20η・43η・53η。Level 9η・11η・69η は未作成
// ・出口：N17_EXITS。行き先を作って登録すると、ひとりでに現れる。今あるのは、さまよう → 958（まれに 20η）／ 満月の嵐 → The Void
let level17n = null, l17n = null;
const W17_CY = 900, W17_NEW = .045, W17_FULL = .07;
const N17_EXITS = {
  wander: { to: 'Level 958', x: '木が、途切れた。……見上げると、星が、近すぎる。' }, station: { to: 'Level 20 η', x: '木の間に、灯りが見えた。……駅だ。森の中に、駅がある。' },
  clear: { to: 'Level 15 η', x: '月明かりの中を歩くうちに、木の影が、一本ずつ消えていった。' }, cloud: { to: 'Level 11 η', x: '坂を上りきると、急に視界が開けた。……山の、頂上だ。' }, rain: { to: 'Level 51 η', x: '雨水と一緒に、足もとの土が、下へ下へと流れていく。' }, storm: { to: 'The Void', x: '風が、音ごと消えた。……踏み出した先に、地面が無い。' },
  drizzle: { to: 'Level 9 η', x: '胸の奥が、痛いほど懐かしい。……森が、終わった。' }, back: { to: 'Level 42 η', x: '引き返した。……来た道は、こんなに、暗かっただろうか。' }, rock: { to: 'Level 13 η', x: '岩をつかんで、上へ、上へ。……夜の、山道に出た。' },
  sakura: { to: 'Level 55 η', x: '土の下で、指が、石に当たった。……名前が、彫ってある。' }, oak: { to: 'Level 370 η', x: '樫の幹のうしろへ回ると、幹は、どこまでも太かった。' },
};
const w17On = L => scene === 'level17n' && l17n === L, w17Ok = () => scene === 'level17n' && l17n && !l17n.busy && state === 'game', w17Later = (L, ms, f) => setTimeout(() => { if (w17On(L)) f(); }, ms), w17X = () => cam.x - N14.M, w17Y = () => cam.y - N14.M, w17D = o => Math.hypot(n14W(w17X() - o.x), n14W(w17Y() - o.y));
const w17Say = (id, s, sec = 5) => { const L = l17n; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1.5; toast(s, sec); return true; }, w17Force = (id, s, sec = 5) => { l17n.quiet = 0; return w17Say(id, s, sec); };
// 本物の月の満ち欠け（0 新月 〜 .5 満月）。2000 年 1 月 6 日 18:14（世界時）の新月から数える
const w17Moon = () => { const d = (Date.now() / 864e5 - 10962.7597) / 29.530588; return d - Math.floor(d); };
const w17New = L => Math.min(L.ph, 1 - L.ph) < W17_NEW, w17Full = L => Math.abs(L.ph - .5) < W17_FULL, w17Dark = L => 1 - Math.min(L.ph, 1 - L.ph) * 2;      // w17Dark：1 新月 〜 0 満月
const w17Home = () => level17n.homes.find(h => Math.abs(n14W(w17X() - h.x)) < h.hx && Math.abs(n14W(w17Y() - h.y)) < h.hy + .02) || null;

function enterLevel17n(how) {
  const w = level17n = buildLevel17n(levelSeed()); w.seed = lastSeed; world = w; scene = 'level17n'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const L = l17n = { how, t: 0, ph: how === 'devnew' ? .9 : how === 'devfull' ? .4 : w17Moon(), msg: {}, quiet: 0, busy: false, walk: 0, wild: 0, next: 110, full: 0, lost: 0, ev: 14, amb: 0, step: -1, wx: 'clear', wasFull: false, wasNew: false, drip: 0, rk: 0, flashT: 5, ghosts: [], home: null, seen: 0 };
  w.blockFn = w17Block; w.ghosts = L.ghosts; setLevelName('LEVEL 17η'); saveProgress('level17n'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; cam.h = w.eye + n17Floor(w, w17X(), w17Y()); n14Near(w); w17Sky(1, true); if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .5);
  state = 'transition'; doGlitch(.2); fadeTo(0, 2.8); w17Later(L, 1000, () => { if (state === 'transition' && !L.busy) state = 'game'; });
  const m = { rewind: '……テープは、ここから続いている。暗い森の、石段の下だ。', l5n: '足もとの草が、いつのまにか落ち葉に変わっていた。……空は、もう夜だ。', l14n: '灯りの届かない茂みを抜けると、石段の前に出た。……さっきまでと、匂いが違う。', l43n: '目を開けると、段ボールは無かった。落ち葉の上に、横になっていた。', l53: '暗闇が途切れて、月明かりの石段が見えた。' };
  w17Later(L, 1700, () => { L.quiet = L.t + 6; toast(m[how] || '真っ暗な森だ。茂みの奥へ、石段が上っている。……丸太の手すりだけが、うっすら白い。', 5.5); });
}
function w17Block(x, y) {
  const w = level17n, P = N14.P, bx = n14B(x - N14.M), by = n14B(y - N14.M), cx = w17X(), cy = w17Y();
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const b = w.buck.get(((by | 0) + j + P) % P * P + ((bx | 0) + i + P) % P); if (b) for (const [a, c, r] of b) { const e = Math.hypot(n14W(bx - a), n14W(by - c)); if (e < r + .14 && e < Math.hypot(n14W(cx - a), n14W(cy - c))) return true; } }
  const s = N17S, on = v => v < s.y0 && v > s.y1; if (on(by) && Math.abs(Math.abs(bx - s.x) - 1.02) < .12 && (bx < s.x || by < s.y0 - 2.7) && Math.abs(Math.abs(n14B(cx) - s.x) - 1.02) >= Math.abs(Math.abs(bx - s.x) - 1.02)) return true;      // 手すり
  const dx = x - cam.x, dy = y - cam.y, l = Math.hypot(dx, dy); return l > 1e-5 && !n17Step(cx, cy) && !l17n.home && n17H(w, cx + dx / l * .3, cy + dy / l * .3) - n17H(w, cx, cy) > .36;      // 崖は登れない
}
function w17Step() {
  const w = level17n, k = w.kind[n14I(w17X(), w17Y())], R = Math.random(); if (l17n.home) { noiseHit(.08, 'bandpass', 380 + R * 80, 2.6, .2); noiseHit(.1, 'lowpass', 150, 1, .2); } else if (n17Step(w17X(), w17Y()) || k === 3) { noiseHit(.07, 'bandpass', 1300 + R * 500, 1.6, .12); noiseHit(.1, 'lowpass', 210, 1, .2); } else if (k === 5) { noiseHit(.24, 'bandpass', 700 + R * 400, 1.2, .2, .012); } else if (k === 4) { noiseHit(.2, 'bandpass', 2600 + R * 700, .9, .1, .03); noiseHit(.12, 'lowpass', 170, 1, .14); } else if (k === 6) { noiseHit(.16, 'bandpass', 520 + R * 160, 1.6, .14, .02); } else if (k === 1) { noiseHit(.09, 'bandpass', 850 + R * 300, 1, .09); noiseHit(.12, 'lowpass', 190, 1, .2); } else { noiseHit(.18, 'highpass', 1600 + R * 1100, .8, .085, .012); noiseHit(.12, 'lowpass', 200, 1, .18); }
}

// ================= 月・空・天気 =================
const W17_WX = { clear: [.12, 0], cloud: [.86, 0], rain: [.95, 1], storm: [1.05, 1.8] };
function w17Sky(dt, now) {
  const L = l17n, w = level17n, k = now ? 1 : 1 - Math.exp(-dt * .5), full = w17Full(L), D = w17Dark(L), wet = 1 - l20Sm(w.zone.rain.r - 3, w.zone.rain.r, w17D(w.zone.rain)), W = full ? W17_WX[L.wx] : [.34 + .2 * Math.sin(L.t * .013), 0], lit = l20Sm(0, 1, 1 - D);
  w.cloud += (Math.max(W[0], wet * .8) - w.cloud) * k; L.zoneWet = wet; w.rain += (Math.max(W[1], wet * .42) - w.rain) * k; w.moon.ph = L.ph; w.ml = (.05 + .27 * lit) * (1 - Math.max(0, w.cloud - .4) * .5); w.fogK = .045 + .05 * D * D + w.rain * .02; const F = [9 + lit * 15, 12 + lit * 19, 19 + lit * 27], fl = 1.05; for (let q = 0; q < 3; q++) w.fog[q] = F[q] / Math.min(1, fl) + w.flash * 60;
  const st = Math.round((w.ml + w.flash * .5) * 60); if (now || st !== L.step) { L.step = st; for (const b of w.all) b.L = undefined; }
}
function w17Clock(dt, L, w) {
  const p0 = L.ph; if (MP.active) L.ph = (w17Moon() + Date.now() / 1000 / W17_CY) % 1; else L.ph = (L.ph + dt / W17_CY) % 1;
  const full = w17Full(L), nw = w17New(L);
  if (full && !L.wasFull) { L.full = 0; const r = MP.active ? l9Hash(Math.floor(Date.now() / 1000 / W17_CY), 7, 17) : Math.random(); L.wx = L.dev || (r < .32 ? 'clear' : r < .62 ? 'cloud' : r < .84 ? 'rain' : 'storm'); for (const id of ['fullA', 'wx']) delete L.msg[id]; L.quiet = 0; w17Say('fullA', '満月だ。……音が、ひとつ残らず消えた。自分の息だけが、聞こえる。', 5); }
  if (nw && !L.wasNew) { delete L.msg.n0; delete L.msg.n1; delete L.msg.n2; L.lost = 0; }
  if (L.wasNew && !nw && p0 < .5) { L.quiet = 0; if (L.home && L.home.shut) w17Say('passed' + (L.pass = (L.pass || 0) + 1), '戸の外が、静かになった。……細い月が、出ている。', 5); }
  L.wasFull = full; L.wasNew = nw;
}

// ================= 毎フレーム =================
function updateLevel17n(dt) {
  const L = l17n, w = level17n; if (!L || !w) return; L.t += dt; w.t = L.t; if (state === 'game') w17Clock(dt, L, w); if (w.flash > 0) w.flash = Math.max(0, w.flash - dt * 3.2); w17Sky(dt); for (const c of w.falls) c.t = n17T.fall[(L.t * 9 + c.s | 0) & 3]; w17Ghosts(dt, L); if (state !== 'game' || L.busy) return;
  const P = N14.P, M = N14.M; let ox = 0, oy = 0; if (cam.x < M) ox = P; else if (cam.x >= M + P) ox = -P; if (cam.y < M) oy = P; else if (cam.y >= M + P) oy = -P; if (ox || oy) { cam.x += ox; cam.y += oy; L.px += ox; L.py += oy; n14Near(w); }
  const x = w17X(), y = w17Y(), moved = Math.hypot(cam.x - L.px, cam.y - L.py), k = w.kind[n14I(x, y)], h = L.home = w17Home(); L.walk += moved; if (Math.hypot(cam.x - w.nx, cam.y - w.ny) > 1.5) n14Near(w);
  cam.h += (w.eye + n17Floor(w, x, y) - (k === 5 ? .1 : 0) - cam.h) * (1 - Math.exp(-dt * 10)); moveMul = k === 5 ? .68 : k === 4 ? .84 : 1; L.px = cam.x; L.py = cam.y;
  const D = w17Dark(L), wild = w.clear[(n14B(y) * 2 | 0) * P * 2 + (n14B(x) * 2 | 0)] > .4;
  // ---- 新月：戸を閉めて固定した建物の外にいると、いなくなる ----
  if (w17New(L)) {
    if (h && h.shut) { L.lost = Math.max(0, L.lost - dt * 2); w17Force('n0', '戸の外を、たくさんの何かが、通りすぎていく。……開けては、いけない。', 5.5); }
    else { L.lost += dt; if (L.lost > .5) w17Force('n1', h ? '月が、消えた。……戸が、開いたままだ。閉めて、固定しないと。' : '月が、消えた。……外にいては、いけない。小屋かテントに入って、戸を固定しないと。', 6); if (L.lost > 26) w17Force('n2', '後ろの足音が、自分のものと、重なっていない。', 4); if (L.lost > 48) return w17Lost(L); }
  } else if (D > .8 && L.ph > .5) w17Say('soon', '月が、糸のように細い。……もうすぐ、新月だ。戸の閉まる所を、探したほうがいい。', 6);
  // ---- 満月：森を歩くと、別の階層へ ----
  if (w17Full(L)) {
    if (!h) L.full += moved; if (L.full > 3) w17Say('wx', { clear: '晴れた空から、まっすぐに月明かりが落ちている。……どこかへ、抜けられそうだ。', cloud: '雲が、月の前を流れていく。森の奥が、ぼんやり明るい。', rain: '満月なのに、雨が降っている。……音は、ほとんどしない。', storm: 'ひどい嵐だ。木が、根もとから揺れている。……今、森を歩くのは危ない。小屋へ戻ろう。' }[L.wx], 6);
    if (L.wx === 'storm') { if ((L.flashT -= dt) < 0) { L.flashT = 5 + Math.random() * 8; if (!settings.calm) w.flash = .5; w17Later(L, 700 + Math.random() * 1500, () => { noiseHit(2.6, 'lowpass', 110, 1, .5, .05); noiseHit(1.2, 'lowpass', 320, 1, .16, .02); }); } if (L.full > 24) w17Say('stormB', '足もとの感触が、ときどき、無くなる。……戻ったほうがいい。', 5); if (L.full > 46) return w17Out('storm'); }
    else if (L.full > 24) { if (w17D(w.zone.oak) < 4 && l20Has(N17_EXITS.oak.to) && !L.oakT) { L.oakT = 1; if (Math.random() < .4) return w17Out('oak'); } if (l20Has(N17_EXITS[L.wx].to)) return w17Out(L.wx); if (L.full > 44) return w17Out(Math.random() < .25 ? 'station' : 'wander'); }
  }
  // ---- 道の無い所を、さまよい続ける ----
  if (wild && !h) { L.wild += moved; if (L.wild > 60) w17Say('wild', 'どちらを向いても、同じ木だ。……石段は、もう見えない。', 4.5); if (L.wild > L.next) { L.next += 45; if (Math.random() < .38) return w17Out(Math.random() < .2 ? 'station' : 'wander'); } }
  w17Zones(dt, L, w, moved, k); if (!w17On(L) || L.busy) return;
  // ---- 気づくこと ----
  if (n17Step(x, y) > 10) w17Say('stair', '石段は、誰かが手で積んだものらしい。……上に、屋根が見える。', 4.5); if (cam.pitch > 60 && Math.cos(cam.a - w.moon.az) > .8) w17Say('moon', '月は、空の一点に貼りついたまま、動かない。……欠け方だけが、変わっていく。', 5.5); if (L.t > 45 && !L.home) w17Say('air', D > .6 ? '空気が、湿って冷たい。……月が細いほど、冷えていくようだ。' : D < .35 ? '空気が乾いて、少し暖かい。……月が丸くなるほど、森が静かになる。' : '夜が、明けない。……時計は、もう昼のはずだ。', 5.5);
  if (h) w17Say(h.tent ? 'tent' : 'hut', h.tent ? '誰もいないテントだ。……毛布も、ランタンも、真新しい。' : '丸太小屋の中だ。電池、懐中電灯、水。……どれも、今日買ったように新しい。', 5);
  w17Odd(dt, L, w, D, h); w17Sound(dt, L, w, D); setPrompt(useLabel());
}
// 桜・雪・岩肌・霧雨・樫・滝
function w17Zones(dt, L, w, moved, k) {
  const Z = w.zone, d = w17D(Z.rain); if (w17D(Z.sakura) < 6) w17Say('sakura', '満開の桜だ。……暗い森の中で、ここだけが、春だ。', 5); if (k === 4) w17Say('snow', '雪が積もっている。踏んでも、足が、ほとんど冷たくない。', 4.5); if (w17D(Z.rock) < Z.rock.r - 1) w17Say('rock', '岩肌が、むき出しになっている。……ここだけ、木が少ない。', 4.5); if (w17D(Z.oak) < 4) w17Say('oak', '大きな樫の木だ。……幹に手を回しても、半分も届かない。', 4.5); if (w17D(Z.fall) < 7) w17Say('fall', '水の落ちる音がする。……谷の奥で、滝が白く光っている。', 4.5);
  if (d < Z.rain.r - 1) { w17Say('rain', '霧雨だ。葉をたたく音も無く、ただ、肌が濡れていく。', 4.5); L.drip += moved; if (L.drip > 7) w17Say('home', 'まっすぐ歩くほど、胸の奥が、締めつけられる。……ここを、知っている気がする。', 5.5); L.drA = L.drA === undefined ? cam.a : L.drA; if (L.msg.home && L.drip > 9 && moved && Math.cos(cam.a - L.drA) < -.7 && l20Has(N17_EXITS.back.to)) return w17Out('back'); if (L.drip > 17 && l20Has(N17_EXITS.drizzle.to)) return w17Out('drizzle'); if (moved && L.drip < 7) L.drA = cam.a; } else if (d > Z.rain.r + 1) { if (L.drip > 10) w17Say('homeB', '雨が、やんだ。……懐かしさだけが、まだ残っている。', 4.5); L.drip = 0; }
  if (w17D(Z.rock) < Z.rock.r - 1) { L.rk += moved; if (L.rk > 15 && l20Has(N17_EXITS.rock.to)) return w17Out('rock'); }
}

// ================= 怪音・怪現象。新月に近いほど多く、満月では起きない =================
function w17Odd(dt, L, w, D, h) {
  if (w17Full(L) || D < .3) return; if ((L.ev -= dt * (w17New(L) ? 2.4 : .25 + D * D * 1.25)) > 0) return; L.ev = 9 + Math.random() * 12;
  const ang = Math.random() * 6.283 - 3.14, r = Math.random(), g = 1 - (L.t < 60 ? .4 : 0);
  if (h && r < .62) {
    if (h.tent && r < .34) return w17Shade(L, w, h);
    const a = Math.atan2(h.fy - w17Y(), h.x - w17X()) - cam.a, n = 2 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) w17Later(L, i * 340 + (i === n - 1 ? 260 : 0), () => { oddNoise(a, .14, h.tent ? 'highpass' : 'lowpass', h.tent ? 1400 : 210, 1.6, (h.tent ? .1 : .6) * g, .003); }); return void w17Say('knock', h.tent ? '幕を、外から、そっと撫でる音がする。' : Math.random() < .5 ? '戸を、たたかれた。……三回。少し間を置いて、もう一度。' : '窓を、たたく音がする。……外には、何も見えない。', 4.5);
  }
  if (r < .4) { const f = 300 + Math.random() * 90; for (let k = 0; k < (Math.random() < .4 ? 2 : 1); k++) for (let i = 0; i < 9; i++) w17Later(L, k * 1500 + i * 190, () => { const u = i / 8, q = f * (1 + .5 * Math.sin(Math.min(1, u * 1.6) * 1.57) - u * u * .18); oddTone(ang + k, [q, q * 2.004], .28, .035 * g * Math.sin((u * .8 + .15) * 3.14), 'sine', 900); }); return void w17Say('wolf', '遠くで、狼が鳴いた。……狼が、いる森なのだろうか。', 4.5); }
  if (r < .68) { const n = 2 + (Math.random() * 4 | 0); for (let i = 0; i < n; i++) w17Later(L, i * (130 + Math.random() * 160), () => oddNoise(ang, .22, 'highpass', 1500 + Math.random() * 1500, .8, .16 * g, .02)); return void w17Say('rustle', Math.random() < .5 ? '茂みが、揺れた。……風は、無い。' : '頭の上の枝が、がさりと鳴った。', 4); }
  if (r < .8 && D > .55) { const f = 330 + Math.random() * 160; for (let i = 0; i < 6; i++) w17Later(L, i * 170, () => oddTone(ang, [f * (1.12 - i * .03), f * 2.02], .1, .03 * g, 'triangle', 1500)); return void w17Say('laugh', '笑い声が、した。……子どもの声にも、老人の声にも、聞こえた。', 4.5); }
  if (r < .92 && vlight.on && !h) { const a = cam.a + (Math.random() < .5 ? -.42 : .42), s = a < cam.a ? 1 : -1; L.ghosts.push({ x: n14B(w17X() + Math.cos(a) * 4.6), y: n14B(w17Y() + Math.sin(a) * 4.6), z: 0, h: .98, w: .45, t: n17T.shade, k: 1, raw: [.03, .035, .045], f: s > 0, vx: -Math.sin(cam.a) * s * 9, vy: Math.cos(cam.a) * s * 9, life: .34 }); oddNoise(0, .3, 'highpass', 2200, 1, .12, .02); return void w17Later(L, 500, () => w17Say('flash', '光の中を、何かが横切った。……もう、いない。', 4)); }
  if (D > .6) { padRumble(.3, .5, .15); noiseHit(.2, 'lowpass', 500, 1, .1, .03); w17Say('touch', '肩に、何かが触れた。……振り返っても、木があるだけだ。', 4.5); }
}
function w17Shade(L, w, h) {      // テントの幕に映る、人の影
  if (L.ghosts.length) return; const e = Math.random() < .5 ? -1 : 1, t = n17T.shade, k = [.05, .05, .055]; if (!t.fab) { const n = TS * TS, f = t.fab = { r: new Uint8Array(n).fill(200), g: new Uint8Array(n).fill(200), b: new Uint8Array(n).fill(200), a: new Uint8Array(n) }; for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) f.a[y * TS + x] = t.a[(y / TS * t.h | 0) * t.w + (x / TS * t.w | 0)]; t.pair = { near: f, far: f }; }
  L.ghosts.push({ x: h.x, y: h.y - 1.1, z: h.z, vx: 0, vy: .36, life: 5.6, tent: h, e, q: { P: new Array(12).fill(0), U: [.02, .01, .98, .01, .98, .99, .02, .99], L: new Array(12).fill(1), nx: 0, ny: 0, nz: 1, two: true, tex: t.pair, cr: k[0], cg: k[1], cb: k[2] } }); for (let i = 0; i < 9; i++) w17Later(L, i * 680, () => oddNoise(Math.atan2(h.y - w17Y(), h.x + e - w17X()) - cam.a, .12, 'highpass', 1500, .8, .07, .01)); w17Later(L, 1500, () => w17Say('shade', '幕の外を、人の影が、ゆっくり通っていく。', 4.5));
}
function w17Ghosts(dt, L) { for (const g of L.ghosts) { g.x = n14B(g.x + g.vx * dt); g.y = n14B(g.y + g.vy * dt); if (!g.q && (g.life < .4 || !g.z)) g.z = Math.abs(g.vx) + Math.abs(g.vy) > 2 ? n17H(level17n, g.x, g.y) : g.z; g.life -= dt; } for (let i = L.ghosts.length - 1; i >= 0; i--) if (L.ghosts[i].life < 0) L.ghosts.splice(i, 1); }
function w17Sound(dt, L, w, D) {
  if ((L.amb -= dt) > 0) return; L.amb = 2.6; const full = w17Full(L), q = full && !w.rain ? 0 : .25 + D * .75, sh = L.home ? .4 : 1; if (q && !(full && L.wx === 'clear')) { noiseHit(3.6, 'lowpass', 340 + D * 100, .6, .035 * q * sh, 1.4); if (D > .5) noiseHit(3, 'bandpass', 900, .5, .012 * D * sh, 1.2); }
  if (w.rain > .1) noiseHit(3.4, 'highpass', 2600, .5, Math.min(.09, .03 * w.rain * (full && L.wx === 'rain' ? .4 : 1)) * (L.home ? 1.2 : 1), .8); if (w.rain > 1.2) noiseHit(3.4, 'bandpass', 420, .8, .16 * sh, 1); const d = w17D(w.zone.fall); if (d < 13) noiseHit(3.2, 'bandpass', 900, .5, .12 * (1 - d / 13) ** 1.6, .7);
}

// ================= 出口と、行方不明 =================
function w17Out(id) {
  const L = l17n, E = N17_EXITS[id]; if (L.busy) return; if (!l20Has(E.to)) return; L.busy = true; state = 'transition'; setPrompt(''); toast(E.x, 4.5); fadeTo(1, 2); if (id === 'storm') noiseHit(2.4, 'lowpass', 160, 1, .5, .4);
  w17Later(L, 2600, () => { animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; l20Go(E.to, id === 'storm' ? 'storm' : 'l17n'); });
}
function w17Lost(L) {
  L.busy = true; state = 'transition'; setPrompt(''); vlight.on = false; noiseHit(1.6, 'highpass', 1500, .7, .3, .5); staticBurst(.5, .2); fadeTo(1, 1.6);
  w17Later(L, 2400, () => { animFn = null; moveMul = 1; unlockMouse(); showMsg('<div>SIGNAL LOST</div><div class="jp">新月の夜、撮影者は、森の外でも中でも見つからなかった。<br>テープだけが、石段のいちばん下に、置いてあった。</div><div class="k">PRESS ENTER</div>', () => MP.active ? (forcedSeed = level17n.seed, enterLevel17n('rewind')) : backToTitle()); });
}

// ================= 触れるもの =================
SPRITE_LABEL.w17obj = s => {
  if (!w17Ok()) return ''; const L = l17n, h = s.home, o = s.o; if (o === 'door') { const inn = L.home === h; return h.shut ? inn ? h.tent ? '[E] 石をどけて、幕を開ける' : '[E] つっかい棒を外して、扉を開ける' : '' : inn ? h.tent ? '[E] 幕を閉めて、石で押さえる' : '[E] 扉を閉めて、固定する' : ''; }
  if (o === 'bed') return L.home === h ? '[E] 横になる' : ''; if (o === 'sakura' || o === 'oak') return o === 'sakura' && l20Has(N17_EXITS.sakura.to) ? '[E] 桜の木の下を、掘り返す' : ''; return L.home !== h || h.got[o] ? '' : { cell: '[E] 電池と、懐中電灯を取る', water: '[E] アーモンドウォーターを取る', nuts: '[E] 塩ゆでのピスタチオを食べる' }[o];
};
SPRITE_USE.w17obj = s => {
  if (!w17Ok()) return; const L = l17n, h = s.home, o = s.o, w = level17n, take = () => { h.got[o] = 1; s.use = ''; for (const b of s.boxes) b.hidden = true; rustle(); };
  if (o === 'door') { if (L.home !== h) return; const on = !h.shut; if (on && w17Y() - h.y > h.hy - .24) cam.y -= .24; n17Shut(h, on); noiseHit(.2, h.tent ? 'highpass' : 'lowpass', h.tent ? 1800 : 260, 1, .3, .01); if (on) w17Later(L, 420, () => { thump(0); L.quiet = 0; w17Say('shut', h.tent ? '幕のすそを、石で押さえた。……外の音が、少し遠くなる。' : '丸太をかんぬきにして、戸の前に箱を置いた。……これで、外からは開かない。', 4.5); }); return; }
  if (o === 'sakura') return w17Out('sakura'); if (o === 'bed') return void w17Sleep(L, h);
  if (o === 'cell') { take(); vlight.battery = 1; toast('懐中電灯の電池も、カメラのライトに使えた。……満タンだ。', 4); } else if (o === 'water') { take(); l110s.bagW++; l110Save(); toast(`アーモンドウォーターを、鞄に入れた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 4); } else if (o === 'nuts') { take(); toast('麻袋の中は、塩ゆでのピスタチオだ。……まだ、少し温かい。', 4.5); }
};
async function w17Sleep(L, h) {
  if (!h.shut) return toast('戸を開けたままでは、とても眠れない。', 3); if (MP.active) return toast('少しだけ、目を閉じた。……月は、みんなの上で、同じように欠けていく。', 4.5);
  L.busy = true; talkOpen(); const k = await ask(['月が満ちるころまで、眠る', '月が欠けるころまで、眠る', 'やめる'], '', '毛布は、乾いている。……どのくらい、眠ろうか。'); if (!w17On(L)) return; if (TALK.on) talkClose(); L.busy = false; if (k !== 0 && k !== 1) return;
  L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.6); w17Later(L, 2400, () => { L.ph = k ? .86 : .5 - W17_FULL - .012; L.wasFull = L.wasNew = false; L.lost = 0; for (const q of level17n.homes) { q.got = {}; } for (const s of level17n.props) if (s.boxes) { s.use = 'w17obj'; for (const b of s.boxes) b.hidden = false; } w17Sky(1, true); L.busy = false; state = 'game'; fadeTo(0, 2.2); L.quiet = 0; w17Say('wake' + L.t, k ? '寒さで、目が覚めた。……月は、もう糸のようだ。' : '目が覚めた。外は、もう、ほとんど丸い月だ。……物音が、ひとつもしない。', 5); });
}
