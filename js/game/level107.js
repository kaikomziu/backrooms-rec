// ---------- Level 107η（クッキーは世界を救う） ----------
// ・何もかもが、大きさのちがうクッキーで出来た世界。約 50 m の巨大なクッキーが積み重なって山になり、細かいクッキーが地面を埋めている。敵はいない
// ・丸いふちや傾いた面は歩いて登れる。腰くらいの段は [E] でよじ登る。落ちても、けがはしない
// ・12 の味を見分けて食べられる（L.ate）。やわらかいクッキーは触れただけで崩れ、炭になったものも混ざる
// ・"Grandma" の銘の機械が 4 台、クッキーに半分埋まっている：焼き窯（まだ食べていない味が出る）・動力の無い歯車・声の箱（近いポスターの方を教える）・掘る機械
// ・出口：落ちているポスターに触れる（C107_POST。1.5η・158η・906η は、作って登録すると自動で混ざる） ／ 祈りの場所の近く → 23η、高く積まれたクッキー → 252η も、作ると現れる
// ・入口：Level 3008η のフードコートの、クッキーの包みの裏の番号にかける ／ 56η・353η・98η・🍔🍕🥙η は未作成
let level107n = null, c107 = null;
const C107TO = { pray: 'Level 23 η', tower: 'Level 252 η' };
const c107On = L => scene === 'level107n' && c107 === L, c107Later = (L, ms, f) => setTimeout(() => { if (c107On(L)) f(); }, ms);
const c107Say = (id, s, sec = 5) => { const L = c107; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1; toast(s, sec); return true; };
const c107Crunch = (v = 1, lo = 0) => { noiseHit(.09, 'bandpass', (lo ? 700 : 1500) + Math.random() * 700, 1.1, .2 * v, .002); setTimeout(() => noiseHit(.11, 'bandpass', (lo ? 480 : 1000) + Math.random() * 500, 1.3, .13 * v, .002), 34 + Math.random() * 40); noiseHit(.08, 'lowpass', 260, 1, .18 * v, .002); };

function enterLevel107n(how) {
  const w = buildLevel107n(levelSeed()); w.seed = lastSeed; level107n = w; world = w; scene = 'level107n'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false;
  const L = c107 = { how, t: 0, msg: {}, quiet: 0, busy: false, walk: 0, px: 0, py: 0, vz: 0, air: 0, ate: {}, n: 0, all: 0, amb: 1, creak: 5, pray: 0, on: null };
  w.blockFn = (x, y) => c107Block(w, x, y); setLevelName('LEVEL 107η'); saveProgress('level107n'); placePlayer(w.spawn); w.fz = c107Floor(w, cam.x, cam.y, 99); w.feet = w.fz; cam.h = w.feet + w.eye; L.px = cam.x; L.py = cam.y; if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .5);
  state = 'transition'; doGlitch(.25); fadeTo(0, 2.4, how === 'l3n' ? '#f0c890' : '#000'); c107Later(L, 1000, () => { if (state === 'transition' && !L.busy) state = 'game'; });
  const m = { l3n: '受話器の声が、遠ざかる。……甘い匂いだ。足もとで、何かが、さくりと鳴った。', rewind: '……テープはここから続いている。どこまでも、クッキーだ。' };
  c107Later(L, 1700, () => { if (L.busy) return; L.quiet = L.t + 7; toast(m[how] || '焼きたての、甘い匂いがする。……丘も、崖も、地面も。見えるものすべてが、クッキーだ。', 5.5); });
}

