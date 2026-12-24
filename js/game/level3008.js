// ---------- Level 3008η（ホームセンター） ----------
// ・端の無い、大きな家具の店。棚の品物は自由に使ってよく、取っても、いつの間にか元どおりに並んでいる
// ・明かりのある「昼」と、消える「夜」がくり返す。昼は安全。夜は、顔のない店員が追ってくる（同時に追うのは 3 人まで）
// ・売場に「人の基地」が 2 つ。中には店員が入ってこない。夜は、ここへ逃げる。寝袋で朝まで休める
// ・入口：Level 8η の「ホームセンター →」の通路（ほかは、どれも未作成） ／ 出口：js/world/level3008map.js の L3N_EXITS
let level3008n = null, l3n = null;
const L3N_CYC = { day: 150, close: 163, night: 263, end: 271 }, L3N_STAFF = 7;   // 1 日の長さ（秒）

function enterLevel3008n(how) {
  const seed = levelSeed(), w = buildLevel3008n(seed); w.seed = seed; level3008n = w; world = w; scene = 'level3008n'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const L = l3n = { how, t: 0, c: how === 'night' ? L3N_CYC.day - 1 : 8, ph: 'day', nights: 0, msg: {}, walk: 0, busy: false, hp: 1, hitT: 0, foodT: 0, wareT: 0, push: 0, amb: 1, flowT: 0, sit: null, talk: {}, gave: {}, took: {}, steps: 0, drone: null, droneT: 40 + Math.random() * 40, saidT: 0 };
  w.wrapP = L3N.P; l3Grid(w); l3Light(w, false); setLevelName('LEVEL 3008η'); saveProgress('level3008n'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; l3Staff(w); l3DroneMake(w); l3Near(w); if (humGain) humGain.gain.setTargetAtTime(.01, actx.currentTime, .5);
  state = 'transition'; doGlitch(.25); fadeTo(0, 2); setTimeout(() => { if (scene === 'level3008n' && l3n === L && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const m = { l8n: '矢印に沿って歩くうちに、天井が高くなった。……見渡すかぎり、荷物の棚だ。', l420: '枠をくぐると、草の匂いが消えた。段ボールと、新しい木の匂いがする。', rewind: '……テープはここから続いている。大きな店の、倉庫だ。', night: '店内放送のチャイムが鳴っている。……もうすぐ、明かりが消える。' };
  setTimeout(() => { if (scene === 'level3008n' && l3n === L) toast(m[how] || '高い棚が、どこまでも並んでいる。大きな家具の店の、倉庫のようだ。', 5.5); }, 1700);
}
const l3Say = (id, s, sec = 5) => { if (l3n.msg[id]) return false; l3n.msg[id] = true; toast(s, sec); return true; };
const l3Mod = v => ((v - L3N.M) % L3N.P + L3N.P) % L3N.P;                                            // 世界の位置 → 区画の中の位置（0〜80）
const l3D = v => { const P = L3N.P; v = ((v % P) + P) % P; return v > P / 2 ? v - P : v; };         // 端をまたいだ、近いほうの差
const l3InBase = (x, y, pad = 0) => level3008n.bases.some(b => Math.abs(l3D(x - b.x)) < 3.5 + pad && Math.abs(l3D(y - b.y)) < 3.5 + pad);
const l3Zone = () => { const x = l3Mod(cam.x), y = l3Mod(cam.y); return y < L3N.WY ? 'ware' : (level3008n.zones.find(z => Math.abs(l3D(x - z.x)) < 4.2 && Math.abs(l3D(y - z.y)) < 4.2) || { kind: 'path' }).kind; };
function l3Step() {
  const f = level3008n.floorVar[Math.floor(cam.y) * L3N.MW + Math.floor(cam.x)];
  if (f === 3) { noiseHit(.1, 'lowpass', 260, 1, .16); return; } if (f === 1 || f === 2) { noiseHit(.08, 'bandpass', 420, 3, .18); return; }
  noiseHit(.06, 'bandpass', 1300, 1.5, .13); noiseHit(.1, 'lowpass', 180, 1, .2); if (f === 5 || f === 6) setTimeout(() => { if (scene === 'level3008n') noiseHit(.12, 'bandpass', 900, 1.2, .025); }, 210);
}

// ================= 店員 =================
// 歩ける所の表（0.5 マスごと、区画 1 つ分）。店員は基地に入らない
function l3Grid(w) {
  const n = L3N.P * 2, M = L3N.M, g = w.grid = new Uint8Array(n * n), put = (x0, y0, x1, y1) => { x0 -= M; x1 -= M; y0 -= M; y1 -= M; for (let j = Math.ceil(y0 * 2 - .5); j <= y1 * 2 - .5; j++) for (let i = Math.ceil(x0 * 2 - .5); i <= x1 * 2 - .5; i++) g[((j % n) + n) % n * n + ((i % n) + n) % n] = 1; };
  for (const b of w.all) if (b.solid) put(b.x0 - .17, b.y0 - .17, b.x1 + .17, b.y1 + .17); for (const b of w.bases) put(b.x - 3.95, b.y - 3.95, b.x + 3.95, b.y + 3.95); w.flow = new Int16Array(n * n); w.gn = n; w.queue = new Int32Array(n * n);
}
const l3Cell = (x, y) => { const n = level3008n.gn, i = Math.floor(l3Mod(x) * 2) % n, j = Math.floor(l3Mod(y) * 2) % n; return j * n + i; };
const L3_DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// プレイヤーからの道のりを、近い範囲（max マス分）だけ測る
function l3Flow(w, max = 44) {
  const n = w.gn, f = w.flow, q = w.queue; f.fill(-1); let h = 0, t = 0; const s = l3Cell(cam.x, cam.y); f[s] = 0; q[t++] = s;
  while (h < t) { const c = q[h++], d = f[c]; if (d >= max) break; const i = c % n, j = (c / n) | 0; for (const [a, b] of L3_DIR) { const k = (j + b + n) % n * n + (i + a + n) % n; if (f[k] < 0 && !w.grid[k]) { f[k] = d + 1; q[t++] = k; } } }
}
function l3Staff(w) {
  const T = L3T, free = []; for (let k = 0; k < w.grid.length; k++) if (!w.grid[k]) free.push(k); w.staff = [];
  for (let i = 0; i < L3N_STAFF; i++) { let x, y, g = 0; do { const k = free[(Math.random() * free.length) | 0]; x = L3N.M + (k % w.gn + .5) / 2; y = L3N.M + ((k / w.gn | 0) + .5) / 2; } while (Math.hypot(l3D(x - cam.x), l3D(y - cam.y)) < 9 && g++ < 40); const s = { x, y, w: [.86, .8, .94][i % 3], h: [.86, .78, .97][i % 3], tex: T.staff[0][0], r: .13, use: 'l3staff', a: 0, dir: (Math.random() * 4) | 0, ph: Math.random() * 9, wait: 0, hunt: false, staff: true, gx: x, gy: y }; w.staff.push(s); w.sprites.push(s); }
}
const l3OnCenter = v => Math.floor(l3Mod(v) * 2) / 2 + .25;
function l3StaffStep(dt) {
  const L = l3n, w = level3008n, n = w.gn, night = L.ph === 'night', safe = l3InBase(cam.x, cam.y, .3), loud = keys.ShiftLeft || keys.ShiftRight || touchMove.run || vlight.on, moving = walkAmt > .2;
  if (night && (L.flowT -= dt) < 0) { L.flowT = .35; l3Flow(w); } let hunters = w.staff.filter(s => s.hunt).length;
  for (const s of w.staff) {
    const dx = l3D(cam.x - s.x), dy = l3D(cam.y - s.y), d = Math.hypot(dx, dy); s.x = cam.x - dx; s.y = cam.y - dy;
    const c = l3Cell(s.x, s.y), fd = night ? w.flow[c] : -1;
    if (night && !safe && L.nightT > 4) {
      if (!s.hunt && fd >= 0 && fd < (loud && moving ? 20 : 12) && hunters < 3) { s.hunt = true; hunters++; l3Voice(s, d); }
      if (s.hunt && (fd < 0 || fd > 38)) { s.hunt = false; hunters--; }
    } else if (s.hunt) { s.hunt = false; hunters--; if (safe && night) l3Say('safe', '店員は、基地の入口の手前で足を止めた。……こちらには、入ってこない。', 5); }
    s.r = night ? 0 : .13; s.lit = night ? .05 : 0;
    // 次に向かうマス
    const cx = l3D(L3N.M + l3OnCenter(s.x) - s.x), cy = l3D(L3N.M + l3OnCenter(s.y) - s.y), at = Math.hypot(l3D(s.gx - s.x), l3D(s.gy - s.y)) < .06; let sp = s.hunt ? 1.58 : .42;
    if (s.hunt && d < 1.1) { s.gx = cam.x; s.gy = cam.y; }
    else if (at || s.replan) {
      s.replan = false; const i = c % n, j = (c / n) | 0, open = L3_DIR.map(([a, b]) => { const k = (j + b + n) % n * n + (i + a + n) % n; return w.grid[k] ? -1 : k; }); let k = s.dir;
      if (s.hunt) { let best = 1e9; open.forEach((q, m) => { if (q >= 0 && w.flow[q] >= 0 && w.flow[q] < best) { best = w.flow[q]; k = m; } }); }
      else if (open[k] < 0 || Math.random() < .05) { const o = [0, 1, 2, 3].filter(m => open[m] >= 0 && (m ^ 1) !== s.dir); k = o.length ? pick(o) : s.dir ^ 1; if (Math.random() < .3) s.wait = 1.5 + Math.random() * 4; }
      if (open[k] >= 0) { s.dir = k; s.gx = s.x + cx + L3_DIR[k][0] * .5; s.gy = s.y + cy + L3_DIR[k][1] * .5; } else s.wait = .5;
    }
    if (s.wait > 0 && !s.hunt) { s.wait -= dt; sp = 0; } if (!night && d < .75) sp = 0;            // 昼は、近くに人がいると立ち止まる
    const gx = l3D(s.gx - s.x), gy = l3D(s.gy - s.y), gd = Math.hypot(gx, gy); if (gd > .001 && sp) { const st = Math.min(gd, sp * dt); s.x += gx / gd * st; s.y += gy / gd * st; s.a = Math.atan2(gy, gx); s.ph += st; }
    if (gd > 1.6) { s.gx = s.x + cx; s.gy = s.y + cy; } if (night && s.hunt && d < 1.4) s.a = Math.atan2(dy, dx);
    let rel = s.a - Math.atan2(dy, dx); rel = Math.abs(Math.atan2(Math.sin(rel), Math.cos(rel))); s.tex = L3T.staff[rel < .8 ? 0 : rel > 2.35 ? 1 : 2][sp ? (s.ph * 3.2 | 0) & 1 : 0];
    if (s.hunt && d < .62 && L.hitT <= 0) { L.hitT = 1.7; l3Hit(s, dx / (d || 1), dy / (d || 1)); if (scene !== 'level3008n' || state !== 'game') return; }
    if (!night && d < 3 && inView(s.x, s.y, 3, .8)) l3Say('face', '店員だ。……顔が、無い。こちらに気づく様子もなく、ゆっくり歩いていく。', 5.5);
  }
  L.hunted = hunters;
}
function l3Voice(s, d) {
  const L = l3n; for (let i = 0; i < 12; i++) setTimeout(() => { if (scene === 'level3008n') { blip(128 + (i % 3) * 9, .09, 'sawtooth', .02 * Math.max(.3, 1 - d / 14)); noiseHit(.08, 'bandpass', 600 + (i % 4) * 160, 5, .05); } }, i * 115);
  if (L.t - L.saidT > 16) { L.saidT = L.t; toast('「当店は現在、閉店しております。建物から、退出してください」', 4.5); }
}
function l3Hit(s, dx, dy) {
  const L = l3n; L.hp -= .34; doGlitch(.7); noiseHit(.25, 'lowpass', 260, 1, .7, .004); staticBurst(.25, .2); for (let k = 0; k < 8; k++) if (!blockedAt(cam.x + dx * .08, cam.y + dy * .08)) { cam.x += dx * .08; cam.y += dy * .08; }
  if (L.hp <= 0) return l3Dead('長い腕に、つかまれた。<br>「またの、ご来店を、お待ちしております」'); if (!l3Say('hit', '長い腕が、肩を打った。……走れば、引き離せる。「人の基地」へ逃げ込もう。', 5)) toast(L.hp < .4 ? '視界がかすむ。……もう、もたない。' : '長い腕が、体をかすめた。', 3);
}
function l3Dead(text) {
  const L = l3n; if (L.dead) return; L.dead = L.busy = true; state = 'transition'; setPrompt(''); doGlitch(1); noiseHit(.8, 'lowpass', 160, 1, .7, .01); const h0 = cam.h; let t = 0; animFn = dt => { t += dt; cam.h = Math.max(.1, h0 - t * .35); }; fadeTo(1, 1.5);
  setTimeout(() => { if (scene !== 'level3008n' || l3n !== L) return; animFn = null; moveMul = 1; fxFilter = ''; unlockMouse(); showMsg(`<div>SIGNAL LOST</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => MP.active ? enterLevel3008n('rewind') : backToTitle()); }, 2100);
}

// ================= 荷物を運ぶ、小さな機械 =================
function l3DroneMake(w) {
  const mk = (o) => { const b = { x0: 0, y0: 0, x1: .1, y1: .1, z0: 0, z1: .1, hidden: true, keepL: true, L: .8, far: 60, ...o }; w.all.push(b); return b; }, D = w.drone = [];
  D.push([mk({ tex: L3T.big, fit: true }), -.19, -.15, .19, .15, -.24, .04], [mk({ col: [214, 216, 214] }), -.13, -.13, .13, .13, .06, .13], [mk({ col: [90, 94, 98] }), -.3, -.02, .3, .02, .1, .125], [mk({ col: [90, 94, 98] }), -.02, -.3, .02, .3, .1, .125]);
  for (const [a, b] of [[-.3, 0], [.3, 0], [0, -.3], [0, .3]]) for (const k of [0, 1]) D.push([mk({ col: [168, 172, 174] }), a - (k ? .02 : .14), b - (k ? .14 : .02), a + (k ? .02 : .14), b + (k ? .14 : .02), .14, .15, k]); D.push([mk({ col: [90, 230, 130], emit: 1 }), -.02, -.14, .02, -.12, .08, .11]);
}
function l3Drone(dt) {
  const L = l3n, w = level3008n; if (!L.drone) { if ((L.droneT -= dt) > 0) return; const y = l3Mod(cam.y), wh = y < L3N.WY, p = wh ? L3N.PITCH : 10, off = wh ? 2.15 : 0, base = Math.round((l3Mod(cam.x) - off) / p) * p + off, sgn = Math.random() < .5 ? 1 : -1; L.drone = { x: cam.x + base - l3Mod(cam.x), y: L3N.M + (wh ? (sgn > 0 ? .8 : 28.8) : (sgn > 0 ? 30 : 79.4)) + cam.y - y - L3N.M, y1: 0, v: sgn * 2.1, t: 0, len: wh ? 28 : 49, go: 0 }; l3Near(w); }
  const D = L.drone; D.t += dt; D.go += Math.abs(D.v) * dt; D.y += D.v * dt; const P = L3N.P, z = 2.55 + Math.sin(D.t * 1.3) * .05, x = D.x + Math.sin(D.t * .8) * .06, end = D.go > D.len, xx = cam.x + l3D(x - cam.x), yy = cam.y + l3D(D.y - cam.y);
  for (const [b, x0, y0, x1, y1, z0, z1, k] of w.drone) { b.hidden = end || (k !== undefined && ((D.t * 24 | 0) & 1) !== k); b.x0 = xx + x0; b.x1 = xx + x1; b.y0 = yy + y0; b.y1 = yy + y1; b.z0 = z + z0; b.z1 = z + z1; if (b.emit === undefined) b.L = L.ph === 'night' ? .1 : .8; if (!w.boxes.includes(b)) w.boxes.push(b); }
  const d = Math.hypot(xx - cam.x, yy - cam.y); if ((D.s = (D.s || 0) - dt) < 0) { D.s = .5; noiseHit(.8, 'lowpass', 210, 1, .22 * Math.max(0, 1 - d / 14), .25); } if (d < 9 && inView(xx, yy, 9, .7)) l3Say('drone', '頭の上を、小さな機械が荷物を抱えて飛んでいった。……棚の品物は、あれが運んでいるのか。', 6);
  if (end) { L.drone = null; L.droneT = 80 + Math.random() * 90; }
}

// ================= 昼と夜 =================
function l3Phase(ph) {
  const L = l3n, w = level3008n, clunk = k => setTimeout(() => { if (scene === 'level3008n' && l3n === L) { noiseHit(.16, 'lowpass', 220, 2, .5, .003); noiseHit(.5, 'bandpass', 700, 1, .05, .02); } }, k); L.ph = ph; L.flickT = 0;
  if (ph === 'close') { [880, 740, 660, 554].forEach((f, i) => setTimeout(() => { if (scene === 'level3008n') blip(f, .55, 'sine', .06); }, i * 420)); toast('ご来店ありがとうございます。まもなく閉店のお時間です。……店内放送が、棚の間に響いた。', 6); setTimeout(() => { if (scene === 'level3008n' && l3n === L && state === 'game' && !l3InBase(cam.x, cam.y)) toast(l3BaseWay() + 'に、「人の基地」の灯りがあるはずだ。', 5); }, 6500); }
  if (ph === 'night') { clunk(0); clunk(260); clunk(520); l3Light(w, true); l3Near(w); L.nights++; L.nightT = 0; lightLevel = 1; if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .1); setTimeout(() => { if (scene === 'level3008n' && l3n === L && state === 'game') l3Say('night', l3InBase(cam.x, cam.y) ? '明かりが消えた。基地の灯りだけが、残っている。……ここなら、安全だ。' : '明かりが、すべて消えた。……どこかで、足音の調子が変わった。', 5); }, 900); }
  if (ph === 'open' || (ph === 'day' && w.night)) { clunk(0); clunk(300); l3Light(w, false); l3Near(w); for (const s of w.staff) s.hunt = false; if (humGain) humGain.gain.setTargetAtTime(.01, actx.currentTime, .3); toast(pick(['明かりが戻った。店員たちは、何事も無かったように歩いている。', '天井の灯りが、奥から順に点いていく。……朝、なのだろう。']), 4.5); }
}
function l3Clock(dt) {
  const L = l3n; if (MP.active) L.c = ((Date.now() / 1000 + (level3008n.seed % 271)) % L3N_CYC.end); else { L.c += dt; if (L.c >= L3N_CYC.end) L.c = 0; }
  const c = L.c, ph = c < L3N_CYC.day ? 'day' : c < L3N_CYC.close ? 'close' : c < L3N_CYC.night ? 'night' : 'open'; if (ph !== L.ph) l3Phase(ph); L.nightT = (L.nightT || 0) + dt;
  let k = 1; if (ph === 'close' && c > L3N_CYC.close - 5) k = Math.random() < .12 ? .5 : 1 - (c - L3N_CYC.close + 5) * .09; if (ph === 'open') k = Math.min(1, .35 + (c - L3N_CYC.night) * .2); return k;
}
const l3Way = (x, y) => { const dx = l3D(x - cam.x), dy = l3D(y - cam.y); let a = Math.atan2(dy, dx) - cam.a; a = Math.atan2(Math.sin(a), Math.cos(a)); return [`${Math.abs(a) < .6 ? '正面のほう' : Math.abs(a) > 2.5 ? '真後ろのほう' : a > 0 ? '右手のほう' : '左手のほう'}、${Math.max(1, Math.round(Math.hypot(dx, dy) * 2.5 / 10)) * 10} メートルくらい`, Math.hypot(dx, dy)]; };
const l3BaseWay = () => level3008n.bases.map(b => l3Way(b.gx, b.gy)).sort((a, b) => a[1] - b[1])[0][0];

// ================= 毎フレーム =================
function updateLevel3008n(dt) {
  const L = l3n, w = level3008n; if (!L || !w) return; L.t += dt; if (state !== 'game') return; const { P, M } = L3N; let jump = false;
  for (const k of ['x', 'y']) { const s = cam[k] < M ? P : cam[k] >= M + P ? -P : 0; if (s) { cam[k] += s; L['p' + k] += s; if (L.sit) L.sit[k] += s; jump = true; } }
  if (jump || Math.hypot(cam.x - w.nx, cam.y - w.ny) > 2) l3Near(w);
  const moved = Math.hypot(cam.x - L.px, cam.y - L.py); L.walk += moved; L.px = cam.x; L.py = cam.y; if (L.sit && Math.hypot(cam.x - L.sit.x, cam.y - L.sit.y) > .05) L.sit = null;
  cam.h += (w.eye - (L.sit ? .2 : 0) - cam.h) * (1 - Math.exp(-dt * 9)); L.hitT -= dt; if (L.hp < 1) L.hp = Math.min(1, L.hp + dt * .022); fxFilter = L.hp < .7 ? `saturate(${(.35 + L.hp * .7).toFixed(2)}) brightness(${(.6 + L.hp * .5).toFixed(2)})` : ''; if (L.hunted && (L.beat = (L.beat || 0) - dt) < 0) { L.beat = .8; heartbeat(.3); }
  let light = l3Clock(dt); const zone = l3Zone(), night = L.ph === 'night';
  l3StaffStep(dt); if (scene !== 'level3008n' || state !== 'game') return; l3Drone(dt);
  // ---- 文 ----
  if (L.walk > 16) l3Say('aisle', '棚をくぐる通り道が、まっすぐ続いている。くぐっても、くぐっても、同じ棚だ。'); if (zone !== 'ware' && L.t > 6) l3Say('show', '売場に出た。組み立てられた部屋が、いくつも並んでいる。……客は、いない。', 5.5); if (zone === 'food' || zone === 'rest') l3Say(zone, zone === 'food' ? 'フードコートだ。焼きたてのピザが並んでいる。……作った人は、どこにもいない。' : 'レストランだ。料理から、湯気が上がっている。……だれが、作ったのだろう。', 5.5);
  if (l3InBase(cam.x, cam.y, -.3)) l3Say('base', '棚と家具で囲った、小さな砦だ。……中の人が、笑って手招きしている。', 5); if (L.walk > 150) l3Say('far', 'もう、どれくらい歩いただろう。壁も、窓も、まだ見ていない。', 5);
  // ---- 長くいると…… ----
  if ((zone === 'food' || zone === 'rest') && l20Has(L3N_EXITS.food.to)) { L.foodT += dt; if (L.foodT > 45) l3Say('food2', '……まわりの話し声が、少しずつ増えている気がする。だれもいないのに。（ここに、とどまり続けると……）', 6); if (L.foodT > 78) { L.foodT = 0; L.msg.food2 = false; return l3Take('food', null); } } else L.foodT = Math.max(0, L.foodT - dt * 2);
  if (zone === 'ware') { L.wareT += dt; if (L.wareT > 130) l3Say('ware2', '棚の荷物が、減っている。……さっきまで、いっぱいだったのに。（倉庫に、とどまり続けると……）', 6); if (L.wareT > 190) { L.wareT = 0; L.msg.ware2 = false; return l3Take('ware', null); } } else L.wareT = Math.max(0, L.wareT - dt * 3);
  // ---- 進むだけで出られる通路 ----
  for (const s of w.props) if (s.path) {
    const dx = Math.abs(s.x - cam.x), dy = s.y - cam.y; if (dx > 1 || Math.abs(dy) > 8) continue;
    if (s.path === 'box' && dx < .5 && dy > -.7 && dy < 6.9) { const k = Math.max(0, 1 - (6.9 - dy) / 6.2); light *= k * k; if (6.9 - dy > 1) l3Say('box', '段ボールだけで出来た、細い空洞だ。奥から、光が無くなっていく。', 5); } if (s.path === 'conc' && dx < .5 && dy < 5.5) l3Say('conc', '棚の下に、コンクリートの通路が開いている。……倉庫の作りではない。', 5);
    if (Math.hypot(dx, dy) < .62) return l3Take(s.path, s);
  }
  // ---- 夜、扉に体を押しつけ続ける ----
  if (night && l20Has(L3N_EXITS.noclip.to)) { const s = w.props.find(q => (q.use === 'l3x' && q.ex !== 'portal' || q.door) && !q.path && Math.hypot(q.x - cam.x, q.y - cam.y) < .75), go = keys.KeyW || keys.ArrowUp || touchMove.y > .5; if (s && go && moved < .004 * 60 * dt) { L.push += dt; if (L.push > .8) l3Say('push', '扉の表面が、少しだけ、やわらかい。……押し続ければ、抜けられそうだ。', 4); if (L.push > 2.8) { L.push = 0; L.msg.push = false; staticBurst(.7, .3); doGlitch(1); return l3Take('noclip', s); } } else L.push = Math.max(0, L.push - dt * 2); }
  // ---- 音：空調と、遠くの物音 ----
  if ((L.amb -= dt) < 0) { L.amb = 3.4 + Math.random() * 2; noiseHit(4.4, 'lowpass', night ? 150 : 300, .6, .07, 1.7); if (Math.random() < .3) setTimeout(() => { if (scene === 'level3008n') { noiseHit(.3, 'lowpass', 300, 1.5, .09, .01); noiseHit(.8, 'bandpass', 500, 1, .02, .05); } }, 1200); }
  lightLevel = light; if (scene === 'level3008n' && l3n === L && !L.busy) setPrompt(useLabel());
}

// ================= 出口 =================
function l3Out(name, text, s, sec = 1.5) {
  const L = l3n; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, sec); if (text) toast(text, 4.5);
  setTimeout(() => {
    if (scene !== 'level3008n' || l3n !== L) return; animFn = null; moveMul = 1; fxFilter = ''; if (name === 'Level 20 η') return enterLevel20n('l3n'); if (l20Go(name, 'l3n')) return;
    unlockMouse(); showMsg(`<div>${l20Name(name)}</div><div class="jp">${text}<br>この先（${name}）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>`, () => { if (scene !== 'level3008n' || l3n !== L) return; if (s && s.back) placePlayer({ x: s.back.x, y: s.back.y, a: s.back.a }); L.px = cam.x; L.py = cam.y; l3Near(level3008n); L.busy = false; state = 'game'; fadeTo(0, 1.6); toast(pick(['……気がつくと、店の中に戻っていた。', '……同じ棚の前に、立っていた。', '……振り返ると、もとの売場だった。']), 4); });
  }, sec * 1000 + 900);
}
function l3Take(id, s) { const E = L3N_EXITS[id], n = id === 'ware' ? E.to.find(l20Key) || pick(E.to) : E.to[0]; if (l3n.busy) return; if (E.lb) noiseHit(id === 'front' ? 1.1 : .6, id === 'front' ? 'highpass' : 'bandpass', id === 'front' ? 2200 : 420, id === 'front' ? .8 : 5, id === 'front' ? .1 : .2, .1); if (id === 'portal') { blip(320, .9, 'sine', .07); blip(480, 1.2, 'sine', .05); } l3Out(n, E.x, s, E.lb ? 1.4 : 1.9); }
SPRITE_LABEL.l3x = s => l3n.busy || !L3N_EXITS[s.ex].lb ? '' : '[E] ' + L3N_EXITS[s.ex].lb; SPRITE_USE.l3x = s => l3Take(s.ex, s);

// ================= 店の中の物 =================
const l3Use = (id, label, use) => { SPRITE_LABEL[id] = label; SPRITE_USE[id] = s => { if (!l3n.busy) use(s, l3n); }; }, l3Bag = () => `（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`;
// 取った物は、しばらくすると、また並んでいる
const l3Stock = (s, sec) => { const L = l3n; if (s.tookT && L.t - s.tookT < sec) return false; const again = !!s.tookT; s.tookT = L.t; if (again) L.msg.restock || setTimeout(() => { if (scene === 'level3008n' && l3n === L) l3Say('restock', '……さっき取った物が、また同じ場所に並んでいた。値札の向きまで、同じだ。', 5); }, 3600); return true; };
l3Use('l3goods', '[E] 棚の品物を見る', (s, L) => {
  if (!l3Stock(s, 90)) return toast(pick(['皿、額縁、ろうそく、小さな植木鉢。……どれも、新品だ。', '名前の読めない品物が、きれいに並んでいる。']), 3.5); rustle();
  if (s.k < 4) { addBattery(.45); return toast('電池の棚だ。ひと箱もらった。ライトの残りが増えた。', 3.5); } if (s.k < 7) { l110s.bagW++; l110Save(); return toast(`水の瓶を一本、鞄に入れた。${l3Bag()}`, 3.5); } if (s.k < 9) { l110s.bagF++; l110Save(); return toast(`焼き菓子の箱を、鞄に入れた。${l3Bag()}`, 3.5); }
  toast('ぬいぐるみの棚だ。全員、こちらを向いて座っている。……置いていこう。', 4);
});
l3Use('l3food', s => `[E] ${L3N_FOOD[s.k]}を食べる`, (s, L) => { if (!l3Stock(s, 14)) return toast('もう、お腹がいっぱいだ。', 2.5); rustle(); L.hp = 1; toast({ pizza: 'ピザを一切れ。チーズがよくのびる。……値段は、どこにも書いていない。', fries: '揚げたてのポテトだ。塩が、ちょうどいい。', meat: '肉団子に、甘酸っぱい木の実のソース。知らない国の、家庭の味がする。', fish: '白い魚を、香草とミルクで煮てある。体が温まる。', soup: '豆のスープだ。黒いパンが添えてある。' }[s.k], 4.5); });
l3Use('l3seat', () => l3n.sit ? '[E] まわりを眺める' : '[E] 席に座る', (s, L) => { if (!L.sit) { L.sit = { x: cam.x, y: cam.y }; rustle(); return toast('席に座った。トレーも、机も、きれいに拭いてある。', 3.5); } toast(pick(['呼び出しの番号が、だれもいないのに進んでいく。', '向かいの席が、引いたままになっている。さっきまで、だれかいたのだろうか。']), 4); });
l3Use('l3sit', s => l3n.sit ? '[E] くつろぐ' : `[E] ${s.w}に座る`, (s, L) => { if (!L.sit) { L.sit = { x: cam.x, y: cam.y }; rustle(); return toast(`${s.w}に座ってみた。……買って帰りたいくらい、いい。`, 3.5); } toast(pick(['だれの部屋でもない部屋。でも、少しだけ、懐かしい。', 'テレビは、点かない。飾りなのだ。', '仕切りの向こうを、だれかの足音が通っていった。']), 4); });
l3Use('l3bed', '[E] 見本のベッドに横になる', (s, L) => { if (L.ph === 'night') return toast('……今、ここで眠るのは、まずい。', 3); toast(pick(['ふかふかだ。……だめだ、本当に眠ってしまう。', '枕に、小さな札が付いている。「ご自由に、お試しください」', '天井を見上げる。長い灯りが、どこまでも並んでいる。']), 4); });
l3Use('l3fridge', '[E] 冷蔵庫を開ける', (s, L) => { noiseHit(.2, 'lowpass', 300, 1, .3); if (s.empty === undefined) s.empty = Math.random() < .6; if (s.empty || !l3Stock(s, 120)) return toast('空っぽだ。棚板に、保護の膜が貼られたままになっている。', 3.5); l110s.bagW++; l110Save(); toast(`見本のはずなのに、水が一本、冷えていた。${l3Bag()}`, 4); });
l3Use('l3book', '[E] 本を手に取る', s => toast(['表紙だけで、中は白紙だ。', 'どの本も、同じ題名だ。中は、同じ一行だけがくり返されている。', '「組み立て説明書」。……人の形のものを、組み立てる絵が描いてある。', '本ではなく、紙の箱だった。', '持ち上げると、裏に手書きの字。「夜は、灯りのある砦へ」'][s.k % 5], 4.5));
l3Use('l3bear', '[E] ぬいぐるみを抱き上げる', () => toast('くまのぬいぐるみだ。……軽い。元の場所に、そっと座らせた。', 3.5));
l3Use('l3tv', '[E] 画面を見る', (s, L) => toast(L.ph === 'night' ? '消えている。暗い画面に、自分と、うしろの棚が映っている。' : '山と海の映像が、音も無く流れている。……どの画面も、少しずつ違う場所だ。', 4));
l3Use('l3cell', '[E] 展示品を見る', (s, L) => { if (!l3Stock(s, 120)) return toast('「展示品につき、現品限り」。……どれも、まったく同じ形だ。', 3.5); addBattery(.4); toast('展示品のリモコンから、電池を抜いた。ライトの残りが増えた。', 3.5); });
l3Use('l3wc', '[E] お手洗いの扉を開ける', () => { noiseHit(.12, 'bandpass', 900, 4, .15); toast('鍵がかかっている。「清掃中」。……中で、水の音がする。', 3.5); });
l3Use('l3board', '[E] 掲示板の地図を見る', () => toast(`店内の案内図。「現在地」の赤い印が、いくつも付いている。……その横に、手書きの字。「人の基地：${l3BaseWay()}」`, 6.5));
l3Use('l3map', '[E] 手描きの地図を見る', () => toast('売場と倉庫が、交互に描かれている。紙の端には、「この先も同じ」とだけ書いてある。', 5));
l3Use('l3staff', () => l3n.ph === 'night' ? '' : '[E] 店員に声をかける', (s, L) => { if (L.ph === 'night') return; s.a = Math.atan2(cam.y - s.y, cam.x - s.x); s.wait = 2.5; toast(pick(['店員は立ち止まり、こちらへ顔を向けた。……顔のあるはずの所を。', '返事は無い。軽く頭を下げて、また歩き出そうとしている。', '制服の名札には、何も書かれていない。']), 4); });
async function l3Wrap(fn) { const L = l3n; if (L.busy || state === 'talk') return; talkOpen(); L.busy = true; await fn(L); if (l3n !== L || scene !== 'level3008n') return; if (TALK.on) { L.busy = false; talkClose(); } L.px = cam.x; L.py = cam.y; }
l3Use('l3rest', '[E] 寝袋を借りて休む', (s, L) => {
  if (MP.active) { L.hp = 1; return toast('寝袋で、少しだけ横になった。……仲間が、まだ起きている。', 4); }
  const night = L.ph !== 'day'; l3Wrap(async () => { await say('', night ? '基地の人が、寝袋をひとつ貸してくれた。\n灯りの下で横になれば、朝まで安全に眠れそうだ。' : '寝袋が並んでいる。まだ、明かりは点いている。'); const k = await ask(night ? ['朝まで眠る', 'やめておく'] : ['閉店まで眠る', 'やめておく']); L.nap = k === 0; }).then(() => {
    if (!L.nap || scene !== 'level3008n' || l3n !== L) return; L.nap = false; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.4); setTimeout(() => { if (scene !== 'level3008n' || l3n !== L) return; L.hp = 1; if (night) { L.c = 0; L.ph = 'day'; l3Light(level3008n, false); if (humGain) humGain.gain.setTargetAtTime(.01, actx.currentTime, .3); } else L.c = L3N_CYC.day - 1; for (const q of level3008n.staff) q.hunt = false; l3Near(level3008n); L.busy = false; state = 'game'; fadeTo(0, 1.8); toast(night ? '……明かりが点いている。砦の外を、店員が静かに歩いていった。' : '……店内放送の音で、目が覚めた。', 4.5); }, 2600);
  });
});
// ---- 基地の人 ----
l3Use('l3talk', '[E] 話しかける', (s, L) => {
  const n = s.role + s.camp, c = L.talk[n] = (L.talk[n] || 0) + 1, N = { guide: '砦のまとめ役', trade: '品物番の人', watch: '見張りの人' }[s.role], night = L.ph === 'night';
  const where = (label, list) => { const q = level3008n.props.filter(e => list.includes(e.ex)).map(e => l3Way(e.x, e.y)).sort((a, b) => a[1] - b[1])[0]; return q ? `${label}なら、${q[0]}だ。` : `${label}は、このあたりには無いな。`; };
  if (s.role === 'guide') l3Wrap(async () => {
    if (c === 1) await say(N, night ? 'よく来た！ さあ、中へ。あいつらは、ここまでは入ってこない。' : 'やあ、いらっしゃい。……って、店員みたいだな。\nここは、迷い込んだ人たちで作った砦だ。好きなだけ、いていい。');
    for (;;) { const k = await ask(['この店のこと', '夜のこと', '出口のこと', 'もう行く'], N, '何か、聞きたいことは？'); if (k === 3) break;
      if (k === 0) { await say(N, '棚の物は、何でも使っていい。取っても、気づくと元どおりに並んでる。\nだれが補充しているのかは……見た者がいない。'); await say(N, '小さな機械が、荷物をぶら下げて飛んでいた、って話はあるけどな。'); }
      if (k === 1) { await say(N, '明かりが点いているあいだ、店員は何もしない。\nでも、明かりが消えたら別だ。「閉店しました」と言いながら、追ってくる。'); await say(N, '歩いていると追いつかれるが、走れば引き離せる。ライトを点けて走ると、遠くからでも見つかるぞ。\nとにかく、灯りのある砦へ逃げ込むんだ。'); if (l20Has(L3N_EXITS.noclip.to)) await say(N, '……夜に、扉へ体を押しつけて、そのまま消えた奴もいる。まねするなよ。'); }
      if (k === 2) { const has = (...l) => level3008n.props.some(e => l.includes(e.ex)), f = has('front'), j0 = await ask([...(f ? ['「出口」と書かれた扉'] : []), '裏口', 'ほかの、変わった出口', 'もどる'], N, 'どれのことだ？'), j = f ? j0 : j0 + 1; if (j === 0) await say(N, where('「出口」', ['front']) + '\n本物の外につながっている、と言われてる。……確かめて戻ってきた者は、いない。'); if (j === 1) await say(N, where('従業員用の裏口', ['back']) + '\n倉庫の、いちばん奥の壁だ。地下の通路に出るそうだ。'); if (j === 2) await say(N, where('光る枠', ['portal']) + '\n' + where('「電車はこちら」の扉', ['train']) + (has('wood', 'marble', 'white', 'yellow') ? '\n' + where('大きな柱の、変わった扉や通路', ['wood', 'marble', 'white', 'yellow']) : '') + (has('box') ? '\n倉庫の棚の下にも、段ボールの穴が開いていることがある。' : '')); } }
    await say(N, night ? '朝まで、ここにいるといい。寝袋は、奥にある。' : '閉店の放送が聞こえたら、すぐに戻ってこいよ。');
  }); else if (s.role === 'trade') l3Wrap(async () => {
    await say(N, c === 1 ? 'いらっしゃい！ 物々交換なら、何でも受けるよ。' : '今日は、何と換える？'); const k = await ask([`食べ物 1 つ → 電池（食べ物 ${l110s.bagF}）`, `水 1 本 → 食べ物 2 つ（水 ${l110s.bagW}）`, 'ひとつ分けてほしい', 'やめておく'], N, 'どれにする？');
    if (k === 0) { if (l110s.bagF < 1) return say(N, '食べ物、持ってないじゃないか。フードコートのは持ち帰れないしね。\n売場の棚を探してごらん。'); l110s.bagF--; l110Save(); addBattery(1); rustle(); await say(N, 'まいど！ ライトが満タンになるよ。'); }
    if (k === 1) { if (l110s.bagW < 1) return say(N, '水が無いね。冷蔵庫や、小物の棚にあることが多いよ。'); l110s.bagW--; l110s.bagF += 2; l110Save(); rustle(); await say(N, `助かる！ 水は、いつも足りないんだ。${l3Bag()}`); }
    if (k === 2) { if (L.gave[n]) return say(N, 'さっきあげたぶんは、大事に使ってよ。'); L.gave[n] = true; l110s.bagW++; l110s.bagF++; l110Save(); addBattery(.4); rustle(); await say(N, `困ったときは、お互いさま。水と食べ物と、電池も持っていきな。${l3Bag()}`); }
  }); else l3Wrap(async () => { const t = night ? ['しっ。……あそこに、いる。灯りの中へは、来ないから大丈夫。', '背の高いのも、腕の長いのも、ここの手前で止まる。理由は、だれも知らない。'] : ['昼の見張りは、ひまでいい。店員が通るのを、数えてるだけだから。', '私がここへ来たのは、家の近くの店の、倉庫の扉を開けたときだった。……椅子を買いに来ただけだったのに。', 'フードコートに長くいた人が、ピザを持ったまま消えたことがある。長居は、しないほうがいい。', '倉庫で寝泊まりしていた連中も、いつの間にか、いなくなった。別の階へ行ったんだろう。']; await say(N, t[Math.min(c - 1, t.length - 1)]); });
});