// ================= 立てる所と、ぶつかる所 =================
function c107Block(w, x, y) {
  const z0 = w.fz, dx = x - cam.x, dy = y - cam.y, l = Math.hypot(dx, dy); if (l < 1e-6 || c107Hit(w, cam.x, cam.y, z0)) return false; const ux = dx / l, uy = dy / l, z = c107Floor(w, x, y, z0); if (c107Hit(w, x, y, z)) return true;
  const ax = x + ux * .2, ay = y + uy * .2, za = c107Floor(w, ax, ay, z, .34); if (c107Hit(w, ax, ay, za) || za - z > .27) return true;
  for (const m of w.machs || []) if (Math.abs(m.z - z) < .8 && Math.hypot(c107D(m.x - x), c107D(m.y - y)) < .5 && Math.hypot(c107D(m.x - cam.x), c107D(m.y - cam.y)) > Math.hypot(c107D(m.x - x), c107D(m.y - y))) return true; for (const p of w.shrine.posts || []) if (Math.hypot(c107D(p.x - x), c107D(p.y - y)) < .24 && Math.hypot(c107D(p.x - cam.x), c107D(p.y - cam.y)) > Math.hypot(c107D(p.x - x), c107D(p.y - y))) return true; return false;
}
// 目の前の、よじ登れる段。{ x, y, z } か null
function c107Ledge() {
  const w = level107n, L = c107; if (scene !== 'level107n' || !L || L.busy || L.air) return null; const ux = Math.cos(cam.a), uy = Math.sin(cam.a); if (!c107Block(w, cam.x + ux * .06, cam.y + uy * .06)) return null;
  let b = null; for (const d of [.3, .4, .5, .6, .8, 1]) { const x = cam.x + ux * d, y = cam.y + uy * d, z = c107Floor(w, x, y, w.fz, C107.CLIMB); if (z - w.fz > .22 && (!b || z > b.z + .05) && !c107Hit(w, x, y, z) && !c107Hit(w, cam.x, cam.y, z - .05)) b = { x, y, z }; }
  return b;
}
FLOOR_USE.push({ label: () => c107Ledge() ? '[E] よじ登る' : '', use: () => {
  const p = c107Ledge(), w = level107n, L = c107; L.busy = true; state = 'transition'; setPrompt(''); c107Crunch(.8, 1); const x0 = cam.x, y0 = cam.y, z0 = w.feet; let t = 0; animFn = dt => { if (!c107On(L)) { animFn = null; return; } t += dt / .75; const k = Math.min(1, t), a = Math.min(1, k * 1.6), b = Math.max(0, k * 1.8 - .8); w.feet = z0 + (p.z - z0) * a * a * (3 - 2 * a); cam.x = x0 + (p.x - x0) * b; cam.y = y0 + (p.y - y0) * b; cam.h = w.feet + w.eye - Math.sin(k * Math.PI) * .07; if (k < 1) return; animFn = null; w.fz = p.z; L.px = cam.x; L.py = cam.y; L.busy = false; state = 'game'; c107Crunch(.7); c107Say('up', '手をかけたふちが、少しだけ欠けた。……思ったより、ずっと丈夫だ。', 4); };
} });
function c107Step() { const L = c107; if (!L || L.air) return; const c = L.on; if (!c) return c107Crunch(.85); if (c.char) { noiseHit(.12, 'bandpass', 2600, 2, .16, .002); noiseHit(.1, 'lowpass', 300, 1, .2); return; } noiseHit(.09, 'lowpass', 240, 1.2, .3, .003); noiseHit(.07, 'bandpass', 1300 + Math.random() * 500, 1.4, .1, .002); }

// ================= 毎フレーム =================
function updateLevel107n(dt) {
  const L = c107, w = level107n; if (!L || !w) return; L.t += dt; w.t = L.t; c107Fx(dt, w); if (state !== 'game' || L.busy) return;
  const mv = Math.hypot(cam.x - L.px, cam.y - L.py); L.walk += mv; L.px = cam.x; L.py = cam.y;
  // 端のない世界：遠くまで歩いたら、同じ景色の所へ戻す（480 = 区画 5 つぶん）
  for (const k of ['x', 'y']) if (Math.abs(cam[k] - C107.O) > 600) { cam[k] -= Math.sign(cam[k] - C107.O) * 480; L['p' + k] = cam[k]; }
  // ---- 高さ：面に沿って上り下りし、足もとが無ければ落ちる ----
  let z = c107Floor(w, cam.x, cam.y, w.fz); const c = c107F.c; if (noclip) z = c107Floor(w, cam.x, cam.y, 99); else if (z < w.fz - .3 || L.air) {
    if (!L.air) { L.z0 = w.fz; w.feet = Math.max(w.feet, w.fz); } L.air += dt; L.vz -= 3.3 * dt; w.fz += L.vz * dt; w.feet = w.fz; if (w.fz <= z) { const h = L.z0 - z; L.air = 0; L.vz = 0; w.fz = w.feet = z; c107Crunch(Math.min(1.8, .8 + h * .4)); for (let k = 0; k < 4; k++) c107Puff(w, cam.x + (Math.random() - .5) * .5, cam.y + (Math.random() - .5) * .5, z + .05, .22); if (h > 1.2) c107Say('fall', '高い所から落ちた。……クッキーが砕けて、受け止めてくれたらしい。痛くは、ない。', 5); }
  }
  if (!L.air) { w.fz = z; let zz = z; for (const g of w.gk[Math.floor(c107Mod(cam.y) / C107.BK) % 24 * 24 + Math.floor(c107Mod(cam.x) / C107.BK) % 24]) if (Math.abs(g.z - z) < .2 && Math.hypot(c107D(g.x - cam.x), c107D(g.y - cam.y)) < g.s) zz = Math.max(zz, g.z + g.s * .7); w.feet += (zz - w.feet) * (1 - Math.exp(-dt * 13)); L.on = c; }
  cam.h = w.feet + w.eye;
  // ---- やわらかいクッキー：触れただけで崩れる ----
  for (const s of w.soft) if (!s.gone && Math.hypot(c107D(s.x - cam.x), c107D(s.y - cam.y)) < .42 && Math.abs(s.base - w.fz) < .7) c107Break(w, s);
  // ---- 祈りの場所のそばにいると、まれに ----
  if (l20Has(C107TO.pray) && Math.hypot(c107D(w.shrine.x - cam.x), c107D(w.shrine.y - cam.y)) < 2.4) { if ((L.pray += dt) > 6) { L.pray = 0; if (Math.random() < .3) return c107Out(C107TO.pray, '手を合わせたわけでもないのに、まわりの音が、すっと遠のいた。', '#f4e4c4'); } }
  c107Talk(dt, L, w); setPrompt(useLabel());
}
function c107Fx(dt, w) {
  for (const m of w.items) if (m.gears) { if (m.hold > 0) { m.hold -= dt; if (m.hold <= 0) noiseHit(.2, 'bandpass', 1900, 6, .12, .002); } else m.tm = (m.tm || 0) + dt; }
  for (const p of w.puffs) p.t += dt; if (w.puffs.length) w.puffs = w.puffs.filter(p => p.t < p.T);
  for (const b of w.bits) if (!b.rest) { b.vz -= 3.3 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const g = c107Floor(w, b.x, b.y, b.z + .1, .1); if (b.z <= g) { b.z = g - .01; if (b.vz < -.5) { b.vz *= -.25; b.vx *= .5; b.vy *= .5; } else b.rest = true; } } if (w.bits.length > 90) w.bits.splice(0, w.bits.length - 90);
}
const c107Puff = (w, x, y, z, r) => w.puffs.push({ x, y, z, r, t: 0, T: 1.1 + Math.random() * .6, col: [236, 206, 160] });
function c107Break(w, s) {
  s.gone = true; const R = Math.random; c107Crunch(1.3); setTimeout(() => c107Crunch(.8, 1), 130); for (let k = 0; k < 10; k++) { const a = R() * 6.28, q = Math.sqrt(R()) * s.R * .8, l = Math.cos(a) * q, z = s.z + Math.sin(a) * q, x = s.x - s.uy * l, y = s.y + s.ux * l, r = s.R * (.17 + R() * .17); w.bits.push({ x, y, z, vx: (R() - .5) * .35, vy: (R() - .5) * .35, vz: R() * .15, m: c107Small(w, x, y, s.base + .05, [4, 0, 11][k % 3], r, R, true, 9) }); } for (let k = 0; k < 6; k++) c107Puff(w, s.x + (R() - .5) * s.R, s.y + (R() - .5) * s.R, s.base + R() * s.R, .3);
  c107Say('soft', '触れただけで、クッキーが崩れた。……しっとりしていて、まだ温かい。', 4.5);
}
function c107Talk(dt, L, w) {
  if ((L.amb -= dt) < 0) { L.amb = 5 + Math.random() * 3; noiseHit(5, 'lowpass', 240, .6, .07, 2); } if ((L.creak -= dt) < 0) { L.creak = 9 + Math.random() * 16; noiseHit(.7, 'lowpass', 150, 3, .22, .05); for (let k = 0; k < 4; k++) setTimeout(() => { if (scene === 'level107n') noiseHit(.05, 'bandpass', 900 + Math.random() * 800, 2, .03); }, 300 + k * 160 * Math.random()); if (L.walk > 25) c107Say('creak', 'どこか遠くで、巨大なクッキーが、ゆっくり軋んだ。', 4); }
  const c = L.on; if (c && c.R > 5) c107Say('big', '巨大なクッキーの上だ。……端から端まで、50 メートルはある。', 5); if (c && w.fz > c107Grid(w.G, cam.x, cam.y) + 3) c107Say('high', 'ずいぶん、高い所まで来た。……地平線まで、重なったクッキーが続いている。', 5);
  if (L.walk > 6) c107Say('sugar', '岩だと思ったのは、砂糖の粒だった。赤と、緑。……透き通っている。', 5); if (c && c.char) c107Say('char', '真っ黒だ。……このクッキーは、完全に炭になっている。', 4.5);
  for (const m of w.machs || []) if (Math.hypot(c107D(m.x - cam.x), c107D(m.y - cam.y)) < 3) c107Say('mach', 'クッキーの中から、機械が半分だけ顔を出している。……だれかが、作ったものだ。', 5);
  if (Math.hypot(c107D(w.shrine.x - cam.x), c107D(w.shrine.y - cam.y)) < 4) c107Say('shrine', 'クッキーの棒で組んだ門と、小さく積まれた塔。……だれかが、ここで祈っていたらしい。', 5.5); if (Math.hypot(c107D(w.tower.x - cam.x), c107D(w.tower.y - cam.y)) < 5) c107Say('tower', '同じ大きさのクッキーが、まっすぐ、高く積まれている。……自然に、こうなるはずがない。', 5.5);
}

// ================= 調べる物 =================
const C107_LB = {
  note: () => '[E] 書き置きを読む', taste: s => s.last ? '[E] 13 枚目のクッキーをかじる' : `[E] ${C107_TASTE[s.fl][3]}をかじる`, poster: s => `[E] 落ちているポスター（${s.po.n}）に触れる`, char: () => '[E] 真っ黒なクッキーに触れる',
  mach: s => ({ oven: s.busy ? '' : '[E] 焼き窯のレバーを引く', clock: '[E] 回っている歯車に触れる', phone: '[E] ラッパの口に、耳を寄せる', drill: '[E] 抜き取られた芯を調べる' })[s.kind],
};
function c107Item() {
  const w = level107n, L = c107; if (scene !== 'level107n' || !L || L.busy) return null; const fx = Math.cos(cam.a), fy = Math.sin(cam.a); let b = null, bd = 9;
  for (const s of w.items) { if (s.off) continue; let x = s.x, y = s.y, lim = 1.15, dz = s.z - w.fz; if (s.use === 'mach') { x = s.fx; y = s.fy; lim = 1.05; } if (s.use === 'char') { lim = s.c.R + .55; dz = 0; } const dx = c107D(x - cam.x), dy = c107D(y - cam.y), d = Math.hypot(dx, dy); if (d > lim || Math.abs(dz) > 1.1 || (d > .3 && (dx * fx + dy * fy) / d < .62)) continue; const q = d + (s.use === 'char' ? 2 : 0); if (q < bd) { bd = q; b = s; } } return b;
}
FLOOR_USE.unshift({ label: () => { const s = c107Item(); return s ? C107_LB[s.use](s) : ''; }, use: () => { const s = c107Item(); C107_DO[s.use](s, c107, level107n); } });
const c107Way = p => { let a = Math.atan2(c107D(p.y - cam.y), c107D(p.x - cam.x)) - cam.a; a = Math.atan2(Math.sin(a), Math.cos(a)); return `${Math.abs(a) < .6 ? '正面' : Math.abs(a) > 2.5 ? '真後ろ' : a > 0 ? '右手' : '左手'}のほう、${Math.max(1, Math.round(Math.hypot(c107D(p.x - cam.x), c107D(p.y - cam.y)) * 3 / 10)) * 10} メートルくらい`; };
const C107_DO = {
  taste: (s, L) => {
    s.off = true; c107Crunch(1.1); setTimeout(() => c107Crunch(.6), 260); if (s.last) { L.quiet = L.t + 7; return toast('13 枚目は、どの味でもなかった。\n……ずっと昔、だれかの台所で、待ちきれずに食べた味だ。', 6.5); } const t = C107_TASTE[s.fl], first = !L.ate[s.fl]; L.ate[s.fl] = 1; L.all++; const n = Object.keys(L.ate).length; L.quiet = L.t + 5.5; toast(first ? `${t[4]}\n${t[0]}（${n} / 12 の味）` : `${t[0]}だ。前にも食べた味。……それでも、おいしい。`, 5);
    if (first && n === 12) c107Later(L, 5600, () => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, .5, 'sine', .05), i * 170)); L.quiet = L.t + 6; toast('12 の味を、ぜんぶ見分けた。……どこかで、窯の扉が開く音がした。', 5.5); }); else if (L.all === 7) c107Later(L, 5600, () => c107Say('full', 'お腹が、ふくれてきた。体に悪いところは、どこも無い。……栄養のことは、考えないでおこう。', 5.5));
  },
  note: (s, L) => { rustle(); openReader([`<h3>調査メモ　Level 107η</h3><p>地面も丘も、すべてクッキー。大きいものは、さしわたし 50 メートルほど。</p><p>・硬さは、まちまち。いちばん柔らかいものは、触れただけで崩れる<br>・ときどき、完全に炭になったものが混ざる<br>・食べてもよい。体への異常は、まだ報告が無い（栄養は、かたよる）</p><p>落ちている<b>ポスター</b>に触れると、絵の場所へ出られる。</p>`, `<h3>確かめた味</h3><p>${C107_TASTE.map((t, k) => `${L.ate[k] ? '●' : '○'} ${L.ate[k] ? t[0] : '？？？'}`).join('　')}</p><p>${Object.keys(L.ate).length} / 12</p><p>地下の資源は、ほとんど掘り尽くされて、クッキーに置き換わっている。<br>掘った機械には、どれも同じ名前が彫ってある。</p>`], 0); },
  char: () => { noiseHit(.14, 'bandpass', 2400, 2, .2, .002); toast('指先が、黒くなった。中まで、完全に炭だ。……これは、食べられない。', 4); },
  poster: s => c107Out(s.po.to, 'ポスターに触れた指が、紙の向こうへ、すっと沈んだ。', '#fff4dc'),
  mach: (s, L, w) => c107Use[s.kind](s, L, w),
};
const c107Brand = (L, s) => { if (L.brand) return s; L.brand = 1; return s + '\n真鍮の銘板に「Grandma」と彫ってある。'; };
const c107Use = {
  oven: (m, L, w) => {
    if (m.item && !m.item.off) return toast('受け皿に、まだ一枚のっている。', 3); m.busy = true; for (const q of m.glow) q.L.fill(1.5); noiseHit(.2, 'bandpass', 900, 4, .3, .002); noiseHit(1.8, 'lowpass', 190, 2, .3, .2); L.quiet = L.t + 6; toast(c107Brand(L, 'レバーを引くと、窯の中が明るくなった。……燃料は、どこにも見当たらない。'), 4.5);
    c107Later(L, 2300, () => { m.busy = false; for (const q of m.glow) q.L.fill(.62); blip(1320, .5, 'sine', .07); const left = C107_TASTE.map((_, k) => k).filter(k => !L.ate[k]), p = m.at(.35, 0, .05); const last = !left.length && !m.last; if (last) m.last = 1; const f = left.length ? left[(Math.random() * left.length) | 0] : 0; m.item = { x: c107Mod(p[0]), y: c107Mod(p[1]), z: p[2], use: 'taste', fl: f, last, m: c107Small(w, p[0], p[1], p[2], f, .105, Math.random) }; w.items.push(m.item); c107Later(L, 300, () => { toast(last ? '受け皿に、13 枚目のクッキーが滑り出てきた。' : '焼きたてのクッキーが 1 枚、受け皿に滑り出てきた。', 4); }); });
  },
  clock: (m, L) => { m.hold = 3.4; noiseHit(.12, 'bandpass', 1700, 7, .2, .002); L.quiet = L.t + 6; toast(c107Brand(L, '歯車を、指で止めてみた。ぜんまいも、電池も、つながった管も無い。\n……手を離すと、また、同じ速さで回りはじめた。'), 6); },
  phone: (m, L, w) => { [392, 440, 494, 440, 392, 330].forEach((f, i) => setTimeout(() => { if (scene === 'level107n') blip(f, .34, 'sine', .035); }, i * 260)); L.quiet = L.t + 7; const P = w.items.filter(p => p.use === 'poster').sort((a, b) => Math.hypot(c107D(a.x - cam.x), c107D(a.y - cam.y)) - Math.hypot(c107D(b.x - cam.x), c107D(b.y - cam.y)))[0], s = m.n++ % 3; toast(c107Brand(L, s === 0 && P ? `鼻歌が聞こえる。……『帰るのかい。絵なら、${c107Way(P)}に落ちているよ』` : s === 1 ? '『たくさん焼いたからね。遠慮しないで、お食べ』\n……年を取った、やさしい声だ。' : P ? `『${P.po.n}がいい？　${c107Way(P)}だよ。気をつけてね』` : '鼻歌だけが、いつまでも続いている。'), 6.5); },
  drill: (m, L) => { c107Crunch(.5, 1); L.quiet = L.t + 7; toast(c107Brand(L, ['地面の底から抜き取った芯が、並べてある。石も、鉱石も無い。\n……どれも、先のほうまで、クッキーだ。', '掘った深さが、側面に刻んである。「ここから下も、クッキー」'][m.n++ & 1]), 6); },
};
FLOOR_USE.push({ label: () => { const L = c107, w = level107n; return scene === 'level107n' && L && !L.busy && l20Has(C107TO.tower) && Math.hypot(c107D(w.tower.x - cam.x), c107D(w.tower.y - cam.y)) < 2.3 ? '[E] 高く積まれたクッキーに触れる' : ''; }, use: () => c107Out(C107TO.tower, '積まれたクッキーが、上から順に、静かに消えていった。', '#f4e4c4') });
function c107Out(name, text, color) {
  const L = c107; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); noiseHit(1.6, 'bandpass', 700, .8, .16, .5); blip(660, 1.2, 'sine', .05); toast(text, 4); fadeTo(1, 1.6, color); c107Later(L, 2300, () => { animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; cam.pitch = 0; l20Go(name, 'l107n'); });
}

// ================= 入口：Level 3008η のフードコート =================
// 地形は js/world/level3008map.js の l3Food から（クッキーの包みの台と、その横の電話）
function p107Stand(o) {
  if (!l20Key('Level 107 η')) return; const { BOX, use, T, X, Y, lamps } = o, x = X + .38, y = Y + 4.75, C = [[196, 66, 54], [226, 178, 96], [70, 128, 96]]; BOX(x - .22, y - .62, x + .22, y + .62, 0, .36, { tex: T.wood[1], solid: true, far: 26 }); BOX(x - .24, y - .64, x + .24, y + .64, .36, .385, { tex: T.white, far: 26 }); BOX(x - .2, y - .6, x - .16, y + .16, .385, .98, { tex: T.sign([['クッキー', 64, 38, 44, '#fff', 116, .7], ['おいしく焼けました', 64, 72, 16, '#ffe9c4', 112]], { bg: [150, 84, 40] }), fit: true, far: 30 });
  for (let k = 0; k < 5; k++) for (let j = 0; j < 2 - (k & 1); j++) { const a = y - .5 + k * .145, z = .385 + j * .1; BOX(x - .1, a - .055, x + .12, a + .055, z, z + .095, { col: C[(k + j) % 3], far: 20 }); BOX(x - .101, a - .03, x + .121, a + .03, z + .03, z + .075, { col: [244, 232, 204], far: 14 }); BOX(x + .02, a - .02, x + .1, a + .02, z + .095, z + .099, { col: [222, 178, 118], far: 10 }); }
  BOX(x - .1, y + .3, x + .12, y + .54, .385, .43, { col: [46, 48, 52], far: 20 }); BOX(x - .06, y + .4, x + .08, y + .52, .43, .437, { col: [214, 212, 200], far: 10 }); BOX(x - .1, y + .31, x + .12, y + .36, .45, .485, { col: [30, 31, 34], far: 16 }); for (const e of [-.08, .1]) BOX(x + e - .025, y + .305, x + e + .025, y + .365, .43, .45, { col: [30, 31, 34], far: 12 }); BOX(x - .2, y + .28, x - .17, y + .58, .5, .72, { tex: T.sign([['お問い合わせ', 64, 64, 22, '#fff', 120, 1.6]], { bg: [40, 70, 110] }), fit: true, far: 20 });
  use(x, y - .25, 'l3cookie', {}); use(x, y + .42, 'l3tel', {}); lamps.push([x + .2, y, .45, 3]);
}
l3Use('l3cookie', s => l3n.pack ? '[E] クッキーの包みの裏を、もう一度見る' : '[E] クッキーの包みを手に取る', (s, L) => { rustle(); L.pack = true; openReader(['<h3>クッキー　24 枚入り</h3><p>どこの会社のものか、書いていない。箱の絵は、丸いクッキーが 1 枚だけ。</p><p>原材料名：小麦粉、砂糖、バター、時間</p>', '<h3>包みの裏</h3><p>「焼きたてを食べたくなったら、お電話ください」</p><p style="font-size:1.4em">☎ 107 - η</p><p>（係：Grandma）</p><p class="k">横の台に、電話がある。</p>'], 0); });
l3Use('l3tel', s => l3n.pack ? '[E] 包みの裏の番号にかける' : '[E] 電話を調べる', (s, L) => {
  if (!L.pack) return toast('「お問い合わせ」の電話だ。……かける番号が、分からない。', 4); L.busy = true; state = 'transition'; setPrompt(''); const on = () => scene === 'level3008n' && l3n === L; noiseHit(.08, 'bandpass', 1500, 4, .2, .002); toast('受話器を上げて、番号を押した。……呼び出し音が鳴っている。', 4); for (let k = 0; k < 2; k++) for (const d of [0, 420]) setTimeout(() => { if (on()) { blip(400, .3, 'sine', .05); blip(450, .3, 'sine', .05); } }, 900 + k * 1700 + d);
  setTimeout(() => { if (on()) { noiseHit(.1, 'bandpass', 1200, 4, .15, .002); toast('『……もしもし。ああ、よかった。ちょうど、焼けたところだよ』', 4.5); } }, 4200); setTimeout(() => { if (on()) { toast('受話器の向こうから、甘い匂いがする。', 3); fadeTo(1, 2, '#f0c890'); } }, 7000); setTimeout(() => { if (on()) { fxFilter = ''; enterLevel107n('l3n'); } }, 9200);
});
